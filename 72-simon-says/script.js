// ============================================================
// Simon Says — script.js
// Real rules: only obey "Simon says" commands, click them back
// in order. Trick commands must be ignored.
// ============================================================

const $ = (id) => document.getElementById(id);

const COMMANDS = [
    { text: 'touch your nose', emoji: '👃' },
    { text: 'hop on one foot', emoji: '🦵' },
    { text: 'clap your hands', emoji: '👏' },
    { text: 'pat your head', emoji: '🖐️' },
    { text: 'spin around', emoji: '🌀' },
    { text: 'jump up and down', emoji: '🦘' },
    { text: 'say your name', emoji: '🗣️' },
    { text: 'point to the sky', emoji: '☝️' },
    { text: 'cross your arms', emoji: '🙅' },
    { text: 'wiggle your fingers', emoji: '🖖' },
    { text: 'blink three times', emoji: '👁️' },
    { text: 'take a deep breath', emoji: '🌬️' },
];

const DIFFICULTY = {
    easy: { showTime: 2200, timePerAction: 4500, baseCount: 2, trickChance: 0.25 },
    medium: { showTime: 1700, timePerAction: 3500, baseCount: 3, trickChance: 0.35 },
    hard: { showTime: 1300, timePerAction: 2600, baseCount: 4, trickChance: 0.45 },
};

const store = {
    get(key) {
        try { return localStorage.getItem(key); } catch { return null; }
    },
    set(key, value) {
        try { localStorage.setItem(key, value); } catch { /* ignore */ }
    },
};

// ---------- State ----------
let round = 0;
let score = 0;
let lives = 3;
let sequence = [];      // [{ command, isSimon }] as shown
let expected = [];      // only the Simon ones, in order
let playerIndex = 0;
let playing = false;
let acceptingInput = false;
let soundOn = store.get('simonSound') !== 'false';
let gameToken = 0;      // increment to cancel any pending async loop
let actionDeadline = 0;
let timerInterval = null;

