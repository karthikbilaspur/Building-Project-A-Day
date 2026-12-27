// ============================================================
// Rock Paper Scissors Lizard Spock — script.js
// ============================================================

const CHOICES = {
    rock: { emoji: '✊', label: 'Rock', beats: { scissors: 'crushes', lizard: 'crushes' } },
    paper: { emoji: '✋', label: 'Paper', beats: { rock: 'covers', spock: 'disproves' } },
    scissors: { emoji: '✌️', label: 'Scissors', beats: { paper: 'cuts', lizard: 'decapitates' } },
    lizard: { emoji: '🦎', label: 'Lizard', beats: { spock: 'poisons', paper: 'eats' } },
    spock: { emoji: '🖖', label: 'Spock', beats: { scissors: 'smashes', rock: 'vaporizes' } },
};

const $ = (id) => document.getElementById(id);

const state = {
    playerScore: 0,
    computerScore: 0,
    ties: 0,
    rounds: 0,
    playerStreak: 0,
    computerStreak: 0,
    matchesWon: 0,
    busy: false,
    matchOver: false,
    playerHistory: [], // for Smart AI pattern learning
};

const store = {
    get(key) {
        try { return localStorage.getItem(key); } catch { return null; }
    },
    set(key, value) {
        try { localStorage.setItem(key, value); } catch { /* ignore */ }
    },
};

function activeChoices() {
    return $('mode-select').value === 'classic'
        ? ['rock', 'paper', 'scissors']
        : Object.keys(CHOICES);
}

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

// ---------- Computer choice ----------
function computerChoice() {
    const choices = activeChoices();

    // Smart AI: predict the player's next move from what they played
    // after their last move, then counter it (70% of the time)
    if ($('smart-ai').checked && state.playerHistory.length >= 4) {
        const last = state.playerHistory[state.playerHistory.length - 1];
        const followUps = {};
        for (let i = 0; i < state.playerHistory.length - 1; i++) {
            if (state.playerHistory[i] === last) {
                const next = state.playerHistory[i + 1];
                followUps[next] = (followUps[next] || 0) + 1;
            }
        }
        const predicted = Object.entries(followUps)
            .sort((a, b) => b[1] - a[1])[0]?.[0];

        if (predicted && Math.random() < 0.7) {
            const counters = choices.filter((c) => CHOICES[c].beats[predicted]);
            if (counters.length) {
                return counters[Math.floor(Math.random() * counters.length)];
            }
        }
    }

    return choices[Math.floor(Math.random() * choices.length)];
}

// ---------- Play a round ----------
function playGame(playerChoice, button) {
    if (state.busy || state.matchOver) return;
    state.busy = true;

    document.querySelectorAll('.game-btn').forEach((b) => {
        b.disabled = true;
        b.classList.toggle('picked', b === button);
    });

    // Shake animation, then reveal
    $('player-hand').textContent = '✊';
    $('computer-hand').textContent = '✊';
    $('player-hand').classList.add('shaking');
    $('computer-hand').classList.add('shaking');
    $('result').textContent = 'Rock... Paper... Scissors...';
    $('result').className = '';
    $('verb-line').textContent = '';

    setTimeout(() => {
        $('player-hand').classList.remove('shaking');
        $('computer-hand').classList.remove('shaking');

        const cpuChoice = computerChoice();
        state.playerHistory.push(playerChoice);

        $('player-hand').textContent = CHOICES[playerChoice].emoji;
        $('computer-hand').textContent = CHOICES[cpuChoice].emoji;

        state.rounds += 1;
        let outcome;

        if (playerChoice === cpuChoice) {
            outcome = 'tie';
            state.ties += 1;
            state.playerStreak = 0;
            state.computerStreak = 0;
            $('result').textContent = "🤝 It's a tie!";
            $('verb-line').textContent =
                `${CHOICES[playerChoice].label} vs ${CHOICES[cpuChoice].label}`;
        } else if (CHOICES[playerChoice].beats[cpuChoice]) {
            outcome = 'win';
            state.playerScore += 1;
            state.playerStreak += 1;
            state.computerStreak = 0;
            $('result').textContent = '🎉 You win this round!';
            $('verb-line').textContent =
                `${CHOICES[playerChoice].label} ${CHOICES[playerChoice].beats[cpuChoice]} ${CHOICES[cpuChoice].label}`;
        } else {
            outcome = 'lose';
            state.computerScore += 1;
            state.computerStreak += 1;
            state.playerStreak = 0;
            $('result').textContent = '💻 Computer wins this round!';
            $('verb-line').textContent =
                `${CHOICES[cpuChoice].label} ${CHOICES[cpuChoice].beats[playerChoice]} ${CHOICES[playerChoice].label}`;
        }

        $('result').className = `result-${outcome}`;
        addHistoryDot(outcome);
        updateStats();
        checkMatchEnd();

        document.querySelectorAll('.game-btn').forEach((b) => { b.disabled = false; });
        state.busy = false;
    }, 500);
}

