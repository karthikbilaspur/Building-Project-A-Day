// 33 · Recipe Website — script.js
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

const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[c]));

// ---------- Recipe data: add your recipes here ----------
// ingredients: [quantity for base servings, unit, name]
const RECIPES = [
  { id: 1, emoji: '🥞', cover: 'linear-gradient(135deg,#f59e0b,#ea580c)', category: 'Breakfast',
    veg: true, time: 25, difficulty: 'Easy', rating: 4.9, servings: 2, featured: true,
    title: 'Crispy Masala Dosa',
    desc: 'Golden, crisp dosa with spiced potato filling, coconut chutney and hot sambar.',
    ingredients: [[2,'cup','Dosa batter'],[3,'','Potatoes, boiled'],[1,'','Onion, sliced'],
      [2,'','Green chillies'],[1,'tsp','Mustard seeds'],[8,'','Curry leaves'],
      [0.5,'tsp','Turmeric powder'],[2,'tbsp','Oil'],[1,'tsp','Salt']],
    steps: ['Heat oil, splutter mustard seeds, curry leaves and green chillies.',
      'Add onions and sauté till soft. Add turmeric and salt.',
      'Crumble in the boiled potatoes, mix well and cook 3 minutes. Filling is ready.',
      'Pour a ladle of batter on a hot tawa, spread thin in a circle.',
      'Drizzle oil around the edges. Cook till golden and crisp — no flipping.',
      'Place filling in the centre, fold, and serve hot with chutney and sambar.'] },
  { id: 2, emoji: '🍛', cover: 'linear-gradient(135deg,#dc2626,#f97316)', category: 'Main Course',
    veg: true, time: 35, difficulty: 'Medium', rating: 4.8, servings: 4,
    title: 'Paneer Butter Masala',
    desc: 'Rich, creamy tomato gravy with soft paneer cubes — best with naan or jeera rice.',
    ingredients: [[400,'g','Paneer, cubed'],[4,'','Tomatoes'],[2,'','Onions'],
      [12,'','Cashews'],[3,'tbsp','Butter'],[0.5,'cup','Fresh cream'],
      [1,'tbsp','Ginger-garlic paste'],[2,'tsp','Kashmiri chilli powder'],
      [1,'tsp','Garam masala'],[1,'tsp','Kasuri methi'],[1,'tsp','Salt']],
    steps: ['Blend tomatoes, onions and cashews into a smooth puree.',
      'Melt butter, fry ginger-garlic paste for 1 minute.',
      'Add puree, chilli powder and salt. Cook 10 minutes till oil separates.',
      'Add 1 cup water, simmer 5 minutes. Stir in cream and garam masala.',
      'Add paneer cubes, simmer gently 3 minutes — do not boil hard.',
      'Crush kasuri methi on top. Serve hot.'] },
  { id: 3, emoji: '🍗', cover: 'linear-gradient(135deg,#7c2d12,#dc2626)', category: 'Main Course',
    veg: false, time: 45, difficulty: 'Medium', rating: 4.9, servings: 4,
    title: 'Chicken Biryani',
    desc: 'Layered basmati rice and spiced chicken, sealed and slow-cooked on dum.',
    ingredients: [[750,'g','Chicken, curry cut'],[3,'cup','Basmati rice'],[3,'','Onions, fried crisp'],
      [1,'cup','Curd'],[2,'tbsp','Ginger-garlic paste'],[3,'tbsp','Biryani masala'],
      [0.5,'cup','Mint + coriander leaves'],[4,'tbsp','Ghee'],[1,'pinch','Saffron in warm milk'],
      [2,'tsp','Salt']],
    steps: ['Marinate chicken with curd, ginger-garlic paste, biryani masala, salt and half the fried onions for 1 hour.',
      'Boil rice with whole spices till 70% cooked. Drain.',
      'Layer chicken at the bottom of a heavy pot, rice on top.',
      'Top with fried onions, mint, coriander, ghee and saffron milk.',
      'Seal with foil and lid. Cook on high 5 minutes, then lowest flame 25 minutes.',
      'Rest 10 minutes, open, fluff gently and serve with raita.'] },
  { id: 4, emoji: '🍜', cover: 'linear-gradient(135deg,#0891b2,#22c55e)', category: 'Snacks',
    veg: true, time: 15, difficulty: 'Easy', rating: 4.6, servings: 2,
    title: 'Veg Hakka Noodles',
    desc: 'Street-style smoky noodles tossed with crunchy vegetables on high flame.',
    ingredients: [[200,'g','Hakka noodles'],[1,'cup','Cabbage, shredded'],[1,'','Carrot, julienned'],
      [1,'','Capsicum, sliced'],[3,'','Spring onions'],[2,'tbsp','Soy sauce'],
      [1,'tbsp','Chilli sauce'],[1,'tsp','Vinegar'],[1,'tbsp','Garlic, chopped'],[2,'tbsp','Oil']],
    steps: ['Boil noodles till just done, drain and toss with a little oil.',
      'Heat oil on high flame, fry garlic for 30 seconds.',
      'Add vegetables, stir-fry 2 minutes — keep them crunchy.',
      'Add sauces, vinegar and salt. Toss well.',
      'Add noodles, toss on high flame 1 minute. Garnish with spring onion greens.'] },
  { id: 5, emoji: '🥘', cover: 'linear-gradient(135deg,#16a34a,#84cc16)', category: 'Breakfast',
    veg: true, time: 20, difficulty: 'Easy', rating: 4.7, servings: 2,
    title: 'Idli with Coconut Chutney',
    desc: 'Cloud-soft steamed idlis with fresh coconut chutney and a mustard tadka.',
    ingredients: [[2,'cup','Idli batter'],[1,'cup','Fresh coconut, grated'],[2,'','Green chillies'],
      [1,'inch','Ginger'],[2,'tbsp','Roasted chana dal'],[1,'tsp','Mustard seeds'],
      [6,'','Curry leaves'],[1,'tsp','Oil'],[1,'tsp','Salt']],
    steps: ['Grease idli moulds, pour batter, steam 10–12 minutes. Rest 2 minutes before demoulding.',
      'Blend coconut, chillies, ginger, chana dal, salt and water to a chutney.',
      'Heat oil, splutter mustard seeds and curry leaves, pour over chutney.',
      'Serve hot idlis with chutney and sambar.'] },
  { id: 6, emoji: '🍮', cover: 'linear-gradient(135deg,#db2777,#f59e0b)', category: 'Desserts',
    veg: true, time: 30, difficulty: 'Easy', rating: 4.8, servings: 4,
    title: 'Gulab Jamun',
    desc: 'Soft khoya dumplings soaked in rose-cardamom sugar syrup.',
    ingredients: [[200,'g','Khoya'],[3,'tbsp','Maida'],[0.25,'tsp','Baking soda'],
      [2,'cup','Sugar'],[2,'cup','Water'],[4,'','Cardamom pods'],
      [1,'tsp','Rose water'],[2,'cup','Oil or ghee, for frying']],
    steps: ['Boil sugar, water and cardamom 5 minutes. Add rose water. Syrup should be warm, not boiling.',
      'Knead khoya, maida and baking soda into a soft dough. Rest 10 minutes.',
      'Roll into smooth, crack-free balls.',
      'Fry on low-medium heat, stirring gently, till deep golden.',
      'Drop hot jamuns into warm syrup. Soak at least 1 hour before serving.'] },
  { id: 7, emoji: '🥗', cover: 'linear-gradient(135deg,#059669,#06b6d4)', category: 'Snacks',
    veg: true, time: 10, difficulty: 'Easy', rating: 4.5, servings: 2,
    title: 'Masala Corn Chaat',
    desc: 'Tangy, spicy sweet corn tossed with onion, tomato and chaat masala.',
    ingredients: [[2,'cup','Sweet corn, boiled'],[1,'','Onion, finely chopped'],
      [1,'','Tomato, finely chopped'],[1,'','Green chilli'],[1,'tsp','Chaat masala'],
      [0.5,'tsp','Red chilli powder'],[1,'tbsp','Lemon juice'],[2,'tbsp','Coriander leaves'],
      [0.5,'tsp','Salt']],
    steps: ['Boil or steam corn for 5 minutes. Drain well.',
      'Mix onion, tomato, chilli and coriander in a bowl.',
      'Add hot corn, chaat masala, chilli powder, salt and lemon juice.',
      'Toss and serve immediately while warm.'] },
  { id: 8, emoji: '🍳', cover: 'linear-gradient(135deg,#b45309,#facc15)', category: 'Breakfast',
    veg: false, time: 15, difficulty: 'Easy', rating: 4.7, servings: 2,
    title: 'Egg Bhurji',
    desc: 'Spicy scrambled eggs with onion, tomato and green chilli — pav optional, happiness guaranteed.',
    ingredients: [[4,'','Eggs'],[1,'','Onion, chopped'],[1,'','Tomato, chopped'],
      [2,'','Green chillies'],[1,'tsp','Ginger-garlic paste'],[0.5,'tsp','Turmeric'],
      [1,'tsp','Red chilli powder'],[1,'tsp','Garam masala'],[2,'tbsp','Butter'],[0.5,'tsp','Salt']],
    steps: ['Melt butter, fry onions and chillies till golden.',
      'Add ginger-garlic paste, then tomatoes. Cook till soft and pulpy.',
      'Add turmeric, chilli powder, garam masala and salt.',
      'Pour in beaten eggs. Stir continuously on medium flame.',
      'Cook till just set and still moist. Garnish with coriander, serve with pav or toast.'] },
  { id: 9, emoji: '☕', cover: 'linear-gradient(135deg,#78350f,#d97706)', category: 'Beverages',
    veg: true, time: 8, difficulty: 'Easy', rating: 4.9, servings: 2,
    title: 'Filter Coffee',
    desc: 'Strong South Indian filter coffee, frothed davara-tumbler style.',
    ingredients: [[3,'tbsp','Filter coffee powder'],[0.5,'cup','Hot water'],
      [1.5,'cup','Full-cream milk'],[2,'tsp','Sugar']],
    steps: ['Add coffee powder to the filter, press lightly, pour hot water. Let it drip 10 minutes.',
      'Boil milk till frothy.',
      'Add 2–3 tbsp decoction and sugar to a tumbler, pour in hot milk.',
      'Froth by pouring between davara and tumbler a few times. Serve bubbling.'] },
];

