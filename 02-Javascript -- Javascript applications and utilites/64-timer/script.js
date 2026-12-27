// ============================================================
// Ultimate Timer — script.js
// Timestamp-based: accurate even when the tab is backgrounded
// ============================================================

const $ = (id) => document.getElementById(id);
const RING_CIRCUMFERENCE = 741.4;
const ORIGINAL_TITLE = document.title;

const store = {
    get(key, fallback) {
        try {
            const value = localStorage.getItem(key);
            return value === null ? fallback : JSON.parse(value);
        } catch { return fallback; }
    },
    set(key, value) {
        try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* ignore */ }
    },
    remove(key) {
        try { localStorage.removeItem(key); } catch { /* ignore */ }
    },
};

// ---------- State ----------
// value = seconds remaining (countdown) or elapsed (countup)
let mode = 'countdown';
let targetSeconds = 300;   // set duration / count-up target (0 = endless)
let value = 300;
let running = false;
let endTimestamp = 0;      // countdown: when it hits zero
let startTimestamp = 0;    // countup: virtual start
let tickId = null;
let muted = store.get('timerMuted', false) === true;
let laps = [];

const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

function formatTime(totalSeconds) {
    const s = Math.max(0, Math.ceil(totalSeconds));
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = s % 60;
    const pad = (n) => String(n).padStart(2, '0');
    return `${pad(h)}:${pad(m)}:${pad(sec)}`;
}

// ============================================================
// Rendering
// ============================================================

function render() {
    $('timer-display').textContent = formatTime(value);

    const ring = $('ring-bar');
    let fraction;
    if (mode === 'countdown') {
        fraction = targetSeconds > 0 ? value / targetSeconds : 0;
    } else {
        fraction = targetSeconds > 0 ? value / targetSeconds : (value % 60) / 60;
    }
    fraction = clamp(fraction, 0, 1);
    ring.style.strokeDashoffset = RING_CIRCUMFERENCE * (1 - fraction);
    ring.classList.toggle('danger', mode === 'countdown' && value <= 10 && value > 0);
    ring.classList.toggle('warning',
        mode === 'countdown' && value > 10 && fraction <= 0.25);

    document.title = running
        ? `${formatTime(value)} · ${mode === 'countdown' ? 'Countdown' : 'Count-Up'}`
        : ORIGINAL_TITLE;
}

function updateButtons() {
    $('start-button').hidden = running;
    $('pause-button').hidden = !running;
    $('lap-button').hidden = !(running && mode === 'countup');
    $('add-minute-button').hidden = !(mode === 'countdown' && (running || value < targetSeconds));
    $('start-button').textContent =
        (mode === 'countdown' && value < targetSeconds && value > 0) ||
            (mode === 'countup' && value > 0)
            ? '▶ Resume' : '▶ Start';
    $('start-button').disabled = mode === 'countdown' && targetSeconds === 0;

    const lockInputs = running;
    ['hours-input', 'minutes-input', 'seconds-input', 'set-timer-button']
        .forEach((id) => { $(id).disabled = lockInputs; });
    document.querySelectorAll('.preset-btn, .mode-btn')
        .forEach((btn) => { btn.disabled = lockInputs; });
}

// ============================================================
// Core loop — recomputed from timestamps, never accumulates
// ============================================================

function tick() {
    if (!running) return;
    const now = Date.now();
    value = mode === 'countdown'
        ? (endTimestamp - now) / 1000
        : (now - startTimestamp) / 1000;

    if (mode === 'countdown' && value <= 0) {
        value = 0;
        render();
        return finish();
    }
    if (mode === 'countup' && targetSeconds > 0 && value >= targetSeconds) {
        value = targetSeconds;
        render();
        return finish();
    }
    render();
}

function start() {
    if (running) return;
    if (mode === 'countdown') {
        if (value <= 0) value = targetSeconds; // restart a finished timer
        if (value <= 0) return;
        endTimestamp = Date.now() + value * 1000;
    } else {
        if (targetSeconds > 0 && value >= targetSeconds) value = 0;
        startTimestamp = Date.now() - value * 1000;
    }
    running = true;
    $('countdown-message').hidden = true;
    $('timer-display').classList.remove('finished');
    tickId = setInterval(tick, 100);
    tick();
    updateButtons();
    saveState();
    requestNotificationPermission(); // on user gesture, not page load
}

