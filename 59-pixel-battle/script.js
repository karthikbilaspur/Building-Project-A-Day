(() => {
    "use strict";
    const $ = id => document.getElementById(id);

    /* ---------- Web Worker: flood fill off the main thread ---------- */
    const worker = new Worker(URL.createObjectURL(new Blob([`
self.onmessage = e => {
  const { grid, x, y, color, width, height } = e.data;
  const target = grid[y * width + x];
  if (target === color) return postMessage({ grid, changed: 0 });
  let changed = 0;
  const stack = [[x, y]];
  while (stack.length) {
    const [cx, cy] = stack.pop();
    if (cx < 0 || cx >= width || cy < 0 || cy >= height) continue;
    const i = cy * width + cx;
    if (grid[i] !== target) continue;
    grid[i] = color; changed++;
    stack.push([cx+1,cy],[cx-1,cy],[cx,cy+1],[cx,cy-1]);
  }
  postMessage({ grid, changed });
};`], { type: "text/javascript" })));

    /* ---------- State ---------- */
    const GRID = 50, PX = 10, EMPTY = "#2a2a35", ROUND_SECONDS = 180;
    const TEAMS = ["#FF6B6B", "#4ECDC4", "#FFE66D", "#95E1D3"];
    const BOTS = [
        { name: "PixelBot 🤖", color: "#4ECDC4", score: 0 },
        { name: "Nova ⚡", color: "#FFE66D", score: 0 },
        { name: "Glitch 👾", color: "#95E1D3", score: 0 }
    ];
    let grid = JSON.parse(localStorage.getItem("pixel-grid") || "null") || Array(GRID * GRID).fill(EMPTY);
    if (grid.length !== GRID * GRID) grid = Array(GRID * GRID).fill(EMPTY);

    let username = localStorage.getItem("pixel-name") || "";
    let myColor = TEAMS[0], myScore = 0, streak = 0;
    let particles = [], miniGame = false, painting = false, lastCell = "";
    let socket = null, online = false, botsTimer = null, roundLeft = ROUND_SECONDS;
    const undoStack = [];

    const canvas = $("pixel-canvas"), ctx = canvas.getContext("2d");
    const fx = $("effects-canvas"), fxCtx = fx.getContext("2d");
    $("current-year").textContent = new Date().getFullYear();
    if (username) $("username-input").value = username;

    const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
    const send = obj => { if (online && socket?.readyState === 1) socket.send(JSON.stringify(obj)); };

    /* ---------- Drawing ---------- */
    function drawCell(x, y) {
        ctx.fillStyle = grid[y * GRID + x];
        ctx.fillRect(x * PX, y * PX, PX, PX);
    }
    function redraw() {
        ctx.fillStyle = EMPTY;
        ctx.fillRect(0, 0, 500, 500);
        for (let y = 0; y < GRID; y++) for (let x = 0; x < GRID; x++)
            if (grid[y * GRID + x] !== EMPTY) drawCell(x, y);
        updateTerritory();
    }
    function saveGrid() { localStorage.setItem("pixel-grid", JSON.stringify(grid)); }

    function updateTerritory() {
        const counts = {};
        grid.forEach(c => { if (c !== EMPTY) counts[c] = (counts[c] || 0) + 1; });
        const painted = Object.values(counts).reduce((a, b) => a + b, 0);
        $("territory").textContent = Math.round((counts[myColor] || 0) / (GRID * GRID) * 100) + "%";
        $("territoryBar").innerHTML = Object.entries(counts)
            .sort((a, b) => b[1] - a[1])
            .map(([c, n]) => `<div style="background:${esc(c)};width:${n / (GRID * GRID) * 100}%" title="${Math.round(n / (GRID * GRID) * 100)}%"></div>`)
            .join("") + `<div style="background:transparent;width:${(GRID * GRID - painted) / (GRID * GRID) * 100}%"></div>`;
    }

    function claim(x, y, color, who) {
        const size = who === username ? +$("brushSize").value : 1;
        let gained = 0;
        for (let dy = 0; dy < size; dy++) for (let dx = 0; dx < size; dx++) {
            const cx = x + dx, cy = y + dy;
            if (cx >= GRID || cy >= GRID) continue;
            const i = cy * GRID + cx;
            if (grid[i] === color) continue;
            if (who === username) undoStack.push({ i, prev: grid[i] });
            grid[i] = color; drawCell(cx, cy); gained++;
            send({ type: "pixelClaim", x: cx, y: cy, color, username: who });
        }
        if (who === username) {
            if (gained) { myScore += gained; streak++; spawn(x * PX + 5, y * PX + 5, color); }
            else streak = 0;
            if (undoStack.length > 500) undoStack.splice(0, undoStack.length - 500);
        }
        if (gained) { updateTerritory(); saveGrid(); renderBoard(); }
        return gained;
    }

    function cellFromEvent(e) {
        const r = canvas.getBoundingClientRect();
        return {
            x: Math.floor((e.clientX - r.left) / r.width * GRID),
            y: Math.floor((e.clientY - r.top) / r.height * GRID)
        };
    }
    canvas.addEventListener("pointerdown", e => {
        if (miniGame || !username) return;
        painting = true; canvas.setPointerCapture(e.pointerId);
        const { x, y } = cellFromEvent(e);
        lastCell = x + "," + y;
        claim(x, y, myColor, username);
    });
    canvas.addEventListener("pointermove", e => {
        if (!painting || miniGame) return;
        const { x, y } = cellFromEvent(e);
        if (x < 0 || y < 0 || x >= GRID || y >= GRID || lastCell === x + "," + y) return;
        lastCell = x + "," + y;
        claim(x, y, myColor, username);
    });
    ["pointerup", "pointercancel"].forEach(ev => canvas.addEventListener(ev, () => painting = false));

    /* ---------- Particles (main thread is fine at this scale) ---------- */
    function spawn(x, y, color, emoji = null, n = 14) {
        for (let i = 0; i < n; i++) particles.push({
            x, y, color, emoji,
            vx: (Math.random() - .5) * (emoji ? 2 : 6),
            vy: emoji ? Math.random() * 3 + 1 : -Math.random() * 5,
            life: emoji ? 130 : 55, size: emoji ? 22 + Math.random() * 10 : 2 + Math.random() * 3
        });
    }
    (function animate() {
        fxCtx.clearRect(0, 0, 500, 500);
        particles = particles.filter(p => p.life > 0 && p.y < 530);
        for (const p of particles) {
            p.vy += p.emoji ? 0.01 : 0.28; p.x += p.vx; p.y += p.vy; p.life--;
            fxCtx.globalAlpha = Math.max(p.life / 60, 0);
            if (p.emoji) { fxCtx.font = p.size + "px serif"; fxCtx.fillText(p.emoji, p.x, p.y); }
            else { fxCtx.fillStyle = p.color; fxCtx.beginPath(); fxCtx.arc(p.x, p.y, p.size, 0, 7); fxCtx.fill(); }
        }
        fxCtx.globalAlpha = 1;
        requestAnimationFrame(animate);
    })();

    /* ---------- Chat / players / leaderboard ---------- */
    function chat(user, text, color) {
        const li = document.createElement("li");
        li.innerHTML = `<strong style="color:${esc(color || "#4ECDC4")}">${esc(user)}:</strong> ${esc(text)}`;
        $("chat-log-list").appendChild(li);
        $("chatLog").scrollTop = $("chatLog").scrollHeight;
    }
    function system(text) {
        const li = document.createElement("li");
        li.className = "system"; li.textContent = text;
        $("chat-log-list").appendChild(li);
        $("chatLog").scrollTop = $("chatLog").scrollHeight;
    }
    function players() {
        return online ? null : [{ name: username, color: myColor }, ...BOTS];
    }
    function renderPlayers(list) {
        const people = list || players();
        $("user-list").innerHTML = people.map(p =>
            `<li><span style="color:${esc(p.color || "#fff")}">●</span>&nbsp;${esc(p.name || p)}${(p.name || p) === username ? " (you)" : ""}</li>`).join("");
        $("user-count").textContent = people.length;
    }
    function renderBoard(serverList) {
        $("user-score").textContent = myScore;
        $("streak-count").textContent = streak;
        const rows = serverList || [{ username, score: myScore }, ...BOTS.map(b => ({ username: b.name, score: b.score }))]
            .sort((a, b) => b.score - a.score).slice(0, 10);
        $("leaderboard-list").innerHTML = rows.map((r, i) =>
            `<li><span>${["🥇", "🥈", "🥉"][i] || (i + 1) + "."} ${esc(r.username)}</span><b>${r.score}</b></li>`).join("");
    }

    /* ---------- Offline bots ---------- */
    const BOT_LINES = ["nice move!", "that corner is mine 😤", "flood fill incoming…", "gg", "watch the center!", "🔥🔥🔥"];
    function startBots() {
        if (botsTimer) return;
        system("No server found, offline mode: 3 bots joined the battle!");
        renderPlayers(); renderBoard();
        botsTimer = setInterval(() => {
            const bot = BOTS[Math.floor(Math.random() * BOTS.length)];
            // Bots paint near their own territory, so fronts actually form
            const own = [];
            grid.forEach((c, i) => { if (c === bot.color) own.push(i); });
            let x, y;
            if (own.length && Math.random() < .8) {
                const i = own[Math.floor(Math.random() * own.length)];
                x = Math.min(GRID - 1, Math.max(0, i % GRID + Math.floor(Math.random() * 5) - 2));
                y = Math.min(GRID - 1, Math.max(0, Math.floor(i / GRID) + Math.floor(Math.random() * 5) - 2));
            } else { x = Math.floor(Math.random() * GRID); y = Math.floor(Math.random() * GRID); }
            bot.score += claim(x, y, bot.color, bot.name);
            if (Math.random() < .04) chat(bot.name, BOT_LINES[Math.floor(Math.random() * BOT_LINES.length)], bot.color);
            renderBoard();
        }, 450);
    }

    /* ---------- WebSocket (optional server on :8080) ---------- */
    function connect() {
        try {
            const proto = location.protocol === "https:" ? "wss:" : "ws:";
            socket = new WebSocket(`${proto}//${location.hostname || "localhost"}:8080`);
        } catch { return startBots(); }

        const fallback = setTimeout(() => { if (!online) { socket.close(); startBots(); } }, 2500);
        socket.onopen = () => {
            online = true; clearTimeout(fallback);
            $("mode").textContent = "🟢 Online multiplayer";
            system("Connected to arena!");
            send({ type: "setUsername", username });
        };
        socket.onerror = () => { if (!online) { clearTimeout(fallback); startBots(); } };
        socket.onclose = () => {
            if (online) { online = false; $("mode").textContent = "🟡 Disconnected, bots taking over"; startBots(); }
        };
        socket.onmessage = e => {
            let m; try { m = JSON.parse(e.data); } catch { return; }
            if (m.type === "init") { if (m.grid) { grid = m.grid; redraw(); } renderPlayers(m.users?.map(u => ({ name: u }))); renderBoard(m.leaderboard); }
            if (m.type === "pixelClaim" && m.username !== username) { grid[m.y * GRID + m.x] = m.color; drawCell(m.x, m.y); updateTerritory(); spawn(m.x * PX + 5, m.y * PX + 5, m.color); }
            if (m.type === "gridUpdate") { grid = m.grid; redraw(); system("💣 Grid updated!"); }
            if (m.type === "chatMessage" && m.username !== username) chat(m.username, m.text);
            if (m.type === "emojiRain" && m.username !== username) { emojiRain(m.emoji); chat(m.username, m.emoji); }
            if (m.type === "userJoined") { renderPlayers(m.users?.map(u => ({ name: u }))); system(`${m.username} joined!`); }
            if (m.type === "userLeft") { renderPlayers(m.users?.map(u => ({ name: u }))); system(`${m.username} left`); }
            if (m.type === "startMiniGame") startMiniGame();
            if (m.type === "leaderboardUpdate") renderBoard(m.leaderboard);
            if (m.type === "clearGrid") resetGrid(false);
        };
    }
    function emojiRain(emoji) {
        for (let i = 0; i < 24; i++) spawn(Math.random() * 480, -20, "#fff", emoji, 1);
    }

    /* ---------- Toolbar ---------- */
    function setTeam(color, name) {
        myColor = color;
        document.querySelectorAll(".team-btn").forEach(b => b.classList.toggle("active", b.dataset.color === color));
        system(`Switched to ${name || color}`);
        updateTerritory(); renderPlayers();
    }
    document.querySelectorAll(".team-btn").forEach(btn =>
        btn.addEventListener("click", () => setTeam(btn.dataset.color, btn.dataset.name)));
    $("customColor").addEventListener("input", e => setTeam(e.target.value.toUpperCase(), "Custom"));

    $("flood-fill-btn").addEventListener("click", () => {
        system("💣 Flood fill running in Web Worker…");
        worker.postMessage({ grid: [...grid], x: GRID >> 1, y: GRID >> 1, color: myColor, width: GRID, height: GRID });
    });
    worker.onmessage = e => {
        grid = e.data.grid;
        myScore += e.data.changed;
        redraw(); saveGrid(); renderBoard();
        send({ type: "gridUpdate", grid });
        system(`💣 Flood fill complete! +${e.data.changed} pixels`);
    };

    function undo() {
        const last = undoStack.pop();
        if (!last) return system("Nothing to undo.");
        grid[last.i] = last.prev;
        drawCell(last.i % GRID, Math.floor(last.i / GRID));
        updateTerritory(); saveGrid();
    }
    $("undo-btn").addEventListener("click", undo);

    function resetGrid(announce = true) {
        grid = Array(GRID * GRID).fill(EMPTY);
        undoStack.length = 0;
        redraw(); saveGrid();
        if (announce) system("Grid reset!");
    }
    $("clear-btn").addEventListener("click", () => {
        if (!confirm("Reset the entire grid?")) return;
        resetGrid(); send({ type: "clearGrid" });
    });
    $("save-btn").addEventListener("click", () => {
        const a = document.createElement("a");
        a.href = canvas.toDataURL("image/png");
        a.download = "pixel-wars.png"; a.click();
    });
    document.querySelectorAll(".emoji-btn").forEach(btn =>
        btn.addEventListener("click", () => {
            emojiRain(btn.dataset.emoji);
            chat(username, btn.dataset.emoji, myColor);
            send({ type: "emojiRain", emoji: btn.dataset.emoji, username });
        }));

    /* ---------- Mini game ---------- */
    function startMiniGame() {
        if (miniGame) return;
        miniGame = true;
        const target = $("target");
        target.classList.remove("hidden");
        let hits = 0;
        const move = () => {
            target.style.left = Math.random() * 82 + "%";
            target.style.top = Math.random() * 82 + "%";
        };
        target.onclick = () => { hits++; spawn(250, 250, "#FFD700"); move(); };
        move();
        const interval = setInterval(move, 700);
        system("🎯 Mini game! Hit the target for 5 seconds!");
        setTimeout(() => {
            clearInterval(interval);
            target.classList.add("hidden");
            miniGame = false;
            myScore += hits * 5;
            $("game-result-text").textContent = hits > 5 ? "🔥 LEGENDARY!" : hits > 2 ? "Nice aim!" : "Nice try!";
            $("game-result-score").textContent = `You hit ${hits} targets! +${hits * 5} points`;
            $("game-overlay").classList.remove("hidden");
            renderBoard();
            send({ type: "gameScore", username, score: myScore });
        }, 5000);
    }
    $("mini-game-btn").addEventListener("click", () => { send({ type: "startMiniGame", username }); startMiniGame(); });
    $("close-game-btn").addEventListener("click", () => $("game-overlay").classList.add("hidden"));

    /* ---------- Chat ---------- */
    $("chatForm").addEventListener("submit", e => {
        e.preventDefault();
        const text = $("chat-input").value.trim();
        if (!text) return;
        $("chat-input").value = "";
        if (text === "/startgame") { send({ type: "startMiniGame", username }); return startMiniGame(); }
        if (text === "/clear") { resetGrid(); return send({ type: "clearGrid" }); }
        chat(username, text, myColor);
        send({ type: "chatMessage", text, username });
        if (!online && Math.random() < .6) setTimeout(() => {
            const bot = BOTS[Math.floor(Math.random() * BOTS.length)];
            chat(bot.name, BOT_LINES[Math.floor(Math.random() * BOT_LINES.length)], bot.color);
        }, 700 + Math.random() * 900);
    });

    /* ---------- Round timer ---------- */
    setInterval(() => {
        if (!username) return;
        roundLeft--;
        if (roundLeft <= 0) {
            const counts = {};
            grid.forEach(c => { if (c !== EMPTY) counts[c] = (counts[c] || 0) + 1; });
            const winner = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
            system(winner ? `🏁 Round over! Winning color holds ${Math.round(winner[1] / (GRID * GRID) * 100)}% of the arena.` : "🏁 Round over!");
            emojiRain("🎉");
            roundLeft = ROUND_SECONDS;
        }
        $("timer").textContent = `${Math.floor(roundLeft / 60)}:${String(roundLeft % 60).padStart(2, "0")}`;
    }, 1000);

    /* ---------- Keyboard + join ---------- */
    document.addEventListener("keydown", e => {
        if (e.target.matches("input, select, textarea")) return;
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") { e.preventDefault(); undo(); }
        const i = ["1", "2", "3", "4"].indexOf(e.key);
        if (i > -1) document.querySelectorAll(".team-btn")[i].click();
    });

    $("joinForm").addEventListener("submit", e => {
        e.preventDefault();
        username = $("username-input").value.trim() || "Warrior" + Math.floor(Math.random() * 900 + 100);
        localStorage.setItem("pixel-name", username);
        $("username-modal").classList.add("hidden");
        $("mode").textContent = "🟡 Looking for server on :8080…";
        redraw(); renderPlayers(); renderBoard();
        system(`Welcome, ${username}! Click or drag to claim pixels.`);
        connect();
    });
    $("username-input").focus();
    redraw();
})();