let secret, tries, max, maxTries, low, high, over, history;

const $ = id => document.getElementById(id);

function reset() {
  [max, maxTries] = $('difficulty').value.split(',').map(Number);
  secret = 1 + (Math.random() * max | 0);
  tries = 0;
  low = 1;
  high = max;
  over = false;
  history = [];

  $('range').textContent = `Guess 1 to ${max}`;
  $('guess').min = 1;
  $('guess').max = max;
  $('guess').value = '';
  $('guess').disabled = false;
  $('check').disabled = false;
  $('msg').textContent = '';
  $('msg').className = '';
  $('history').innerHTML = '';
  $('marker').style.display = 'none';

  update();
  $('guess').focus();
}

function update() {
  $('tries').textContent = tries;
  $('left').textContent = maxTries - tries;
  $('lowLabel').textContent = low;
  $('highLabel').textContent = high;

  let best = localStorage.getItem('guess-best-' + max);
  $('best').textContent = best ? best + ' tries' : '-';
  $('score').textContent = localStorage.getItem('guess-score') || 0;

  $('fill').style.left = ((low - 1) / max * 100) + '%';
  $('fill').style.width = ((high - low + 1) / max * 100) + '%';
}

function heat(diff) {
  let ratio = diff / max;
  if (ratio <= .02) return ['🔥 Burning hot!', 'hot'];
  if (ratio <= .05) return ['♨️ Very hot', 'hot'];
  if (ratio <= .12) return ['🌤️ Warm', 'warm'];
  if (ratio <= .25) return ['❄️ Cold', 'cold'];
  return ['🧊 Freezing', 'cold'];
}

function invalid(text) {
  $('msg').textContent = text;
  $('msg').className = 'hot';
  $('guess').classList.remove('shake');
  void $('guess').offsetWidth;
  $('guess').classList.add('shake');
  $('guess').select();
}

function check() {
  if (over) return;

  let v = +$('guess').value;

  if (!$('guess').value || isNaN(v)) return invalid('Enter a number!');
  if (v < 1 || v > max) return invalid(`Between 1 and ${max}!`);
  if (history.includes(v)) return invalid(`Already guessed ${v}!`);
  if (v < low || v > high) return invalid(`It's between ${low} and ${high}!`);

  tries++;
  history.push(v);

  let chip = document.createElement('span');
  chip.className = 'chip ' + (v == secret ? 'correct' : v < secret ? 'low' : 'high');
  chip.textContent = v + (v == secret ? ' ✓' : v < secret ? ' ↑' : ' ↓');
  $('history').appendChild(chip);

  $('marker').style.display = 'block';
  $('marker').style.left = `calc(${(v - 1) / (max - 1) * 100}% - 2px)`;

  if (v == secret) {
    over = true;
    let points = (maxTries - tries + 1) * 100,
        total = +(localStorage.getItem('guess-score') || 0) + points,
        best = localStorage.getItem('guess-best-' + max);

    localStorage.setItem('guess-score', total);

    let newBest = !best || tries < +best;
    if (newBest) localStorage.setItem('guess-best-' + max, tries);

    $('msg').textContent =
      `Correct in ${tries} ${tries == 1 ? 'try' : 'tries'}! +${points} pts 🎉` +
      (newBest ? ' New best!' : '');
    $('msg').className = 'win';
    endGame();
  } else {
    if (v < secret) low = Math.max(low, v + 1);
    else high = Math.min(high, v - 1);

    if (tries >= maxTries) {
      over = true;
      $('msg').textContent = `Out of tries! It was ${secret} 💀`;
      $('msg').className = 'hot';
      endGame();
    } else {
      let [label, cls] = heat(Math.abs(v - secret));
      $('msg').textContent =
        `${v < secret ? 'Too low ↑' : 'Too high ↓'} · ${label} · ${low}-${high}`;
      $('msg').className = cls;
    }
  }

  $('guess').value = '';
  update();
  if (!over) $('guess').focus();
}

function endGame() {
  $('guess').disabled = true;
  $('check').disabled = true;
  $('reset').focus();
}

$('check').onclick = check;
$('guess').onkeydown = e => {
  if (e.key == 'Enter') check();
};
$('difficulty').onchange = reset;
$('reset').onclick = reset;
reset();