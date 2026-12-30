const targetInput = document.getElementById('target');
const startBtn = document.getElementById('start');
const stopBtn = document.getElementById('stop');
const resetBtn = document.getElementById('reset');
const statusEl = document.getElementById('status');

const fields = {
  days: document.getElementById('days'),
  hours: document.getElementById('hours'),
  minutes: document.getElementById('minutes'),
  seconds: document.getElementById('seconds'),
};

const STORAGE_KEY = 'countdown-target';
let timerId = null;
let endTime = null;

const pad = (n) => String(n).padStart(2, '0');

function setStatus(message = '', type = '') {
  statusEl.textContent = message;
  statusEl.className = `status ${type}`.trim();
}

function render(diff) {
  const totalSeconds = Math.max(0, Math.floor(diff / 1000));

  fields.days.textContent = pad(Math.floor(totalSeconds / 86400));
  fields.hours.textContent = pad(Math.floor(totalSeconds / 3600) % 24);
  fields.minutes.textContent = pad(Math.floor(totalSeconds / 60) % 60);
  fields.seconds.textContent = pad(totalSeconds % 60);
}

function stopTimer() {
  clearInterval(timerId);
  timerId = null;
  startBtn.disabled = false;
  stopBtn.disabled = true;
}

function tick() {
  const diff = endTime - Date.now();

  if (diff <= 0) {
    render(0);
    stopTimer();
    localStorage.removeItem(STORAGE_KEY);
    setStatus('Time is up!', 'done');
    document.title = 'Time is up! | Countdown Timer';
    return;
  }

  render(diff);
}

function startCountdown(timestamp) {
  endTime = timestamp;
  localStorage.setItem(STORAGE_KEY, String(endTime));
  stopTimer();
  startBtn.disabled = true;
  stopBtn.disabled = false;
  setStatus(`Counting down to ${new Date(endTime).toLocaleString()}`);
  document.title = 'Countdown Timer';
  tick(); // render immediately, no 1s blank delay
  timerId = setInterval(tick, 250);
}

startBtn.addEventListener('click', () => {
  if (!targetInput.value) {
    setStatus('Pick a date and time first.', 'error');
    targetInput.focus();
    return;
  }

  const timestamp = new Date(targetInput.value).getTime();

  if (Number.isNaN(timestamp)) {
    setStatus('Invalid date.', 'error');
    return;
  }

  if (timestamp <= Date.now()) {
    setStatus('Pick a future date and time.', 'error');
    return;
  }

  startCountdown(timestamp);
});

stopBtn.addEventListener('click', () => {
  stopTimer();
  setStatus('Paused. Press Start to resume from the selected date.');
});

resetBtn.addEventListener('click', () => {
  stopTimer();
  endTime = null;
  targetInput.value = '';
  localStorage.removeItem(STORAGE_KEY);
  render(0);
  setStatus('');
  document.title = 'Countdown Timer';
});

document.querySelectorAll('[data-minutes]').forEach((button) => {
  button.addEventListener('click', () => {
    const timestamp = Date.now() + Number(button.dataset.minutes) * 60_000;
    const local = new Date(timestamp - new Date().getTimezoneOffset() * 60_000);
    targetInput.value = local.toISOString().slice(0, 16);
    startCountdown(timestamp);
  });
});

// Restore after refresh
const saved = Number(localStorage.getItem(STORAGE_KEY));
if (saved > Date.now()) {
  const local = new Date(saved - new Date().getTimezoneOffset() * 60_000);
  targetInput.value = local.toISOString().slice(0, 16);
  startCountdown(saved);
} else {
  localStorage.removeItem(STORAGE_KEY);
  render(0);
}