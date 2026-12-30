const GLASS_ML = 250;
const STORAGE_KEY = 'drink-water';

const glassesEl = document.getElementById('glasses');
const fillEl = document.getElementById('fill');
const pctEl = document.getElementById('pct');
const cupEl = document.getElementById('cup');
const statusEl = document.getElementById('status');
const goalSelect = document.getElementById('goal');

const today = () => new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD, local time

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    // New day = fresh start, but keep the chosen goal
    if (saved && saved.date === today()) return saved;
    return { date: today(), goal: saved?.goal || 2000, count: 0 };
  } catch {
    return { date: today(), goal: 2000, count: 0 };
  }
}

let state = loadState();
goalSelect.value = String(state.goal);

const totalGlasses = () => Math.round(state.goal / GLASS_ML);

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function render() {
  const total = totalGlasses();
  state.count = Math.min(state.count, total);

  glassesEl.innerHTML = '';
  for (let i = 0; i < total; i++) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `glass${i < state.count ? ' full' : ''}`;
    btn.textContent = '250ml';
    btn.setAttribute('aria-pressed', String(i < state.count));
    btn.setAttribute('aria-label', `Glass ${i + 1} of ${total}`);
    btn.addEventListener('click', () => {
      // Clicking the last full glass undoes it, so you can reach 0
      state.count = state.count === i + 1 ? i : i + 1;
      save();
      render();
    });
    glassesEl.appendChild(btn);
  }

  const drankMl = state.count * GLASS_ML;
  const remainingMl = Math.max(0, state.goal - drankMl);
  const pct = Math.round((drankMl / state.goal) * 100);

  fillEl.style.height = `${pct}%`;
  pctEl.textContent = `${pct}%`;
  cupEl.setAttribute('aria-valuenow', String(pct));

  if (remainingMl === 0) {
    statusEl.textContent = `🎉 Goal complete! ${drankMl}ml / ${state.goal}ml`;
    statusEl.className = 'status done';
  } else {
    statusEl.textContent = `${drankMl}ml drank · ${remainingMl}ml (${remainingMl / GLASS_ML} glasses) to go`;
    statusEl.className = 'status';
  }
}

goalSelect.addEventListener('change', () => {
  state.goal = Number(goalSelect.value);
  save();
  render();
});

document.getElementById('reset').addEventListener('click', () => {
  if (state.count > 0 && !confirm('Reset today\'s water count to 0?')) return;
  state.count = 0;
  save();
  render();
});

save();
render();