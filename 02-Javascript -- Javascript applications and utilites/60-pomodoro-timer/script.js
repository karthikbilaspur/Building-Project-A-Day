const $ = (id) => document.getElementById(id);
const STORAGE_KEY = 'pomodoro';
const SESSIONS_PER_CYCLE = 4;

const MODES = { FOCUS: 'focus', BREAK: 'break', LONG: 'long' };
const MODE_LABEL = { focus: 'Focus', break: 'Break', long: 'Long Break' };

let mode = MODES.FOCUS;
let remainingMs = durationFor(mode) * 1000;
let endAt = null;      // timestamp when current phase ends
let timerId = null;
let cycleCount = 0;    // focus sessions done in this cycle (0-4)

function durationFor(m) {
  if (m === MODES.FOCUS) return Number($('focus-min').value) * 60;
  if (m === MODES.BREAK) return Number($('break-min').value) * 60;
  return Number($('long-min').value) * 60;
}

// Sessions persist per day
function loadSessions() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    const today = new Date().toLocaleDateString('en-CA');
    return saved?.date === today ? saved.count : 0;
  } catch {
    return 0;
  }
}

let sessions = loadSessions();

function saveSessions() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({
    date: new Date().toLocaleDateString('en-CA'),
    count: sessions,
  }));
}

function render() {
  const totalSec = Math.max(0, Math.ceil(remainingMs / 1000));
  const mm = String(Math.floor(totalSec / 60)).padStart(2, '0');
  const ss = String(totalSec % 60).padStart(2, '0');

  $('time').textContent = `${mm}:${ss}`;
  $('mode').textContent = MODE_LABEL[mode];
  $('sessions').textContent = sessions;
  document.title = `${mm}:${ss} · ${MODE_LABEL[mode]} | Pomodoro Timer`;
  document.body.classList.toggle('break-mode', mode !== MODES.FOCUS);

  const totalMs = durationFor(mode) * 1000;
  $('progress-fill').style.width = `${((totalMs - remainingMs) / totalMs) * 100}%`;

  $('dots').innerHTML = Array.from({ length: SESSIONS_PER_CYCLE }, (_, i) =>
    `<span class="dot${i < cycleCount ? ' done' : ''}"></span>`
  ).join('');

  const running = timerId !== null;
  $('start').disabled = running;
  $('start').textContent = remainingMs < totalMs ? 'Resume' : 'Start';
  $('pause').disabled = !running;
  ['focus-min', 'break-min', 'long-min'].forEach((id) => { $(id).disabled = running; });
}

function beep() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    [0, 0.25, 0.5].forEach((delay) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = 880;
      gain.gain.setValueAtTime(0.15, ctx.currentTime + delay);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + 0.2);
      osc.connect(gain).connect(ctx.destination);
      osc.start(ctx.currentTime + delay);
      osc.stop(ctx.currentTime + delay + 0.2);
    });
  } catch { /* audio not available */ }
}

function notify(message) {
  $('status').textContent = message;
  if ('Notification' in window && Notification.permission === 'granted') {
    new Notification('Pomodoro Timer', { body: message });
  }
}

function nextPhase(autoStart = true) {
  if (mode === MODES.FOCUS) {
    sessions++;
    cycleCount++;
    saveSessions();
    if (cycleCount >= SESSIONS_PER_CYCLE) {
      mode = MODES.LONG;
      cycleCount = 0;
      notify('🎉 4 sessions done! Take a long break.');
    } else {
      mode = MODES.BREAK;
      notify('✅ Focus done. Break time!');
    }
  } else {
    mode = MODES.FOCUS;
    notify('🔥 Break over. Focus time!');
  }

  remainingMs = durationFor(mode) * 1000;
  if (autoStart) start();
  else render();
}

function tick() {
  remainingMs = endAt - Date.now(); // timestamp-based, no drift
  if (remainingMs <= 0) {
    stop();
    beep();
    nextPhase(true); // auto-start next phase, no blocking alert()
    return;
  }
  render();
}

function start() {
  if (timerId) return;
  if ('Notification' in window && Notification.permission === 'default') {
    Notification.requestPermission();
  }
  endAt = Date.now() + remainingMs;
  timerId = setInterval(tick, 250);
  render();
}

function stop() {
  clearInterval(timerId);
  timerId = null;
}

$('start').addEventListener('click', start);

$('pause').addEventListener('click', () => {
  remainingMs = Math.max(0, endAt - Date.now());
  stop();
  render();
});

$('skip').addEventListener('click', () => {
  const wasRunning = timerId !== null;
  stop();
  // Skipping a focus session does not count it
  if (mode === MODES.FOCUS) {
    mode = MODES.BREAK;
    notify('⏭ Skipped to break.');
  } else {
    mode = MODES.FOCUS;
    notify('⏭ Skipped to focus.');
  }
  remainingMs = durationFor(mode) * 1000;
  if (wasRunning) start();
  else render();
});

$('reset').addEventListener('click', () => {
  stop();
  mode = MODES.FOCUS;
  cycleCount = 0;
  remainingMs = durationFor(mode) * 1000;
  $('status').textContent = '';
  document.title = 'Pomodoro Timer';
  render();
});

['focus-min', 'break-min', 'long-min'].forEach((id) =>
  $(id).addEventListener('change', () => {
    if (!timerId) {
      remainingMs = durationFor(mode) * 1000;
      render();
    }
  })
);

render();