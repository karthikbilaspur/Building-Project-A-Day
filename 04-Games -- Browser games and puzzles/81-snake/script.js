// ============================================================
// Retro Snake Classic — script.js
// No external assets: canvas sprites, emoji icons, WebAudio beeps.
// ============================================================

const $ = (id) => document.getElementById(id);
const canvas = $('game-canvas');
const ctx = canvas.getContext('2d');

const GRID = 20;
const COLS = canvas.width / GRID;
const ROWS = canvas.height / GRID;
const LEVEL_UP_SCORE = 5;
const GOLDEN_CHANCE = 0.18;
const GOLDEN_TIME = 6000;
const EFFECT_TIME = 8000;
const SHIELD_GRACE = 2000; // invincibility after shield save

const DIFFICULTY = {
  easy:   { startSpeed: 180, minSpeed: 95, obstacleEvery: 14000 },
  normal: { startSpeed: 150, minSpeed: 70, obstacleEvery: 10000 },
  hard:   { startSpeed: 115, minSpeed: 50, obstacleEvery: 7000 },
};

const POWER_UPS = [
  { type: 'shield',     emoji: '🛡', label: 'Shield' },
  { type: 'multiplier', emoji: '✖2', label: 'Double Points' },
  { type: 'slow',       emoji: '🐌', label: 'Slow-Mo' },
  { type: 'ghost',      emoji: '👻', label: 'Ghost' },
];

const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch {} },
};

// ---------- State ----------
let snake, direction, directionQueue, food, golden, powerUp, obstacles;
let score, foodsEaten, level, state; // ready | running | paused | over
let activeEffect = null;
let loopId = null, lastObstacleAt = 0, pausedAt = 0;
let invincibleUntil = 0;
let popups = []; // {x, y, text, color, bornAt}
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
  } catch {}
}

// ---------- Helpers ----------
const sameCell = (a, b) => a.x === b.x && a.y === b.y;
const manhattan = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
const isGhosting = () =>
  activeEffect?.type === 'ghost' || Date.now() < invincibleUntil;

// Picks from a real free-cell list: no infinite loop, null = board full
function freeCell() {
  const occupied = new Set(
    [...snake, ...obstacles, food, golden, powerUp]
      .filter(Boolean).map((c) => c.x + ',' + c.y)
  );
  const free = [];
  for (let x = 0; x < COLS; x++)
    for (let y = 0; y < ROWS; y++)
      if (!occupied.has(x + ',' + y)) free.push({ x, y });
  return free.length ? free[Math.floor(Math.random() * free.length)] : null;
}

const highScoreKey = () => `snakeHighScore_${$('difficulty').value}`;
const getHighScore = () => Number(store.get(highScoreKey()) || 0);

function currentSpeed() {
  const s = DIFFICULTY[$('difficulty').value];
  let speed = Math.max(s.startSpeed * Math.pow(0.9, level - 1), s.minSpeed);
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
  if (Date.now() < invincibleUntil) {
    $('effect-bar').textContent = '🛡 Shield grace — invincible!';
  } else if (!activeEffect) {
    $('effect-bar').textContent = '';
  } else {
    const seconds = Math.max(Math.ceil((activeEffect.expiresAt - Date.now()) / 1000), 0);
    $('effect-bar').textContent = `${activeEffect.emoji} ${activeEffect.label} active — ${seconds}s`;
  }
}

function addPopup(cell, text, color = '#a8e063') {
  popups.push({ x: cell.x, y: cell.y, text, color, bornAt: Date.now() });
}

function showLevelBanner() {
  const banner = $('level-banner');
  banner.textContent = `⬆ LEVEL ${level}`;
  banner.classList.remove('hidden');
  banner.style.animation = 'none';
  void banner.offsetWidth; // restart animation
  banner.style.animation = '';
  setTimeout(() => banner.classList.add('hidden'), 1400);
}

// ============================================================
// Setup / flow
// ============================================================

