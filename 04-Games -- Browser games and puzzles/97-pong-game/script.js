let c = document.getElementById('c'),
    x = c.getContext('2d'),
    py, ay, ball, ps, as, trail,
    serving, over, paused,
    keys = {};

const $ = id => document.getElementById(id);
const WIN = 7;

function twoPlayer() {
  return $('difficulty').value == '2p';
}

function reset() {
  py = ay = 160;
  ps = as = 0;
  over = paused = false;
  $('msg').textContent = 'Click / Space to serve';
  serve(Math.random() > .5 ? 1 : -1);
  updatePanel();
}

function serve(dir) {
  ball = { x: 320, y: 200, dx: 4.5 * dir, dy: (Math.random() * 4 - 2), speed: 4.5 };
  trail = [];
  serving = true;
}

function launch() {
  if (over) return reset();
  if (serving && !paused) {
    serving = false;
    $('msg').textContent = '';
  }
}

function updatePanel() {
  $('ps').textContent = ps;
  $('as').textContent = as;
}

function setPaddle(clientY) {
  let r = c.getBoundingClientRect(),
      scale = 400 / r.height;
  py = (clientY - r.top) * scale - 40;
}

c.onmousemove = e => setPaddle(e.clientY);
c.onclick = launch;

c.addEventListener('touchmove', e => {
  e.preventDefault();
  setPaddle(e.touches[0].clientY);
}, { passive: false });

c.addEventListener('touchstart', e => {
  setPaddle(e.touches[0].clientY);
  launch();
}, { passive: true });

addEventListener('keydown', e => {
  keys[e.key.toLowerCase()] = true;
  keys[e.key] = true;

  if (['ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) e.preventDefault();
  if (e.code == 'Space') launch();

  if (e.key.toLowerCase() == 'p' && !over) {
    paused = !paused;
    $('msg').textContent = paused ? 'Paused' : '';
  }
});

addEventListener('keyup', e => {
  keys[e.key.toLowerCase()] = false;
  keys[e.key] = false;
});

$('difficulty').onchange = reset;
$('reset').onclick = reset;

function bounce(paddleY, dir) {
  let hit = (ball.y - (paddleY + 40)) / 40,
      angle = hit * Math.PI / 3.2;

  ball.speed = Math.min(ball.speed + .35, 11);
  ball.dx = dir * ball.speed * Math.cos(angle);
  ball.dy = ball.speed * Math.sin(angle);
}

function point(player) {
  player == 'p' ? ps++ : as++;
  updatePanel();

  if (ps >= WIN || as >= WIN) {
    over = true;
    $('msg').textContent =
      (twoPlayer()
        ? (ps > as ? '🟦 Player 1 wins!' : '🟥 Player 2 wins!')
        : (ps > as ? 'You win! 🎉' : 'AI wins! 🤖')) +
      ' Click to play again';
    return;
  }

  $('msg').textContent =
    (twoPlayer()
      ? (player == 'p' ? 'Player 1 scores!' : 'Player 2 scores!')
      : (player == 'p' ? 'You score! 🎉' : 'AI scores!')) +
    ' Click / Space to serve';

  serve(player == 'p' ? 1 : -1);
}

function update() {
  if (keys.w) py -= 7;
  if (keys.s) py += 7;
  if (!twoPlayer()) {
    if (keys.ArrowUp) py -= 7;
    if (keys.ArrowDown) py += 7;
  }
  py = Math.max(0, Math.min(320, py));

  if (twoPlayer()) {
    if (keys.ArrowUp) ay -= 7;
    if (keys.ArrowDown) ay += 7;
  } else {
    let aiSpeed = +$('difficulty').value,
        target = ball.dx > 0 ? ball.y - 40 : 160,
        diff = target - ay;

    if (Math.abs(diff) > 6) {
      ay += Math.max(-aiSpeed, Math.min(aiSpeed, diff));
    }
  }
  ay = Math.max(0, Math.min(320, ay));

  if (serving) return;

  trail.push({ x: ball.x, y: ball.y });
  if (trail.length > 14) trail.shift();

  ball.x += ball.dx;
  ball.y += ball.dy;

  if (ball.y < 8) { ball.y = 8; ball.dy = Math.abs(ball.dy); }
  if (ball.y > 392) { ball.y = 392; ball.dy = -Math.abs(ball.dy); }

  if (ball.dx < 0 && ball.x - 8 <= 27 && ball.x > 10 &&
      ball.y > py - 6 && ball.y < py + 86) {
    ball.x = 35;
    bounce(py, 1);
  }

  if (ball.dx > 0 && ball.x + 8 >= 613 && ball.x < 630 &&
      ball.y > ay - 6 && ball.y < ay + 86) {
    ball.x = 605;
    bounce(ay, -1);
  }

  if (ball.x < -10) point('a');
  if (ball.x > 650) point('p');
}

function draw() {
  x.clearRect(0, 0, 640, 400);

  x.strokeStyle = 'rgba(148,163,184,.35)';
  x.lineWidth = 4;
  x.setLineDash([12, 14]);
  x.beginPath();
  x.moveTo(320, 0);
  x.lineTo(320, 400);
  x.stroke();
  x.setLineDash([]);

  x.strokeStyle = 'rgba(148,163,184,.18)';
  x.lineWidth = 3;
  x.beginPath();
  x.arc(320, 200, 55, 0, 7);
  x.stroke();

  x.fillStyle = 'rgba(248,250,252,.16)';
  x.font = 'bold 72px sans-serif';
  x.textAlign = 'center';
  x.fillText(ps, 255, 90);
  x.fillText(as, 385, 90);

  trail.forEach((t, i) => {
    x.globalAlpha = i / trail.length * .35;
    x.fillStyle = '#facc15';
    x.beginPath();
    x.arc(t.x, t.y, 8 * i / trail.length, 0, 7);
    x.fill();
  });
  x.globalAlpha = 1;

  x.fillStyle = '#38bdf8';
  x.beginPath();
  x.roundRect(15, py, 12, 80, 6);
  x.fill();

  x.fillStyle = '#f87171';
  x.beginPath();
  x.roundRect(613, ay, 12, 80, 6);
  x.fill();

  x.beginPath();
  x.arc(ball.x, ball.y, 8, 0, 7);
  x.fillStyle = '#facc15';
  x.fill();

  if (paused || over) {
    x.fillStyle = 'rgba(15,23,42,.65)';
    x.fillRect(0, 0, 640, 400);
    x.fillStyle = '#fff';
    x.font = 'bold 36px sans-serif';
    x.fillText(over ? ps + ' - ' + as : 'PAUSED', 320, 205);
    x.font = '18px sans-serif';
    x.fillText(over ? 'Click to play again' : 'Press P to resume', 320, 240);
  }
}

(function loop() {
  requestAnimationFrame(loop);
  if (!paused && !over) update();
  draw();
})();

reset();