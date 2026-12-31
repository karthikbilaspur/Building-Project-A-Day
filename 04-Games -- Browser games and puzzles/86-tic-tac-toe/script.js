let b = Array(9).fill(''),
    turn = 'X',
    over = false,
    board = document.getElementById('board'),
    msg = document.getElementById('msg');

function draw() {
  board.innerHTML = '';

  b.forEach((v, i) => {
    let btn = document.createElement('button');
    btn.className = 'cell';
    btn.textContent = v;
    btn.onclick = () => move(i);
    board.appendChild(btn);
  });
}

function win() {
  let w = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6]
  ];

  return w.some(a => a.every(i => b[i] == turn));
}

function move(i) {
  if (b[i] || over) return;

  b[i] = turn;

  if (win()) {
    msg.textContent = turn + ' wins!';
    over = true;
  } else if (b.every(Boolean)) {
    msg.textContent = 'Draw!';
    over = true;
  } else {
    turn = turn == 'X' ? 'O' : 'X';
    msg.textContent = turn + ' turn';
  }

  draw();
}

document.getElementById('reset').onclick = () => {
  b.fill('');
  turn = 'X';
  over = false;
  msg.textContent = 'X turn';
  draw();
};

draw();