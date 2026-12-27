const PROJECT_ID = "114";

const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];

const store = {
    get(k, fallback) {
        try {
            return JSON.parse(localStorage.getItem(PROJECT_ID + ":" + k)) ?? fallback;
        } catch {
            return fallback;
        }
    },
    set(k, v) {
        try {
            localStorage.setItem(PROJECT_ID + ":" + k, JSON.stringify(v));
        } catch {
            // private mode / quota full — record just won't persist
        }
    }
};

const say = (selector, text) => {
    const el = $(selector);
    if (el) el.textContent = text;
};

const MOVES = ['rock', 'paper', 'scissors'];
const EMOJI = { rock: '✊', paper: '✋', scissors: '✌️' };
const BEATS = { rock: 'scissors', paper: 'rock', scissors: 'paper' };
const COUNTER = { rock: 'paper', paper: 'scissors', scissors: 'rock' };
const label = m => `${EMOJI[m]} ${m[0].toUpperCase() + m.slice(1)}`;

const freshState = () => ({
    w: 0, l: 0, d: 0,
    streak: 0, bestStreak: 0,
    history: [],          // [{you, cpu, result}] newest first, max 8 shown
    moves: [],            // your full move sequence — this is what the AI learns from
    mode: 'adaptive'
});

let s = { ...freshState(), ...store.get('score', {}) };
if (!Array.isArray(s.history)) s.history = [];
if (!Array.isArray(s.moves)) s.moves = [];

$('#mode').value = s.mode;

// ---------- Adaptive AI ----------
// Predicts your next move two ways, then plays the counter:
// 1. Markov: what do you usually play AFTER your last move?
// 2. Frequency: what do you play most overall?
// Falls back to random until it has data. A small random
// chance keeps it from being perfectly exploitable itself.
function predictPlayerMove() {
    const moves = s.moves;
    if (moves.length < 3) return null;

    const last = moves[moves.length - 1];
    const afterLast = { rock: 0, paper: 0, scissors: 0 };
    let transitions = 0;

    for (let i = 0; i < moves.length - 1; i++) {
        if (moves[i] === last) {
            afterLast[moves[i + 1]]++;
            transitions++;
        }
    }

    if (transitions >= 2) {
        return MOVES.reduce((a, b) => afterLast[b] > afterLast[a] ? b : a);
    }

    const freq = { rock: 0, paper: 0, scissors: 0 };
    moves.forEach(m => freq[m]++);
    return MOVES.reduce((a, b) => freq[b] > freq[a] ? b : a);
}

function cpuMove() {
    if ($('#mode').value === 'adaptive' && Math.random() > 0.15) {
        const predicted = predictPlayerMove();
        if (predicted) return { move: COUNTER[predicted], predicted };
    }
    return { move: MOVES[Math.floor(Math.random() * 3)], predicted: null };
}

// ---------- Game ----------

function paint() {
    say('#wins', s.w);
    say('#losses', s.l);
    say('#draws', s.d);

    const rounds = s.w + s.l + s.d;
    say('#rounds', rounds);
    say('#win-rate', rounds ? Math.round(s.w / rounds * 100) + '%' : '—');
    say('#streak-badge', `🔥 Streak: ${s.streak} · Best: ${s.bestStreak}`);

    const icon = { win: '✅', loss: '❌', draw: '🤝' };
    $('#history').innerHTML = s.history.length
        ? s.history.map(h =>
            `<li>${EMOJI[h.you]} vs ${EMOJI[h.cpu]} ${icon[h.result]}</li>`).join('')
        : '<li>No rounds yet.</li>';

    store.set('score', s);
}

function play(you) {
    const { move: cpu, predicted } = cpuMove();

    const result = you === cpu ? 'draw'
        : BEATS[you] === cpu ? 'win' : 'loss';

    if (result === 'win') {
        s.w++;
        s.streak++;
        s.bestStreak = Math.max(s.bestStreak, s.streak);
    } else if (result === 'loss') {
        s.l++;
        s.streak = 0;
    } else {
        s.d++;
    }

    s.moves.push(you);
    if (s.moves.length > 200) s.moves = s.moves.slice(-200);

    s.history.unshift({ you, cpu, result });
    s.history = s.history.slice(0, 8);

    say('#you', label(you));
    say('#cpu', label(cpu));

    const outcome = $('#outcome');
    outcome.textContent =
        result === 'win' ? `🎉 You win! ${label(you)} beats ${label(cpu)}.`
            : result === 'loss' ? `💥 Computer wins. ${label(cpu)} beats ${label(you)}.`
                : `🤝 Draw — both played ${label(you)}.`;
    outcome.className = 'notice ' + result;

    $$('#choices .choice').forEach(btn =>
        btn.classList.toggle('picked', btn.dataset.choice === you));

    say('#ai-note',
        $('#mode').value !== 'adaptive' ? ''
            : predicted ? `🧠 AI predicted you'd play ${label(predicted)}.`
                : '🧠 AI is still learning your patterns — play a few rounds.');

    paint();
}

$('#choices').addEventListener('click', e => {
    const btn = e.target.closest('[data-choice]');
    if (btn) play(btn.dataset.choice);
});

document.addEventListener('keydown', e => {
    if (e.target.matches('input, select, textarea')) return;
    const move = { r: 'rock', p: 'paper', s: 'scissors' }[e.key.toLowerCase()];
    if (move) play(move);
});

$('#mode').onchange = () => {
    s.mode = $('#mode').value;
    say('#ai-note', s.mode === 'adaptive'
        ? '🧠 Adaptive AI on — it learns from your move history.'
        : '🎲 Random mode — pure chance, no learning.');
    paint();
};

$('#reset').onclick = () => {
    const mode = s.mode;
    s = freshState();
    s.mode = mode;
    say('#you', '—');
    say('#cpu', '—');
    const outcome = $('#outcome');
    outcome.textContent = 'Choose rock, paper or scissors.';
    outcome.className = 'notice';
    say('#ai-note', '');
    $$('#choices .choice').forEach(btn => btn.classList.remove('picked'));
    paint();
};

paint();