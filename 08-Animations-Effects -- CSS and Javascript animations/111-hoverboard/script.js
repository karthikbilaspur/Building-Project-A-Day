const PROJECT_ID = "40";
const $ = id => document.getElementById(id);
const board = $("board");

const store = {
    get(k, fallback) {
        try { return JSON.parse(localStorage.getItem(PROJECT_ID + ":" + k)) ?? fallback; }
        catch { return fallback; }
    },
    set(k, v) {
        try { localStorage.setItem(PROJECT_ID + ":" + k, JSON.stringify(v)); } catch {}
    }
};

const PALETTES = {
    rainbow: ["#ff5d73", "#ffb84d", "#f5e663", "#58d6a5", "#58b8ff", "#a78bfa", "#f472d0"],
    sunset:  ["#ff6b6b", "#ff8e53", "#ffb84d", "#ffd93d", "#c084fc", "#f472b6"],
    ocean:   ["#22d3ee", "#38bdf8", "#60a5fa", "#818cf8", "#2dd4bf", "#a5f3fc"],
    neon:    ["#39ff14", "#00ffff", "#ff10f0", "#ffff00", "#ff3131", "#bc13fe"],
    mono:    ["#93c5fd", "#60a5fa", "#3b82f6", "#2563eb", "#1d4ed8", "#bfdbfe"]
};

let size = store.get("size", 18);
let fade = store.get("fade", 650);
let brush = store.get("brush", 0);          // radius in tiles
let paletteName = store.get("palette", "rainbow");
let mode = store.get("mode", "random");
let tiles = [];
let timers = new WeakMap();
let cycleIndex = 0;
let painted = 0;
let cursor = { x: 0, y: 0 };
let lastPaintedKey = null;

$("size").value = size;
$("fade").value = fade;
$("brush").value = brush;
$("palette").value = paletteName;
$("mode").value = mode;

/* ---------- Board ---------- */

function build() {
    board.replaceChildren();
    board.style.setProperty("--columns", size);
    timers = new WeakMap();
    tiles = [];

    const fragment = document.createDocumentFragment();
    for (let i = 0; i < size * size; i++) {
        const tile = document.createElement("div");
        tile.className = "tile";
        tile.dataset.x = i % size;
        tile.dataset.y = Math.floor(i / size);
        tiles.push(tile);
        fragment.append(tile);
    }
    board.append(fragment);
    cursor = { x: Math.min(cursor.x, size - 1), y: Math.min(cursor.y, size - 1) };
    updateLabels();
}

function updateLabels() {
    $("size-value").textContent = `${size} × ${size}`;
    $("fade-value").textContent = `${fade} ms`;
    $("brush-value").textContent = brush === 0 ? "1 tile" : `${brush * 2 + 1} × ${brush * 2 + 1}`;
    $("status").textContent = `${size * size} tiles · ${painted.toLocaleString()} painted`;
}

const tileAt = (x, y) =>
    (x < 0 || y < 0 || x >= size || y >= size) ? null : tiles[y * size + x];

function pickColour(x, y) {
    const palette = PALETTES[paletteName];
    if (mode === "cycle") return palette[cycleIndex++ % palette.length];
    if (mode === "position") {
        const ratio = (x + y) / Math.max(1, (size - 1) * 2);
        return palette[Math.min(palette.length - 1, Math.floor(ratio * palette.length))];
    }
    return palette[Math.floor(Math.random() * palette.length)];
}

function paintTile(tile, colour) {
    const previous = timers.get(tile);
    if (previous) clearTimeout(previous);

    tile.style.setProperty("--tile-color", colour);
    tile.classList.add("lit");
    painted++;

    timers.set(tile, setTimeout(() => {
        tile.classList.remove("lit");
        tile.style.removeProperty("--tile-color");
        timers.delete(tile);
    }, fade));
}