const DIFFICULTY_ORDER = { Easy: 1, Medium: 2, Hard: 3 };
let activeCategory = 'All';
let showFavoritesOnly = false;
let favorites = store.get('recipeFavorites', []);
let openRecipe = null;
let currentServings = 2;

let toastTimer;
function showToast(msg) {
  const toast = $('toast');
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2800);
}

// ---------- Filtering + sorting ----------
function filteredRecipes() {
  const q = $('search-input').value.trim().toLowerCase();
  const vegOnly = $('veg-only').checked;
  const sort = $('sort-select').value;

  const list = RECIPES.filter((r) => {
    if (showFavoritesOnly && !favorites.includes(r.id)) return false;
    if (activeCategory !== 'All' && r.category !== activeCategory) return false;
    if (vegOnly && !r.veg) return false;
    if (!q) return true;
    const haystack = (r.title + ' ' + r.category + ' ' +
      r.ingredients.map((i) => i[2]).join(' ')).toLowerCase();
    return haystack.includes(q);
  });

  const sorters = {
    popular: (a, b) => b.rating - a.rating,
    quick: (a, b) => a.time - b.time,
    easy: (a, b) => DIFFICULTY_ORDER[a.difficulty] - DIFFICULTY_ORDER[b.difficulty],
    az: (a, b) => a.title.localeCompare(b.title),
  };
  return list.sort(sorters[sort]);
}

