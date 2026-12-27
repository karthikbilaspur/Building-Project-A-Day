const els = {
  days: document.getElementById('current-days'),
  hours: document.getElementById('current-hours'),
  minutes: document.getElementById('current-minutes'),
  seconds: document.getElementById('current-seconds'),
  title: document.getElementById('current-title'),
  message: document.getElementById('countdown-message'),
  name: document.getElementById('countdown-name'),
  deadline: document.getElementById('new-deadline'),
  start: document.getElementById('start-new-countdown'),
  stop: document.getElementById('stop-current-countdown'),
  reset: document.getElementById('reset-current-countdown'),
  notify: document.getElementById('enable-notifications'),
  threshold: document.getElementById('notification-threshold'),
  list: document.getElementById('countdowns-list')
};

let intervalId = null;
let currentDeadline = null;
let currentName = '';
let notificationFired = false;
let savedCountdowns = [];

const pad = n => String(n).padStart(2, '0');

function display(days, hours, minutes, seconds) {
  els.days.textContent = pad(days);
  els.hours.textContent = pad(hours);
  els.minutes.textContent = pad(minutes);
  els.seconds.textContent = pad(seconds);
}

function toLocalInputValue(date) {
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 16);
}

function save() {
  try {
    localStorage.setItem('savedCountdowns', JSON.stringify(savedCountdowns));
  } catch {}
}

function load() {
  try {
    const parsed = JSON.parse(localStorage.getItem('savedCountdowns'));
    savedCountdowns = Array.isArray(parsed) ? parsed : [];
  } catch {
    savedCountdowns = [];
  }
}

function renderSaved() {
  els.list.replaceChildren();

  if (!savedCountdowns.length) {
    const li = document.createElement('li');
    li.className = 'empty';
    li.textContent = 'No saved countdowns yet.';
    els.list.appendChild(li);
    return;
  }

  const sorted = [...savedCountdowns].sort((a, b) => new Date(a.deadline) - new Date(b.deadline));

  sorted.forEach(item => {
    const deadline = new Date(item.deadline);
    const finished = deadline.getTime() <= Date.now();

    const li = document.createElement('li');
    if (finished) li.classList.add('finished-countdown');

    const text = document.createElement('span');
    text.textContent = `${item.name || 'Untitled Countdown'} - ${deadline.toLocaleString()}${finished ? ' (FINISHED)' : ''}`;

    const actions = document.createElement('div');
    const loadBtn = document.createElement('button');
    loadBtn.type = 'button';
    loadBtn.textContent = 'Load';
    loadBtn.dataset.action = 'load';
    loadBtn.dataset.id = item.id;

    const deleteBtn = document.createElement('button');
    deleteBtn.type = 'button';
    deleteBtn.textContent = 'Delete';
    deleteBtn.className = 'delete';
    deleteBtn.dataset.action = 'delete';
    deleteBtn.dataset.id = item.id;

    actions.append(loadBtn, deleteBtn);
    li.append(text, actions);
    els.list.appendChild(li);
  });
}

function notifyUser(text) {
  if ('Notification' in window && Notification.permission === 'granted') {
    new Notification('Countdown Alert', { body: text });
  } else {
    els.message.textContent = text;
  }
}

function tick() {
  if (!currentDeadline) return;

  const remaining = currentDeadline.getTime() - Date.now();

  if (remaining <= 0) {
    stopInterval();
    display(0, 0, 0, 0);
    els.message.textContent = 'TIME IS UP!';
    notifyUser(`${currentName || 'Your countdown'} has finished.`);
    renderSaved();
    return;
  }

  display(
    Math.floor(remaining / 86400000),
    Math.floor(remaining / 3600000) % 24,
    Math.floor(remaining / 60000) % 60,
    Math.floor(remaining / 1000) % 60
  );

  const thresholdMinutes = Number(els.threshold.value);
  if (
    els.notify.checked &&
    !notificationFired &&
    Number.isFinite(thresholdMinutes) &&
    thresholdMinutes > 0 &&
    remaining <= thresholdMinutes * 60000
  ) {
    notificationFired = true;
    notifyUser(`Less than ${thresholdMinutes} minute(s) remaining for ${currentName || 'your countdown'}.`);
  }
}

function stopInterval() {
  clearInterval(intervalId);
  intervalId = null;
}

function startCountdown(deadline, name = '') {
  stopInterval();
  currentDeadline = deadline;
  currentName = name;
  notificationFired = false;
  els.title.textContent = name || 'Current Countdown';
  els.message.textContent = '';
  tick();
  if (currentDeadline.getTime() > Date.now()) {
    intervalId = setInterval(tick, 250);
  }
}