function pause() {
    if (!running) return;
    tick(); // freeze exact value
    running = false;
    clearInterval(tickId);
    document.title = `⏸ ${formatTime(value)} · Paused`;
    updateButtons();
    saveState();
}

function reset() {
    running = false;
    clearInterval(tickId);
    value = mode === 'countdown' ? targetSeconds : 0;
    laps = [];
    renderLaps();
    $('countdown-message').hidden = true;
    $('timer-display').classList.remove('finished');
    document.title = ORIGINAL_TITLE;
    render();
    updateButtons();
    saveState();
}

function finish() {
    running = false;
    clearInterval(tickId);
    const message = mode === 'countdown' ? "🔔 Time's Up!" : '🎯 Target Reached!';
    $('countdown-message').textContent = message;
    $('countdown-message').hidden = false;
    $('timer-display').classList.add('finished');
    document.title = message;
    playAlarm();
    notify(message);
    if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
    updateButtons();
    saveState();
}

// ============================================================
// Setting time / presets / mode
// ============================================================

function setDuration(seconds) {
    targetSeconds = clamp(Math.round(seconds), 0, 99 * 3600 + 3599);
    $('hours-input').value = Math.floor(targetSeconds / 3600);
    $('minutes-input').value = Math.floor((targetSeconds % 3600) / 60);
    $('seconds-input').value = targetSeconds % 60;
    document.querySelectorAll('.preset-btn').forEach((btn) =>
        btn.classList.toggle('active', Number(btn.dataset.seconds) === targetSeconds));
    reset();
}

$('set-timer-button').addEventListener('click', () => {
    const h = clamp(Number($('hours-input').value) || 0, 0, 99);
    const m = clamp(Number($('minutes-input').value) || 0, 0, 59);
    const s = clamp(Number($('seconds-input').value) || 0, 0, 59);
    setDuration(h * 3600 + m * 60 + s);
});

// Normalize on blur only, so typing/clearing works normally
['hours-input', 'minutes-input', 'seconds-input'].forEach((id) => {
    $(id).addEventListener('focus', (e) => e.target.select());
    $(id).addEventListener('blur', (e) => {
        const max = id === 'hours-input' ? 99 : 59;
        e.target.value = clamp(Number(e.target.value) || 0, 0, max);
    });
});

document.querySelectorAll('.preset-btn').forEach((btn) =>
    btn.addEventListener('click', () => setDuration(Number(btn.dataset.seconds))));

document.querySelectorAll('.mode-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
        if (btn.dataset.mode === mode) return;
        mode = btn.dataset.mode;
        document.querySelectorAll('.mode-btn').forEach((b) =>
            b.setAttribute('aria-pressed', String(b.dataset.mode === mode)));
        $('presets').style.display = mode === 'countdown' ? '' : 'none';
        reset(); // no recursion: reset() does not call mode change
    });
});

$('timer-label').addEventListener('input', (e) => {
    $('timer-label-display').textContent = e.target.value.trim();
    saveState();
});

// ============================================================
// Controls
// ============================================================

$('start-button').addEventListener('click', start);
$('pause-button').addEventListener('click', pause);
$('reset-button').addEventListener('click', reset);

$('add-minute-button').addEventListener('click', () => {
    value += 60;
    targetSeconds += 60;
    if (running) endTimestamp += 60000;
    render();
    updateButtons();
    saveState();
});

$('lap-button').addEventListener('click', addLap);
$('clear-laps-button').addEventListener('click', () => { laps = []; renderLaps(); });

function addLap() {
    if (mode !== 'countup' || !running) return;
    laps.push(value);
    renderLaps();
}

function renderLaps() {
    $('laps-section').hidden = laps.length === 0;
    const splits = laps.map((lap, i) => lap - (laps[i - 1] || 0));
    const fastest = Math.min(...splits);
    const slowest = Math.max(...splits);
    $('laps-list').innerHTML = laps.map((lap, i) => `
    <li class="${splits.length > 1 && splits[i] === fastest ? 'fastest'
            : splits.length > 1 && splits[i] === slowest ? 'slowest' : ''}">
      <span>Lap ${i + 1}</span>
      <span>${formatTime(lap)}</span>
      <span class="lap-split">+${formatTime(splits[i])}</span>
    </li>`).reverse().join('');
}

