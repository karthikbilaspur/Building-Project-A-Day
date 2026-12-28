// Smart Search Bar — script.js
const $ = (id) => document.getElementById(id);

const store = {
  get(key, fallback) {
    try {
      const v = localStorage.getItem(key);
      return v === null ? fallback : JSON.parse(v);
    } catch { return fallback; }
  },
  set(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* ignore */ }
  },
};

// ---------- Data: swap with your own list / API ----------
const ITEMS = [
  { icon: '🕐', title: 'Dynamic Analog Clock', category: 'UI', tags: ['time', 'timezone', 'theme'], desc: 'Smooth-sweep clock with world timezones and custom colors.' },
  { icon: '🛡', title: 'Ultimate Verification', category: 'Forms', tags: ['otp', 'login', 'security'], desc: 'OTP portal with expiry countdown, attempt limits and resend cooldown.' },
  { icon: '💬', title: 'Client Success Stories', category: 'UI', tags: ['testimonials', 'carousel', 'reviews'], desc: 'Flip-card testimonial carousel with autoplay and swipe.' },
  { icon: '🌦', title: 'Weather Application', category: 'API', tags: ['forecast', 'open-meteo', 'city'], desc: 'Live weather and forecast using the Open-Meteo API.' },
  { icon: '🛒', title: 'Ecommerce Website', category: 'API', tags: ['shop', 'cart', 'products'], desc: 'Storefront with search, category filters and cart persistence.' },
  { icon: '🧮', title: 'Calculator', category: 'Tools', tags: ['math', 'arithmetic'], desc: 'Keyboard-friendly calculator with history.' },
  { icon: '✅', title: 'Todo List', category: 'Tools', tags: ['tasks', 'productivity', 'crud'], desc: 'Task manager with filters and localStorage persistence.' },
  { icon: '🎲', title: 'Dice Roller', category: 'Games', tags: ['random', 'fun'], desc: 'Roll dice with animation and roll history.' },
  { icon: '🐍', title: 'Snake Game', category: 'Games', tags: ['canvas', 'arcade'], desc: 'Classic snake on canvas with score and levels.' },
  { icon: '📝', title: 'Notes App', category: 'Tools', tags: ['markdown', 'crud', 'storage'], desc: 'Create, edit and search notes, saved locally.' },
  { icon: '🔐', title: 'Password Generator', category: 'Tools', tags: ['security', 'random'], desc: 'Strong passwords with length and character options.' },
  { icon: '🎨', title: 'Drawing Canvas', category: 'UI', tags: ['canvas', 'paint', 'colors'], desc: 'Draw with brush sizes, colors and PNG export.' },
];

const CATEGORIES = ['All', ...new Set(ITEMS.map((i) => i.category))];
let activeCategory = 'All';
let activeSuggestion = -1;
let currentSuggestions = []; // [{type:'item'|'recent', label, item?}]

// ---------- Helpers ----------
const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[c]));

function highlight(text, query) {
  const safe = escapeHtml(text);
  if (!query) return safe;
  const pattern = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'ig');
  return safe.replace(pattern, '<mark>$1</mark>');
}

let toastTimer;
function showToast(msg) {
  const toast = $('toast');
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
}

const debounce = (fn, ms) => {
  let t;
  return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), ms); };
};