function initGame() {
  clearTimeout(loopId);
  score = 0; foodsEaten = 0; level = 1;
  snake = [{ x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 }];
  direction = { x: 1, y: 0 };
  directionQueue = [];
  obstacles = [];
  golden = null; powerUp = null; activeEffect = null;
  invincibleUntil = 0;
  popups = [];
  lastObstacleAt = Date.now();
  food = freeCell();
  state = 'ready';
  updateInfo();
  updateEffectBar();
}

function startGame() {
  initGame();
  state = 'running';
  $('game-overlay').classList.add('hidden');
  $('pause-overlay').classList.add('hidden');
  $('pause-btn').textContent = '⏸';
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
  pausedAt = Date.now();
  clearTimeout(loopId);
  $('pause-overlay').classList.remove('hidden');
  $('pause-btn').textContent = '▶';
}

function resumeGame() {
  if (state !== 'paused') return;
  // Shift every clock forward by the pause duration
  const shift = Date.now() - pausedAt;
  if (golden) golden.expiresAt += shift;
  if (activeEffect) activeEffect.expiresAt += shift;
  if (invincibleUntil) invincibleUntil += shift;
  lastObstacleAt += shift;
  popups.forEach((p) => p.bornAt += shift);

  state = 'running';
  $('pause-overlay').classList.add('hidden');
  $('pause-btn').textContent = '⏸';
  scheduleLoop();
}

function endGame(reason, won = false) {
  state = 'over';
  clearTimeout(loopId);
  beep(won ? 1046 : 196, 0.35, won ? 'square' : 'sawtooth');
  if (!won) {
    const wrap = $('canvas-wrap');
    wrap.classList.add('shake', 'flash');
    setTimeout(() => wrap.classList.remove('shake', 'flash'), 400);
    try { navigator.vibrate?.(120); } catch {}
  }

  const isRecord = score > getHighScore();
  if (isRecord) store.set(highScoreKey(), String(score));

  $('overlay-title').textContent = won ? '🏆 YOU WIN!' : '💀 GAME OVER';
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

  if (directionQueue.length) {
    const next = directionQueue.shift();
    if (!(next.x === -direction.x && next.y === -direction.y)) direction = next;
  }

  let head = { x: snake[0].x + direction.x, y: snake[0].y + direction.y };

  // Walls: wrap if enabled, or while ghosting / in shield grace
  if ($('wrap-walls').checked || isGhosting()) {
    head.x = (head.x + COLS) % COLS;
    head.y = (head.y + ROWS) % ROWS;
  } else if (head.x < 0 || head.x >= COLS || head.y < 0 || head.y >= ROWS) {
    return crash('You hit the wall! 🧱');
  }

  if (!isGhosting()) {
    const willGrow = sameCell(head, food) || (golden && sameCell(head, golden));
    const bodyToCheck = willGrow ? snake : snake.slice(0, -1);
    if (bodyToCheck.some((s) => sameCell(s, head))) return crash('You bit yourself! 🌀');
    if (obstacles.some((o) => sameCell(o, head))) return crash('You crashed into a spike! 🔺');
  }

  snake.unshift(head);

  if (food && sameCell(head, food)) {
    eat(1, head);
    food = freeCell();
    if (!food) return endGame('You filled the whole board!', true);
    maybeSpawnGolden();
    maybeSpawnPowerUp();
  } else if (golden && sameCell(head, golden)) {
    eat(5, head, '#f1c40f');
    golden = null;
    beep(1046, 0.18);
  } else {
    snake.pop();
  }

  if (powerUp && sameCell(head, powerUp)) {
    activeEffect = { ...powerUp, expiresAt: Date.now() + EFFECT_TIME };
    addPopup(head, powerUp.emoji + ' ' + powerUp.label, '#75b9ff');
    powerUp = null;
    beep(880, 0.15);
    setTimeout(() => beep(1174, 0.15), 100);
  }

  if (golden && Date.now() > golden.expiresAt) golden = null;
  if (activeEffect && Date.now() > activeEffect.expiresAt) activeEffect = null;

  const settings = DIFFICULTY[$('difficulty').value];
  if ($('obstacles-toggle').checked && obstacles.length < 5 &&
      Date.now() - lastObstacleAt > settings.obstacleEvery) {
    // Keep obstacles at a fair distance from the head
    for (let tries = 0; tries < 12; tries++) {
      const cell = freeCell();
      if (!cell) break;
      if (manhattan(cell, head) >= 4 && (!food || manhattan(cell, food) >= 2)) {
        obstacles.push(cell);
        break;
      }
    }
    lastObstacleAt = Date.now();
  }

  updateInfo();
  updateEffectBar();
  scheduleLoop();
}

