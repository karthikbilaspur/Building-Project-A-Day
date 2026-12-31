const PROJECT_ID = "101";
const $ = (s, root = document) => root.querySelector(s);
const store = {
    get(k, fallback) { try { return JSON.parse(localStorage.getItem(PROJECT_ID + ":" + k)) ?? fallback; } catch { return fallback; } },
    set(k, v) { try { localStorage.setItem(PROJECT_ID + ":" + k, JSON.stringify(v)); } catch {} }
};
const say = (selector, text) => { const el = $(selector); if (el) el.textContent = text; };

const canvas = $("#game"), ctx = canvas.getContext("2d");
const SIZE = 20, COLS = 30, ROWS = 21;
const DIRS = { up: { x: 0, y: -1 }, down: { x: 0, y: 1 }, left: { x: -1, y: 0 }, right: { x: 1, y: 0 } };

let snake, dir, queue, food, bonus, bonusTimer, obstacles = [], score;
let best = store.get("best", 0);
let loop = null, clock = null, seconds = 0;
let alive = false, paused = false, auto = false, eaten = 0;
let showPath = false, plannedPath = [], soundOn = store.get("sound", false);

say("#best", best);
paintSound();

/* ---------- Sound (Web Audio, no files) ---------- */
let audioCtx = null;
function beep(freq, dur = 0.08, type = "square") {
    if (!soundOn) return;
    try {
        audioCtx ??= new (window.AudioContext || window.webkitAudioContext)();
        const osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
        osc.type = type; osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.06, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
        osc.connect(gain).connect(audioCtx.destination);
        osc.start(); osc.stop(audioCtx.currentTime + dur);
    } catch {}
}
function paintSound() {
    const btn = $("#sound");
    btn.textContent = soundOn ? "🔊 Sound" : "🔇 Sound";
    btn.setAttribute("aria-pressed", String(soundOn));
}
$("#sound").onclick = () => { soundOn = !soundOn; store.set("sound", soundOn); paintSound(); beep(660); };

/* ---------- Board helpers ---------- */
const keyOf = p => p.x + "," + p.y;

function freeCell(body = snake) {
    const taken = new Set(body.map(keyOf));
    obstacles.forEach(p => taken.add(keyOf(p)));
    if (food) taken.add(keyOf(food));
    if (bonus) taken.add(keyOf(bonus));
    const free = [];
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++)
        if (!taken.has(x + "," + y)) free.push({ x, y });
    return free.length ? free[Math.floor(Math.random() * free.length)] : null;
}

function makeObstacles(count) {
    obstacles = [];
    for (let i = 0; i < count; i++) {
        /* Keep the spawn row clear so the snake never starts boxed in */
        let cell = freeCell();
        let guard = 0;
        while (cell && cell.y === 10 && cell.x < 14 && guard++ < 20) cell = freeCell();
        if (cell) obstacles.push(cell);
    }
}

const level = () => Math.floor(eaten / 5) + 1;
const speed = () => Math.max(45, +$("#speed").value - eaten * 2);

function restartLoop() {
    clearInterval(loop);
    loop = setInterval(tick, speed());
}

function fresh() {
    snake = [{ x: 8, y: 10 }, { x: 7, y: 10 }, { x: 6, y: 10 }];
    dir = DIRS.right; queue = [];
    food = { x: 20, y: 10 }; bonus = null; bonusTimer = 0;
    makeObstacles(+$("#obstacles").value);
    score = 0; eaten = 0; seconds = 0; plannedPath = [];
    alive = true; paused = false;
    say("#score", 0); say("#length", snake.length); say("#level", 1); say("#time", "0:00");
    say("#pause", "Pause");
    say("#status", auto ? "Autopilot is playing. Press Start to restart." : "Playing. Use arrow keys, WASD or swipe.");
    draw(); restartLoop();
    clearInterval(clock);
    clock = setInterval(() => {
        if (!alive || paused) return;
        seconds++;
        say("#time", Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0"));
    }, 1000);
    canvas.focus();
}

/* ---------- Drawing ---------- */
function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath(); ctx.fill();
}