function addHistoryDot(outcome) {
    const dot = document.createElement('span');
    dot.className = `h-${outcome}`;
    dot.textContent = outcome === 'win' ? 'W' : outcome === 'lose' ? 'L' : 'T';
    const history = $('history');
    history.appendChild(dot);
    while (history.children.length > 20) history.firstChild.remove();
}

function updateStats() {
    $('player-score').textContent = state.playerScore;
    $('computer-score').textContent = state.computerScore;
    $('games-played').textContent = state.rounds;
    $('ties').textContent = state.ties;
    $('matches-won').textContent = state.matchesWon;

    // Win % of decisive rounds (ties excluded — fairer number)
    const decisive = state.playerScore + state.computerScore;
    $('win-percentage').textContent =
        decisive ? `${Math.round((state.playerScore / decisive) * 100)}%` : '0%';

    $('player-streak').textContent =
        state.playerStreak >= 2 ? `🔥 ×${state.playerStreak}` : '';
    $('computer-streak').textContent =
        state.computerStreak >= 2 ? `🔥 ×${state.computerStreak}` : '';
}

function checkMatchEnd() {
    const target = Number($('match-select').value);
    if (!target) return; // endless

    if (state.playerScore >= target) {
        state.matchOver = true;
        state.matchesWon += 1;
        store.set('rpsMatchesWon', String(state.matchesWon));
        $('result').textContent = '🏆 YOU WIN THE MATCH!';
        $('verb-line').textContent = 'Hit Reset Match to play again.';
        confetti();
        updateStats();
    } else if (state.computerScore >= target) {
        state.matchOver = true;
        $('result').textContent = '😱 Computer wins the match!';
        $('verb-line').textContent = 'Hit Reset Match for a rematch.';
    }
}

// ---------- Reset / settings ----------
function resetGame() {
    state.playerScore = 0;
    state.computerScore = 0;
    state.ties = 0;
    state.rounds = 0;
    state.playerStreak = 0;
    state.computerStreak = 0;
    state.matchOver = false;
    state.playerHistory = [];

    $('history').innerHTML = '';
    $('player-hand').textContent = '✊';
    $('computer-hand').textContent = '✊';
    $('result').textContent = 'Pick your weapon!';
    $('result').className = '';
    $('verb-line').textContent = '';
    updateStats();
}

$('reset-btn').addEventListener('click', resetGame);
$('mode-select').addEventListener('change', () => { renderChoices(); resetGame(); });
$('match-select').addEventListener('change', resetGame);

// ---------- Keyboard ----------
const KEY_MAP = { r: 'rock', p: 'paper', s: 'scissors', l: 'lizard', v: 'spock' };
document.addEventListener('keydown', (event) => {
    if (/INPUT|SELECT|TEXTAREA/.test(event.target.tagName)) return;
    const choice = KEY_MAP[event.key.toLowerCase()];
    if (choice && activeChoices().includes(choice)) {
        const button = document.querySelector(`[data-choice="${choice}"]`);
        playGame(choice, button);
    }
});

// ---------- Confetti ----------
function confetti() {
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
        frame += 1;
        if (frame < 180) requestAnimationFrame(animate);
        else ctx.clearRect(0, 0, canvas.width, canvas.height);
    })();
}

// ---------- Theme ----------
function setTheme(dark) {
    document.body.classList.toggle('dark-mode', dark);
    $('theme-toggle').textContent = dark ? '🌙' : '💡';
}
const savedTheme = store.get('darkMode');
setTheme(
    savedTheme === 'true' ||
    (savedTheme === null && window.matchMedia('(prefers-color-scheme: dark)').matches)
);
$('theme-toggle').addEventListener('click', () => {
    const dark = !document.body.classList.contains('dark-mode');
    store.set('darkMode', String(dark));
    setTheme(dark);
});

// ---------- Init ----------
state.matchesWon = Number(store.get('rpsMatchesWon')) || 0;
$('current-year').textContent = new Date().getFullYear();
renderChoices();
updateStats();