const $ = (id) => document.getElementById(id);

const TEXTS = [
  'The quick brown fox jumps over the lazy dog while the sun rises over the quiet village.',
  'JavaScript powers the web with events functions arrays objects and asynchronous code every day.',
  'Practice makes progress and consistent effort beats motivation when learning to code daily.',
  'A good developer writes code that humans can read and machines can run without confusion.',
  'Small steps taken every single day will build skills that once seemed impossible to learn.',
  'The ocean breeze carried the sound of waves across the shore as the evening sky turned orange.',
  'Reading books opens doors to new ideas and helps the mind grow stronger with every page turned.',
  'Focus on one task at a time and finish it well before moving on to the next challenge ahead.',
];

let target = '';
let lastTextIndex = -1;
let startAt = null;
let endAt = null;
let timerId = null;
let finished = false;

const bestKey = () => `bestWpm-${$('timeSel').value}`;

function load() {
  let index;
  do {
    index = Math.floor(Math.random() * TEXTS.length);
  } while (index === lastTextIndex && TEXTS.length > 1); // never repeat back-to-back
  lastTextIndex = index;
  target = TEXTS[index];

  clearInterval(timerId);
  timerId = null;
  startAt = null;
  finished = false;

  $('input').value = '';
  $('input').disabled = false;
  $('result').textContent = '';
  $('timer').textContent = `${$('timeSel').value}s`;
  $('timer').className = 'timer';
  $('best').textContent = localStorage.getItem(bestKey()) || 0;
  updateLive('');
  render('');
  $('input').focus();
}

function render(value) {
  const box = $('text');
  box.innerHTML = '';
  [...target].forEach((char, i) => {
    const span = document.createElement('span');
    span.textContent = char;
    if (i < value.length) span.className = value[i] === char ? 'correct' : 'wrong';
    else if (i === value.length && !finished) span.className = 'current';
    box.appendChild(span);
  });
}

function stats(value) {
  const correct = [...value].filter((c, i) => c === target[i]).length;
  const elapsedMin = startAt ? (Date.now() - startAt) / 60000 : 0;
  const wpm = elapsedMin > 0.02 ? Math.round((correct / 5) / elapsedMin) : 0;
  const acc = value.length ? Math.round((correct / value.length) * 100) : 100;
  return { correct, wpm, acc };
}

function updateLive(value) {
  const { wpm, acc } = stats(value);
  $('live-wpm').textContent = wpm;
  $('live-acc').textContent = `${acc}%`;
}

function tick() {
  const left = Math.max(0, Math.ceil((endAt - Date.now()) / 1000)); // timestamp-based
  $('timer').textContent = `${left}s`;
  $('timer').classList.toggle('low', left <= 5);
  updateLive($('input').value);
  if (left <= 0) finish();
}

function finish() {
  if (finished) return; // runs exactly once
  finished = true;
  clearInterval(timerId);
  timerId = null;
  $('input').disabled = true;
  $('timer').textContent = '0s';

  const value = $('input').value;
  const { correct, wpm, acc } = stats(value);
  const grossWpm = startAt
    ? Math.round((value.length / 5) / ((Date.now() - startAt) / 60000)) || 0
    : 0;

  const prevBest = Number(localStorage.getItem(bestKey()) || 0);
  const best = Math.max(wpm, prevBest);
  localStorage.setItem(bestKey(), best);
  $('best').textContent = best;

  render(value);
  $('result').textContent =
    `WPM: ${wpm} (gross ${grossWpm}) | Accuracy: ${acc}% | Correct: ${correct}/${target.length} | Best (${$('timeSel').value}s): ${best}` +
    (wpm > prevBest && prevBest > 0 ? ' 🎉 New best!' : '');
}

$('input').addEventListener('input', (e) => {
  if (finished) return;
  let value = e.target.value;

  if (value.length > target.length) {
    value = value.slice(0, target.length);
    e.target.value = value;
  }

  if (!startAt && value.length > 0) {
    startAt = Date.now();
    endAt = startAt + Number($('timeSel').value) * 1000;
    timerId = setInterval(tick, 200);
  }

  render(value);
  updateLive(value);
  if (value.length >= target.length) finish();
});

// No paste-cheating
$('input').addEventListener('paste', (e) => e.preventDefault());
$('input').addEventListener('drop', (e) => e.preventDefault());

$('restart').addEventListener('click', load);
$('timeSel').addEventListener('change', load);

load();