function draw() {
    ctx.fillStyle = "#07101e";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#0d1830";
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++)
        if ((x + y) % 2 === 0) ctx.fillRect(x * SIZE, y * SIZE, SIZE, SIZE);

    /* AI planned path, under everything else */
    if (showPath && plannedPath.length) {
        ctx.fillStyle = "#50d6bd55";
        plannedPath.forEach(p => {
            ctx.beginPath();
            ctx.arc(p.x * SIZE + 10, p.y * SIZE + 10, 3.5, 0, Math.PI * 2);
            ctx.fill();
        });
    }

    ctx.fillStyle = "#3b4b6a";
    obstacles.forEach(p => roundRect(p.x * SIZE + 1, p.y * SIZE + 1, SIZE - 2, SIZE - 2, 4));

    if (food) {
        ctx.fillStyle = "#ff7185";
        ctx.beginPath();
        ctx.arc(food.x * SIZE + 10, food.y * SIZE + 10, 7, 0, Math.PI * 2);
        ctx.fill();
    }
    if (bonus) {
        ctx.fillStyle = bonusTimer < 20 && bonusTimer % 4 < 2 ? "#8a6a35" : "#ffbd69";
        ctx.beginPath();
        ctx.arc(bonus.x * SIZE + 10, bonus.y * SIZE + 10, 9, 0, Math.PI * 2);
        ctx.fill();
        /* Countdown ring: shrinks as the bonus expires */
        ctx.strokeStyle = "#ffbd69"; ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(bonus.x * SIZE + 10, bonus.y * SIZE + 10, 12,
            -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (bonusTimer / 60));
        ctx.stroke();
        ctx.fillStyle = "#10162a";
        ctx.font = "bold 11px Arial";
        ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText("★", bonus.x * SIZE + 10, bonus.y * SIZE + 11);
    }

    snake.forEach((p, i) => {
        const t = i / Math.max(1, snake.length - 1);
        ctx.fillStyle = i === 0 ? "#aab6ff" : `rgb(${80 + t * 40},${214 - t * 70},${189 - t * 40})`;
        roundRect(p.x * SIZE + 1.5, p.y * SIZE + 1.5, SIZE - 3, SIZE - 3, i === 0 ? 7 : 5);
    });

    if (snake.length) {
        const h = snake[0], ex = h.x * SIZE + 10 + dir.x * 4, ey = h.y * SIZE + 10 + dir.y * 4;
        ctx.fillStyle = "#10162a";
        [[-dir.y, dir.x], [dir.y, -dir.x]].forEach(([ox, oy]) => {
            ctx.beginPath(); ctx.arc(ex + ox * 4, ey + oy * 4, 2, 0, Math.PI * 2); ctx.fill();
        });
    }

    if (paused && alive) overlay("Paused", "Press Space to resume");
    if (!alive && snake) overlay("Game over", "Score " + score + ". Press Start to play again");
}
function overlay(title, sub) {
    ctx.fillStyle = "#0b1020cc";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#eef3ff"; ctx.textAlign = "center";
    ctx.font = "bold 34px Arial";
    ctx.fillText(title, canvas.width / 2, canvas.height / 2 - 8);
    ctx.fillStyle = "#9aa8c2"; ctx.font = "15px Arial";
    ctx.fillText(sub, canvas.width / 2, canvas.height / 2 + 24);
}

