const PROJECT_ID = "123";
const $ = (selector) => document.querySelector(selector);

const store = {
    get(key, fallback) {
        try {
            return JSON.parse(localStorage.getItem(PROJECT_ID + ":" + key)) ?? fallback;
        } catch {
            return fallback;
        }
    },
    set(key, value) {
        localStorage.setItem(PROJECT_ID + ":" + key, JSON.stringify(value));
    },
};

const say = (selector, text) => {
    const element = $(selector);
    if (element) element.textContent = text;
};

const canvas = $("#tetris");
const ctx = canvas.getContext("2d");
const nextCanvas = $("#next");
const nextCtx = nextCanvas.getContext("2d");

const COLS = 10;
const ROWS = 20;
const CELL = 30;
const LINE_POINTS = [0, 100, 300, 500, 800];

const SHAPES = [
    [[0, 0, 0, 0], [1, 1, 1, 1], [0, 0, 0, 0], [0, 0, 0, 0]], // I
    [[1, 1], [1, 1]],                             // O
    [[0, 1, 0], [1, 1, 1], [0, 0, 0]],                 // T
    [[0, 1, 1], [1, 1, 0], [0, 0, 0]],                 // S
    [[1, 1, 0], [0, 1, 1], [0, 0, 0]],                 // Z
    [[1, 0, 0], [1, 1, 1], [0, 0, 0]],                 // J
    [[0, 0, 1], [1, 1, 1], [0, 0, 0]],                 // L
];
const COLORS = ["#50d6bd", "#f4e16b", "#c59cff", "#5de0a5", "#ff7185", "#72b7ff", "#ffbd69"];

let grid, piece, nextId, bag;
let score, lines, level, best = store.get("best", 0);
let running = false, paused = false;
let dropCounter = 0, lastTime = 0, rafId = null;

/* ---------------- Pieces ---------------- */

// 7-bag: every set of 7 pieces contains each shape exactly once
function drawFromBag() {
    if (!bag.length) {
        bag = [0, 1, 2, 3, 4, 5, 6].sort(() => Math.random() - 0.5);
    }
    return bag.pop();
}

function spawn() {
    const id = nextId;
    nextId = drawFromBag();
    piece = {
        id,
        matrix: SHAPES[id].map((row) => [...row]),
        x: Math.floor((COLS - SHAPES[id][0].length) / 2),
        y: id === 0 ? -1 : 0,
    };
    drawNext();

    if (collides(piece.matrix, piece.x, piece.y)) {
        running = false;
        $("#pause").disabled = true;
        say("#status", `Game over — ${score} points, ${lines} lines. Press Start / Restart.`);
    }
}

function collides(matrix, px, py) {
    return matrix.some((row, y) =>
        row.some((value, x) => {
            if (!value) return false;
            const boardX = px + x;
            const boardY = py + y;
            return (
                boardX < 0 || boardX >= COLS || boardY >= ROWS ||
                (boardY >= 0 && grid[boardY][boardX])
            );
        })
    );
}

function rotate(matrix) {
    return matrix[0].map((_, i) => matrix.map((row) => row[i]).reverse());
}

function tryRotate() {
    const rotated = rotate(piece.matrix);
    // Simple wall kicks: try in place, then nudge left/right
    for (const offset of [0, -1, 1, -2, 2]) {
        if (!collides(rotated, piece.x + offset, piece.y)) {
            piece.matrix = rotated;
            piece.x += offset;
            return;
        }
    }
}

/* ---------------- Game flow ---------------- */

function lockPiece() {
    piece.matrix.forEach((row, y) =>
        row.forEach((value, x) => {
            if (value && piece.y + y >= 0) {
                grid[piece.y + y][piece.x + x] = piece.id + 1;
            }
        })
    );

    let cleared = 0;
    grid = grid.filter((row) => {
        if (row.every(Boolean)) { cleared++; return false; }
        return true;
    });
    while (grid.length < ROWS) grid.unshift(Array(COLS).fill(0));

    if (cleared) {
        lines += cleared;
        score += LINE_POINTS[cleared] * level;
        level = 1 + Math.floor(lines / 10);
        say("#status", cleared === 4 ? "Tetris! Four lines cleared. 🎉" : `${cleared} line${cleared > 1 ? "s" : ""} cleared.`);
    }

    updateStats();
    spawn();
}

function moveDown() {
    if (!collides(piece.matrix, piece.x, piece.y + 1)) {
        piece.y++;
    } else {
        lockPiece();
    }
    dropCounter = 0;
}

function hardDrop() {
    let distance = 0;
    while (!collides(piece.matrix, piece.x, piece.y + 1)) {
        piece.y++;
        distance++;
    }
    score += distance * 2;
    lockPiece();
    updateStats();
}

function updateStats() {
    if (score > best) {
        best = score;
        store.set("best", best);
    }
    say("#score", score);
    say("#lines", lines);
    say("#level", level);
    say("#best", best);
}

function frame(time = 0) {
    if (!running) return;
    const delta = time - lastTime;
    lastTime = time;

    if (!paused) {
        dropCounter += delta;
        const interval = Math.max(80, 650 - (level - 1) * 55);
        if (dropCounter > interval) moveDown();
        draw();
    }

    rafId = requestAnimationFrame(frame);
}

