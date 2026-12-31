let c = document.getElementById('c'),
    x = c.getContext('2d'),
    blocks,
    cur,
    dir,
    score,
    over;

function reset() {
  blocks = [{ x: 80, w: 200 }];
  cur = { x: 0, w: 200 };
  dir = 3;
  score = 0;
  over = false;
}

reset();

function drop() {
  if (over) return reset();

  let top = blocks[blocks.length - 1],
      l = Math.max(cur.x, top.x),
      r = Math.min(cur.x + cur.w, top.x + top.w);

  if (r <= l) {
    over = true;
    return;
  }

  cur = { x: l, w: r - l };
  blocks.push({ ...cur });
  score++;

  cur = { x: 0, w: cur.w };
  dir += dir > 0 ? 0.3 : -0.3;
}

addEventListener('keydown', e => {
  if (e.code == 'Space') {
    e.preventDefault();
    drop();
  }
});

c.onclick = drop;
document.getElementById('reset').onclick = reset;

(function loop() {
  x.clearRect(0, 0, 360, 520);
  x.fillStyle = '#fff';
  x.font = '20px sans-serif';
  x.fillText('Score: ' + score, 10, 25);

  blocks.forEach((b, i) => {
    x.fillStyle = `hsl(${i * 18}, 80%, 60%)`;
    x.fillRect(b.x, 480 - i * 28, b.w, 26);
  });

  if (!over) {
    cur.x += dir;
    if (cur.x < 0 || cur.x + cur.w > 360) dir *= -1;

    x.fillStyle = `hsl(${blocks.length * 18}, 80%, 60%)`;
    x.fillRect(cur.x, 480 - blocks.length * 28, cur.w, 26);
  } else {
    x.fillText('Game Over - click to restart', 60, 60);
  }

  requestAnimationFrame(loop);
})();