/* ---------- Autopilot: BFS with tail-safety check ---------- */
function bfsPath(body, start, goal) {
    const blocked = new Set(body.slice(0, -1).map(keyOf));
    obstacles.forEach(p => blocked.add(keyOf(p)));
    const prev = new Map([[keyOf(start), null]]);
    const queueBfs = [start];
    while (queueBfs.length) {
        const cur = queueBfs.shift();
        if (cur.x === goal.x && cur.y === goal.y) {
            const path = [];
            let node = cur;
            while (node) { path.unshift(node); node = prev.get(keyOf(node)); }
            return path.slice(1);
        }
        for (const d of Object.values(DIRS)) {
            const nx = cur.x + d.x, ny = cur.y + d.y, key = nx + "," + ny;
            if (nx < 0 || nx >= COLS || ny < 0 || ny >= ROWS) continue;
            if (blocked.has(key) || prev.has(key)) continue;
            prev.set(key, cur);
            queueBfs.push({ x: nx, y: ny });
        }
    }
    return null;
}
function floodCount(body, start) {
    const blocked = new Set(body.map(keyOf));
    obstacles.forEach(p => blocked.add(keyOf(p)));
    const seen = new Set([keyOf(start)]);
    const stack = [start];
    while (stack.length) {
        const cur = stack.pop();
        for (const d of Object.values(DIRS)) {
            const nx = cur.x + d.x, ny = cur.y + d.y, key = nx + "," + ny;
            if (nx < 0 || nx >= COLS || ny < 0 || ny >= ROWS) continue;
            if (blocked.has(key) || seen.has(key)) continue;
            seen.add(key); stack.push({ x: nx, y: ny });
        }
    }
    return seen.size;
}
function autopilotDir() {
    const head = snake[0], tail = snake[snake.length - 1];
    const target = bonus || food;
    const path = bfsPath(snake, head, target);
    if (path && path.length) {
        /* Simulate eating, then confirm the tail is still reachable */
        const sim = [...snake];
        path.forEach(step => { sim.unshift(step); sim.pop(); });
        sim.push({ ...sim[sim.length - 1] });
        if (bfsPath(sim, sim[0], sim[sim.length - 1])) {
            plannedPath = path;
            return stepDir(head, path[0]);
        }
    }
    const tailPath = bfsPath(snake, head, tail);
    if (tailPath && tailPath.length) {
        plannedPath = tailPath;
        return stepDir(head, tailPath[0]);
    }
    /* Last resort: move with the most open space */
    plannedPath = [];
    let bestDir = dir, bestSpace = -1;
    for (const d of Object.values(DIRS)) {
        if (d.x === -dir.x && d.y === -dir.y) continue;
        const nx = head.x + d.x, ny = head.y + d.y;
        if (nx < 0 || nx >= COLS || ny < 0 || ny >= ROWS) continue;
        if (snake.slice(0, -1).some(p => p.x === nx && p.y === ny)) continue;
        if (obstacles.some(p => p.x === nx && p.y === ny)) continue;
        const space = floodCount(snake, { x: nx, y: ny });
        if (space > bestSpace) { bestSpace = space; bestDir = d; }
    }
    return bestDir;
}
const stepDir = (from, to) => ({ x: Math.sign(to.x - from.x), y: Math.sign(to.y - from.y) });

function setDirection(d) {
    const last = queue.length ? queue[queue.length - 1] : dir;
    if ((d.x === -last.x && d.y === -last.y) || (d.x === last.x && d.y === last.y)) return;
    if (queue.length < 3) queue.push(d);
}

function tick() {
    if (!alive || paused) return;
    if (auto) dir = autopilotDir();
    else {
        if (queue.length) dir = queue.shift();
        if (showPath) autopilotDir(); /* preview only, does not steer */
    }

    let head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };
    if ($("#walls").value === "wrap") {
        head.x = (head.x + COLS) % COLS;
        head.y = (head.y + ROWS) % ROWS;
    } else if (head.x < 0 || head.x >= COLS || head.y < 0 || head.y >= ROWS) {
        return gameOver("You hit the wall.");
    }
    if (obstacles.some(p => p.x === head.x && p.y === head.y)) return gameOver("You hit an obstacle.");

    const eating = head.x === food.x && head.y === food.y;
    const eatingBonus = bonus && head.x === bonus.x && head.y === bonus.y;
    const bodyToCheck = eating || eatingBonus ? snake : snake.slice(0, -1);
    if (bodyToCheck.some(p => p.x === head.x && p.y === head.y)) return gameOver("You bit your own tail.");

    snake.unshift(head);

    if (eating || eatingBonus) {
        const before = level();
        eaten++;
        score += eatingBonus ? 50 : 10;
        beep(eatingBonus ? 880 : 520, eatingBonus ? 0.14 : 0.07);
        say("#score", score);
        say("#level", level());
        if (level() > before) say("#status", "Level " + level() + ". Speed up!");
        if (score > best) { best = score; store.set("best", best); say("#best", best); }
        if (eatingBonus) { bonus = null; say("#status", "Bonus collected, +50."); }
        if (eating) {
            food = freeCell();
            if (!food) return gameOver("You filled the whole board. You win!");
            if (!bonus && eaten % 5 === 0) { bonus = freeCell(); bonusTimer = 60; }
        }
        restartLoop();
    } else {
        snake.pop();
    }

    if (bonus && --bonusTimer <= 0) bonus = null;
    say("#length", snake.length);
    draw();
}

