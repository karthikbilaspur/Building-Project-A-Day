// ============================================================
// Karthik's Advanced Countdown Timer — script.js (v2.1)
// ============================================================

const $ = (id) => document.getElementById(id);

const els = {
  days: $('days'),
  hours: $('hours'),
  minutes: $('minutes'),
  seconds: $('seconds'),
  message: $('message-display'),
  deadline: $('deadline'),
  error: $('error-message'),
  status: $('status'),
  progressBar: $('progress-bar'),
  eventName: $('event-name'),
};

// ---------- State ----------
let deadline = null;          // Date the countdown ends
let totalMs = 0;              // Full duration, for the progress bar
let intervalId = null;        // setInterval handle, null when stopped
let pausedRemaining = null;   // ms left when paused, null otherwise
let lastSecond = null;        // to trigger the tick animation once/sec
let confettiFrame = null;

// ---------- Storage (safe: private mode can throw) ----------
const store = {
  get(key) {
    try { return localStorage.getItem(key); } catch { return null; }
  },
  set(key, value) {
    try { localStorage.setItem(key, value); } catch { /* ignore */ }
  },
  remove(key) {
    try { localStorage.removeItem(key); } catch { /* ignore */ }
  },
};

// ---------- Helpers ----------
const pad = (n) => String(n).padStart(2, '0');

