const $ = (id) => document.getElementById(id);
const arena = $('arena'), character = $('character');
const coin = $('coin'), obstacle = $('obstacle');
const overlay = $('overlay'), overlayText = $('overlay-text');
const startButton = $('start-button');
const scoreEl = $('score'), timeEl = $('time');
const highScoreEl = $('high-score'), message = $('game-message');

const SIZE = 44;
const SPEED = 260;        // px per second (frame-rate independent)
const GAME_TIME = 60;

const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch {} },
};

let score = 0;
let playing = false, paused = false;
let endsAt = 0, pausedAt = 0, lastFrame = 0;
let invincibleUntil = 0;
let rafId = null;
let pos = { x: 0, y: 0 };
let coinPos = { x: 0, y: 0 }, obstaclePos = { x: 0, y: 0 };
const keys = {};
let muted = store.get('coin-collector-muted') === 'true';

let highScore = Number(store.get('coin-collector-high') || 0);
highScoreEl.textContent = highScore;

// ---------- Sound ----------
let audioCtx = null;
function tone(freq, dur = 0.09, type = 'sine', delay = 0) {
  if (muted) return;
  try {
    audioCtx ??= new (window.AudioContext || window.webkitAudioContext)();
    const t = audioCtx.currentTime + delay;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.07, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(gain).connect(audioCtx.destination);
    osc.start(t); osc.stop(t + dur);
  } catch {}
}
const coinSound = () => { tone(988, 0.08); tone(1319, 0.14, 'sine', 0.07); };
const hitSound = () => tone(160, 0.2, 'sawtooth');

// ---------- Helpers ----------
const clampPos = (p) => ({
  x: Math.max(0, Math.min(p.x, arena.clientWidth - SIZE)),
  y: Math.max(0, Math.min(p.y, arena.clientHeight - SIZE)),
});

function randomPos() {
  const pad = 6; // keep spawns off the walls
  return {
    x: pad + Math.random() * Math.max(0, arena.clientWidth - SIZE - pad * 2),
    y: pad + Math.random() * Math.max(0, arena.clientHeight - SIZE - pad * 2),
  };
}

function place(el, p) {
  el.style.left = p.x + 'px';
  el.style.top = p.y + 'px';
}

const overlaps = (a, b) =>
  a.x < b.x + SIZE && a.x + SIZE > b.x &&
  a.y < b.y + SIZE && a.y + SIZE > b.y;

function respawnCoin() {
  let tries = 0;
  do { coinPos = randomPos(); }
  while ((overlaps(coinPos, pos) || overlaps(coinPos, obstaclePos)) && ++tries < 50);
  place(coin, coinPos);
}

function respawnObstacle() {
  let tries = 0;
  do { obstaclePos = randomPos(); }
  while ((overlaps(obstaclePos, pos) || overlaps(obstaclePos, coinPos)) && ++tries < 50);
  place(obstacle, obstaclePos);
}

function popup(p, text, good) {
  const el = document.createElement('span');
  el.className = 'popup ' + (good ? 'good' : 'bad');
  el.textContent = text;
  el.style.left = p.x + SIZE / 2 + 'px';
  el.style.top = p.y + 'px';
  arena.append(el);
  el.addEventListener('animationend', () => el.remove());
  setTimeout(() => el.remove(), 900); // reduced-motion fallback
}

function updateScore() {
  scoreEl.textContent = score;
  if (score > highScore) {
    highScore = score;
    highScoreEl.textContent = highScore;
    store.set('coin-collector-high', String(highScore));
  }
}

const clearKeys = () => Object.keys(keys).forEach((k) => keys[k] = false);

// ---------- Game loop ----------
function loop(now) {
  if (!playing || paused) return;
  const dt = Math.min((now - lastFrame) / 1000, 0.05);
  lastFrame = now;

  // Timer from timestamp: no interval drift
  const timeLeft = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));
  timeEl.textContent = timeLeft;
  if (timeLeft <= 0) return endGame();

  // Normalized direction: diagonals aren't faster
  let dx = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
  let dy = (keys.down ? 1 : 0) - (keys.up ? 1 : 0);
  const len = Math.hypot(dx, dy);
  if (len) {
    pos.x += dx / len * SPEED * dt;
    pos.y += dy / len * SPEED * dt;
    pos = clampPos(pos);
    place(character, pos);
    if (dx) character.classList.toggle('facing-left', dx < 0);
  }
  character.classList.toggle('moving', !!len);

  if (overlaps(pos, coinPos)) {
    score += 10;
    updateScore();
    popup(coinPos, '+10', true);
    coinSound();
    message.textContent = '+10 Coin collected!';
    respawnCoin();
  }

  if (overlaps(pos, obstaclePos) && Date.now() > invincibleUntil) {
    score = Math.max(0, score - 5);
    updateScore();
    invincibleUntil = Date.now() + 1000;
    character.classList.add('hit');
    setTimeout(() => character.classList.remove('hit'), 1000);
    arena.classList.remove('shake');
    void arena.offsetWidth;
    arena.classList.add('shake');
    popup(pos, '-5', false);
    hitSound();
    try { navigator.vibrate?.(80); } catch {}
    message.textContent = '-5 Hit the brick!';
    respawnObstacle();
  }

  rafId = requestAnimationFrame(loop);
}