const metaHtml = (r) => `
  <div class="recipe-meta">
    <span>⏱ ${r.time} min</span>
    <span>📊 ${r.difficulty}</span>
    <span>⭐ ${r.rating}</span>
    <span>${r.veg ? '🟢 Veg' : '🔴 Non-veg'}</span>
  </div>`;

// ---------- Render ----------
function render() {
  const recipes = filteredRecipes();
  const isDefaultView = activeCategory === 'All' && !showFavoritesOnly &&
    !$('veg-only').checked && !$('search-input').value.trim();
  const featured = isDefaultView ? recipes.find((r) => r.featured) : null;
  const gridRecipes = featured ? recipes.filter((r) => r !== featured) : recipes;

  $('featured-recipe').hidden = !featured;
  if (featured) {
    $('featured-recipe').innerHTML = `
      <div class="featured-cover" style="background:${featured.cover}">${featured.emoji}</div>
      <div class="featured-info">
        <span class="tag">⭐ Recipe of the Day · ${escapeHtml(featured.category)}</span>
        <h2>${escapeHtml(featured.title)}</h2>
        <p>${escapeHtml(featured.desc)}</p>
        ${metaHtml(featured)}
      </div>`;
    $('featured-recipe').onclick = () => openReader(featured.id);
  }

  $('recipes-grid').innerHTML = gridRecipes.map((r) => `
    <article class="recipe-card" data-id="${r.id}" tabindex="0">
      <div class="recipe-cover" style="background:${r.cover}">
        ${r.emoji}
        <span class="veg-badge" title="${r.veg ? 'Vegetarian' : 'Non-vegetarian'}">${r.veg ? '🟢' : '🔴'}</span>
        <button class="fav-btn ${favorites.includes(r.id) ? 'saved' : ''}"
                data-favorite="${r.id}" aria-label="Favourite ${escapeHtml(r.title)}">❤</button>
      </div>
      <div class="recipe-info">
        <div><span class="tag">${escapeHtml(r.category)}</span></div>
        <h3>${escapeHtml(r.title)}</h3>
        <p>${escapeHtml(r.desc)}</p>
        ${metaHtml(r)}
      </div>
    </article>`).join('');

  $('empty-state').hidden = recipes.length > 0;
  $('result-count').textContent = showFavoritesOnly
    ? `❤ ${recipes.length} favourite recipe${recipes.length === 1 ? '' : 's'}`
    : `${recipes.length} recipe${recipes.length === 1 ? '' : 's'}${activeCategory !== 'All' ? ' in ' + activeCategory : ''}`;
  $('favorite-count').textContent = favorites.length;

  document.querySelectorAll('.recipe-card').forEach((card) => {
    card.addEventListener('click', (e) => {
      if (e.target.closest('.fav-btn')) return;
      openReader(Number(card.dataset.id));
    });
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') openReader(Number(card.dataset.id));
    });
  });
  document.querySelectorAll('[data-favorite]').forEach((btn) => {
    btn.addEventListener('click', () => toggleFavorite(Number(btn.dataset.favorite)));
  });
}

