let c = document.getElementById('c'),
    x = c.getContext('2d'),
    paddle, ball, bricks, particles,
    score, lives, level, launched, over, paused,
    keys = {},
    best = +localStorage.getItem('breakout-best') || 0;

const $ = id => document.getElementById(id);
const COLORS = ['#f87171', '#fb923c', '#facc15', '#4ade80', '#38bdf8', '#a855f7'];

function reset() {
  score = 0;
  lives = 3;
  level = 1;
  over = paused = false;
  buildLevel();
  updatePanel();
}

function buildLevel() {
  paddle = 190;
  particles = [];
  bricks = [];

  let rows = Math.min(4 + level, 8);

  for (let r = 0; r < rows; r++) {
    for (let col = 0; col < 8; col++) {
      let hp = r < level - 1 ? 2 : 1;
      bricks.push({
        x: 15 + col * 57,
        y: 40 + r * 28,
        hp,
        maxHp: hp,
        color: COLORS[r % COLORS.length],
        alive: true
      });
    }
  }

  resetBall();
  $('msg').textContent = 'Level ' + level + ' - click / Space to launch';
}

function resetBall() {
  let speed = 3.4 + level * .35;
  ball = { x: 240, y: 482, dx: speed * .7, dy: -speed, speed };
  launched = false;
}

function updatePanel() {
  $('score').textContent = score;
  $('best').textContent = Math.max(best, score);
  $('lives').textContent = '❤️'.repeat(Math.max(0, lives)) || '0';
  $('level').textContent = level;
}

function launch() {
  if (over) return reset();
  if (!launched && !paused) {
    launched = true;
    $('msg').textContent = '';
  }
}

function setPaddle(clientX) {
  let rect = c.getBoundingClientRect(),
      scale = 480 / rect.width;
  paddle = (clientX - rect.left) * scale - 50;
}

c.onmousemove = e => setPaddle(e.clientX);
c.onclick = launch;

c.addEventListener('touchmove', e => {
  e.preventDefault();
  setPaddle(e.touches[0].clientX);
}, { passive: false });

c.addEventListener('touchstart', e => {
  setPaddle(e.touches[0].clientX);
  launch();
}, { passive: true });

addEventListener('keydown', e => {
  keys[e.key] = true;
  if (e.code == 'Space') {
    e.preventDefault();
    launch();
  }
  if (e.key.toLowerCase() == 'p' && !over) {
    paused = !paused;
    $('msg').textContent = paused ? 'Paused' : '';
  }
});

addEventListener('keyup', e => keys[e.key] = false);
$('reset').onclick = reset;

function burst(bx, by, color) {
  for (let i = 0; i < 14; i++) {
    particles.push({
      x: bx, y: by,
      dx: (Math.random() - .5) * 5,
      dy: (Math.random() - .5) * 5,
      life: 28,
      color
    });
  }
}

function loseLife() {
  lives--;
  updatePanel();

  if (lives <= 0) {
    over = true;
    if (score > best) {
      best = score;
      localStorage.setItem('breakout-best', best);
    }
    $('msg').textContent = 'Game Over! Score ' + score + ' - click to restart';
    updatePanel();
  } else {
    resetBall();
    $('msg').textContent = lives + (lives == 1 ? ' life' : ' lives') + ' left - click / Space to launch';
  }
}

function update() {
  if (keys.ArrowLeft) paddle -= 7;
  if (keys.ArrowRight) paddle += 7;
  paddle = Math.max(0, Math.min(380, paddle));

  particles = particles.filter(p => --p.life > 0);
  particles.forEach(p => {
    p.x += p.dx;
    p.y += p.dy;
    p.dy += .12;
  });

  if (!launched) {
    ball.x = paddle + 50;
    ball.y = 482;
    return;
  }

  ball.x += ball.dx;
  ball.y += ball.dy;

  if (ball.x < 8) { ball.x = 8; ball.dx = Math.abs(ball.dx); }
  if (ball.x > 472) { ball.x = 472; ball.dx = -Math.abs(ball.dx); }
  if (ball.y < 8) { ball.y = 8; ball.dy = Math.abs(ball.dy); }

  if (ball.dy > 0 && ball.y + 8 >= 495 && ball.y < 510 &&
      ball.x > paddle - 4 && ball.x < paddle + 104) {
    let hit = (ball.x - (paddle + 50)) / 50,
        angle = hit * Math.PI / 3;

    ball.speed = Math.min(ball.speed + .04, 8);
    ball.dx = ball.speed * Math.sin(angle);
    ball.dy = -ball.speed * Math.cos(angle);
    ball.y = 487;
  }

  if (ball.y > 528) return loseLife();

  for (let b of bricks) {
    if (!b.alive) continue;

    if (ball.x + 8 > b.x && ball.x - 8 < b.x + 50 &&
        ball.y + 8 > b.y && ball.y - 8 < b.y + 20) {

      let overlapX = Math.min(ball.x + 8 - b.x, b.x + 50 - (ball.x - 8)),
          overlapY = Math.min(ball.y + 8 - b.y, b.y + 20 - (ball.y - 8));

      if (overlapX < overlapY) ball.dx *= -1;
      else ball.dy *= -1;

      b.hp--;

      if (b.hp <= 0) {
        b.alive = false;
        score += b.maxHp * 50;
        burst(b.x + 25, b.y + 10, b.color);
      } else {
        score += 10;
      }

      updatePanel();
      break;
    }
  }

  if (bricks.every(b => !b.alive)) {
    level++;
    score += 250;
    updatePanel();
    buildLevel();
  }
}

function draw() {
  x.clearRect(0, 0, 480, 520);

  bricks.forEach(b => {
    if (!b.alive) return;
    x.globalAlpha = b.hp == b.maxHp ? 1 : .45;
    x.fillStyle = b.color;
    x.beginPath();
    x.roundRect(b.x, b.y, 50, 20, 5);
    x.fill();
    x.globalAlpha = 1;
    x.fillStyle = 'rgba(255,255,255,.3)';
    x.fillRect(b.x + 3, b.y + 3, 44, 4);
  });

  particles.forEach(p => {
    x.globalAlpha = p.life / 28;
    x.fillStyle = p.color;
    x.fillRect(p.x, p.y, 4, 4);
  });
  x.globalAlpha = 1;

  x.fillStyle = '#22d3ee';
  x.beginPath();
  x.roundRect(paddle, 495, 100, 12, 6);
  x.fill();

  x.beginPath();
  x.arc(ball.x, ball.y, 8, 0, 7);
  x.fillStyle = '#facc15';
  x.fill();
  x.fillStyle = 'rgba(255,255,255,.7)';
  x.beginPath();
  x.arc(ball.x - 2.5, ball.y - 2.5, 2.5, 0, 7);
  x.fill();

  if (paused || over) {
    x.fillStyle = 'rgba(15,23,42,.65)';
    x.fillRect(0, 0, 480, 520);
    x.fillStyle = '#fff';
    x.font = 'bold 34px sans-serif';
    x.textAlign = 'center';
    x.fillText(over ? 'GAME OVER' : 'PAUSED', 240, 265);
    x.font = '18px sans-serif';
    x.fillText(over ? 'Score ' + score + ' - click to restart' : 'Press P to resume', 240, 300);
  }
}

(function loop() {
  requestAnimationFrame(loop);
  if (!paused && !over) update();
  draw();
})();

reset();