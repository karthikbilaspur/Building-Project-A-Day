// ============================================================
// Rock Paper Scissors Lizard Spock — script.js
// ============================================================

const CHOICES = {
  rock:     { emoji: '✊', label: 'Rock',     beats: { scissors: 'crushes', lizard: 'crushes' } },
  paper:    { emoji: '✋', label: 'Paper',    beats: { rock: 'covers', spock: 'disproves' } },
  scissors: { emoji: '✌', label: 'Scissors', beats: { paper: 'cuts', lizard: 'decapitates' } },
  lizard:   { emoji: '🦎', label: 'Lizard',   beats: { spock: 'poisons', paper: 'eats' } },
  spock:    { emoji: '🖖', label: 'Spock',    beats: { scissors: 'smashes', rock: 'vaporizes' } },
};

const $ = (id) => document.getElementById(id);
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch {} },
};

const state = {
  playerScore: 0, computerScore: 0, ties: 0, rounds: 0,
  playerStreak: 0, computerStreak: 0,
  matchesWon: 0, matchesLost: 0,
  busy: false, matchOver: false,
  playerHistory: [],
  playerCounts: {}, computerCounts: {},
  roundTimer: null,
};
let muted = store.get('rpsMuted') === 'true';

const activeChoices = () =>
  $('mode-select').value === 'classic'
    ? ['rock', 'paper', 'scissors']
    : Object.keys(CHOICES);

// ---------- Sound ----------
let audioCtx = null;
function tone(freq, dur = 0.1, type = 'sine', delay = 0) {
  if (muted) return;
  try {
    audioCtx ??= new (window.AudioContext || window.webkitAudioContext)();
    const t = audioCtx.currentTime + delay;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type; osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.06, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(gain).connect(audioCtx.destination);
    osc.start(t); osc.stop(t + dur);
  } catch {}
}
const sounds = {
  shake: () => [0, 0.15, 0.3].forEach((d) => tone(300, 0.06, 'triangle', d)),
  win:   () => { tone(659, 0.1); tone(880, 0.16, 'sine', 0.09); },
  lose:  () => { tone(330, 0.12, 'sawtooth'); tone(220, 0.18, 'sawtooth', 0.1); },
  tie:   () => tone(440, 0.12, 'triangle'),
  match: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.16, 'sine', i * 0.11)),
};

// ---------- Render choice buttons ----------
function renderChoices() {
  const container = $('game-options');
  container.innerHTML = '';
  activeChoices().forEach((name) => {
    const button = document.createElement('button');
    button.className = 'game-btn';
    button.dataset.choice = name;
    button.setAttribute('aria-label', CHOICES[name].label);
    button.innerHTML = `<span class="emoji">${CHOICES[name].emoji}</span>${CHOICES[name].label}`;
    button.addEventListener('click', () => playGame(name, button));
    container.appendChild(button);
  });
}

// ---------- Computer choice (returns prediction too) ----------
function computerChoice() {
  const choices = activeChoices();

  if ($('smart-ai').checked && state.playerHistory.length >= 4) {
    const last = state.playerHistory[state.playerHistory.length - 1];
    const followUps = {};
    for (let i = 0; i < state.playerHistory.length - 1; i++) {
      if (state.playerHistory[i] === last) {
        const next = state.playerHistory[i + 1];
        followUps[next] = (followUps[next] || 0) + 1;
      }
    }
    const predicted = Object.entries(followUps).sort((a, b) => b[1] - a[1])[0]?.[0];

    if (predicted && Math.random() < 0.7) {
      const counters = choices.filter((c) => CHOICES[c].beats[predicted]);
      if (counters.length) {
        return {
          choice: counters[Math.floor(Math.random() * counters.length)],
          predicted,
        };
      }
    }
  }
  return { choice: choices[Math.floor(Math.random() * choices.length)], predicted: null };
}

