(() => {
    "use strict";
    const $ = s => document.querySelector(s);
    const canvas = $("#maze"), ctx = canvas.getContext("2d");
    const mini = $("#minimap"), mctx = mini.getContext("2d");

    let size = 17, grid = [], player = { x: 0, y: 0 }, exit = { x: 16, y: 16 };
    let moves = 0, time = 110, endAt = 0, interval = null;
    let playing = false, paused = false, won = false;
    let hintPath = [], hintUntil = 0;
    let anim = { x: 0, y: 0, tx: 0, ty: 0, raf: 0 };

    const dirs = [
        { x: 0, y: -1, w: "n", o: "s" },
        { x: 1, y: 0, w: "e", o: "w" },
        { x: 0, y: 1, w: "s", o: "n" },
        { x: -1, y: 0, w: "w", o: "e" }
    ];

    const shuffle = a => {
        for (let i = a.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [a[i], a[j]] = [a[j], a[i]];
        }
        return a;
    };

    const levelName = () => size === 11 ? "Easy" : size === 17 ? "Medium" : "Hard";
    const levelTime = () => size === 11 ? 75 : size === 17 ? 110 : 150;

    function generate() {
        grid = Array.from({ length: size }, (_, y) =>
            Array.from({ length: size }, (_, x) => ({
                x, y, seen: false, visited: false,
                w: { n: true, e: true, s: true, w: true }
            }))
        );

        const stack = [grid[0][0]];
        grid[0][0].seen = true;

        while (stack.length) {
            const c = stack[stack.length - 1];
            const next = shuffle([...dirs])
                .map(d => ({ d, n: grid[c.y + d.y]?.[c.x + d.x] }))
                .find(v => v.n && !v.n.seen);
            if (!next) { stack.pop(); continue; }
            c.w[next.d.w] = false;
            next.n.w[next.d.o] = false;
            next.n.seen = true;
            stack.push(next.n);
        }

        player = { x: 0, y: 0 };
        exit = { x: size - 1, y: size - 1 };
        grid[0][0].visited = true;
        moves = 0;
        time = levelTime();
        hintPath = [];
        anim = { x: 0, y: 0, tx: 0, ty: 0, raf: 0 };

        $("#moves").textContent = "0";
        $("#time").textContent = time;
        $("#time").classList.remove("danger");
        $("#level").textContent = levelName();
        updateBest();
        draw();
    }

    function updateBest() {
        const el = $("#best");
        if (!el) return;
        const best = localStorage.getItem("maze-best-" + size);
        el.textContent = best ? best + " moves" : "—";
    }

    function viewInfo() {
        const view = Math.min(size, 15);
        const cell = canvas.width / view;
        const half = Math.floor(view / 2);
        const startX = Math.max(0, Math.min(size - view, player.x - half));
        const startY = Math.max(0, Math.min(size - view, player.y - half));
        return { view, cell, startX, startY };
    }

    function draw() {
        const { view, cell, startX, startY } = viewInfo();
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = "#10151b";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        const showHint = Date.now() < hintUntil;
        const hintSet = new Set(showHint ? hintPath.map(p => p.x + "," + p.y) : []);

        for (let y = startY; y < Math.min(size, startY + view); y++) {
            for (let x = startX; x < Math.min(size, startX + view); x++) {
                const c = grid[y][x];
                const px = (x - startX) * cell, py = (y - startY) * cell;

                ctx.fillStyle = hintSet.has(x + "," + y) ? "#3a3520"
                    : c.visited ? "#263242" : "#202a36";
                ctx.fillRect(px, py, cell, cell);

                if (c.visited) {
                    ctx.fillStyle = "rgba(117,185,255,.35)";
                    ctx.beginPath();
                    ctx.arc(px + cell / 2, py + cell / 2, cell * .08, 0, Math.PI * 2);
                    ctx.fill();
                }

                ctx.strokeStyle = "#8090a3";
                ctx.lineWidth = Math.max(1, cell * .045);
                ctx.beginPath();
                if (c.w.n) { ctx.moveTo(px, py); ctx.lineTo(px + cell, py); }
                if (c.w.e) { ctx.moveTo(px + cell, py); ctx.lineTo(px + cell, py + cell); }
                if (c.w.s) { ctx.moveTo(px, py + cell); ctx.lineTo(px + cell, py + cell); }
                if (c.w.w) { ctx.moveTo(px, py); ctx.lineTo(px, py + cell); }
                ctx.stroke();
            }
        }

        if (exit.x >= startX && exit.x < startX + view &&
            exit.y >= startY && exit.y < startY + view) {
            const ex = (exit.x - startX) * cell, ey = (exit.y - startY) * cell;
            ctx.fillStyle = "#a8e063";
            ctx.fillRect(ex + cell * .25, ey + cell * .25, cell * .5, cell * .5);
        }

        ctx.fillStyle = "#75b9ff";
        ctx.beginPath();
        ctx.arc((anim.x - startX + .5) * cell, (anim.y - startY + .5) * cell,
            cell * .27, 0, Math.PI * 2);
        ctx.fill();

        if (paused) {
            ctx.fillStyle = "rgba(0,0,0,.55)";
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.fillStyle = "#fff";
            ctx.font = `bold ${canvas.width * .06}px system-ui`;
            ctx.textAlign = "center";
            ctx.fillText("PAUSED", canvas.width / 2, canvas.height / 2);
        }

        drawMini();
    }

    function drawMini() {
        const c = mini.width / size;
        mctx.fillStyle = "#11161d";
        mctx.fillRect(0, 0, mini.width, mini.height);

        for (const row of grid) for (const a of row) {
            if (!a.visited && !(Math.abs(a.x - player.x) <= 1 && Math.abs(a.y - player.y) <= 1)) continue;
            const x = a.x * c, y = a.y * c;
            mctx.fillStyle = a.visited ? "#263242" : "#1a222d";
            mctx.fillRect(x, y, c, c);
            mctx.strokeStyle = "#687486";
            mctx.lineWidth = 1;
            mctx.beginPath();
            if (a.w.n) { mctx.moveTo(x, y); mctx.lineTo(x + c, y); }
            if (a.w.e) { mctx.moveTo(x + c, y); mctx.lineTo(x + c, y + c); }
            if (a.w.s) { mctx.moveTo(x, y + c); mctx.lineTo(x + c, y + c); }
            if (a.w.w) { mctx.moveTo(x, y); mctx.lineTo(x, y + c); }
            mctx.stroke();
        }

        const distToExit = Math.abs(exit.x - player.x) + Math.abs(exit.y - player.y);
        if (distToExit <= 6 || won) {
            mctx.fillStyle = "#a8e063";
            mctx.fillRect(exit.x * c + c * .2, exit.y * c + c * .2, c * .6, c * .6);
        }

        mctx.fillStyle = "#75b9ff";
        mctx.beginPath();
        mctx.arc((player.x + .5) * c, (player.y + .5) * c, Math.max(2, c * .3), 0, Math.PI * 2);
        mctx.fill();
    }

    function animatePlayer() {
        cancelAnimationFrame(anim.raf);
        const step = () => {
            anim.x += (anim.tx - anim.x) * .35;
            anim.y += (anim.ty - anim.y) * .35;
            if (Math.abs(anim.tx - anim.x) < .01 && Math.abs(anim.ty - anim.y) < .01) {
                anim.x = anim.tx; anim.y = anim.ty;
            } else {
                anim.raf = requestAnimationFrame(step);
            }
            draw();
        };
        step();
    }

    function solve() {
        const q = [{ ...player }], prev = new Map();
        const key = p => p.x + "," + p.y;
        prev.set(key(player), null);
        while (q.length) {
            const cur = q.shift();
            if (cur.x === exit.x && cur.y === exit.y) break;
            const cell = grid[cur.y][cur.x];
            for (const d of dirs) {
                if (cell.w[d.w]) continue;
                const n = { x: cur.x + d.x, y: cur.y + d.y };
                if (!prev.has(key(n))) { prev.set(key(n), cur); q.push(n); }
            }
        }
        const path = [];
        let cur = { ...exit };
        while (cur) { path.push(cur); cur = prev.get(key(cur)); }
        return path.reverse();
    }

    function showHint() {
        if (!playing || paused) return;
        hintPath = solve().slice(0, 8);
        hintUntil = Date.now() + 2500;
        moves += 5;
        $("#moves").textContent = moves;
        $("#status").textContent = "Hint shown (+5 moves).";
        draw();
        setTimeout(draw, 2600);
    }

    function move(dx, dy) {
        if (!playing || paused || won) return;
        const c = grid[player.y][player.x];
        const d = dirs.find(v => v.x === dx && v.y === dy);
        if (!d || c.w[d.w]) return;

        player.x += dx; player.y += dy;
        grid[player.y][player.x].visited = true;
        moves++;
        $("#moves").textContent = moves;
        anim.tx = player.x; anim.ty = player.y;
        animatePlayer();

        if (player.x === exit.x && player.y === exit.y) {
            won = true; playing = false;
            clearInterval(interval);
            const bestKey = "maze-best-" + size;
            const best = Number(localStorage.getItem(bestKey) || Infinity);
            if (moves < best) localStorage.setItem(bestKey, moves);
            updateBest();
            $("#status").textContent =
                `You escaped in ${moves} moves with ${time} seconds left. Well done!`;
            draw();
        }
    }

    function tick() {
        if (!playing || paused) return;
        time = Math.max(0, Math.ceil((endAt - Date.now()) / 1000));
        $("#time").textContent = time;
        $("#time").classList.toggle("danger", time <= 15);
        if (time <= 0) {
            playing = false;
            clearInterval(interval);
            $("#status").textContent = "Time's up. Press Restart to try again.";
            draw();
        }
    }

    function start() {
        clearInterval(interval);
        size = Number($("#difficulty").value);
        generate();
        playing = true; paused = false; won = false;
        endAt = Date.now() + time * 1000;
        $("#status").textContent = "Find the green exit!";
        const p = $("#pause"); if (p) p.textContent = "Pause";
        interval = setInterval(tick, 250);
    }

    function togglePause() {
        if (!playing) return;
        paused = !paused;
        if (paused) {
            time = Math.max(0, Math.ceil((endAt - Date.now()) / 1000));
            $("#status").textContent = "Paused.";
        } else {
            endAt = Date.now() + time * 1000;
            $("#status").textContent = "Find the green exit!";
        }
        const p = $("#pause"); if (p) p.textContent = paused ? "Resume" : "Pause";
        draw();
    }

    $("#start").addEventListener("click", start);
    $("#restart").addEventListener("click", start);
    $("#pause")?.addEventListener("click", togglePause);
    $("#hint")?.addEventListener("click", showHint);
    $("#difficulty").addEventListener("change", () => {
        if (!playing) { size = Number($("#difficulty").value); generate(); }
    });

    const keys = {
        ArrowUp: [0, -1], w: [0, -1],
        ArrowDown: [0, 1], s: [0, 1],
        ArrowLeft: [-1, 0], a: [-1, 0],
        ArrowRight: [1, 0], d: [1, 0]
    };

    document.addEventListener("keydown", e => {
        if (["SELECT", "INPUT", "TEXTAREA"].includes(document.activeElement.tagName)) return;
        const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
        if (key === "p" || key === " ") { e.preventDefault(); togglePause(); return; }
        if (key === "h") { showHint(); return; }
        if (key === "r") { start(); return; }
        if (keys[key]) { e.preventDefault(); move(...keys[key]); }
    });

    document.querySelectorAll("[data-move]").forEach(b =>
        b.addEventListener("click", () => {
            const map = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
            move(...map[b.dataset.move]);
        })
    );

    let touchX = 0, touchY = 0;
    canvas.addEventListener("touchstart", e => {
        touchX = e.touches[0].clientX; touchY = e.touches[0].clientY;
    }, { passive: true });
    canvas.addEventListener("touchend", e => {
        const dx = e.changedTouches[0].clientX - touchX;
        const dy = e.changedTouches[0].clientY - touchY;
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
        if (Math.abs(dx) > Math.abs(dy)) move(Math.sign(dx), 0);
        else move(0, Math.sign(dy));
    }, { passive: true });

    generate();
    $("#status").textContent = "Press New maze to begin.";
})();