// ---------- Search logic ----------
function search(query) {
  const q = query.trim().toLowerCase();
  return ITEMS
    .filter((i) => activeCategory === 'All' || i.category === activeCategory)
    .map((item) => {
      if (!q) return { item, score: 1 };
      const title = item.title.toLowerCase();
      let score = 0;
      if (title.startsWith(q)) score += 10;
      else if (title.includes(q)) score += 6;
      if (item.category.toLowerCase().includes(q)) score += 3;
      if (item.tags.some((t) => t.includes(q))) score += 4;
      if (item.desc.toLowerCase().includes(q)) score += 2;
      return { item, score };
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((r) => r.item);
}

// ---------- Render results ----------
function renderResults() {
  const query = $('search-input').value;
  const results = search(query);

  $('results-grid').innerHTML = results.map((item) => `
    <article class="result-card" tabindex="0" data-title="${escapeHtml(item.title)}">
      <div class="r-icon">${item.icon}</div>
      <h3>${highlight(item.title, query.trim())}</h3>
      <p>${highlight(item.desc, query.trim())}</p>
      <span class="tag">${escapeHtml(item.category)}</span>
      ${item.tags.map((t) => `<span class="tag">#${escapeHtml(t)}</span>`).join('')}
    </article>`).join('');

  $('empty-state').hidden = results.length > 0;
  $('empty-query').textContent = query.trim();
  $('result-count').textContent = query.trim()
    ? `${results.length} result${results.length === 1 ? '' : 's'} for "${query.trim()}"`
    : `Showing all ${results.length} projects`;

  document.querySelectorAll('.result-card').forEach((card) => {
    const open = () => showToast(`🚀 Opening ${card.dataset.title}…`);
    card.addEventListener('click', open);
    card.addEventListener('keydown', (e) => { if (e.key === 'Enter') open(); });
  });
}

// ---------- Category filters ----------
$('filter-row').innerHTML = CATEGORIES.map((cat) =>
  `<button class="filter-chip${cat === 'All' ? ' active' : ''}" data-cat="${cat}">${cat}</button>`
).join('');

document.querySelectorAll('.filter-chip').forEach((chip) => {
  chip.addEventListener('click', () => {
    activeCategory = chip.dataset.cat;
    document.querySelectorAll('.filter-chip').forEach((c) =>
      c.classList.toggle('active', c === chip));
    renderResults();
    renderSuggestions();
  });
});

// ---------- Recent searches ----------
const getRecents = () => store.get('recentSearches', []);
function saveRecent(term) {
  const clean = term.trim();
  if (clean.length < 2) return;
  const recents = [clean, ...getRecents().filter(
    (r) => r.toLowerCase() !== clean.toLowerCase())].slice(0, 6);
  store.set('recentSearches', recents);
}

// ---------- Suggestions dropdown ----------
function renderSuggestions() {
  const query = $('search-input').value.trim();
  const box = $('suggestions');
  activeSuggestion = -1;

  if (!query) {
    const recents = getRecents();
    if (!recents.length) { box.hidden = true; $('search-input').setAttribute('aria-expanded', 'false'); return; }
    currentSuggestions = recents.map((r) => ({ type: 'recent', label: r }));
    box.innerHTML = `
      <li class="suggestions-head">Recent searches
        <button type="button" id="clear-recents">Clear all</button></li>
      ${recents.map((r, i) => `
        <li class="suggestion" role="option" data-index="${i}">
          <span class="s-icon">🕘</span>
          <span class="s-text">${escapeHtml(r)}</span>
          <button type="button" class="s-remove" data-remove="${escapeHtml(r)}" aria-label="Remove ${escapeHtml(r)}">✕</button>
        </li>`).join('')}`;
  } else {
    const matches = search(query).slice(0, 6);
    if (!matches.length) { box.hidden = true; $('search-input').setAttribute('aria-expanded', 'false'); return; }
    currentSuggestions = matches.map((item) => ({ type: 'item', label: item.title, item }));
    box.innerHTML = matches.map((item, i) => `
      <li class="suggestion" role="option" data-index="${i}">
        <span class="s-icon">${item.icon}</span>
        <span class="s-text">${highlight(item.title, query)}</span>
        <span class="s-cat">${escapeHtml(item.category)}</span>
      </li>`).join('');
  }

  box.hidden = false;
  $('search-input').setAttribute('aria-expanded', 'true');

  box.querySelectorAll('.suggestion').forEach((el) => {
    el.addEventListener('mousedown', (e) => {
      if (e.target.classList.contains('s-remove')) return;
      e.preventDefault(); // keep focus in input
      pickSuggestion(Number(el.dataset.index));
    });
  });
  box.querySelectorAll('.s-remove').forEach((btn) => {
    btn.addEventListener('mousedown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      store.set('recentSearches', getRecents().filter((r) => r !== btn.dataset.remove));
      renderSuggestions();
    });
  });
  const clearAll = $('clear-recents');
  if (clearAll) clearAll.addEventListener('mousedown', (e) => {
    e.preventDefault();
    store.set('recentSearches', []);
    renderSuggestions();
  });
}

function pickSuggestion(index) {
  const picked = currentSuggestions[index];
  if (!picked) return;
  $('search-input').value = picked.label;
  $('clear-btn').hidden = false;
  saveRecent(picked.label);
  $('suggestions').hidden = true;
  renderResults();
  if (picked.type === 'item') showToast(`🚀 Opening ${picked.label}…`);
}

function setActiveSuggestion(index) {
  const items = $('suggestions').querySelectorAll('.suggestion');
  if (!items.length) return;
  activeSuggestion = (index + items.length) % items.length;
  items.forEach((el, i) => el.classList.toggle('active', i === activeSuggestion));
  items[activeSuggestion].scrollIntoView({ block: 'nearest' });
}

// ---------- Input events ----------
const input = $('search-input');
const debouncedRender = debounce(() => { renderResults(); renderSuggestions(); }, 160);

input.addEventListener('input', () => {
  $('clear-btn').hidden = input.value === '';
  debouncedRender();
});
input.addEventListener('focus', renderSuggestions);
input.addEventListener('blur', () => setTimeout(() => { $('suggestions').hidden = true; }, 120));

input.addEventListener('keydown', (e) => {
  const open = !$('suggestions').hidden;
  if (e.key === 'ArrowDown' && open) { e.preventDefault(); setActiveSuggestion(activeSuggestion + 1); }
  else if (e.key === 'ArrowUp' && open) { e.preventDefault(); setActiveSuggestion(activeSuggestion - 1); }
  else if (e.key === 'Enter') {
    if (open && activeSuggestion >= 0) pickSuggestion(activeSuggestion);
    else submitSearch();
  } else if (e.key === 'Escape') {
    $('suggestions').hidden = true;
    input.blur();
  }
});

function submitSearch() {
  saveRecent(input.value);
  $('suggestions').hidden = true;
  renderResults();
  const count = search(input.value).length;
  showToast(count ? `🔍 ${count} result${count === 1 ? '' : 's'} found` : '😕 No results found');
}

$('search-btn').addEventListener('click', submitSearch);
$('clear-btn').addEventListener('click', () => {
  input.value = '';
  $('clear-btn').hidden = true;
  renderResults();
  input.focus();
  renderSuggestions();
});

// Press "/" anywhere to jump to search
document.addEventListener('keydown', (e) => {
  if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) {
    e.preventDefault();
    input.focus();
    input.select();
  }
});

// ---------- Dark mode + init ----------
function setTheme(dark) {
  document.body.classList.toggle('dark-mode', dark);
  $('theme-toggle').textContent = dark ? '☀' : '🌙';
}
const savedTheme = store.get('darkMode', null);
setTheme(savedTheme === true ||
  (savedTheme === null && window.matchMedia('(prefers-color-scheme: dark)').matches));
$('theme-toggle').addEventListener('click', () => {
  const dark = !document.body.classList.contains('dark-mode');
  store.set('darkMode', dark);
  setTheme(dark);
});

renderResults();