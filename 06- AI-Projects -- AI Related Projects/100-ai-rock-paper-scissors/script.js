const PROJECT_ID = "100";

const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];

const store = {
    get(k, fallback) {
        try { return JSON.parse(localStorage.getItem(PROJECT_ID + ":" + k)) ?? fallback; }
        catch { return fallback; }
    },
    set(k, v) {
        try { localStorage.setItem(PROJECT_ID + ":" + k, JSON.stringify(v)); }
        catch { /* private mode / quota: record just will not persist */ }
    }
};

const say = (selector, text) => { const el = $(selector); if (el) el.textContent = text; };

const MOVES = ['rock', 'paper', 'scissors'];
const EMOJI = { rock: '✊', paper: '✋', scissors: '✌' };
const BEATS = { rock: 'scissors', paper: 'rock', scissors: 'paper' };
const COUNTER = { rock: 'paper', paper: 'scissors', scissors: 'rock' };
const label = m => `${EMOJI[m]} ${m[0].toUpperCase() + m.slice(1)}`;

/* Difficulty = how often the AI ignores its prediction and plays randomly.
   Easy also needs more data before it starts learning. */
const DIFFICULTY = {
    easy:   { epsilon: 0.40, minMoves: 8 },
    normal: { epsilon: 0.15, minMoves: 3 },
    hard:   { epsilon: 0.03, minMoves: 3 }
};

const freshState = () => ({
    w: 0, l: 0, d: 0,
    streak: 0, bestStreak: 0,
    history: [],            // [{you, cpu, result}] newest first, max 8 shown
    moves: [],              // your move sequence, what the AI learns from
    predictions: 0,         // rounds where the AI made a prediction
    predictedRight: 0,      // ...and guessed your move correctly
    mode: 'adaptive',
    difficulty: 'normal',
    matchTarget: 0,         // 0 = endless
    matchYou: 0, matchCpu: 0
});

let s = { ...freshState(), ...store.get('score', {}) };
if (!Array.isArray(s.history)) s.history = [];
if (!Array.isArray(s.moves)) s.moves = [];
if (!DIFFICULTY[s.difficulty]) s.difficulty = 'normal';

$('#mode').value = s.mode;
$('#difficulty').value = s.difficulty;
$('#match-mode').value = String(s.matchTarget || 0);

/* ---------- Adaptive AI ----------
   Predicts your next move two ways, then plays the counter:
   1. Markov: what do you usually play AFTER your last move?
   2. Frequency: what do you play most overall?
   Falls back to random until it has data. Difficulty controls
   how often it ignores the prediction (epsilon), so it cannot
   be perfectly exploited back. */
function predictPlayerMove() {
    const moves = s.moves;
    if (moves.length < DIFFICULTY[s.difficulty].minMoves) return null;

    const last = moves[moves.length - 1];
    const afterLast = { rock: 0, paper: 0, scissors: 0 };
    let transitions = 0;

    for (let i = 0; i < moves.length - 1; i++) {
        if (moves[i] === last) { afterLast[moves[i + 1]]++; transitions++; }
    }

    if (transitions >= 2) {
        return MOVES.reduce((a, b) => afterLast[b] > afterLast[a] ? b : a);
    }

    const freq = { rock: 0, paper: 0, scissors: 0 };
    moves.forEach(m => freq[m]++);
    return MOVES.reduce((a, b) => freq[b] > freq[a] ? b : a);
}

function cpuMove() {
    if ($('#mode').value === 'adaptive' &&
        Math.random() > DIFFICULTY[s.difficulty].epsilon) {
        const predicted = predictPlayerMove();
        if (predicted) return { move: COUNTER[predicted], predicted };
    }
    return { move: MOVES[Math.floor(Math.random() * 3)], predicted: null };
}

/* ---------- Rendering ---------- */

function paintHabits() {
    const total = s.moves.length;
    const freq = { rock: 0, paper: 0, scissors: 0 };
    s.moves.forEach(m => freq[m]++);

    $('#habits').innerHTML = MOVES.map(m => {
        const pct = total ? Math.round(freq[m] / total * 100) : 0;
        return `<div class="habit"><span>${label(m)}</span>
            <span class="bar"><span class="fill" style="display:block;width:${pct}%"></span></span>
            <span class="muted">${pct}%</span></div>`;
    }).join('');

    if (total < 6) {
        say('#habit-note', 'Play a few rounds to reveal your habits.');
    } else {
        const favourite = MOVES.reduce((a, b) => freq[b] > freq[a] ? b : a);
        const pct = Math.round(freq[favourite] / total * 100);
        say('#habit-note', pct >= 45
            ? `⚠️ You play ${label(favourite)} ${pct}% of the time. The AI knows.`
            : `Nicely balanced. Favourite so far: ${label(favourite)} (${pct}%).`);
    }
}

