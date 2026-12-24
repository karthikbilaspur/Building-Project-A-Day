// ============================================================
// Retro Snake Classic — script.js
// No external assets: canvas-drawn sprites + WebAudio beeps.
// ============================================================

const $ = (id) => document.getElementById(id);
const canvas = $('game-canvas');
const ctx = canvas.getContext('2d');

const GRID = 20;
const COLS = canvas.width / GRID;   // 20
const ROWS = canvas.height / GRID;  // 20
const LEVEL_UP_SCORE = 5;           // foods per level (was undefined!)
const GOLDEN_CHANCE = 0.18;
const GOLDEN_TIME = 6000;
const EFFECT_TIME = 8000;

const DIFFICULTY = {
    easy: { startSpeed: 180, minSpeed: 95, obstacleEvery: 14000 },
    normal: { startSpeed: 150, minSpeed: 70, obstacleEvery: 10000 },
    hard: { startSpeed: 115, minSpeed: 50, obstacleEvery: 7000 },
};

const POWER_UPS = [
    { type: 'shield', emoji: '🛡️', label: 'Shield' },
    { type: 'multiplier', emoji: '✖️', label: 'Double Points' },
    { type: 'slow', emoji: '🐌', label: 'Slow-Mo' },
];

const store = {
    get(key) {
        try { return localStorage.getItem(key); } catch { return null; }
    },
    set(key, value) {
        try { localStorage.setItem(key, value); } catch { /* ignore */ }
    },
};

// ---------- State ----------
let snake, direction, directionQueue, food, golden, powerUp, obstacles;
let score, foodsEaten, level, state; // 'ready' | 'running' | 'paused' | 'over'
let activeEffect = null;             // { type, label, emoji, expiresAt }
let loopId = null;
let lastObstacleAt = 0;
let muted = store.get('snakeMuted') === 'true';

// ---------- Sound ----------
let audioCtx = null;
function beep(frequency, duration = 0.1, type = 'square') {
    if (muted) return;
    try {
        audioCtx ??= new (window.AudioContext || window.webkitAudioContext)();
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = type;
        osc.frequency.value = frequency;
        gain.gain.setValueAtTime(0.06, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
        osc.connect(gain).connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + duration);
    } catch { /* no audio */ }
}

// ---------- Helpers ----------
const sameCell = (a, b) => a.x === b.x && a.y === b.y;

function freeCell() {
    const occupied = [...snake, ...obstacles, food, golden, powerUp].filter(Boolean);
    let cell;
    do {
        cell = {
            x: Math.floor(Math.random() * COLS),
            y: Math.floor(Math.random() * ROWS),
        };
    } while (occupied.some((o) => sameCell(o, cell)));
    return cell;
}

function highScoreKey() {
    return `snakeHighScore_${$('difficulty').value}`;
}
function getHighScore() {
    return Number(store.get(highScoreKey()) || 0);
}

function currentSpeed() {
    const settings = DIFFICULTY[$('difficulty').value];
    let speed = Math.max(
        settings.startSpeed * Math.pow(0.9, level - 1),
        settings.minSpeed
    );
    if (activeEffect?.type === 'slow') speed *= 1.7;
    return speed;
}

function updateInfo() {
    $('score').textContent = score;
    $('high-score').textContent = Math.max(getHighScore(), score);
    $('level').textContent = level;
    $('length').textContent = snake.length;
}

function updateEffectBar() {
    if (!activeEffect) {
        $('effect-bar').textContent = '';
        return;
    }
    const seconds = Math.max(Math.ceil((activeEffect.expiresAt - Date.now()) / 1000), 0);
    $('effect-bar').textContent =
        `${activeEffect.emoji} ${activeEffect.label} active — ${seconds}s`;
}

// ============================================================
// Setup / flow
// ============================================================

