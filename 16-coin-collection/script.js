const arena = document.getElementById('arena');
const character = document.getElementById('character');
const coin = document.getElementById('coin');
const obstacle = document.getElementById('obstacle');
const overlay = document.getElementById('overlay');
const overlayText = document.getElementById('overlay-text');
const startButton = document.getElementById('start-button');
const scoreEl = document.getElementById('score');
const timeEl = document.getElementById('time');
const highScoreEl = document.getElementById('high-score');
const message = document.getElementById('game-message');
document.getElementById('year').textContent = new Date().getFullYear();

const SIZE = 44;
const SPEED = 4;
let score = 0;
let timeLeft = 60;
let playing = false;
let invincibleUntil = 0;
let timerId = null;
let rafId = null;
let pos = { x: 0, y: 0 };
const keys = {};

let highScore = Number(localStorage.getItem('coin-collector-high') || 0);
highScoreEl.textContent = highScore;

function randomPos() {
  return {
    x: Math.random() * (arena.clientWidth - SIZE),
    y: Math.random() * (arena.clientHeight - SIZE)
  };
}

function place(el, p) {
  el.style.left = p.x + 'px';
  el.style.top = p.y + 'px';
}

function overlaps(a, b) {
  return a.x < b.x + SIZE && a.x + SIZE > b.x &&
         a.y < b.y + SIZE && a.y + SIZE > b.y;
}

let coinPos = randomPos();
let obstaclePos = randomPos();

function respawnCoin() {
  do { coinPos = randomPos(); } while (overlaps(coinPos, pos) || overlaps(coinPos, obstaclePos));
  place(coin, coinPos);
}

function respawnObstacle() {
  do { obstaclePos = randomPos(); } while (overlaps(obstaclePos, pos) || overlaps(obstaclePos, coinPos));
  place(obstacle, obstaclePos);
}

function updateScore() {
  scoreEl.textContent = score;
  if (score > highScore) {
    highScore = score;
    highScoreEl.textContent = highScore;
    localStorage.setItem('coin-collector-high', highScore);
  }
}

function loop() {
  if (!playing) return;

  if (keys.left) pos.x -= SPEED;
  if (keys.right) pos.x += SPEED;
  if (keys.up) pos.y -= SPEED;
  if (keys.down) pos.y += SPEED;

  pos.x = Math.max(0, Math.min(pos.x, arena.clientWidth - SIZE));
  pos.y = Math.max(0, Math.min(pos.y, arena.clientHeight - SIZE));
  place(character, pos);

  if (overlaps(pos, coinPos)) {
    score += 10;
    updateScore();
    message.textContent = '+10 Coin collected!';
    respawnCoin();
  }

  if (overlaps(pos, obstaclePos) && Date.now() > invincibleUntil) {
    score = Math.max(0, score - 5);
    updateScore();
    invincibleUntil = Date.now() + 1000;
    character.classList.add('hit');
    setTimeout(() => character.classList.remove('hit'), 1000);
    message.textContent = '-5 Hit the brick!';
    respawnObstacle();
  }

  rafId = requestAnimationFrame(loop);
}

function endGame() {
  playing = false;
  clearInterval(timerId);
  cancelAnimationFrame(rafId);
  overlayText.textContent = `Time up! Final score: ${score} | High score: ${highScore}`;
  startButton.textContent = 'Play Again';
  overlay.classList.remove('hidden');
}

function startGame() {
  score = 0;
  timeLeft = 60;
  updateScore();
  timeEl.textContent = timeLeft;
  message.textContent = '';

  pos = { x: arena.clientWidth / 2 - SIZE / 2, y: arena.clientHeight / 2 - SIZE / 2 };
  place(character, pos);
  respawnCoin();
  respawnObstacle();

  overlay.classList.add('hidden');
  playing = true;

  clearInterval(timerId);
  timerId = setInterval(() => {
    timeLeft--;
    timeEl.textContent = timeLeft;
    if (timeLeft <= 0) endGame();
  }, 1000);

  cancelAnimationFrame(rafId);
  loop();
}

startButton.addEventListener('click', startGame);

const keyMap = {
  ArrowLeft: 'left', a: 'left', A: 'left',
  ArrowRight: 'right', d: 'right', D: 'right',
  ArrowUp: 'up', w: 'up', W: 'up',
  ArrowDown: 'down', s: 'down', S: 'down'
};

document.addEventListener('keydown', (e) => {
  const dir = keyMap[e.key];
  if (!dir) return;
  if (playing) e.preventDefault();
  keys[dir] = true;
});
document.addEventListener('keyup', (e) => {
  const dir = keyMap[e.key];
  if (dir) keys[dir] = false;
});

document.querySelectorAll('.mobile-controls button').forEach((btn) => {
  const dir = btn.dataset.dir;
  btn.addEventListener('pointerdown', (e) => { e.preventDefault(); keys[dir] = true; });
  btn.addEventListener('pointerup', () => keys[dir] = false);
  btn.addEventListener('pointerleave', () => keys[dir] = false);
  btn.addEventListener('pointercancel', () => keys[dir] = false);
});

// Initial placement behind overlay
pos = { x: arena.clientWidth / 2 - SIZE / 2, y: arena.clientHeight / 2 - SIZE / 2 };
place(character, pos);
place(coin, coinPos);
place(obstacle, obstaclePos);

const url = encodeURIComponent(location.href);
const text = encodeURIComponent(document.title);
document.getElementById('share-facebook').href = `https://www.facebook.com/sharer/sharer.php?u=${url}`;
document.getElementById('share-x').href = `https://twitter.com/intent/tweet?url=${url}&text=${text}`;
document.getElementById('share-linkedin').href = `https://www.linkedin.com/sharing/share-offsite/?url=${url}`;
document.getElementById('share-whatsapp').href = `https://wa.me/?text=${text}%20${url}`;