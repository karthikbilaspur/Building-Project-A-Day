let colors = ['green', 'red', 'yellow', 'blue'],
    seq = [],
    input = [],
    level = 0,
    board = document.getElementById('board'),
    msg = document.getElementById('msg');

colors.forEach((col, i) => {
  let b = document.createElement('button');
  b.className = 'pad';
  b.style.background = col;
  b.onclick = () => press(i, true);
  board.appendChild(b);
});

let pads = [...board.children];

function flash(i) {
  pads[i].classList.add('on');
  setTimeout(() => pads[i].classList.remove('on'), 350);
}

async function play() {
  msg.textContent = 'Watch... Level ' + level;

  for (let i of seq) {
    await new Promise(r => setTimeout(r, 500));
    flash(i);
  }

  msg.textContent = 'Your turn';
}

function next() {
  level++;
  seq.push(Math.random() * 4 | 0);
  input = [];
  play();
}

function press(i, user) {
  flash(i);

  if (!user || !seq.length) return;

  input.push(i);
  let k = input.length - 1;

  if (input[k] != seq[k]) {
    msg.textContent = 'Wrong! Game over at level ' + level;
    seq = [];
    level = 0;
    return;
  }

  if (input.length == seq.length) {
    setTimeout(next, 700);
  }
}

document.getElementById('start').onclick = () => {
  seq = [];
  level = 0;
  next();
};