function initGame() {
    clearTimeout(loopId);
    score = 0;
    foodsEaten = 0;
    level = 1;
    snake = [
        { x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 },
    ];
    direction = { x: 1, y: 0 };
    directionQueue = [];
    obstacles = [];
    golden = null;
    powerUp = null;
    activeEffect = null;
    lastObstacleAt = Date.now();
    food = freeCell();
    state = 'ready';
    updateInfo();
    updateEffectBar();
    draw();
}

function startGame() {
    initGame();
    state = 'running';
    $('game-overlay').classList.add('hidden');
    $('pause-overlay').classList.add('hidden');
    $('pause-btn').innerHTML = '<i class="fas fa-pause"></i>';
    beep(523, 0.12);
    setTimeout(() => beep(784, 0.12), 110);
    scheduleLoop();
}

function scheduleLoop() {
    clearTimeout(loopId);
    loopId = setTimeout(gameLoop, currentSpeed());
}

function pauseGame() {
    if (state !== 'running') return;
    state = 'paused';
    clearTimeout(loopId);
    $('pause-overlay').classList.remove('hidden');
    $('pause-btn').innerHTML = '<i class="fas fa-play"></i>';
}

function resumeGame() {
    if (state !== 'paused') return;
    state = 'running';
    $('pause-overlay').classList.add('hidden');
    $('pause-btn').innerHTML = '<i class="fas fa-pause"></i>';
    scheduleLoop();
}

function endGame(reason) {
    state = 'over';
    clearTimeout(loopId);
    beep(196, 0.35, 'sawtooth');

    const isRecord = score > getHighScore();
    if (isRecord) store.set(highScoreKey(), String(score));

    $('overlay-title').textContent = '💀 GAME OVER';
    $('overlay-message').innerHTML =
        `${reason}<br><br>Score: ${score} · Level: ${level} · Length: ${snake.length}` +
        (isRecord ? '<br>🏆 New high score!' : `<br>Best: ${getHighScore()}`);
    $('start-btn').textContent = '↻ PLAY AGAIN';
    $('game-overlay').classList.remove('hidden');
    updateInfo();
}

// ============================================================
// Game loop
// ============================================================

function gameLoop() {
    if (state !== 'running') return;

    // Apply one queued turn per tick (prevents 180° suicide)
    if (directionQueue.length) {
        const next = directionQueue.shift();
        if (!(next.x === -direction.x && next.y === -direction.y)) {
            direction = next;
        }
    }

    let head = {
        x: snake[0].x + direction.x,
        y: snake[0].y + direction.y,
    };

    // Walls
    const wrap = $('wrap-walls').checked;
    if (wrap) {
        head.x = (head.x + COLS) % COLS;
        head.y = (head.y + ROWS) % ROWS;
    } else if (head.x < 0 || head.x >= COLS || head.y < 0 || head.y >= ROWS) {
        return crash('You hit the wall! 🧱');
    }

    // Self (tail cell frees up unless growing — check against body minus tail)
    const willGrow = sameCell(head, food) || (golden && sameCell(head, golden));
    const bodyToCheck = willGrow ? snake : snake.slice(0, -1);
    if (bodyToCheck.some((segment) => sameCell(segment, head))) {
        return crash('You bit yourself! 🌀');
    }

    // Obstacles
    if (obstacles.some((o) => sameCell(o, head))) {
        return crash('You crashed into a spike! 🔺');
    }

    snake.unshift(head);

    // Food
    if (sameCell(head, food)) {
        eat(1);
        food = freeCell();
        maybeSpawnGolden();
        maybeSpawnPowerUp();
    } else if (golden && sameCell(head, golden)) {
        eat(5);
        golden = null;
        beep(1046, 0.18);
    } else {
        snake.pop();
    }

    // Power-up pickup
    if (powerUp && sameCell(head, powerUp)) {
        activeEffect = { ...powerUp, expiresAt: Date.now() + EFFECT_TIME };
        powerUp = null;
        beep(880, 0.15);
        setTimeout(() => beep(1174, 0.15), 100);
    }

    // Expiries
    if (golden && Date.now() > golden.expiresAt) golden = null;
    if (activeEffect && Date.now() > activeEffect.expiresAt) activeEffect = null;

    // Obstacles over time
    const settings = DIFFICULTY[$('difficulty').value];
    if ($('obstacles-toggle').checked &&
        obstacles.length < 5 &&
        Date.now() - lastObstacleAt > settings.obstacleEvery) {
        // Never spawn right in front of the snake's head
        const cell = freeCell();
        const ahead = { x: head.x + direction.x * 2, y: head.y + direction.y * 2 };
        if (!sameCell(cell, ahead)) obstacles.push(cell);
        lastObstacleAt = Date.now();
    }

    updateInfo();
    updateEffectBar();
    draw();
    scheduleLoop();
}