function toggleFavorite(id) {
  const saved = favorites.includes(id);
  favorites = saved ? favorites.filter((f) => f !== id) : [...favorites, id];
  store.set('recipeFavorites', favorites);
  showToast(saved ? '💔 Removed from favourites' : '❤ Added to favourites!');
  syncReaderFavorite();
  render();
}

// ---------- Filters ----------
const CATEGORIES = ['All', ...new Set(RECIPES.map((r) => r.category))];
$('filter-row').innerHTML = CATEGORIES.map((cat) =>
  `<button class="filter-chip${cat === 'All' ? ' active' : ''}" data-cat="${cat}">${cat}</button>`
).join('');
document.querySelectorAll('.filter-chip').forEach((chip) => {
  chip.addEventListener('click', () => {
    activeCategory = chip.dataset.cat;
    document.querySelectorAll('.filter-chip').forEach((c) =>
      c.classList.toggle('active', c === chip));
    render();
  });
});

let searchTimer;
$('search-input').addEventListener('input', (e) => {
  $('clear-search').hidden = e.target.value === '';
  clearTimeout(searchTimer);
  searchTimer = setTimeout(render, 160);
});
$('clear-search').addEventListener('click', () => {
  $('search-input').value = '';
  $('clear-search').hidden = true;
  render();
  $('search-input').focus();
});
$('veg-only').addEventListener('change', render);
$('sort-select').addEventListener('change', render);
$('favorites-btn').addEventListener('click', () => {
  showFavoritesOnly = !showFavoritesOnly;
  $('favorites-btn').classList.toggle('active', showFavoritesOnly);
  render();
  if (showFavoritesOnly && !favorites.length) showToast('❤ No favourites yet — tap ❤ on any recipe');
});

// ---------- Recipe reader ----------
let lastFocused = null;
function openReader(id) {
  const recipe = RECIPES.find((r) => r.id === id);
  if (!recipe) return;
  openRecipe = recipe;
  currentServings = recipe.servings;
  lastFocused = document.activeElement;

  $('reader-cover').style.background = recipe.cover;
  $('reader-cover').textContent = recipe.emoji;
  $('reader-meta').textContent =
    `${recipe.category} · ⏱ ${recipe.time} min · 📊 ${recipe.difficulty} · ⭐ ${recipe.rating} · ${recipe.veg ? '🟢 Veg' : '🔴 Non-veg'}`;
  $('reader-title').textContent = recipe.title;
  $('reader-desc').textContent = recipe.desc;
  $('steps-list').innerHTML = recipe.steps.map((s) => `<li>${escapeHtml(s)}</li>`).join('');

  renderIngredients();
  resetTimer(recipe.time);
  syncReaderFavorite();
  $('reader-scroll').scrollTop = 0;
  $('reader').hidden = false;
  document.body.style.overflow = 'hidden';
  $('reader-close').focus();
}

function closeReader() {
  $('reader').hidden = true;
  document.body.style.overflow = '';
  stopTimer();
  openRecipe = null;
  if (lastFocused) lastFocused.focus();
  render();
}
$('reader-close').addEventListener('click', closeReader);
$('reader').addEventListener('click', (e) => { if (e.target === $('reader')) closeReader(); });
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !$('reader').hidden) closeReader();
});

// ---------- Serving scaler + ingredient checklist ----------
const formatQty = (n) => {
  const rounded = Math.round(n * 4) / 4; // nearest quarter
  const fractions = { 0.25: '¼', 0.5: '½', 0.75: '¾' };
  const whole = Math.floor(rounded);
  const frac = fractions[rounded - whole] || '';
  if (whole === 0) return frac || String(rounded);
  return frac ? `${whole}${frac}` : String(whole);
};