function eat(points, cell, color) {
  const multiplier = activeEffect?.type === 'multiplier' ? 2 : 1;
  const gained = points * multiplier;
  score += gained;
  foodsEaten++;
  addPopup(cell, '+' + gained, color);
  beep(660 + Math.min(foodsEaten, 20) * 15, 0.08);

  const newLevel = Math.floor(foodsEaten / LEVEL_UP_SCORE) + 1;
  if (newLevel > level) {
    level = newLevel;
    beep(784, 0.12);
    setTimeout(() => beep(1046, 0.16), 110);
    showLevelBanner();
  }
}

function crash(reason) {
  if (activeEffect?.type === 'shield') {
    activeEffect = null;
    invincibleUntil = Date.now() + SHIELD_GRACE;
    // Clear nearby spikes so the save isn't wasted instantly
    obstacles = obstacles.filter((o) => manhattan(o, snake[0]) > 2);
    beep(440, 0.2, 'triangle');
    addPopup(snake[0], '🛡 SAVED!', '#f1c40f');
    // Steer toward any safe direction instead of reversing into the neck
    const safe = Object.values(DIRECTIONS).find((d) => {
      const cell = { x: snake[0].x + d.x, y: snake[0].y + d.y };
      return cell.x >= 0 && cell.x < COLS && cell.y >= 0 && cell.y < ROWS &&
        !snake.some((s) => sameCell(s, cell)) &&
        !obstacles.some((o) => sameCell(o, cell));
    });
    if (safe) direction = safe;
    directionQueue = [];
    updateEffectBar();
    scheduleLoop();
    return;
  }
  endGame(reason);
}

function maybeSpawnGolden() {
  if (!golden && Math.random() < GOLDEN_CHANCE) {
    const cell = freeCell();
    if (cell) golden = { ...cell, expiresAt: Date.now() + GOLDEN_TIME };
  }
}
function maybeSpawnPowerUp() {
  if (!powerUp && !activeEffect && Math.random() < 0.22) {
    const cell = freeCell();
    if (!cell) return;
    const type = POWER_UPS[Math.floor(Math.random() * POWER_UPS.length)];
    powerUp = { ...cell, ...type };
  }
}

// ============================================================
// Drawing (rAF: pulse, tongue, popups animate between ticks)
// ============================================================