function eat(points) {
    const multiplier = activeEffect?.type === 'multiplier' ? 2 : 1;
    score += points * multiplier;
    foodsEaten++;
    beep(660 + Math.min(foodsEaten, 20) * 15, 0.08);

    const newLevel = Math.floor(foodsEaten / LEVEL_UP_SCORE) + 1;
    if (newLevel > level) {
        level = newLevel;
        beep(784, 0.12);
        setTimeout(() => beep(1046, 0.16), 110);
        $('effect-bar').textContent = `⬆️ Level ${level}! Speed up!`;
    }
}

function crash(reason) {
    if (activeEffect?.type === 'shield') {
        activeEffect = null;
        beep(440, 0.2, 'triangle');
        $('effect-bar').textContent = '🛡️ Shield saved you!';
        // Bounce back: reverse direction so you don't crash again next tick
        direction = { x: -direction.x, y: -direction.y };
        directionQueue = [];
        draw();
        scheduleLoop();
        return;
    }
    endGame(reason);
}

function maybeSpawnGolden() {
    if (!golden && Math.random() < GOLDEN_CHANCE) {
        golden = { ...freeCell(), expiresAt: Date.now() + GOLDEN_TIME };
    }
}
function maybeSpawnPowerUp() {
    if (!powerUp && !activeEffect && Math.random() < 0.22) {
        const type = POWER_UPS[Math.floor(Math.random() * POWER_UPS.length)];
        powerUp = { ...freeCell(), ...type };
    }
}

// ============================================================
// Drawing
// ============================================================

