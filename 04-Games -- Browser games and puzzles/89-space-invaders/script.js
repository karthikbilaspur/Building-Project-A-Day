let c = document.getElementById('c'),
    x = c.getContext('2d'),
    ship,
    bullets,
    aliens,
    keys = {},
    score,
    over;

function reset() {
  ship = 220;
  bullets = [];
  aliens = [];
  score = 0;
  over = false;

  for (let r = 0; r < 4; r++) {
    for (let col = 0; col < 8; col++) {
      aliens.push({ x: 40 + col * 50, y: 40 + r * 40 });
    }
  }
}

reset();

addEventListener('keydown', e => {
  keys[e.key] = true;

  if (e.code == 'Space') {
    e.preventDefault();
    bullets.push({ x: ship + 18, y: 470 });
  }
});

addEventListener('keyup', e => keys[e.key] = false);
document.getElementById('reset').onclick = reset;

let dir = 1,
    t = 0;

(function loop() {
  requestAnimationFrame(loop);

  x.clearRect(0, 0, 480, 520);
  x.fillStyle = '#fff';
  x.fillText('Score ' + score, 10, 20);

  if (keys.ArrowLeft) ship -= 5;
  if (keys.ArrowRight) ship += 5;
  ship = Math.max(0, Math.min(440, ship));

  x.fillStyle = 'cyan';
  x.fillRect(ship, 480, 40, 20);

  bullets = bullets.filter(b => b.y > 0);
  bullets.forEach(b => {
    b.y -= 7;
    x.fillStyle = 'yellow';
    x.fillRect(b.x, b.y, 4, 12);
  });

  if (++t % 40 == 0) {
    let edge = aliens.some(a => a.x < 10 || a.x > 440);

    if (edge) {
      dir *= -1;
      aliens.forEach(a => a.y += 15);
    } else {
      aliens.forEach(a => a.x += dir * 10);
    }
  }

  aliens = aliens.filter(a => {
    let hit = bullets.some(b =>
      b.x > a.x && b.x < a.x + 30 &&
      b.y > a.y && b.y < a.y + 25
    );

    if (hit) score += 10;
    return !hit;
  });

  aliens.forEach(a => {
    x.fillStyle = 'lime';
    x.fillRect(a.x, a.y, 30, 25);
  });

  if (!aliens.length) x.fillText('You Win!', 200, 260);
  if (aliens.some(a => a.y > 450)) x.fillText('Game Over', 200, 260);
})();