function draw(now) {
  for (let x = 0; x < COLS; x++)
    for (let y = 0; y < ROWS; y++) {
      ctx.fillStyle = (x + y) % 2 === 0 ? '#12351c' : '#0d2a16';
      ctx.fillRect(x * GRID, y * GRID, GRID, GRID);
    }

  const emoji = (text, cell, size = 17) => {
    ctx.font = `${size}px serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, cell.x * GRID + GRID / 2, cell.y * GRID + GRID / 2 + 1);
  };

  obstacles.forEach((o) => emoji('🔺', o));
  if (food) emoji('🍎', food, 17 + Math.sin(now / 220) * 2); // pulse
  if (golden) {
    const blink = Math.floor(now / 250) % 2 === 0;
    if (blink || golden.expiresAt - Date.now() > 2000) emoji('⭐', golden, 19);
  }
  if (powerUp) emoji(powerUp.emoji, powerUp, 18);

  const ghosting = isGhosting();
  const blinkOff = Date.now() < invincibleUntil && Math.floor(now / 120) % 2 === 0;

  snake.forEach((segment, index) => {
    const isHead = index === 0;
    const shrink = isHead ? 1 : Math.min(index * 0.25, 4);
    ctx.globalAlpha = ghosting ? (blinkOff ? 0.35 : 0.65) : 1;
    ctx.fillStyle = activeEffect?.type === 'shield'
      ? (isHead ? '#b7950b' : '#f1c40f')
      : activeEffect?.type === 'ghost'
        ? (isHead ? '#dfe6e9' : '#b2bec3')
        : (isHead ? '#27ae60' : `hsl(130, 65%, ${42 - Math.min(index, 20)}%)`);
    ctx.beginPath();
    ctx.roundRect(segment.x * GRID + shrink / 2, segment.y * GRID + shrink / 2,
      GRID - shrink, GRID - shrink, isHead ? 7 : 5);
    ctx.fill();
  });
  ctx.globalAlpha = 1;

  // Tongue flick
  const head = snake[0];
  const hx = head.x * GRID + GRID / 2, hy = head.y * GRID + GRID / 2;
  if (state === 'running' && Math.floor(now / 600) % 3 === 0) {
    ctx.strokeStyle = '#e74c3c';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(hx + direction.x * 9, hy + direction.y * 9);
    ctx.lineTo(hx + direction.x * 15, hy + direction.y * 15);
    ctx.stroke();
  }

  // Eyes
  const cx = hx + direction.x * 3, cy = hy + direction.y * 3;
  const perp = { x: direction.y, y: direction.x };
  [-4.5, 4.5].forEach((offset) => {
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(cx + perp.x * offset, cy + perp.y * offset, 3.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#111';
    ctx.beginPath();
    ctx.arc(cx + perp.x * offset + direction.x * 1.5,
            cy + perp.y * offset + direction.y * 1.5, 1.8, 0, Math.PI * 2);
    ctx.fill();
  });

  // Floating score popups
  popups = popups.filter((p) => Date.now() - p.bornAt < 800);
  popups.forEach((p) => {
    const t = (Date.now() - p.bornAt) / 800;
    ctx.globalAlpha = 1 - t;
    ctx.fillStyle = p.color;
    ctx.font = 'bold 13px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(p.text, p.x * GRID + GRID / 2, p.y * GRID - t * 26);
  });
  ctx.globalAlpha = 1;
}

function renderLoop(now) {
  if (snake) draw(now);
  requestAnimationFrame(renderLoop);
}

// ============================================================
// Controls
// ============================================================

const DIRECTIONS = {
  up: { x: 0, y: -1 }, down: { x: 0, y: 1 },
  left: { x: -1, y: 0 }, right: { x: 1, y: 0 },
};

function queueDirection(name) {
  if (state !== 'running') return;
  const next = DIRECTIONS[name];
  const last = directionQueue[directionQueue.length - 1] || direction;
  if (next.x === last.x && next.y === last.y) return;
  if (next.x === -last.x && next.y === -last.y) return;
  if (directionQueue.length < 3) directionQueue.push(next);
}

document.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  const keyMap = {
    arrowup: 'up', w: 'up', arrowdown: 'down', s: 'down',
    arrowleft: 'left', a: 'left', arrowright: 'right', d: 'right',
  };
  const inForm = /BUTTON|SELECT|INPUT/.test(event.target.tagName);

  if (keyMap[key]) {
    if (inForm && key.startsWith('arrow')) return; // let selects work
    event.preventDefault();
    queueDirection(keyMap[key]);
  } else if (key === 'p' || key === ' ') {
    if (inForm) return;
    event.preventDefault();
    if (state === 'running') pauseGame();
    else if (state === 'paused') resumeGame();
    else startGame();
  } else if (key === 'enter' && state !== 'running' && state !== 'paused' && !inForm) {
    startGame();
  }
});

document.querySelectorAll('.dpad button').forEach((button) => {
  button.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    queueDirection(button.dataset.dir);
  });
});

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
  $('pause-btn').textContent = '⏸';
  $('game-overlay').classList.remove('hidden');
});
$('difficulty').addEventListener('change', updateInfo);

function updateMuteButton() {
  $('mute-btn').textContent = muted ? '🔇' : '🔊';
}
$('mute-btn').addEventListener('click', () => {
  muted = !muted;
  store.set('snakeMuted', String(muted));
  updateMuteButton();
  if (!muted) beep(660, 0.1);
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden) pauseGame();
});

// Init
updateMuteButton();
initGame();
requestAnimationFrame(renderLoop);