document.addEventListener('keydown', (event) => {
    if (/INPUT|SELECT|TEXTAREA/.test(event.target.tagName)) return;
    if (event.code === 'Space') {
        event.preventDefault();
        running ? pause() : start();
    } else if (event.key.toLowerCase() === 'r') reset();
    else if (event.key.toLowerCase() === 'l') addLap();
});

// ============================================================
// Alarm (WebAudio, no mp3 file needed) + notifications
// ============================================================

let audioCtx = null;
function tone(freq, startAt, duration, type = 'sine') {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.18, startAt);
    gain.gain.exponentialRampToValueAtTime(0.001, startAt + duration);
    osc.connect(gain).connect(audioCtx.destination);
    osc.start(startAt);
    osc.stop(startAt + duration);
}

function playAlarm() {
    const choice = $('alarm-sound-select').value;
    if (muted || choice === 'none') return;
    try {
        audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
        const t = audioCtx.currentTime;
        if (choice === 'beep') {
            [0, 0.35, 0.7].forEach((offset) => tone(880, t + offset, 0.25, 'square'));
        } else if (choice === 'chime') {
            [523, 659, 784, 1047].forEach((freq, i) => tone(freq, t + i * 0.22, 0.5));
        } else { // alarm
            for (let i = 0; i < 6; i++) tone(i % 2 ? 660 : 990, t + i * 0.22, 0.2, 'sawtooth');
        }
    } catch { /* no audio */ }
}

function requestNotificationPermission() {
    if ('Notification' in window && Notification.permission === 'default') {
        Notification.requestPermission().catch(() => { });
    }
}
function notify(message) {
    if ('Notification' in window && Notification.permission === 'granted' && document.hidden) {
        new Notification('Ultimate Timer', {
            body: $('timer-label').value.trim() || message,
            tag: 'ultimate-timer',
        });
    }
}

// ============================================================
// Mute / fullscreen
// ============================================================

function syncMute() {
    $('mute-button').textContent = muted ? '🔇' : '🔊';
    $('mute-button').setAttribute('aria-pressed', String(muted));
}
syncMute();
$('mute-button').addEventListener('click', () => {
    muted = !muted;
    store.set('timerMuted', muted);
    syncMute();
});

$('fullscreen-button').addEventListener('click', () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else $('timer-card').requestFullscreen().catch(() => { });
});
document.addEventListener('fullscreenchange', () => {
    $('fullscreen-button').textContent = document.fullscreenElement ? '✕' : '⛶';
});

// ============================================================
// Persistence — restores a RUNNING timer correctly after reload
// ============================================================

function saveState() {
    store.set('ultimateTimer', {
        mode,
        targetSeconds,
        value,
        running,
        endTimestamp,
        startTimestamp,
        label: $('timer-label').value,
        alarm: $('alarm-sound-select').value,
    });
}
$('alarm-sound-select').addEventListener('change', saveState);

(function restore() {
    const saved = store.get('ultimateTimer', null);
    if (saved) {
        mode = saved.mode || 'countdown';
        targetSeconds = saved.targetSeconds ?? 300;
        value = saved.value ?? targetSeconds;
        $('timer-label').value = saved.label || '';
        $('timer-label-display').textContent = (saved.label || '').trim();
        $('alarm-sound-select').value = saved.alarm || 'beep';
        document.querySelectorAll('.mode-btn').forEach((b) =>
            b.setAttribute('aria-pressed', String(b.dataset.mode === mode)));
        $('presets').style.display = mode === 'countdown' ? '' : 'none';
        $('hours-input').value = Math.floor(targetSeconds / 3600);
        $('minutes-input').value = Math.floor((targetSeconds % 3600) / 60);
        $('seconds-input').value = targetSeconds % 60;

        if (saved.running) {
            endTimestamp = saved.endTimestamp;
            startTimestamp = saved.startTimestamp;
            running = true;
            tickId = setInterval(tick, 100);
            tick(); // finishes immediately if it expired while away
        }
    }
    render();
    updateButtons();
})();

$('current-year').textContent = new Date().getFullYear();