/* Paint a square brush centred on x,y, fading at the edges */
function paintAt(x, y) {
    const colour = pickColour(x, y);
    for (let dy = -brush; dy <= brush; dy++) {
        for (let dx = -brush; dx <= brush; dx++) {
            const tile = tileAt(x + dx, y + dy);
            if (tile) paintTile(tile, colour);
        }
    }
    updateLabels();
}

/* ---------- Pointer ---------- */

/* One delegated handler on the board instead of two listeners per
   tile, which at 30 x 30 meant 1800 listeners. Coordinates are
   converted to a tile, so touch drag works too: pointerenter does
   not fire on tiles you drag across with a finger down. */
function pointerTile(e) {
    const r = board.getBoundingClientRect();
    const x = Math.floor((e.clientX - r.left) / r.width * size);
    const y = Math.floor((e.clientY - r.top) / r.height * size);
    return (x < 0 || y < 0 || x >= size || y >= size) ? null : { x, y };
}

board.addEventListener("pointermove", e => {
    const point = pointerTile(e);
    if (!point) return;
    const key = point.x + "," + point.y;
    if (key === lastPaintedKey && e.pointerType === "mouse") return;
    lastPaintedKey = key;
    cursor = point;
    paintAt(point.x, point.y);
});
board.addEventListener("pointerdown", e => {
    const point = pointerTile(e);
    if (!point) return;
    lastPaintedKey = point.x + "," + point.y;
    cursor = point;
    paintAt(point.x, point.y);
});
board.addEventListener("pointerleave", () => { lastPaintedKey = null; });

/* ---------- Keyboard ---------- */

function showCursor() {
    tiles.forEach(t => t.classList.remove("cursor"));
    tileAt(cursor.x, cursor.y)?.classList.add("cursor");
}
board.addEventListener("focus", showCursor);
board.addEventListener("blur", () =>
    tiles.forEach(t => t.classList.remove("cursor")));

board.addEventListener("keydown", e => {
    const moves = {
        ArrowUp: [0, -1], ArrowDown: [0, 1],
        ArrowLeft: [-1, 0], ArrowRight: [1, 0]
    };
    if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        paintAt(cursor.x, cursor.y);
        return;
    }
    if (!(e.key in moves)) return;
    e.preventDefault();
    cursor.x = Math.min(size - 1, Math.max(0, cursor.x + moves[e.key][0]));
    cursor.y = Math.min(size - 1, Math.max(0, cursor.y + moves[e.key][1]));
    showCursor();
    paintAt(cursor.x, cursor.y);
});

/* ---------- Controls ---------- */

$("size").addEventListener("input", e => {
    size = +e.target.value;
    store.set("size", size);
    build();
});
$("fade").addEventListener("input", e => {
    fade = +e.target.value;
    store.set("fade", fade);
    updateLabels();
});
$("brush").addEventListener("input", e => {
    brush = +e.target.value;
    store.set("brush", brush);
    updateLabels();
});
$("palette").addEventListener("change", e => {
    paletteName = e.target.value;
    store.set("palette", paletteName);
});
$("mode").addEventListener("change", e => {
    mode = e.target.value;
    store.set("mode", mode);
});

$("clear").onclick = () => {
    tiles.forEach(tile => {
        const timer = timers.get(tile);
        if (timer) clearTimeout(timer);
        tile.classList.remove("lit");
        tile.style.removeProperty("--tile-color");
    });
    timers = new WeakMap();
};

/* Light a random scatter, staggered so it ripples */
$("burst").onclick = () => {
    const count = Math.round(size * size * 0.35);
    for (let i = 0; i < count; i++) {
        const x = Math.floor(Math.random() * size);
        const y = Math.floor(Math.random() * size);
        setTimeout(() => paintAt(x, y), Math.random() * 600);
    }
};

/* ---------- Theme ---------- */

let light = store.get("theme", "dark") === "light";
function applyTheme() {
    document.body.classList.toggle("light", light);
    $("theme").textContent = light ? "🌙 Dark" : "☀ Light";
    store.set("theme", light ? "light" : "dark");
}
$("theme").onclick = () => { light = !light; applyTheme(); };

applyTheme();
build();