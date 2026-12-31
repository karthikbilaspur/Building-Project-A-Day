let N = 9,
    M = 10,
    mines,
    open,
    flag,
    over;

function reset() {
  mines = new Set();
  while (mines.size < M) {
    mines.add(Math.random() * 81 | 0);
  }
  open = new Set();
  flag = new Set();
  over = false;
  draw();
}

function neigh(i) {
  let r = i / N | 0,
      c = i % N,
      a = [];

  for (let dr = -1; dr < 2; dr++) {
    for (let dc = -1; dc < 2; dc++) {
      let nr = r + dr,
          nc = c + dc;

      if (nr >= 0 && nr < N && nc >= 0 && nc < N) {
        a.push(nr * N + nc);
      }
    }
  }

  return a;
}

function count(i) {
  return neigh(i).filter(j => mines.has(j)).length;
}

function reveal(i) {
  if (open.has(i) || flag.has(i)) return;

  open.add(i);

  if (count(i) == 0 && !mines.has(i)) {
    neigh(i).forEach(reveal);
  }
}

function draw() {
  let board = document.getElementById('board');
  board.innerHTML = '';

  for (let i = 0; i < 81; i++) {
    let b = document.createElement('button');
    b.className = 'cell small';
    b.textContent = flag.has(i) ? '🚩' :
                    open.has(i) ? (mines.has(i) ? '💣' : count(i) || '') : '';

    b.onclick = () => {
      if (over) return;

      if (mines.has(i)) {
        over = true;
        mines.forEach(m => open.add(m));
        document.getElementById('msg').textContent = 'Boom! Game over';
      } else {
        reveal(i);
        if (open.size == 71) {
          document.getElementById('msg').textContent = 'You win!';
        }
      }

      draw();
    };

    b.oncontextmenu = e => {
      e.preventDefault();
      flag.has(i) ? flag.delete(i) : flag.add(i);
      draw();
    };

    board.appendChild(b);
  }
}

document.getElementById('reset').onclick = reset;
reset();