// ---------- Sound (WebAudio beeps, no files) ----------
let audioCtx = null;
function beep(frequency, duration = 0.15, type = 'sine') {
    if (!soundOn) return;
    try {
        audioCtx ??= new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        oscillator.type = type;
        oscillator.frequency.value = frequency;
        gain.gain.setValueAtTime(0.12, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
        oscillator.connect(gain).connect(audioCtx.destination);
        oscillator.start();
        oscillator.stop(audioCtx.currentTime + duration);
    } catch { /* audio unavailable */ }
}

// ---------- Helpers ----------
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const shuffle = (array) => [...array].sort(() => Math.random() - 0.5);

let feedbackTimer = null;
function showFeedback(message, type = 'info') {
    const feedback = $('game-feedback');
    feedback.textContent = message;
    feedback.className = `feedback-${type}`;
    clearTimeout(feedbackTimer);
    feedbackTimer = setTimeout(() => { feedback.className = ''; }, 2200);
}

function updateInfo() {
    $('round-info').textContent = round;
    $('score-info').textContent = score;
    $('lives-info').textContent = '❤️'.repeat(Math.max(lives, 0)) + '🖤'.repeat(3 - Math.max(lives, 0));
    $('best-info').textContent = store.get('simonBest') || 0;
}

function setDisplay(simonText, commandText, isTrick = false) {
    const simon = $('simon-says-display');
    simon.textContent = simonText;
    simon.classList.toggle('trick', isTrick);
    const command = $('command-display');
    command.textContent = commandText;
    command.classList.remove('pop');
    void command.offsetWidth;
    command.classList.add('pop');
}

// Timer bar driven by interval so it can turn red when low
function startTimerBar(duration) {
    stopTimerBar();
    actionDeadline = Date.now() + duration;
    const bar = $('countdown-timer');
    bar.classList.remove('low');

    timerInterval = setInterval(() => {
        const remaining = actionDeadline - Date.now();
        const percent = Math.max(remaining / duration, 0) * 100;
        bar.style.width = `${percent}%`;
        bar.classList.toggle('low', percent < 30);
        if (remaining <= 0) stopTimerBar();
    }, 50);
}
function stopTimerBar() {
    clearInterval(timerInterval);
    timerInterval = null;
}
function resetTimerBar() {
    stopTimerBar();
    $('countdown-timer').style.width = '100%';
    $('countdown-timer').classList.remove('low');
}

// ============================================================
// Game flow
// ============================================================

async function nextRound(token) {
    round++;
    updateInfo();
    $('action-grid').innerHTML = '';
    $('progress-display').textContent = '';

    const settings = DIFFICULTY[$('difficulty').value];
    // Rounds grow: +1 command every 2 rounds, capped
    const count = Math.min(settings.baseCount + Math.floor((round - 1) / 2), 8);
    // Speeds up slightly each round, with a floor
    const showTime = Math.max(settings.showTime - round * 60, 800);

    sequence = [];
    const pool = shuffle(COMMANDS);
    for (let i = 0; i < count; i++) {
        sequence.push({
            command: pool[i % pool.length],
            // First command is always real, so there's something to do
            isSimon: i === 0 || Math.random() > settings.trickChance,
        });
    }
    expected = sequence.filter((item) => item.isSimon).map((item) => item.command);

    setDisplay('Simon says...', 'Pay attention! 👀');
    resetTimerBar();
    await delay(900);
    if (token !== gameToken) return;

    for (const { command, isSimon } of sequence) {
        setDisplay(
            isSimon ? 'Simon says:' : '⚠️ Just kidding —',
            `${command.emoji} ${command.text}`,
            !isSimon
        );
        beep(isSimon ? 660 : 330, 0.12);
        startTimerBar(showTime);
        await delay(showTime);
        if (token !== gameToken) return;
        setDisplay('', '');
        resetTimerBar();
        await delay(280);
        if (token !== gameToken) return;
    }

    promptForAction(token);
}

function promptForAction(token) {
    playerIndex = 0;
    acceptingInput = true;
    setDisplay('Your turn!', `Click the ${expected.length} real command${expected.length > 1 ? 's' : ''} in order!`);
    updateProgress();

    // Buttons: every command shown (incl. tricks) + 2 distractors, shuffled
    const shown = [...new Map(sequence.map((s) => [s.command.text, s.command])).values()];
    const distractors = shuffle(COMMANDS.filter((c) => !shown.includes(c))).slice(0, 2);
    const options = shuffle([...shown, ...distractors]);

    const grid = $('action-grid');
    grid.innerHTML = '';
    options.forEach((command) => {
        const button = document.createElement('button');
        button.className = 'action-btn';
        button.textContent = `${command.emoji} ${command.text}`;
        button.addEventListener('click', () => handleActionClick(command, button, token));
        grid.appendChild(button);
    });

    const settings = DIFFICULTY[$('difficulty').value];
    const totalTime = settings.timePerAction * expected.length;
    startTimerBar(totalTime);

    // Timeout check tied to this round's token
    setTimeout(() => {
        if (token === gameToken && acceptingInput) {
            loseLife("⏰ Time's up!", token);
        }
    }, totalTime);
}

function updateProgress() {
    $('progress-display').textContent =
        '●'.repeat(playerIndex) + '○'.repeat(expected.length - playerIndex);
}

function handleActionClick(command, button, token) {
    if (!acceptingInput || token !== gameToken) return;

    if (command === expected[playerIndex]) {
        button.classList.add('correct');
        button.disabled = true;
        beep(520 + playerIndex * 90, 0.12);
        playerIndex++;
        updateProgress();

        if (playerIndex === expected.length) {
            acceptingInput = false;
            stopTimerBar();
            const timeBonus = Math.max(Math.round((actionDeadline - Date.now()) / 500), 0);
            const points = expected.length * 10 + timeBonus;
            score += points;
            updateInfo();
            beep(880, 0.2);
            showFeedback(`✅ Correct! +${points} points`, 'correct');
            setDisplay('🎉 Well done!', 'Next round coming up...');
            setTimeout(() => { if (token === gameToken) nextRound(token); }, 1300);
        }
    } else {
        button.classList.add('wrong');
        beep(160, 0.3, 'sawtooth');
        const wasTrick = sequence.some((s) => s.command === command && !s.isSimon);
        loseLife(
            wasTrick
                ? '🚫 Simon didn\'t say that one!'
                : '❌ Wrong order!',
            token
        );
    }
}

function loseLife(reason, token) {
    acceptingInput = false;
    stopTimerBar();
    lives--;
    updateInfo();
    showFeedback(reason, 'wrong');

    if (lives <= 0) {
        endGame();
        return;
    }
    setDisplay('💔 Ouch!', `${lives} ${lives === 1 ? 'life' : 'lives'} left. Watch again...`);
    $('action-grid').innerHTML = '';
    round--; // replay the same round number
    setTimeout(() => { if (token === gameToken) nextRound(token); }, 1600);
}

function endGame() {
    playing = false;
    gameToken++;
    stopTimerBar();
    $('action-grid').innerHTML = '';
    $('progress-display').textContent = '';
    $('start-game').hidden = false;
    $('quit-game').hidden = true;
    $('difficulty').disabled = false;

    const best = Number(store.get('simonBest') || 0);
    if (score > best) store.set('simonBest', String(score));

    setDisplay('Game Over!', `Rounds survived: ${round} · Score: ${score}`);
    showFeedback(score > best ? '🏆 New best score!' : `Best score: ${Math.max(best, score)}`, 'info');
    beep(220, 0.4, 'triangle');
    updateInfo();
}

function startGame() {
    gameToken++;
    const token = gameToken;
    round = 0;
    score = 0;
    lives = 3;
    playing = true;
    $('start-game').hidden = true;
    $('quit-game').hidden = false;
    $('difficulty').disabled = true;
    updateInfo();
    showFeedback('Get ready! Only obey "Simon says" 👀', 'info');
    nextRound(token);
}

// ---------- Controls ----------
$('start-game').addEventListener('click', startGame);
$('quit-game').addEventListener('click', endGame);

$('sound-toggle').textContent = soundOn ? '🔊' : '🔇';
$('sound-toggle').addEventListener('click', () => {
    soundOn = !soundOn;
    store.set('simonSound', String(soundOn));
    $('sound-toggle').textContent = soundOn ? '🔊' : '🔇';
    if (soundOn) beep(660, 0.1);
});

$('current-year').textContent = new Date().getFullYear();
updateInfo();
resetTimerBar();