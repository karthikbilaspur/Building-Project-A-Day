let boardArr, turn, sel, over, mustContinue;

const $ = id => document.getElementById(id);

function reset() {
  boardArr = Array(64).fill('');

  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 8; c++) {
      if ((r + c) % 2) boardArr[r * 8 + c] = 'b';
    }
  }

  for (let r = 5; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      if ((r + c) % 2) boardArr[r * 8 + c] = 'r';
    }
  }

  turn = 'r';
  sel = null;
  over = false;
  mustContinue = null;
  draw();
}

function isKing(v) {
  return v && v == v.toUpperCase();
}

function movesFor(i, capturesOnly = false) {
  let v = boardArr[i];
  if (!v) return [];

  let r = i / 8 | 0,
      c = i % 8,
      dir = v.toLowerCase() == 'r' ? -1 : 1,
      dirs = isKing(v) ? [-1, 1] : [dir],
      moves = [];

  for (let dr of dirs) {
    for (let dc of [-1, 1]) {
      let r1 = r + dr, c1 = c + dc,
          r2 = r + dr * 2, c2 = c + dc * 2;

      if (!capturesOnly && inBoard(r1, c1) && !boardArr[r1 * 8 + c1]) {
        moves.push({ to: r1 * 8 + c1, capture: null });
      }

      if (inBoard(r2, c2) && !boardArr[r2 * 8 + c2]) {
        let mid = r1 * 8 + c1;
        if (boardArr[mid] && boardArr[mid].toLowerCase() != v.toLowerCase()) {
          moves.push({ to: r2 * 8 + c2, capture: mid });
        }
      }
    }
  }

  return moves;
}

function inBoard(r, c) {
  return r >= 0 && r < 8 && c >= 0 && c < 8;
}

function allCaptures(player) {
  let result = [];

  boardArr.forEach((v, i) => {
    if (v && v.toLowerCase() == player) {
      if (movesFor(i, true).length) result.push(i);
    }
  });

  return result;
}

function hasAnyMove(player) {
  return boardArr.some((v, i) =>
    v && v.toLowerCase() == player && movesFor(i).length
  );
}

function draw() {
  let red = boardArr.filter(v => v.toLowerCase() == 'r').length,
      black = boardArr.filter(v => v.toLowerCase() == 'b').length;

  $('redCount').textContent = red;
  $('blackCount').textContent = black;

  if (!over) {
    $('msg').textContent =
      (turn == 'r' ? '🔴 Red' : '⚫ Black') + ' turn' +
      (mustContinue != null ? ' - jump again!' :
       allCaptures(turn).length ? ' - capture required!' : '');
  }

  let hints = sel != null ? legalMoves(sel) : [],
      must = mustContinue != null ? [mustContinue] : allCaptures(turn),
      board = $('board');

  board.innerHTML = '';

  boardArr.forEach((v, i) => {
    let b = document.createElement('button'),
        r = i / 8 | 0,
        c = i % 8,
        hint = hints.find(m => m.to == i);

    b.className = 'cell ' + ((r + c) % 2 ? 'dark' : 'light')
      + (v ? ' piece' : '')
      + (sel == i ? ' sel' : '')
      + (hint ? hint.capture != null ? ' hint capture-hint' : ' hint' : '')
      + (!over && must.includes(i) && sel == null ? ' must-move' : '');

    b.textContent =
      v == 'R' ? '👑' :
      v == 'B' ? '♛' :
      v == 'r' ? '🔴' :
      v == 'b' ? '⚫' : '';

    b.title = isKing(v) ? 'King' : '';
    b.onclick = () => click(i);
    board.appendChild(b);
  });
}

function legalMoves(i) {
  let captures = movesFor(i, true);

  if (mustContinue != null) {
    return i == mustContinue ? captures : [];
  }

  return allCaptures(turn).length ? captures : movesFor(i);
}

function click(i) {
  if (over) return;

  let v = boardArr[i];

  if (v && v.toLowerCase() == turn) {
    if (mustContinue != null && i != mustContinue) return;
    sel = sel == i && mustContinue == null ? null : i;
    draw();
    return;
  }

  if (sel == null || v) return;

  let move = legalMoves(sel).find(m => m.to == i);
  if (move) doMove(move);
}

function doMove({ to, capture }) {
  let wasKing = isKing(boardArr[sel]);

  boardArr[to] = boardArr[sel];
  boardArr[sel] = '';

  if (capture != null) boardArr[capture] = '';

  let r = to / 8 | 0,
      promoted = false;

  if (r == 0 && boardArr[to] == 'r') {
    boardArr[to] = 'R';
    promoted = true;
  }

  if (r == 7 && boardArr[to] == 'b') {
    boardArr[to] = 'B';
    promoted = true;
  }

  if (capture != null && !promoted && movesFor(to, true).length) {
    sel = to;
    mustContinue = to;
    draw();
    return;
  }

  sel = null;
  mustContinue = null;
  turn = turn == 'r' ? 'b' : 'r';

  let red = boardArr.some(v => v.toLowerCase() == 'r'),
      black = boardArr.some(v => v.toLowerCase() == 'b');

  if (!red || !black || !hasAnyMove(turn)) {
    over = true;
    let winner = !red || (turn == 'r' && red && black) ? '⚫ Black' : '🔴 Red';
    if (!hasAnyMove(turn) && red && black) {
      winner = turn == 'r' ? '⚫ Black' : '🔴 Red';
    }
    $('msg').textContent = winner + ' wins! 🎉';
  }

  draw();
}

$('reset').onclick = reset;
reset();