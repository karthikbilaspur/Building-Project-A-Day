let c = document.getElementById('c'),
    x = c.getContext('2d'),
    N = 21,
    cell,
    maze, px, py,
    moves, startTime, timer, won,
    trail, hintPath;

const $ = id => document.getElementById(id);

function gen() {
  N = +$('difficulty').value;
  cell = 420 / N;

  maze = Array.from({ length: N }, () => Array(N).fill(1));

  let stack = [[1, 1]];
  maze[1][1] = 0;

  while (stack.length) {
    let [cx, cy] = stack[stack.length - 1],
        dirs = [[2, 0], [-2, 0], [0, 2], [0, -2]].filter(([dx, dy]) => {
          let nx = cx + dx, ny = cy + dy;
          return nx > 0 && ny > 0 && nx < N - 1 && ny < N - 1 && maze[ny][nx];
        });

    if (!dirs.length) {
      stack.pop();
      continue;
    }

    let [dx, dy] = dirs[Math.random() * dirs.length | 0];
    maze[cy + dy / 2][cx + dx / 2] = 0;
    maze[cy + dy][cx + dx] = 0;
    stack.push([cx + dx, cy + dy]);
  }

  px = py = 1;
  moves = 0;
  won = false;
  trail = new Set(['1,1']);
  hintPath = [];
  startTime = null;

  clearInterval(timer);
  $('time').textContent = '0.0s';
  $('moves').textContent = '0';
  $('msg').textContent = '';
  showBest();
  draw();
}

function bestKey() {
  return 'maze-best-' + N;
}

function showBest() {
  let best = localStorage.getItem(bestKey());
  $('best').textContent = best ? (+best).toFixed(1) + 's' : '-';
}

function startTimer() {
  if (startTime) return;
  startTime = Date.now();
  timer = setInterval(() => {
    $('time').textContent = ((Date.now() - startTime) / 1000).toFixed(1) + 's';
  }, 100);
}

function solve() {
  let queue = [[px, py]],
      prev = { [px + ',' + py]: null };

  while (queue.length) {
    let [cx, cy] = queue.shift();
    if (cx == N - 2 && cy == N - 2) break;

    for (let [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      let nx = cx + dx, ny = cy + dy, key = nx + ',' + ny;
      if (!maze[ny]?.[nx] && !(key in prev)) {
        prev[key] = cx + ',' + cy;
        queue.push([nx, ny]);
      }
    }
  }

  let path = [],
      key = (N - 2) + ',' + (N - 2);

  while (key) {
    path.push(key.split(',').map(Number));
    key = prev[key];
  }

  return path.reverse();
}

function draw() {
  x.clearRect(0, 0, 420, 420);

  for (let r = 0; r < N; r++) {
    for (let col = 0; col < N; col++) {
      x.fillStyle = maze[r][col] ? '#334155' :
                    trail.has(col + ',' + r) ? '#bae6fd' : '#f8fafc';
      x.fillRect(col * cell, r * cell, cell, cell);
    }
  }

  x.fillStyle = 'rgba(250,204,21,.75)';
  hintPath.forEach(([hx, hy]) => {
    x.beginPath();
    x.arc((hx + .5) * cell, (hy + .5) * cell, cell * .18, 0, 7);
    x.fill();
  });

  x.font = cell * .85 + 'px sans-serif';
  x.textBaseline = 'middle';
  x.fillText('🏁', (N - 2) * cell, (N - 1.5) * cell);
  x.fillText('🟢', px * cell, (py + .55) * cell);
}

function move(dx, dy) {
  if (won || maze[py + dy]?.[px + dx] !== 0) return;

  startTimer();
  px += dx;
  py += dy;
  moves++;
  trail.add(px + ',' + py);
  hintPath = [];
  $('moves').textContent = moves;

  if (px == N - 2 && py == N - 2) {
    won = true;
    clearInterval(timer);

    let time = (Date.now() - startTime) / 1000,
        best = localStorage.getItem(bestKey());

    $('time').textContent = time.toFixed(1) + 's';

    if (!best || time < +best) {
      localStorage.setItem(bestKey(), time);
      $('msg').textContent = `You escaped in ${time.toFixed(1)}s, ${moves} moves! New best! 🎉`;
    } else {
      $('msg').textContent = `You escaped in ${time.toFixed(1)}s, ${moves} moves! 🎉`;
    }

    showBest();
    hintPath = solveFromStart();
  }

  draw();
}

function solveFromStart() {
  let oldX = px, oldY = py;
  px = py = 1;
  let path = solve();
  px = oldX; py = oldY;
  return path;
}

addEventListener('keydown', e => {
  let k = e.key.toLowerCase(),
      dx = 0, dy = 0;

  if (e.key == 'ArrowUp' || k == 'w') dy = -1;
  if (e.key == 'ArrowDown' || k == 's') dy = 1;
  if (e.key == 'ArrowLeft' || k == 'a') dx = -1;
  if (e.key == 'ArrowRight' || k == 'd') dx = 1;

  if (dx || dy) {
    e.preventDefault();
    move(dx, dy);
  }
});

document.querySelectorAll('.touch button').forEach(b => {
  b.onclick = () => {
    let d = {
      up: [0, -1], down: [0, 1],
      left: [-1, 0], right: [1, 0]
    }[b.dataset.dir];
    move(...d);
  };
});

let touchStart = null;

c.addEventListener('touchstart', e => {
  touchStart = [e.touches[0].clientX, e.touches[0].clientY];
}, { passive: true });

c.addEventListener('touchend', e => {
  if (!touchStart) return;
  let dx = e.changedTouches[0].clientX - touchStart[0],
      dy = e.changedTouches[0].clientY - touchStart[1];

  if (Math.max(Math.abs(dx), Math.abs(dy)) > 24) {
    Math.abs(dx) > Math.abs(dy)
      ? move(Math.sign(dx), 0)
      : move(0, Math.sign(dy));
  }
  touchStart = null;
});

$('hint').onclick = () => {
  if (won) return;
  hintPath = solve().slice(1, 8);
  draw();
};

$('difficulty').onchange = gen;
$('reset').onclick = gen;
gen();