function paint() {
    say('#wins', s.w);
    say('#losses', s.l);
    say('#draws', s.d);

    const rounds = s.w + s.l + s.d;
    say('#rounds', rounds);
    say('#win-rate', rounds ? Math.round(s.w / rounds * 100) + '%' : '—');
    say('#ai-accuracy', s.predictions
        ? Math.round(s.predictedRight / s.predictions * 100) + '%' : '—');
    say('#streak-badge', `🔥 Streak: ${s.streak} · Best: ${s.bestStreak}`);

    const badge = $('#match-badge');
    badge.hidden = !s.matchTarget;
    if (s.matchTarget) {
        badge.textContent = `🏆 First to ${s.matchTarget}: You ${s.matchYou} – ${s.matchCpu} CPU`;
    }

    const icon = { win: '✅', loss: '❌', draw: '🤝' };
    $('#history').innerHTML = s.history.length
        ? s.history.map(h => `<li>${EMOJI[h.you]} vs ${EMOJI[h.cpu]} ${icon[h.result]}</li>`).join('')
        : '<li>No rounds yet.</li>';

    paintHabits();
    store.set('score', s);
}

/* ---------- Game ---------- */

function play(you) {
    const { move: cpu, predicted } = cpuMove();
    const result = you === cpu ? 'draw' : BEATS[you] === cpu ? 'win' : 'loss';

    if (predicted) {
        s.predictions++;
        if (predicted === you) s.predictedRight++;
    }

    if (result === 'win') {
        s.w++; s.streak++;
        s.bestStreak = Math.max(s.bestStreak, s.streak);
        s.matchYou++;
    } else if (result === 'loss') {
        s.l++; s.streak = 0; s.matchCpu++;
    } else {
        s.d++;
    }

    s.moves.push(you);
    if (s.moves.length > 200) s.moves = s.moves.slice(-200);

    s.history.unshift({ you, cpu, result });
    s.history = s.history.slice(0, 8);

    say('#you', label(you));
    say('#cpu', label(cpu));

    let message =
        result === 'win' ? `🎉 You win! ${label(you)} beats ${label(cpu)}.`
        : result === 'loss' ? `💥 Computer wins. ${label(cpu)} beats ${label(you)}.`
        : `🤝 Draw. Both played ${label(you)}.`;

    if (s.streak >= 3 && result === 'win') message += ` 🔥 ${s.streak} in a row!`;

    /* Match end: announce, then reset only the match score */
    if (s.matchTarget && (s.matchYou >= s.matchTarget || s.matchCpu >= s.matchTarget)) {
        message += s.matchYou > s.matchCpu
            ? ` 🏆 You take the match ${s.matchYou} – ${s.matchCpu}! New match started.`
            : ` 🏆 CPU takes the match ${s.matchCpu} – ${s.matchYou}. New match started.`;
        s.matchYou = 0;
        s.matchCpu = 0;
    }

    const outcome = $('#outcome');
    outcome.textContent = message;
    outcome.className = 'notice ' + result;

    $$('#choices .choice').forEach(btn => {
        const picked = btn.dataset.choice === you;
        btn.classList.toggle('picked', picked);
        btn.classList.remove('shake');
        if (picked) { void btn.offsetWidth; btn.classList.add('shake'); }
    });

    say('#ai-note',
        $('#mode').value !== 'adaptive' ? ''
        : predicted ? `🧠 AI predicted you'd play ${label(predicted)}${predicted === you ? ', and it was right.' : ', but you surprised it.'}`
        : '🧠 AI is still learning your patterns. Play a few rounds.');

    paint();
}

$('#choices').addEventListener('click', e => {
    const btn = e.target.closest('[data-choice]');
    if (btn) play(btn.dataset.choice);
});

document.addEventListener('keydown', e => {
    if (e.target.matches('input, select, textarea')) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const move = { r: 'rock', p: 'paper', s: 'scissors' }[e.key.toLowerCase()];
    if (move) play(move);
});

$('#mode').onchange = () => {
    s.mode = $('#mode').value;
    say('#ai-note', s.mode === 'adaptive'
        ? '🧠 Adaptive AI on. It learns from your move history.'
        : '🎲 Random mode. Pure chance, no learning.');
    paint();
};

$('#difficulty').onchange = () => {
    s.difficulty = $('#difficulty').value;
    const pct = Math.round(DIFFICULTY[s.difficulty].epsilon * 100);
    say('#ai-note', `Difficulty: ${s.difficulty}. AI plays randomly ${pct}% of the time.`);
    paint();
};

$('#match-mode').onchange = () => {
    s.matchTarget = Number($('#match-mode').value);
    s.matchYou = 0;
    s.matchCpu = 0;
    say('#ai-note', s.matchTarget
        ? `🏆 Match started. First to ${s.matchTarget} round wins takes it. Draws do not count.`
        : '♾ Endless mode. No match target.');
    paint();
};

$('#reset').onclick = () => {
    const { mode, difficulty, matchTarget } = s;
    s = freshState();
    Object.assign(s, { mode, difficulty, matchTarget });
    say('#you', '—');
    say('#cpu', '—');
    const outcome = $('#outcome');
    outcome.textContent = 'Choose rock, paper or scissors.';
    outcome.className = 'notice';
    say('#ai-note', '');
    $$('#choices .choice').forEach(btn => btn.classList.remove('picked', 'shake'));
    paint();
};

paint();