function endGame() {
  playing = false; paused = false;
  cancelAnimationFrame(rafId);
  clearKeys();
  character.classList.remove('moving');
  tone(784, 0.15); tone(1046, 0.25, 'sine', 0.14);
  overlayText.textContent =
    `Time up! Final score: ${score} | High score: ${highScore}` +
    (score >= highScore && score > 0 ? ' 🏆' : '');
  startButton.textContent = 'Play Again';
  overlay.classList.remove('hidden');
}

function startGame() {
  score = 0;
  updateScore();
  timeEl.textContent = GAME_TIME;
  message.textContent = '';
  clearKeys();

  pos = { x: arena.clientWidth / 2 - SIZE / 2, y: arena.clientHeight / 2 - SIZE / 2 };
  place(character, pos);
  respawnCoin();
  respawnObstacle();

  overlay.classList.add('hidden');
  playing = true; paused = false;
  endsAt = Date.now() + GAME_TIME * 1000;
  lastFrame = performance.now();
  cancelAnimationFrame(rafId);
  rafId = requestAnimationFrame(loop);
}

function togglePause() {
  if (!playing) return;
  if (!paused) {
    paused = true;
    pausedAt = Date.now();
    cancelAnimationFrame(rafId);
    clearKeys();
    overlayText.textContent = 'Paused';
    startButton.textContent = 'Resume';
    overlay.classList.remove('hidden');
  } else {
    paused = false;
    endsAt += Date.now() - pausedAt; // freeze the clock too
    overlay.classList.add('hidden');
    lastFrame = performance.now();
    rafId = requestAnimationFrame(loop);
  }
}

startButton.addEventListener('click', () => paused ? togglePause() : startGame());

// ---------- Controls ----------
const keyMap = {
  ArrowLeft: 'left', a: 'left', A: 'left',
  ArrowRight: 'right', d: 'right', D: 'right',
  ArrowUp: 'up', w: 'up', W: 'up',
  ArrowDown: 'down', s: 'down', S: 'down',
};

document.addEventListener('keydown', (e) => {
  if (e.key.toLowerCase() === 'p') { togglePause(); return; }
  const dir = keyMap[e.key];
  if (!dir) return;
  if (playing) e.preventDefault();
  keys[dir] = true;
});
document.addEventListener('keyup', (e) => {
  const dir = keyMap[e.key];
  if (dir) keys[dir] = false;
});

// No stuck keys after alt-tab / interrupted touch
window.addEventListener('blur', clearKeys);
document.addEventListener('visibilitychange', () => {
  if (document.hidden && playing && !paused) togglePause();
});

document.querySelectorAll('.mobile-controls button').forEach((btn) => {
  const dir = btn.dataset.dir;
  btn.addEventListener('pointerdown', (e) => { e.preventDefault(); keys[dir] = true; });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) =>
    btn.addEventListener(ev, () => keys[dir] = false));
});

// Keep everything inside if the window shrinks mid-game
window.addEventListener('resize', () => {
  pos = clampPos(pos); place(character, pos);
  coinPos = clampPos(coinPos); place(coin, coinPos);
  obstaclePos = clampPos(obstaclePos); place(obstacle, obstaclePos);
});

// ---------- Mute ----------
function updateMuteButton() {
  $('mute-button').textContent = muted ? '🔇' : '🔊';
}
$('mute-button').addEventListener('click', () => {
  muted = !muted;
  store.set('coin-collector-muted', String(muted));
  updateMuteButton();
  if (!muted) coinSound();
});
updateMuteButton();

// Initial placement behind overlay
pos = { x: arena.clientWidth / 2 - SIZE / 2, y: arena.clientHeight / 2 - SIZE / 2 };
coinPos = randomPos();
obstaclePos = randomPos();
place(character, pos);
place(coin, coinPos);
place(obstacle, obstaclePos);