let c = document.getElementById('c'),
    x = c.getContext('2d'),
    nx = document.getElementById('next').getContext('2d'),
    W = 10, H = 20, S = 24,
    grid, piece, nextPiece,
    score, lines, level, over, paused,
    dropTimer, lastTime = 0, dropCounter = 0,
    best = +localStorage.getItem('tetris-best') || 0;

const $ = id => document.getElementById(id);

const SHAPES = [
  { s: [[1, 1, 1, 1]], color: '#22d3ee' },          // I
  { s: [[1, 1], [1, 1]], color: '#facc15' },        // O
  { s: [[0, 1, 0], [1, 1, 1]], color: '#a855f7' },  // T
  { s: [[1, 0, 0], [1, 1, 1]], color: '#3b82f6' },  // J
  { s: [[0, 0, 1], [1, 1, 1]], color: '#fb923c' },  // L
  { s: [[0, 1, 1], [1, 1, 0]], color: '#4ade80' },  // S
  { s: [[1, 1, 0], [0, 1, 1]], color: '#f87171' }   // Z
];

const POINTS = [0, 100, 300, 500, 800];

function randomPiece() {
  let t = SHAPES[Math.random() * SHAPES.length | 0];
  return {
    s: t.s.map(r => [...r]),
    color: t.color,
    x: 3,
    y: 0
  };
}

function reset() {
  grid = Array.from({ length: H }, () => Array(W).fill(null));
  score = lines = 0;
  level = 1;
  over = paused = false;
  dropCounter = 0;
  $('msg').textContent = '';
  nextPiece = randomPiece();
  spawn();
  updatePanel();
}

function spawn() {
  piece = nextPiece;
  piece.x = 3;
  piece.y = 0;
  nextPiece = randomPiece();
  drawNext();

  if (collide()) {
    over = true;
    if (score > best) {
      best = score;
      localStorage.setItem('tetris-best', best);
    }
    $('msg').textContent = 'Game Over! Score ' + score;
    updatePanel();
  }
}

function collide(px = piece.x, py = piece.y, s = piece.s) {
  return s.some((row, r) =>
    row.some((v, col) =>
      v && (px + col < 0 || px + col >= W || py + r >= H || grid[py + r]?.[px + col])
    )
  );
}

function merge() {
  piece.s.forEach((row, r) =>
    row.forEach((v, col) => {
      if (v) grid[piece.y + r][piece.x + col] = piece.color;
    })
  );

  let cleared = 0;
  grid = grid.filter(row => {
    if (row.every(Boolean)) {
      cleared++;
      return false;
    }
    return true;
  });

  while (grid.length < H) grid.unshift(Array(W).fill(null));

  if (cleared) {
    lines += cleared;
    score += POINTS[cleared] * level;
    level = Math.floor(lines / 10) + 1;
    if (cleared == 4) $('msg').textContent = 'TETRIS! 🎉';
    else if ($('msg').textContent == 'TETRIS! 🎉') $('msg').textContent = '';
  }

  score += 10;
  updatePanel();
  spawn();
}

function drop() {
  if (over || paused) return;
  if (!collide(piece.x, piece.y + 1)) piece.y++;
  else merge();
  dropCounter = 0;
}

function hardDrop() {
  if (over || paused) return;
  let dist = 0;
  while (!collide(piece.x, piece.y + 1)) {
    piece.y++;
    dist++;
  }
  score += dist * 2;
  merge();
  dropCounter = 0;
}

function rotate() {
  let r = piece.s[0].map((_, i) => piece.s.map(row => row[i]).reverse());

  for (let kick of [0, -1, 1, -2, 2]) {
    if (!collide(piece.x + kick, piece.y, r)) {
      piece.x += kick;
      piece.s = r;
      return;
    }
  }
}

function move(key) {
  if (key == 'KeyP') {
    if (!over) {
      paused = !paused;
      $('msg').textContent = paused ? 'Paused' : '';
    }
    return;
  }

  if (over || paused) return;

  if (key == 'ArrowLeft' && !collide(piece.x - 1)) piece.x--;
  if (key == 'ArrowRight' && !collide(piece.x + 1)) piece.x++;
  if (key == 'ArrowDown') {
    drop();
    score += 1;
    updatePanel();
  }
  if (key == 'ArrowUp' || key == 'KeyX') rotate();
  if (key == 'Space') hardDrop();
}

addEventListener('keydown', e => {
  if (['ArrowLeft', 'ArrowRight', 'ArrowDown', 'ArrowUp', 'Space'].includes(e.code)) {
    e.preventDefault();
  }
  move(e.code);
});

document.querySelectorAll('.touch button').forEach(b => {
  b.onclick = () => move(b.dataset.key);
});

function updatePanel() {
  $('score').textContent = score;
  $('best').textContent = Math.max(best, score);
  $('lines').textContent = lines;
  $('level').textContent = level;
}

function drawBlock(ctx, px, py, color, size = S, ghost = false) {
  ctx.globalAlpha = ghost ? 0.22 : 1;
  ctx.fillStyle = color;
  ctx.fillRect(px * size, py * size, size - 1, size - 1);
  ctx.globalAlpha = 1;

  if (!ghost) {
    ctx.fillStyle = 'rgba(255,255,255,.28)';
    ctx.fillRect(px * size, py * size, size - 1, 4);
  }
}

function drawNext() {
  nx.clearRect(0, 0, 96, 96);
  let s = nextPiece.s,
      ox = (4 - s[0].length) / 2,
      oy = (4 - s.length) / 2;

  s.forEach((row, r) =>
    row.forEach((v, col) => {
      if (v) drawBlock(nx, ox + col, oy + r, nextPiece.color);
    })
  );
}

function draw() {
  x.clearRect(0, 0, 240, 480);

  x.strokeStyle = 'rgba(148,163,184,.08)';
  for (let i = 1; i < W; i++) {
    x.beginPath(); x.moveTo(i * S, 0); x.lineTo(i * S, 480); x.stroke();
  }
  for (let i = 1; i < H; i++) {
    x.beginPath(); x.moveTo(0, i * S); x.lineTo(240, i * S); x.stroke();
  }

  grid.forEach((row, r) =>
    row.forEach((color, col) => {
      if (color) drawBlock(x, col, r, color);
    })
  );

  if (!over) {
    let ghostY = piece.y;
    while (!collide(piece.x, ghostY + 1)) ghostY++;

    piece.s.forEach((row, r) =>
      row.forEach((v, col) => {
        if (v) drawBlock(x, piece.x + col, ghostY + r, piece.color, S, true);
      })
    );

    piece.s.forEach((row, r) =>
      row.forEach((v, col) => {
        if (v) drawBlock(x, piece.x + col, piece.y + r, piece.color);
      })
    );
  }

  if (paused) {
    x.fillStyle = 'rgba(15,23,42,.7)';
    x.fillRect(0, 0, 240, 480);
    x.fillStyle = '#fff';
    x.font = 'bold 28px sans-serif';
    x.textAlign = 'center';
    x.fillText('PAUSED', 120, 245);
  }
}

function loop(time = 0) {
  let delta = time - lastTime;
  lastTime = time;

  if (!over && !paused) {
    dropCounter += delta;
    let interval = Math.max(80, 600 - (level - 1) * 55);
    if (dropCounter > interval) drop();
  }

  draw();
  requestAnimationFrame(loop);
}

$('reset').onclick = reset;
reset();
requestAnimationFrame(loop);