els.start.addEventListener('click', async () => {
  if (!els.deadline.value) {
    els.message.textContent = 'Please set a deadline first.';
    els.deadline.focus();
    return;
  }

  const deadline = new Date(els.deadline.value);
  if (Number.isNaN(deadline.getTime())) {
    els.message.textContent = 'Please enter a valid date and time.';
    return;
  }
  if (deadline.getTime() <= Date.now()) {
    els.message.textContent = 'That deadline is in the past. Pick a future time.';
    return;
  }

  if (els.notify.checked && 'Notification' in window && Notification.permission === 'default') {
    await Notification.requestPermission();
  }

  const name = els.name.value.trim() || `Event ${savedCountdowns.length + 1}`;
  startCountdown(deadline, name);

  if (!savedCountdowns.some(c => c.deadline === deadline.toISOString() && c.name === name)) {
    savedCountdowns.push({
      id: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`,
      name,
      deadline: deadline.toISOString(),
      notificationEnabled: els.notify.checked,
      notificationThreshold: Number(els.threshold.value) || 5
    });
    save();
    renderSaved();
  }
});

els.stop.addEventListener('click', () => {
  if (!intervalId) return;
  stopInterval();
  els.message.textContent = 'Countdown Paused.';
});

els.reset.addEventListener('click', () => {
  if (!currentDeadline) {
    display(0, 0, 0, 0);
    els.message.textContent = '';
    return;
  }
  startCountdown(currentDeadline, currentName);
  els.message.textContent = 'Countdown Reset.';
});

els.list.addEventListener('click', event => {
  const button = event.target.closest('button[data-id]');
  if (!button) return;

  const item = savedCountdowns.find(c => c.id === button.dataset.id);
  if (!item) return;

  if (button.dataset.action === 'load') {
    els.name.value = item.name || '';
    els.deadline.value = toLocalInputValue(new Date(item.deadline));
    els.notify.checked = Boolean(item.notificationEnabled);
    els.threshold.value = item.notificationThreshold || 5;
    startCountdown(new Date(item.deadline), item.name);
  }

  if (button.dataset.action === 'delete') {
    if (!confirm(`Delete "${item.name || 'this countdown'}"?`)) return;
    const wasActive = currentDeadline && currentDeadline.toISOString() === item.deadline;
    savedCountdowns = savedCountdowns.filter(c => c.id !== item.id);
    save();
    renderSaved();
    if (wasActive) {
      stopInterval();
      currentDeadline = null;
      currentName = '';
      els.title.textContent = 'Current Countdown';
      display(0, 0, 0, 0);
      els.message.textContent = 'Countdown deleted.';
    }
  }
});

document.addEventListener('visibilitychange', () => {
  if (!document.hidden && intervalId) tick();
});

function setupShareLinks() {
  const url = encodeURIComponent(location.href);
  const text = encodeURIComponent('Check out this Dynamic Countdown Timer');
  document.getElementById('share-facebook').href = `https://www.facebook.com/sharer/sharer.php?u=${url}`;
  document.getElementById('share-x').href = `https://twitter.com/intent/tweet?url=${url}&text=${text}`;
  document.getElementById('share-linkedin').href = `https://www.linkedin.com/sharing/share-offsite/?url=${url}`;
  document.getElementById('share-whatsapp').href = `https://wa.me/?text=${text}%20${url}`;
}

const tomorrow = new Date();
tomorrow.setDate(tomorrow.getDate() + 1);
tomorrow.setHours(12, 0, 0, 0);
els.deadline.value = toLocalInputValue(tomorrow);
els.deadline.min = toLocalInputValue(new Date());
document.getElementById('year').textContent = new Date().getFullYear();

load();
renderSaved();
setupShareLinks();

const nextUpcoming = [...savedCountdowns]
  .filter(c => new Date(c.deadline).getTime() > Date.now())
  .sort((a, b) => new Date(a.deadline) - new Date(b.deadline))[0];

if (nextUpcoming) {
  els.name.value = nextUpcoming.name || '';
  els.deadline.value = toLocalInputValue(new Date(nextUpcoming.deadline));
  els.notify.checked = Boolean(nextUpcoming.notificationEnabled);
  els.threshold.value = nextUpcoming.notificationThreshold || 5;
  startCountdown(new Date(nextUpcoming.deadline), nextUpcoming.name);
}