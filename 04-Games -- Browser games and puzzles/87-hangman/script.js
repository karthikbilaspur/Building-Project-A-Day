let words = [
      'javascript', 'computer', 'hangman', 'developer',
      'browser', 'keyboard', 'function', 'variable'
    ],
    word,
    guessed,
    wrong;

const stages = [
  '',
  ' O',
  ' O\n |',
  ' O\n/|',
  ' O\n/|\\',
  ' O\n/|\\\n/',
  ' O\n/|\\\n/ \\'
];

function reset() {
  word = words[Math.random() * words.length | 0];
  guessed = new Set();
  wrong = 0;
  draw();
}

function draw() {
  document.getElementById('man').textContent = stages[wrong];

  document.getElementById('word').textContent =
    word.split('')
        .map(ch => guessed.has(ch) ? ch : '_')
        .join(' ');

  let keys = document.getElementById('keys');
  keys.innerHTML = '';

  'abcdefghijklmnopqrstuvwxyz'.split('').forEach(ch => {
    let b = document.createElement('button');
    b.textContent = ch;
    b.disabled = guessed.has(ch);
    b.onclick = () => guess(ch);
    keys.appendChild(b);
  });

  let msg = document.getElementById('msg');

  if (word.split('').every(ch => guessed.has(ch))) {
    msg.textContent = 'You win!';
  } else if (wrong >= 6) {
    msg.textContent = 'Game over! Word: ' + word;
  } else {
    msg.textContent = 'Wrong: ' + wrong + '/6';
  }
}

function guess(ch) {
  guessed.add(ch);
  if (!word.includes(ch)) wrong++;
  draw();
}

document.getElementById('reset').onclick = reset;
reset();