/** Format a Date for <input type="datetime-local"> (local time). */
function toLocalInputValue(date) {
  return (
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}` +
    `T${pad(date.getHours())}:${pad(date.getMinutes())}`
  );
}

function showMessage(text) {
  els.error.textContent = text;
  clearTimeout(showMessage.timer);
  showMessage.timer = setTimeout(() => { els.error.textContent = ''; }, 4000);
}

function setDeadline(date) {
  deadline = date;
  els.deadline.value = toLocalInputValue(date);
  totalMs = Math.max(1, date - Date.now());
  pausedRemaining = null;
}

// ---------- Rendering ----------
function render(remainingMs) {
  const days = Math.floor(remainingMs / 86_400_000);
  const hours = Math.floor(remainingMs / 3_600_000) % 24;
  const minutes = Math.floor(remainingMs / 60_000) % 60;
  const seconds = Math.floor(remainingMs / 1_000) % 60;

  els.days.textContent = pad(days);
  els.hours.textContent = pad(hours);
  els.minutes.textContent = pad(minutes);
  els.seconds.textContent = pad(seconds);

  // Pop animation on the seconds card, once per second
  if (seconds !== lastSecond) {
    lastSecond = seconds;
    const card = els.seconds.parentElement;
    card.classList.remove('tick');
    void card.offsetWidth; // restart the CSS animation
    card.classList.add('tick');
  }

  const percent = Math.max(0, Math.min(100, (remainingMs / totalMs) * 100));
  els.progressBar.style.width = `${percent}%`;

  const name = els.eventName.value.trim();
  els.status.textContent =
    `${name ? name + ' · ' : ''}Ends ${deadline.toLocaleString()}`;

  document.title = `${pad(days)}d ${pad(hours)}:${pad(minutes)}:${pad(seconds)} — Countdown`;
}

// ---------- Countdown control ----------
function tick() {
  const remaining = deadline - Date.now();
  if (remaining <= 0) {
    finish();
    return;
  }
  render(remaining);
}

function start() {
  if (pausedRemaining !== null) {
    // Resume: keep the original totalMs so the progress bar stays honest
    deadline = new Date(Date.now() + pausedRemaining);
    pausedRemaining = null;
  } else {
    const chosen = new Date(els.deadline.value);
    if (Number.isNaN(chosen.getTime()) || chosen <= Date.now()) {
      showMessage('Please enter a future date and time.');
      return;
    }
    deadline = chosen;
    totalMs = deadline - Date.now();
  }

  els.message.style.display = 'none';
  stop();
  tick();
  intervalId = setInterval(tick, 250);

  store.set('countdownDeadline', deadline.toISOString());
  store.set('countdownName', els.eventName.value);
}

function stop() {
  clearInterval(intervalId);
  intervalId = null;
}

function pause() {
  if (!intervalId) {
    showMessage('Countdown is not running.');
    return;
  }
  pausedRemaining = Math.max(0, deadline - Date.now());
  stop();
  els.status.textContent = '⏸ Paused — press Start / Space to resume';
}

function reset() {
  stop();
  pausedRemaining = null;
  els.message.style.display = 'none';

  const fallback = new Date();
  fallback.setDate(fallback.getDate() + 3);
  fallback.setHours(12, 0, 0, 0);

  setDeadline(fallback);
  render(deadline - Date.now());
  document.title = "Karthik's Advanced Countdown Timer";
}

function finish() {
  stop();
  render(0);
  els.message.textContent = '🎉 TIME IS UP!';
  els.message.style.display = 'block';
  els.status.textContent = 'Finished at ' + new Date().toLocaleString();
  document.title = '🎉 TIME IS UP!';

  if ($('sound-toggle').checked) beep();
  confetti();
}

// ---------- Sound & confetti ----------
let audioContext = null;

function beep() {
  try {
    audioContext ??= new (window.AudioContext || window.webkitAudioContext)();
    audioContext.resume();

    [523, 659, 784].forEach((frequency, i) => {
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      oscillator.frequency.value = frequency;
      oscillator.connect(gain);
      gain.connect(audioContext.destination);
      oscillator.start(audioContext.currentTime + i * 0.18);
      oscillator.stop(audioContext.currentTime + i * 0.18 + 0.16);
    });
  } catch {
    // Sound is optional — never break the timer over it
  }
}

function confetti() {
  const canvas = $('confetti');
  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  cancelAnimationFrame(confettiFrame); // don't stack animations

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
    if (frame < 180) {
      confettiFrame = requestAnimationFrame(animate);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  })();
}

// ---------- Settings ----------
function applySettings(save = true) {
  const fontSize = $('font-size').value;

  document.querySelectorAll('.countdown-time').forEach((el) => {
    el.style.fontSize = `${fontSize}px`;
    el.style.color = $('font-color').value;
  });
  $('font-size-value').textContent = `${fontSize}px`;

  // Custom background only in light mode, so it can't break dark mode
  if (!document.body.classList.contains('dark-mode')) {
    document.documentElement.style.setProperty('--bg', $('background-color').value);
  }

  if (save) {
    store.set('cdSettings', JSON.stringify({
      fontSize,
      fontColor: $('font-color').value,
      background: $('background-color').value,
      sound: $('sound-toggle').checked,
    }));
    showMessage('✅ Settings applied and saved');
  }
}

function loadSettings() {
  try {
    const saved = JSON.parse(store.get('cdSettings'));
    if (!saved) return;
    $('font-size').value = saved.fontSize;
    $('font-color').value = saved.fontColor;
    $('background-color').value = saved.background;
    $('sound-toggle').checked = saved.sound !== false;
    applySettings(false);
  } catch {
    // Corrupt saved settings — fall back to defaults
  }
}

// ---------- Theme ----------
function setTheme(dark) {
  document.body.classList.toggle('dark-mode', dark);
  document.querySelector('#theme-toggle .icon').textContent = dark ? '🌙' : '💡';
  document.documentElement.style.removeProperty('--bg');
  if (!dark) applySettings(false); // restore custom background in light mode
}

function toggleTheme() {
  const dark = !document.body.classList.contains('dark-mode');
  store.set('darkMode', String(dark));
  setTheme(dark);
}

// ---------- Events ----------
$('start-button').addEventListener('click', start);
$('stop-button').addEventListener('click', pause);
$('reset-button').addEventListener('click', reset);
$('theme-toggle').addEventListener('click', toggleTheme);
$('save-settings-button').addEventListener('click', () => applySettings());

$('clear-settings-button').addEventListener('click', () => {
  store.remove('cdSettings');
  location.reload();
});

$('font-size').addEventListener('input', (event) => {
  $('font-size-value').textContent = `${event.target.value}px`;
});

// Editing the date while paused cancels the pause,
// so Start uses the new date instead of resuming the old one
els.deadline.addEventListener('change', () => {
  pausedRemaining = null;
});

els.eventName.addEventListener('input', () => {
  store.set('countdownName', els.eventName.value);
});

// Presets: +10 min / +1 hour / +1 day / +7 days
document.querySelectorAll('[data-mins]').forEach((button) => {
  button.addEventListener('click', () => {
    setDeadline(new Date(Date.now() + Number(button.dataset.mins) * 60_000));
    start();
  });
});

$('preset-newyear').addEventListener('click', () => {
  els.eventName.value = 'New Year 🎆';
  setDeadline(new Date(new Date().getFullYear() + 1, 0, 1));
  start();
});

$('share-button').addEventListener('click', async () => {
  const chosen = new Date(els.deadline.value);
  if (Number.isNaN(chosen.getTime())) {
    showMessage('Set a valid deadline first, then share.');
    return;
  }

  const url = new URL(location.href);
  url.searchParams.set('to', chosen.toISOString());
  if (els.eventName.value.trim()) {
    url.searchParams.set('name', els.eventName.value.trim());
  }

  try {
    await navigator.clipboard.writeText(url.toString());
    showMessage('🔗 Share link copied!');
  } catch {
    prompt('Copy your link:', url.toString());
  }
});

// Keyboard: Space = start/pause, R = reset, T = theme
document.addEventListener('keydown', (event) => {
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  if (/INPUT|TEXTAREA|SELECT/.test(event.target.tagName)) return;

  if (event.code === 'Space') {
    event.preventDefault(); // also stops a focused button re-clicking
    if (intervalId) pause(); else start();
  } else if (event.key === 'r' || event.key === 'R') {
    reset();
  } else if (event.key === 't' || event.key === 'T') {
    toggleTheme();
  }
});

// ---------- Init ----------
// Priority: share-link params > saved deadline > default (+3 days)
$('current-year').textContent = new Date().getFullYear();

const params = new URLSearchParams(location.search);
const savedTheme = store.get('darkMode');
const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
setTheme(savedTheme === 'true' || (savedTheme === null && prefersDark));

els.eventName.value = params.get('name') || store.get('countdownName') || '';

const initial = params.get('to') || store.get('countdownDeadline');
if (initial && new Date(initial) > Date.now()) {
  setDeadline(new Date(initial));
  start();
} else {
  reset();
}

loadSettings();