function draw() {
    // Checkerboard grass
    for (let x = 0; x < COLS; x++) {
        for (let y = 0; y < ROWS; y++) {
            ctx.fillStyle = (x + y) % 2 === 0 ? '#12351c' : '#0d2a16';
            ctx.fillRect(x * GRID, y * GRID, GRID, GRID);
        }
    }

    const emoji = (text, cell, size = 17) => {
        ctx.font = `${size}px serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(text, cell.x * GRID + GRID / 2, cell.y * GRID + GRID / 2 + 1);
    };

    obstacles.forEach((o) => emoji('🔺', o));
    emoji('🍎', food);
    if (golden) {
        const blink = Math.floor(Date.now() / 250) % 2 === 0;
        if (blink || golden.expiresAt - Date.now() > 2000) emoji('⭐', golden, 19);
    }
    if (powerUp) emoji(powerUp.emoji, powerUp, 18);

    // Snake: rounded segments, gradient body, eyes on head
    snake.forEach((segment, index) => {
        const isHead = index === 0;
        const shrink = isHead ? 1 : Math.min(index * 0.25, 4);
        ctx.fillStyle = activeEffect?.type === 'shield'
            ? (isHead ? '#b7950b' : '#f1c40f')
            : (isHead ? '#27ae60' : `hsl(130, 65%, ${42 - Math.min(index, 20)}%)`);
        ctx.beginPath();
        ctx.roundRect(
            segment.x * GRID + shrink / 2,
            segment.y * GRID + shrink / 2,
            GRID - shrink,
            GRID - shrink,
            isHead ? 7 : 5
        );
        ctx.fill();
    });

    // Eyes look in travel direction
    const head = snake[0];
    const cx = head.x * GRID + GRID / 2 + direction.x * 3;
    const cy = head.y * GRID + GRID / 2 + direction.y * 3;
    const perpendicular = { x: direction.y, y: direction.x };
    [-4.5, 4.5].forEach((offset) => {
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(cx + perpendicular.x * offset, cy + perpendicular.y * offset, 3.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#111';
        ctx.beginPath();
        ctx.arc(
            cx + perpendicular.x * offset + direction.x * 1.5,
            cy + perpendicular.y * offset + direction.y * 1.5,
            1.8, 0, Math.PI * 2
        );
        ctx.fill();
    });
}

// ============================================================
// Controls
// ============================================================

const DIRECTIONS = {
    up: { x: 0, y: -1 },
    down: { x: 0, y: 1 },
    left: { x: -1, y: 0 },
    right: { x: 1, y: 0 },
};

function queueDirection(name) {
    if (state !== 'running') return;
    const next = DIRECTIONS[name];
    const last = directionQueue[directionQueue.length - 1] || direction;
    // Ignore same/opposite of last queued, cap queue at 3
    if (next.x === last.x && next.y === last.y) return;
    if (next.x === -last.x && next.y === -last.y) return;
    if (directionQueue.length < 3) directionQueue.push(next);
}

document.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    const keyMap = {
        arrowup: 'up', w: 'up',
        arrowdown: 'down', s: 'down',
        arrowleft: 'left', a: 'left',
        arrowright: 'right', d: 'right',
    };

    if (keyMap[key]) {
        event.preventDefault(); // stop page scrolling
        queueDirection(keyMap[key]);
    } else if (key === 'p' || key === ' ') {
        if (/BUTTON|SELECT|INPUT/.test(event.target.tagName)) return;
        event.preventDefault();
        if (state === 'running') pauseGame();
        else if (state === 'paused') resumeGame();
        else startGame();
    } else if (key === 'enter' && state !== 'running' && state !== 'paused') {
        startGame();
    }
});

document.querySelectorAll('.dpad button').forEach((button) => {
    button.addEventListener('pointerdown', (event) => {
        event.preventDefault();
        queueDirection(button.dataset.dir);
    });
});

// Swipe on canvas
let touchStart = null;
canvas.addEventListener('touchstart', (event) => {
    touchStart = { x: event.touches[0].clientX, y: event.touches[0].clientY };
}, { passive: true });
canvas.addEventListener('touchmove', (event) => {
    if (!touchStart) return;
    const dx = event.touches[0].clientX - touchStart.x;
    const dy = event.touches[0].clientY - touchStart.y;
    if (Math.hypot(dx, dy) < 24) return;
    queueDirection(Math.abs(dx) > Math.abs(dy)
        ? (dx > 0 ? 'right' : 'left')
        : (dy > 0 ? 'down' : 'up'));
    touchStart = { x: event.touches[0].clientX, y: event.touches[0].clientY };
}, { passive: true });

$('start-btn').addEventListener('click', startGame);
$('resume-btn').addEventListener('click', resumeGame);
$('pause-btn').addEventListener('click', () => {
    if (state === 'running') pauseGame();
    else if (state === 'paused') resumeGame();
});
$('reset-btn').addEventListener('click', () => {
    initGame();
    $('pause-overlay').classList.add('hidden');
    $('overlay-title').textContent = 'Retro Snake';
    $('overlay-message').textContent = 'Press START to play!';
    $('start-btn').textContent = '▶ START GAME';
    $('game-overlay').classList.remove('hidden');
});
$('difficulty').addEventListener('change', updateInfo);

function updateMuteButton() {
    $('mute-btn').innerHTML =
        `<i class="fas fa-volume-${muted ? 'mute' : 'up'}"></i>`;
}
$('mute-btn').addEventListener('click', () => {
    muted = !muted;
    store.set('snakeMuted', String(muted));
    updateMuteButton();
    if (!muted) beep(660, 0.1);
});

// Auto-pause when tab hidden
document.addEventListener('visibilitychange', () => {
    if (document.hidden) pauseGame();
});

// Init
$('current-year').textContent = new Date().getFullYear();
updateMuteButton();
initGame();