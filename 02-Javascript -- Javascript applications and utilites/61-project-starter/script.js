const $ = (id) => document.getElementById(id);
const STORAGE_KEY = 'project-starter';

// ===== State (persisted) =====
function loadState() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null') || {};
  } catch {
    return {};
  }
}

const state = {
  theme: null,   // null = follow system preference
  count: 0,
  tasks: [],
  ...loadState(),
};

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

// ===== Theme =====
// body.dark = light theme, matching nav.css convention
function applyTheme() {
  const prefersLight = window.matchMedia('(prefers-color-scheme: light)').matches;
  const isLight = state.theme ? state.theme === 'light' : prefersLight;
  document.body.classList.toggle('dark', isLight);
  $('theme').textContent = isLight ? '☀️ Toggle Theme' : '🌙 Toggle Theme';
  $('theme').setAttribute('aria-pressed', String(isLight));
}

$('theme').addEventListener('click', () => {
  const isLight = document.body.classList.contains('dark');
  state.theme = isLight ? 'dark' : 'light';
  save();
  applyTheme();
});

// Follow system changes only if the user never picked a theme
window.matchMedia('(prefers-color-scheme: light)')
  .addEventListener('change', () => { if (!state.theme) applyTheme(); });

// ===== Counter =====
function renderCount() {
  $('count').textContent = state.count;
}

$('click').addEventListener('click', () => {
  state.count++;
  save();
  renderCount();
});

$('decrement').addEventListener('click', () => {
  state.count = Math.max(0, state.count - 1);
  save();
  renderCount();
});

$('reset').addEventListener('click', () => {
  state.count = 0;
  save();
  renderCount();
});

// ===== Checklist =====
const tasks = [...document.querySelectorAll('.task')];

function renderTasks() {
  const done = tasks.filter((t) => t.checked).length;
  tasks.forEach((t) => t.closest('label').classList.toggle('done', t.checked));
  $('progress').textContent = done === tasks.length
    ? '🎉 All done. Ship it!'
    : `${done} / ${tasks.length} done`;
}

tasks.forEach((task, i) => {
  task.checked = Boolean(state.tasks[i]);
  task.addEventListener('change', () => {
    state.tasks = tasks.map((t) => t.checked);
    save();
    renderTasks();
  });
});

// ===== Init =====
applyTheme();
renderCount();
renderTasks();