function renderIngredients() {
  const factor = currentServings / openRecipe.servings;
  $('servings-value').textContent = currentServings;
  $('ingredients-list').innerHTML = openRecipe.ingredients.map(([qty, unit, name]) => `
    <li>
      <label>
        <input type="checkbox" class="ing-check">
        <span class="qty">${formatQty(qty * factor)} ${escapeHtml(unit)}</span>
        <span class="ing-name">${escapeHtml(name)}</span>
      </label>
    </li>`).join('');
  updateIngredientsProgress();
  document.querySelectorAll('.ing-check').forEach((box) => {
    box.addEventListener('change', () => {
      box.closest('li').classList.toggle('checked', box.checked);
      updateIngredientsProgress();
    });
  });
}

function updateIngredientsProgress() {
  const boxes = document.querySelectorAll('.ing-check');
  const done = [...boxes].filter((b) => b.checked).length;
  $('ingredients-progress').textContent =
    done === boxes.length ? '· all ready, start cooking! 🎉' : `· ${done}/${boxes.length} ready`;
}

$('servings-minus').addEventListener('click', () => {
  currentServings = Math.max(1, currentServings - 1);
  renderIngredients();
});
$('servings-plus').addEventListener('click', () => {
  currentServings = Math.min(12, currentServings + 1);
  renderIngredients();
});

// ---------- Cooking timer ----------
let timerSeconds = 0;
let timerTotal = 0;
let timerId = null;

function renderTimer() {
  const m = Math.floor(timerSeconds / 60);
  const s = timerSeconds % 60;
  $('timer-display').textContent =
    `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
function stopTimer() {
  clearInterval(timerId);
  timerId = null;
  $('timer-btn').textContent = 'Start';
}
function resetTimer(minutes) {
  stopTimer();
  timerTotal = timerSeconds = minutes * 60;
  document.querySelector('.timer').classList.remove('done');
  renderTimer();
}
$('timer-btn').addEventListener('click', () => {
  if (timerId) { stopTimer(); return; }
  if (timerSeconds <= 0) timerSeconds = timerTotal;
  document.querySelector('.timer').classList.remove('done');
  $('timer-btn').textContent = 'Pause';
  timerId = setInterval(() => {
    timerSeconds--;
    renderTimer();
    if (timerSeconds <= 0) {
      stopTimer();
      document.querySelector('.timer').classList.add('done');
      if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
      showToast(`⏰ Time's up! Check your ${openRecipe ? openRecipe.title : 'dish'}!`);
    }
  }, 1000);
});
$('timer-reset').addEventListener('click', () => {
  if (openRecipe) resetTimer(openRecipe.time);
});

// ---------- Reader actions ----------
function syncReaderFavorite() {
  if (!openRecipe) return;
  $('reader-favorite-btn').textContent =
    favorites.includes(openRecipe.id) ? '❤ Favourited' : '❤ Favourite';
}
$('reader-favorite-btn').addEventListener('click', () => {
  if (openRecipe) toggleFavorite(openRecipe.id);
});
$('reader-share-btn').addEventListener('click', async () => {
  const url = `${location.origin}${location.pathname}#recipe-${openRecipe.id}`;
  try {
    await navigator.clipboard.writeText(url);
    showToast(`🔗 Link copied for "${openRecipe.title}"`);
  } catch {
    showToast('⚠ Copy failed — copy the URL from the address bar');
  }
});
$('reader-print-btn').addEventListener('click', () => window.print());

// Deep link: #recipe-3 opens that recipe
const deepLink = location.hash.match(/^#recipe-(\d+)$/);
if (deepLink) openReader(Number(deepLink[1]));

// ---------- Dark mode + init ----------
function setTheme(dark) {
  document.body.classList.toggle('dark-mode', dark);
  $('theme-toggle').textContent = dark ? '☀' : '🌙';
}
const savedTheme = store.get('recipeDarkMode', null);
setTheme(savedTheme === true ||
  (savedTheme === null && window.matchMedia('(prefers-color-scheme: dark)').matches));
$('theme-toggle').addEventListener('click', () => {
  const dark = !document.body.classList.contains('dark-mode');
  store.set('recipeDarkMode', dark);
  setTheme(dark);
});

$('about-stats').textContent =
  `${RECIPES.length} recipes · ${CATEGORIES.length - 1} categories · ` +
  `${RECIPES.filter((r) => r.veg).length} vegetarian`;
render();