// ---------- Play a round ----------
function playGame(playerChoice, button) {
  if (state.busy || state.matchOver) return;
  state.busy = true;

  document.querySelectorAll('.game-btn').forEach((b) => {
    b.disabled = true;
    b.classList.toggle('picked', b === button);
  });

  const playerHand = $('player-hand'), computerHand = $('computer-hand');
  playerHand.textContent = '✊';
  computerHand.textContent = '✊';
  playerHand.classList.remove('pop'); computerHand.classList.remove('pop');
  playerHand.classList.add('shaking'); computerHand.classList.add('shaking');
  $('result').textContent = 'Rock... Paper... Scissors...';
  $('result').className = '';
  $('verb-line').textContent = '';
  $('ai-line').textContent = '';
  sounds.shake();

  state.roundTimer = setTimeout(() => {
    state.roundTimer = null;
    playerHand.classList.remove('shaking');
    computerHand.classList.remove('shaking');

    const { choice: cpuChoice, predicted } = computerChoice();
    state.playerHistory.push(playerChoice);
    state.playerCounts[playerChoice] = (state.playerCounts[playerChoice] || 0) + 1;
    state.computerCounts[cpuChoice] = (state.computerCounts[cpuChoice] || 0) + 1;

    playerHand.textContent = CHOICES[playerChoice].emoji;
    computerHand.textContent = CHOICES[cpuChoice].emoji;
    playerHand.classList.add('pop'); computerHand.classList.add('pop');

    state.rounds += 1;
    let outcome;

    if (playerChoice === cpuChoice) {
      outcome = 'tie';
      state.ties += 1;
      state.playerStreak = 0; state.computerStreak = 0;
      $('result').textContent = "🤝 It's a tie!";
      $('verb-line').textContent =
        `${CHOICES[playerChoice].label} meets ${CHOICES[cpuChoice].label}`;
    } else if (CHOICES[playerChoice].beats[cpuChoice]) {
      outcome = 'win';
      state.playerScore += 1;
      state.playerStreak += 1; state.computerStreak = 0;
      $('result').textContent = '🎉 You win this round!';
      $('verb-line').textContent =
        `${CHOICES[playerChoice].label} ${CHOICES[playerChoice].beats[cpuChoice]} ${CHOICES[cpuChoice].label}`;
    } else {
      outcome = 'lose';
      state.computerScore += 1;
      state.computerStreak += 1; state.playerStreak = 0;
      $('result').textContent = '💻 Computer wins this round!';
      $('verb-line').textContent =
        `${CHOICES[cpuChoice].label} ${CHOICES[cpuChoice].beats[playerChoice]} ${CHOICES[playerChoice].label}`;
    }
    sounds[outcome]();

    if (predicted) {
      $('ai-line').textContent = predicted === playerChoice
        ? `🧠 AI predicted you'd throw ${CHOICES[predicted].label} — it was right!`
        : `🧠 AI predicted ${CHOICES[predicted].label}, you threw ${CHOICES[playerChoice].label} — pattern broken!`;
    }

    $('result').className = `result-${outcome} slide-in`;
    addHistoryDot(outcome);
    updateStats(outcome);
    renderBreakdown();
    checkMatchEnd();

    document.querySelectorAll('.game-btn').forEach((b) => {
      b.disabled = false;
      b.classList.remove('picked');
    });
    state.busy = false;
  }, reducedMotion ? 60 : 500);
}

function addHistoryDot(outcome) {
  const dot = document.createElement('span');
  dot.className = `h-${outcome}`;
  dot.textContent = outcome === 'win' ? 'W' : outcome === 'lose' ? 'L' : 'T';
  const history = $('history');
  history.appendChild(dot);
  while (history.children.length > 20) history.firstChild.remove();
}

function bump(id) {
  const el = $(id);
  el.classList.remove('bump');
  void el.offsetWidth;
  el.classList.add('bump');
}

const streakText = (n) =>
  n >= 2 ? `${'🔥'.repeat(Math.min(n - 1, 4))} ×${n}` : '';

function updateStats(outcome) {
  $('player-score').textContent = state.playerScore;
  $('computer-score').textContent = state.computerScore;
  if (outcome === 'win') bump('player-score');
  if (outcome === 'lose') bump('computer-score');

  $('games-played').textContent = state.rounds;
  $('ties').textContent = state.ties;
  $('match-record').textContent = `${state.matchesWon}W – ${state.matchesLost}L`;

  const decisive = state.playerScore + state.computerScore;
  $('win-percentage').textContent =
    decisive ? `${Math.round((state.playerScore / decisive) * 100)}%` : '0%';

  $('player-streak').textContent = streakText(state.playerStreak);
  $('computer-streak').textContent = streakText(state.computerStreak);

  // Match point indicator
  const target = Number($('match-select').value);
  const playerMP = target && state.playerScore === target - 1 && !state.matchOver;
  const cpuMP = target && state.computerScore === target - 1 && !state.matchOver;
  $('player-card').classList.toggle('match-point-card', !!playerMP);
  $('computer-card').classList.toggle('match-point-card', !!cpuMP);
  $('match-point').textContent =
    playerMP && cpuMP ? '🔥 Match point for BOTH!' :
    playerMP ? '🔥 Match point — one more wins it!' :
    cpuMP ? '⚠️ Computer is on match point!' : '';
}

// ---------- Choice breakdown ----------
function renderBreakdown() {
  const box = $('breakdown');
  if (!state.rounds) {
    box.innerHTML = '<p class="empty">Play a few rounds to see your throwing habits 👀</p>';
    return;
  }
  const pct = (counts, name) =>
    Math.round(((counts[name] || 0) / state.rounds) * 100);

  box.innerHTML = '<h3>Throwing habits</h3>' + activeChoices().map((name) => `
    <div class="row">
      <span>${CHOICES[name].emoji} ${CHOICES[name].label}</span>
      <span class="bars">
        <span class="bar you"><i style="width:${pct(state.playerCounts, name)}%"></i></span>
        <span class="bar cpu"><i style="width:${pct(state.computerCounts, name)}%"></i></span>
      </span>
      <span class="pct">${pct(state.playerCounts, name)}%</span>
    </div>`).join('') +
    `<div class="legend">
       <span><i style="background:var(--accent)"></i>You</span>
       <span><i style="background:#8e44ad"></i>Computer</span>
     </div>`;
}

