// ============================================================
// Insect Catch Game — script.js
// ============================================================

const MAX_INSECTS = 22; // screen "taken over" at this many alive

const INSECTS = [
    { emoji: '🪰', name: 'Fly' },
    { emoji: '🦟', name: 'Mosquito' },
    { emoji: '🪳', name: 'Cockroach' },
    { emoji: '🕷️', name: 'Spider' },
    { emoji: '🐜', name: 'Ant' },
    { emoji: '🐝', name: 'Bee' },
];

const $ = (id) => document.getElementById(id);
const screens = ['start-screen', 'choose-screen', 'game-screen', 'over-screen'];

const state = {
    insect: INSECTS[0],
    score: 0,
    seconds: 0,
    timerId: null,
    paused: false,
    playing: false,
};

const store = {
    get(key) {
        try { return localStorage.getItem(key); } catch { return null; }
    },
    set(key, value) {
        try { localStorage.setItem(key, value); } catch { /* ignore */ }
    },
};

function showScreen(id) {
    screens.forEach((screenId) =>
        $(screenId).classList.toggle('active', screenId === id)
    );
}

function renderBest() {
    const best = store.get('insectBest');
    $('best-score').textContent = best ? `🏆 Best score: ${best}` : '';
}

// ---------- Choose insect ----------
INSECTS.forEach((insect) => {
    const card = document.createElement('button');
    card.className = 'insect-card';
    card.innerHTML = `<span class="emoji">${insect.emoji}</span>${insect.name}`;
    card.addEventListener('click', () => {
        state.insect = insect;
        startGame();
    });
    $('insect-grid').appendChild(card);
});

// ---------- Game ----------
function startGame() {
    state.score = 0;
    state.seconds = 0;
    state.paused = false;
    state.playing = true;
    $('pause-btn').textContent = '⏸ Pause';
    $('game-area').innerHTML = '';
    $('annoyed-message').classList.remove('show');

    showScreen('game-screen');
    updateHud();
    spawnInsect();

    clearInterval(state.timerId);
    state.timerId = setInterval(() => {
        if (state.paused) return;
        state.seconds += 1;
        updateHud();
    }, 1000);
}

function formatTime(totalSeconds) {
    const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, '0');
    const seconds = String(totalSeconds % 60).padStart(2, '0');
    return `${minutes}:${seconds}`;
}

function aliveCount() {
    return document.querySelectorAll('.insect:not(.caught)').length;
}

function updateHud() {
    $('time').textContent = formatTime(state.seconds);
    $('score').textContent = state.score;
    $('alive').textContent = aliveCount();
}

function spawnInsect() {
    if (!state.playing) return;

    const area = $('game-area');
    const insect = document.createElement('button');
    insect.className = 'insect';
    insect.textContent = state.insect.emoji;
    insect.setAttribute('aria-label', `Catch the ${state.insect.name}`);

    // Keep fully inside the play area
    const x = 6 + Math.random() * 88;
    const y = 8 + Math.random() * 84;
    insect.style.left = `${x}%`;
    insect.style.top = `${y}%`;
    insect.style.transform =
        `translate(-50%, -50%) rotate(${Math.random() * 360}deg)`;

    insect.addEventListener('click', () => catchInsect(insect));
    area.appendChild(insect);
    updateHud();

    if (aliveCount() >= MAX_INSECTS) gameOver();
}

function catchInsect(insect) {
    if (state.paused || !state.playing) return;
    if (insect.classList.contains('caught')) return;

    insect.classList.add('caught');
    state.score += 1;
    setTimeout(() => insect.remove(), 260);

    if (state.score === 10) {
        $('annoyed-message').classList.add('show');
        setTimeout(() => $('annoyed-message').classList.remove('show'), 3000);
    }

    // The evil part: 1 caught = 2 new ones
    setTimeout(spawnInsect, 350);
    setTimeout(spawnInsect, 650);
    updateHud();
}

function gameOver() {
    state.playing = false;
    clearInterval(state.timerId);

    const best = Number(store.get('insectBest')) || 0;
    const isNewBest = state.score > best;
    if (isNewBest) store.set('insectBest', String(state.score));

    $('final-stats').innerHTML =
        `🎯 Score: ${state.score}<br>⏱️ Survived: ${formatTime(state.seconds)}`;
    $('new-best').textContent = isNewBest ? '🏆 New best score!' : `🏆 Best: ${best}`;
    renderBest();
    showScreen('over-screen');
}

// ---------- Controls ----------
$('play-btn').addEventListener('click', () => showScreen('choose-screen'));
$('again-btn').addEventListener('click', startGame);
$('change-insect-btn').addEventListener('click', () => showScreen('choose-screen'));

$('pause-btn').addEventListener('click', () => {
    state.paused = !state.paused;
    $('pause-btn').textContent = state.paused ? '▶ Resume' : '⏸ Pause';
    $('game-area').style.opacity = state.paused ? '0.35' : '1';
});

$('quit-btn').addEventListener('click', () => {
    state.playing = false;
    clearInterval(state.timerId);
    showScreen('start-screen');
});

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
$('current-year').textContent = new Date().getFullYear();
renderBest();