function start() {
    cancelAnimationFrame(rafId);
    grid = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
    bag = [];
    nextId = drawFromBag();
    score = 0;
    lines = 0;
    level = 1;
    running = true;
    paused = false;
    dropCounter = 0;
    lastTime = 0;

    $("#pause").disabled = false;
    say("#pause", "Pause");
    say("#status", "Game on!");
    spawn();
    updateStats();
    rafId = requestAnimationFrame(frame);
}

function togglePause() {
    if (!running) return;
    paused = !paused;
    say("#pause", paused ? "Resume" : "Pause");
    say("#status", paused ? "Paused." : "Game on!");
    if (paused) draw();
}

/* ---------------- Drawing ---------------- */

function drawCell(context, x, y, color, size = CELL) {
    context.fillStyle = color;
    context.fillRect(x * size + 1, y * size + 1, size - 2, size - 2);
    context.fillStyle = "rgba(255,255,255,.18)";
    context.fillRect(x * size + 1, y * size + 1, size - 2, 4);
}

function draw() {
    ctx.fillStyle = "#07101e";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    for (let y = 0; y < ROWS; y++) {
        for (let x = 0; x < COLS; x++) {
            if (grid[y][x]) {
                drawCell(ctx, x, y, COLORS[grid[y][x] - 1]);
            } else {
                ctx.strokeStyle = "#18253a";
                ctx.strokeRect(x * CELL, y * CELL, CELL, CELL);
            }
        }
    }

    if (!piece) return;

    // Ghost piece: where the piece will land
    let ghostY = piece.y;
    while (!collides(piece.matrix, piece.x, ghostY + 1)) ghostY++;
    if (ghostY !== piece.y) {
        ctx.strokeStyle = COLORS[piece.id];
        ctx.globalAlpha = 0.45;
        piece.matrix.forEach((row, y) =>
            row.forEach((value, x) => {
                if (value && ghostY + y >= 0) {
                    ctx.strokeRect((piece.x + x) * CELL + 2, (ghostY + y) * CELL + 2, CELL - 4, CELL - 4);
                }
            })
        );
        ctx.globalAlpha = 1;
    }

    piece.matrix.forEach((row, y) =>
        row.forEach((value, x) => {
            if (value && piece.y + y >= 0) {
                drawCell(ctx, piece.x + x, piece.y + y, COLORS[piece.id]);
            }
        })
    );

    if (paused) {
        ctx.fillStyle = "rgba(7,16,30,.72)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = "#eef3ff";
        ctx.font = "700 28px Arial";
        ctx.textAlign = "center";
        ctx.fillText("Paused", canvas.width / 2, canvas.height / 2);
        ctx.textAlign = "left";
    }
}

function drawNext() {
    nextCtx.fillStyle = "#07101e";
    nextCtx.fillRect(0, 0, nextCanvas.width, nextCanvas.height);

    const matrix = SHAPES[nextId];
    const size = 24;
    const offsetX = (nextCanvas.width - matrix[0].length * size) / 2 / size;
    const offsetY = (nextCanvas.height - matrix.length * size) / 2 / size;

    matrix.forEach((row, y) =>
        row.forEach((value, x) => {
            if (value) drawCell(nextCtx, x + offsetX, y + offsetY, COLORS[nextId], size);
        })
    );
}

/* ---------------- Controls ---------------- */

function act(action) {
    if (!running || paused || !piece) return;

    if (action === "left" && !collides(piece.matrix, piece.x - 1, piece.y)) piece.x--;
    if (action === "right" && !collides(piece.matrix, piece.x + 1, piece.y)) piece.x++;
    if (action === "rotate") tryRotate();
    if (action === "down") {
        if (!collides(piece.matrix, piece.x, piece.y + 1)) {
            piece.y++;
            score += 1;
            updateStats();
        } else {
            lockPiece();
        }
        dropCounter = 0;
    }
    if (action === "drop") hardDrop();

    draw();
}

document.addEventListener("keydown", (event) => {
    if (!running) return;

    const actions = {
        ArrowLeft: "left",
        ArrowRight: "right",
        ArrowDown: "down",
        ArrowUp: "rotate",
        x: "rotate",
        X: "rotate",
        " ": "drop",
    };

    if (event.key === "p" || event.key === "P") {
        togglePause();
        return;
    }

    const action = actions[event.key];
    if (action) {
        event.preventDefault();
        act(action);
    }
});

document.querySelectorAll("[data-action]").forEach((button) => {
    button.addEventListener("click", () => act(button.dataset.action));
});

$("#start").addEventListener("click", start);
$("#pause").addEventListener("click", togglePause);

/* ---------------- Initial screen ---------------- */

grid = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
bag = [];
nextId = drawFromBag();
score = 0;
lines = 0;
level = 1;
updateStats();
draw();
drawNext();

ctx.fillStyle = "#8b9cff";
ctx.font = "16px Arial";
ctx.textAlign = "center";
ctx.fillText("Press Start", canvas.width / 2, canvas.height / 2);
ctx.textAlign = "left";