function checkMatchEnd() {
  const target = Number($('match-select').value);
  if (!target) return;

  if (state.playerScore >= target) {
    state.matchOver = true;
    state.matchesWon += 1;
    store.set('rpsMatchesWon', String(state.matchesWon));
    $('result').textContent = '🏆 YOU WIN THE MATCH!';
    $('verb-line').textContent = 'Hit Reset Match to play again.';
    sounds.match();
    confetti();
    updateStats();
  } else if (state.computerScore >= target) {
    state.matchOver = true;
    state.matchesLost += 1;
    store.set('rpsMatchesLost', String(state.matchesLost));
    $('result').textContent = '😱 Computer wins the match!';
    $('verb-line').textContent = 'Hit Reset Match for a rematch.';
    updateStats();
  }
}

// ---------- Reset / settings ----------
function resetGame() {
  clearTimeout(state.roundTimer); // cancel a round mid-shake
  state.roundTimer = null;
  state.busy = false;
  state.playerScore = 0; state.computerScore = 0;
  state.ties = 0; state.rounds = 0;
  state.playerStreak = 0; state.computerStreak = 0;
  state.matchOver = false;
  state.playerHistory = [];
  state.playerCounts = {}; state.computerCounts = {};

  $('history').innerHTML = '';
  $('player-hand').textContent = '✊';
  $('computer-hand').textContent = '✊';
  $('player-hand').classList.remove('shaking', 'pop');
  $('computer-hand').classList.remove('shaking', 'pop');
  $('result').textContent = 'Pick your weapon!';
  $('result').className = '';
  $('verb-line').textContent = '';
  $('ai-line').textContent = '';
  document.querySelectorAll('.game-btn').forEach((b) => {
    b.disabled = false;
    b.classList.remove('picked');
  });
  updateStats();
  renderBreakdown();
}

$('reset-btn').addEventListener('click', resetGame);
$('mode-select').addEventListener('change', () => { renderChoices(); resetGame(); });
$('match-select').addEventListener('change', resetGame);

// ---------- Keyboard ----------
const KEY_MAP = { r: 'rock', p: 'paper', s: 'scissors', l: 'lizard', v: 'spock' };
document.addEventListener('keydown', (event) => {
  if (event.repeat) return;
  if (/INPUT|SELECT|TEXTAREA/.test(event.target.tagName)) return;
  const choice = KEY_MAP[event.key.toLowerCase()];
  if (choice && activeChoices().includes(choice)) {
    playGame(choice, document.querySelector(`[data-choice="${choice}"]`));
  }
});

// ---------- Confetti ----------
function confetti() {
  if (reducedMotion) return;
  const canvas = $('confetti');
  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  const pieces = Array.from({ length: 150 }, () => ({
    x: Math.random() * canvas.width,
    y: -20 - Math.random() * (canvas.height / 2),
    speed: 2 + Math.random() * 4,
    size: 5 + Math.random() * 7,
    hue: Math.random() * 360,
  }));
  let frame = 0;
  (function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const piece of pieces) {
      piece.y += piece.speed;
      ctx.fillStyle = `hsl(${piece.hue}, 90%, 60%)`;
      ctx.fillRect(piece.x, piece.y, piece.size, piece.size * 0.6);
    }
    if (++frame < 180) requestAnimationFrame(animate);
    else ctx.clearRect(0, 0, canvas.width, canvas.height);
  })();
}

// ---------- Theme + mute ----------
function setTheme(dark) {
  document.body.classList.toggle('dark-mode', dark);
  $('theme-toggle').textContent = dark ? '💡' : '🌙'; // icon = what you switch TO
}
const savedTheme = store.get('darkMode');
setTheme(savedTheme === 'true' ||
  (savedTheme === null && window.matchMedia('(prefers-color-scheme: dark)').matches));
$('theme-toggle').addEventListener('click', () => {
  const dark = !document.body.classList.contains('dark-mode');
  store.set('darkMode', String(dark));
  setTheme(dark);
});

function updateMuteButton() { $('mute-toggle').textContent = muted ? '🔇' : '🔊'; }
$('mute-toggle').addEventListener('click', () => {
  muted = !muted;
  store.set('rpsMuted', String(muted));
  updateMuteButton();
  if (!muted) sounds.win();
});
updateMuteButton();

// ---------- Init ----------
state.matchesWon = Number(store.get('rpsMatchesWon')) || 0;
state.matchesLost = Number(store.get('rpsMatchesLost')) || 0;
renderChoices();
updateStats();
renderBreakdown();