function gameOver(reason) {
    alive = false;
    clearInterval(loop); clearInterval(clock);
    beep(160, 0.3, "sawtooth");
    say("#status", reason + " Final score " + score + (score >= best && score > 0 ? ", a new best!" : "") + ". Press Start to try again.");
    draw();
}
function togglePause() {
    if (!alive) return;
    paused = !paused;
    say("#pause", paused ? "Resume" : "Pause");
    say("#status", paused ? "Paused." : "Playing.");
    draw();
}

/* Auto-pause when the tab or window loses focus */
document.addEventListener("visibilitychange", () => {
    if (document.hidden && alive && !paused) togglePause();
});
window.addEventListener("blur", () => {
    if (alive && !paused && !auto) togglePause();
});

document.addEventListener("keydown", e => {
    if (e.target.matches("select, input, textarea")) return;
    const map = {
        ArrowUp: "up", w: "up", W: "up", ArrowDown: "down", s: "down", S: "down",
        ArrowLeft: "left", a: "left", A: "left", ArrowRight: "right", d: "right", D: "right"
    };
    if (map[e.key]) { e.preventDefault(); if (!auto) setDirection(DIRS[map[e.key]]); }
    else if (e.code === "Space" || e.key === "p" || e.key === "P") { e.preventDefault(); alive ? togglePause() : fresh(); }
    else if (e.key === "Enter" && !alive) fresh();
});

document.querySelectorAll("[data-dir]").forEach(btn => {
    btn.addEventListener("click", () => { if (!auto) setDirection(DIRS[btn.dataset.dir]); });
});

let touchStart = null;
canvas.addEventListener("touchstart", e => {
    touchStart = { x: e.touches[0].clientX, y: e.touches[0].clientY };
}, { passive: true });
canvas.addEventListener("touchmove", e => {
    if (!touchStart || auto) return;
    e.preventDefault();
    const dx = e.touches[0].clientX - touchStart.x, dy = e.touches[0].clientY - touchStart.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
    setDirection(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? DIRS.right : DIRS.left) : (dy > 0 ? DIRS.down : DIRS.up));
    touchStart = { x: e.touches[0].clientX, y: e.touches[0].clientY };
}, { passive: false });

$("#start").onclick = fresh;
$("#pause").onclick = togglePause;
$("#speed").onchange = () => { if (alive) restartLoop(); };
$("#obstacles").onchange = () => say("#status", "Obstacles apply on the next Start.");
$("#auto").onclick = () => {
    auto = !auto;
    say("#auto", "🤖 Autopilot: " + (auto ? "on" : "off"));
    $("#auto").setAttribute("aria-pressed", String(auto));
    say("#status", auto ? "Autopilot on. It pathfinds to food and checks tail safety." : "Autopilot off. You are in control.");
};
$("#show-path").onclick = () => {
    showPath = !showPath;
    say("#show-path", "🧭 Show AI path: " + (showPath ? "on" : "off"));
    $("#show-path").setAttribute("aria-pressed", String(showPath));
    if (!showPath) plannedPath = [];
    draw();
};

snake = [{ x: 8, y: 10 }, { x: 7, y: 10 }, { x: 6, y: 10 }];
dir = DIRS.right; food = { x: 20, y: 10 }; score = 0;
draw();
say("#status", "Press Start to play.");
