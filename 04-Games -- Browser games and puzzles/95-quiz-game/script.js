const BANK = [
  // [category, question, options, answerIndex]
  ['js', 'Which language runs in the browser?', ['Java', 'JavaScript', 'Python', 'C++'], 1],
  ['js', 'Which symbol starts a JS comment?', ['#', '//', '<!--', '**'], 1],
  ['js', 'Array method to add at the end?', ['pop', 'shift', 'push', 'slice'], 2],
  ['js', 'What does `typeof []` return?', ['array', 'object', 'list', 'undefined'], 1],
  ['js', 'Which keyword declares a constant?', ['var', 'let', 'const', 'static'], 2],
  ['js', 'Result of `2 + "2"` in JS?', ['4', '"22"', 'NaN', 'Error'], 1],
  ['js', 'Which method parses JSON?', ['JSON.parse()', 'JSON.toObject()', 'parseJSON()', 'JSON.read()'], 0],
  ['js', 'What does `===` check?', ['Value only', 'Type only', 'Value and type', 'Assignment'], 2],

  ['html', 'HTML stands for?', ['HyperText Markup Language', 'HighText Machine Language', 'Hyperlink Text Mode', 'None'], 0],
  ['html', 'CSS property for text color?', ['font-color', 'text-style', 'color', 'background'], 2],
  ['html', 'Which tag creates a link?', ['<link>', '<a>', '<href>', '<url>'], 1],
  ['html', 'CSS selector for an id?', ['.id', '#id', '*id', '@id'], 1],
  ['html', 'Which property makes a flex container?', ['display: flex', 'flex: 1', 'position: flex', 'layout: flex'], 0],
  ['html', 'Largest heading tag?', ['<h6>', '<head>', '<h1>', '<heading>'], 2],
  ['html', 'Attribute for image source?', ['href', 'link', 'src', 'path'], 2],

  ['gk', 'How many bits are in a byte?', ['4', '8', '16', '32'], 1],
  ['gk', 'CPU stands for?', ['Central Processing Unit', 'Computer Personal Unit', 'Central Program Utility', 'Core Processing Utility'], 0],
  ['gk', 'Which planet is the Red Planet?', ['Venus', 'Jupiter', 'Mars', 'Saturn'], 2],
  ['gk', 'Chemical symbol for gold?', ['Gd', 'Go', 'Au', 'Ag'], 2],
  ['gk', 'How many continents are there?', ['5', '6', '7', '8'], 2]
];

let qs, i, score, streak, bestStreak, correct, locked, timer, timeLeft;

const $ = id => document.getElementById(id);
const TIME = 15;

function shuffle(a) {
  return a.map(v => [Math.random(), v])
          .sort((x, y) => x[0] - y[0])
          .map(v => v[1]);
}

function reset() {
  let cat = $('category').value,
      pool = BANK.filter(q => cat == 'all' || q[0] == cat);

  qs = shuffle(pool).slice(0, 10).map(([c, q, opts, ans]) => {
    let shuffled = shuffle(opts.map((text, k) => ({ text, ok: k == ans })));
    return { q, opts: shuffled };
  });

  i = score = streak = bestStreak = correct = 0;
  show();
}

function show() {
  clearInterval(timer);
  locked = false;

  $('score').textContent = score;
  $('streak').textContent = streak;
  let best = localStorage.getItem('quiz-best');
  $('best').textContent = best ?? '-';
  $('fill').style.width = (i / qs.length * 100) + '%';

  if (i >= qs.length) return finish();

  $('progress').textContent = `Question ${i + 1}/${qs.length}`;
  $('q').textContent = qs[i].q;
  $('msg').textContent = '';
  $('msg').className = '';

  let box = $('options');
  box.innerHTML = '';

  qs[i].opts.forEach((opt, k) => {
    let b = document.createElement('button');
    b.className = 'option';
    b.innerHTML = `<span class="key">${k + 1}</span>`;
    b.append(opt.text);
    b.onclick = () => answer(k);
    box.appendChild(b);
  });

  startTimer();
}

function startTimer() {
  timeLeft = TIME;
  updateTimer();

  timer = setInterval(() => {
    timeLeft -= .1;
    updateTimer();
    if (timeLeft <= 0) answer(-1);
  }, 100);
}

function updateTimer() {
  $('timeFill').style.width = Math.max(0, timeLeft / TIME * 100) + '%';
  $('timeFill').className = timeLeft <= 5 ? 'low' : '';
}

function answer(k) {
  if (locked) return;
  locked = true;
  clearInterval(timer);

  let opts = qs[i].opts,
      buttons = [...$('options').children],
      ok = k >= 0 && opts[k].ok;

  buttons.forEach((b, j) => {
    b.disabled = true;
    if (opts[j].ok) b.classList.add('correct');
    else if (j == k) b.classList.add('wrong');
  });

  if (ok) {
    correct++;
    streak++;
    bestStreak = Math.max(bestStreak, streak);
    let points = 100 + Math.round(timeLeft) * 10 + (streak - 1) * 25;
    score += points;
    $('msg').textContent = `Correct! +${points} pts 🎉`;
    $('msg').className = 'correct';
  } else {
    streak = 0;
    $('msg').textContent = k == -1 ? "Time's up! ⏰" : 'Wrong! ❌';
    $('msg').className = 'wrong';
  }

  $('score').textContent = score;
  $('streak').textContent = streak;

  setTimeout(() => {
    i++;
    show();
  }, 1300);
}

function finish() {
  $('progress').textContent = 'Finished!';
  $('fill').style.width = '100%';
  $('timeFill').style.width = '0';
  $('options').innerHTML = '';

  let pct = Math.round(correct / qs.length * 100),
      emoji = pct == 100 ? '🏆' : pct >= 70 ? '🎉' : pct >= 40 ? '👍' : '💪',
      grade = pct == 100 ? 'Perfect!' : pct >= 70 ? 'Great job!' :
              pct >= 40 ? 'Good try!' : 'Keep practicing!';

  $('q').innerHTML = `<span class="result">${emoji}</span>`;
  $('msg').textContent =
    `${grade} ${correct}/${qs.length} correct (${pct}%) · Score ${score} · Best streak 🔥${bestStreak}`;
  $('msg').className = pct >= 40 ? 'correct' : 'wrong';

  let best = +(localStorage.getItem('quiz-best') || 0);
  if (score > best) {
    localStorage.setItem('quiz-best', score);
    $('msg').textContent += ' · New best!';
  }
  $('best').textContent = Math.max(best, score);
}

addEventListener('keydown', e => {
  let k = +e.key - 1;
  if (k >= 0 && k < 4 && i < qs.length) answer(k);
});

$('category').onchange = reset;
$('reset').onclick = reset;
reset();