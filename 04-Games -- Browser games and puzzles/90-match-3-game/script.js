let icons = ['🍎', '🍋', '🍇', '🍓', '🫐', '🍊'],
    N = 8,
    grid,
    sel = null,
    score = 0,
    moves = 0,
    combo = 0,
    busy = false,
    best = +localStorage.getItem('match3-best') || 0;

const $ = id => document.getElementById(id);
const rnd = () => icons[Math.random() * icons.length | 0];
const wait = ms => new Promise(r => setTimeout(r, ms));

function reset() {
  grid = Array.from({ length: 64 }, rnd);
  score = moves = combo = 0;
  sel = null;
  busy = false;

  clearMatches(false);

  if (!hasMove()) return reset();
  draw();
}

function matches() {
  let s = new Set();

  for (let r = 0; r < N; r++) {
    for (let c = 0; c < N; c++) {
      let i = r * N + c;

      if (c < 6 && grid[i] && grid[i] == grid[i + 1] && grid[i] == grid[i + 2]) {
        [i, i + 1, i + 2].forEach(j => s.add(j));
      }

      if (r < 6 && grid[i] && grid[i] == grid[i + 8] && grid[i] == grid[i + 16]) {
        [i, i + 8, i + 16].forEach(j => s.add(j));
      }
    }
  }

  return s;
}

function clearMatches(count = true) {
  let m;

  while ((m = matches()).size) {
    if (count) {
      combo++;
      score += m.size * 10 * combo;
    }

    m.forEach(i => grid[i] = null);
    refill();
  }
}

async function clearMatchesAnimated() {
  let m;

  while ((m = matches()).size) {
    combo++;
    score += m.size * 10 * combo;

    draw(m);
    await wait(280);

    m.forEach(i => grid[i] = null);
    refill();
    draw();
    await wait(180);
  }

  if (combo > 1) showMsg(`Combo x${combo}!`);
  combo = 0;
}

function refill() {
  for (let c = 0; c < N; c++) {
    let col = [];

    for (let r = N - 1; r >= 0; r--) {
      if (grid[r * N + c]) col.push(grid[r * N + c]);
    }

    while (col.length < N) col.push(rnd());

    col.forEach((v, k) => grid[(N - 1 - k) * N + c] = v);
  }
}

function adjacent(a, b) {
  let ar = a / N | 0, ac = a % N,
      br = b / N | 0, bc = b % N;

  return Math.abs(ar - br) + Math.abs(ac - bc) == 1;
}

function hasMove() {
  for (let i = 0; i < 64; i++) {
    for (let j of [i + 1, i + 8]) {
      if (j < 64 && adjacent(i, j)) {
        [grid[i], grid[j]] = [grid[j], grid[i]];
        let ok = matches().size > 0;
        [grid[i], grid[j]] = [grid[j], grid[i]];
        if (ok) return [i, j];
      }
    }
  }
  return null;
}

function draw(clearing = new Set()) {
  if ($('score')) $('score').textContent = score;
  if ($('moves')) $('moves').textContent = moves;
  if ($('best')) $('best').textContent = Math.max(best, score);
  if ($('combo')) $('combo').textContent = combo > 1 ? 'x' + combo : '-';

  let board = $('board');
  board.innerHTML = '';

  grid.forEach((v, i) => {
    let b = document.createElement('button');
    b.className = 'cell'
      + (sel == i ? ' sel' : '')
      + (clearing.has(i) ? ' clearing' : '');
    b.textContent = v || '';
    b.onclick = () => click(i);
    board.appendChild(b);
  });
}

function showMsg(text) {
  if ($('msg')) $('msg').textContent = text;
}

async function click(i) {
  if (busy) return;

  if (sel == null) {
    sel = i;
    draw();
    return;
  }

  let a = sel;
  sel = null;

  if (a == i || !adjacent(a, i)) {
    sel = a == i ? null : i;
    draw();
    return;
  }

  busy = true;
  [grid[a], grid[i]] = [grid[i], grid[a]];
  draw();
  await wait(160);

  if (!matches().size) {
    [grid[a], grid[i]] = [grid[i], grid[a]];
    showMsg('No match!');
    draw();
  } else {
    moves++;
    showMsg('');
    await clearMatchesAnimated();

    if (!hasMove()) {
      showMsg('No moves left - shuffling...');
      await wait(700);
      do {
        grid.sort(() => Math.random() - 0.5);
        clearMatches(false);
      } while (!hasMove());
    }
  }

  if (score > best) {
    best = score;
    localStorage.setItem('match3-best', best);
  }

  busy = false;
  draw();
}

function hint() {
  if (busy) return;

  let move = hasMove();
  if (!move) return showMsg('No moves left!');

  sel = move[0];
  showMsg('Try swapping the highlighted fruit');
  draw();

  setTimeout(() => {
    document.querySelectorAll('.cell')[move[1]]?.classList.add('sel');
  }, 0);
}

$('reset').onclick = reset;
if ($('hint')) $('hint').onclick = hint;

reset();