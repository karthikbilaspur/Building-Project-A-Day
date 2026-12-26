// qty is per baseServings; scaler recalculates. qty:null = "to taste"
const RECIPES = [
    {
        id: 'fajitas', title: 'Chicken Fajitas', emoji: '🌯', type: 'nonveg', time: 25, level: 'Easy',
        gradient: 'linear-gradient(135deg,#ffcc80,#ef6c00)', baseServings: 4,
        desc: 'Sizzling strips of spiced chicken with charred peppers and onions, wrapped in warm tortillas. Weeknight-fast, restaurant-loud.',
        story: 'Fajitas were born on Texas ranches, where vaqueros grilled the toughest cut of beef over open fire and wrapped it in tortillas. Chicken came later — and honestly, it might be better: it soaks up cumin and chilli like it was made for them. The secret is a screaming-hot pan and not crowding it, so the edges char instead of steam.',
        ingredients: [
            { qty: 450, unit: 'g', name: 'boneless chicken breast, sliced' },
            { qty: 1, unit: '', name: 'bell pepper, sliced' },
            { qty: 1, unit: '', name: 'onion, sliced' },
            { qty: 2, unit: 'cloves', name: 'garlic, minced' },
            { qty: 1, unit: 'tbsp', name: 'olive oil' },
            { qty: 1, unit: 'tsp', name: 'cumin' },
            { qty: 0.5, unit: 'tsp', name: 'chilli powder' },
            { qty: null, unit: '', name: 'Salt and pepper, to taste' },
            { qty: 6, unit: '', name: 'small flour tortillas' },
            { qty: null, unit: '', name: 'Toppings: avocado, sour cream, cheese, cilantro' }
        ],
        steps: [
            { text: 'Toss chicken with cumin, chilli powder, salt and pepper. Rest 10 minutes if you have time.', mins: 10 },
            { text: 'Heat olive oil in a large skillet over medium-high heat until shimmering.' },
            { text: 'Cook chicken in a single layer until browned and cooked through.', mins: 7 },
            { text: 'Remove chicken. In the same pan, cook peppers and onions until tender with charred edges.', mins: 5 },
            { text: 'Add garlic, stir for 1 minute until fragrant.', mins: 1 },
            { text: 'Return chicken to the pan and toss everything together.' },
            { text: 'Warm tortillas wrapped in a damp paper towel in the microwave.', mins: 1 },
            { text: 'Assemble: chicken mixture on tortilla, add toppings, fold and eat immediately. 🌯' }
        ]
    },
    {
        id: 'pasta', title: 'Creamy Garlic Pasta', emoji: '🍝', type: 'veg', time: 20, level: 'Easy',
        gradient: 'linear-gradient(135deg,#ffe082,#f9a825)', baseServings: 2,
        desc: 'Silky garlic-parmesan sauce clinging to every strand. One pan, 20 minutes, zero leftovers.',
        story: 'The trick nobody tells you: pasta water is an ingredient. That starchy liquid emulsifies butter and parmesan into a glossy sauce instead of an oily puddle. Save a mug of it before draining — always.',
        ingredients: [
            { qty: 200, unit: 'g', name: 'spaghetti' },
            { qty: 4, unit: 'cloves', name: 'garlic, sliced' },
            { qty: 2, unit: 'tbsp', name: 'butter' },
            { qty: 150, unit: 'ml', name: 'fresh cream' },
            { qty: 40, unit: 'g', name: 'parmesan, grated' },
            { qty: 1, unit: 'tsp', name: 'chilli flakes' },
            { qty: null, unit: '', name: 'Salt, black pepper, parsley' }
        ],
        steps: [
            { text: 'Boil pasta in well-salted water until just shy of done. Save 1 cup pasta water!', mins: 9 },
            { text: 'Melt butter on low heat, gently fry garlic until golden — not brown.', mins: 2 },
            { text: 'Pour in cream, simmer until slightly thick.', mins: 3 },
            { text: 'Add drained pasta plus splashes of pasta water, tossing until glossy.', mins: 2 },
            { text: 'Off heat, stir in parmesan, chilli flakes, pepper. Serve with parsley. 🍝' }
        ]
    },
    {
        id: 'dosa', title: 'Crispy Masala Dosa', emoji: '🫓', type: 'veg', time: 30, level: 'Medium',
        gradient: 'linear-gradient(135deg,#ffab91,#d84315)', baseServings: 4,
        desc: 'Golden, shattering-crisp dosa wrapped around spiced potato masala, with coconut chutney.',
        story: 'A great dosa is physics: fermented batter hitting a hot-but-not-smoking tawa, spread in one spiral before it sets. Too hot and it tears; too cool and it sticks. The onion-rub trick seasons the pan and controls the heat.',
        ingredients: [
            { qty: 500, unit: 'ml', name: 'fermented dosa batter' },
            { qty: 4, unit: '', name: 'potatoes, boiled' },
            { qty: 1, unit: '', name: 'onion, sliced' },
            { qty: 1, unit: 'tsp', name: 'mustard seeds' },
            { qty: 0.5, unit: 'tsp', name: 'turmeric' },
            { qty: 2, unit: '', name: 'green chillies' },
            { qty: null, unit: '', name: 'Curry leaves, oil, salt' }
        ],
        steps: [
            { text: 'Temper mustard seeds, curry leaves, chillies in oil. Add onion, fry soft.', mins: 4 },
            { text: 'Add turmeric and roughly mashed potato with salt. Mix — masala done.' },
            { text: 'Heat tawa, rub with halved onion dipped in oil, sprinkle water — it should sizzle away.' },
            { text: 'Pour a ladle of batter, spiral outward thin. Drizzle oil on edges.', mins: 2 },
            { text: 'When golden and crisp, place masala in centre, fold, serve with chutney + sambar. 🫓' }
        ]
    },
    {
        id: 'biryani', title: 'Chicken Biryani', emoji: '🍛', type: 'nonveg', time: 75, level: 'Hard',
        gradient: 'linear-gradient(135deg,#ce93d8,#6a1b9a)', baseServings: 6,
        desc: 'Layered basmati and marinated chicken, sealed and dum-cooked. The weekend project worth every minute.',
        story: 'Biryani is architecture: rice at 70% cooked, chicken raw in marinade, layers separated by fried onions and saffron milk, then sealed so steam finishes everything together. Open it too early and the magic escapes — patience is the final ingredient.',
        ingredients: [
            { qty: 750, unit: 'g', name: 'chicken, curry cut' },
            { qty: 600, unit: 'g', name: 'basmati rice, soaked 30 min' },
            { qty: 200, unit: 'g', name: 'curd' },
            { qty: 3, unit: '', name: 'onions, fried crisp' },
            { qty: 2, unit: 'tbsp', name: 'biryani masala' },
            { qty: 1, unit: 'tbsp', name: 'ginger-garlic paste' },
            { qty: null, unit: '', name: 'Saffron milk, mint, coriander, ghee, whole spices' }
        ],
        steps: [
            { text: 'Marinate chicken in curd, masala, ginger-garlic, half the fried onions. Minimum 1 hour.', mins: 60 },
            { text: 'Boil rice with whole spices until 70% cooked — grain breaks but has a bite. Drain.', mins: 7 },
            { text: 'Layer: chicken at bottom, rice over it, fried onions, herbs, saffron milk, ghee.' },
            { text: 'Seal lid with dough or foil. High heat 5 min, then lowest heat for dum.', mins: 40 },
            { text: 'Rest sealed 10 minutes. Open, fluff gently from the sides, serve with raita. 🍛', mins: 10 }
        ]
    },
    {
        id: 'pancakes', title: 'Fluffy Pancakes', emoji: '🥞', type: 'veg', time: 15, level: 'Easy',
        gradient: 'linear-gradient(135deg,#f8bbd0,#c2185b)', baseServings: 4,
        desc: 'Tall, cloud-soft pancakes with crisp buttery edges. Sunday morning, sorted.',
        story: 'Lumpy batter makes fluffy pancakes. Overmixing develops gluten and turns them rubbery, so stir until just combined and walk away. The bubbles on top tell you when to flip — trust them.',
        ingredients: [
            { qty: 250, unit: 'g', name: 'flour' },
            { qty: 2, unit: 'tbsp', name: 'sugar' },
            { qty: 2, unit: 'tsp', name: 'baking powder' },
            { qty: 300, unit: 'ml', name: 'milk' },
            { qty: 1, unit: '', name: 'egg' },
            { qty: 2, unit: 'tbsp', name: 'melted butter' },
            { qty: null, unit: '', name: 'Honey or maple syrup, to serve' }
        ],
        steps: [
            { text: 'Whisk dry ingredients. Whisk milk, egg, butter separately.' },
            { text: 'Combine wet into dry — stir until JUST mixed. Lumps are fine!' },
            { text: 'Rest batter 5 minutes. This is where the fluff is born.', mins: 5 },
            { text: 'Ladle onto buttered pan, medium-low. Flip when bubbles pop on top.', mins: 2 },
            { text: 'Cook 1 more minute. Stack high, drown in honey. 🥞', mins: 1 }
        ]
    },
    {
        id: 'salad', title: 'Rainbow Buddha Bowl', emoji: '🥗', type: 'veg', time: 15, level: 'Easy',
        gradient: 'linear-gradient(135deg,#a5d6a7,#2e7d32)', baseServings: 2,
        desc: 'Crunchy vegetables, chickpeas and tahini-lemon dressing over fluffy quinoa.',
        story: 'Buddha bowls work when every bite has contrast: something crunchy, something creamy, something tangy, something warm. Arrange in sections instead of tossing — it genuinely tastes better when you compose each forkful.',
        ingredients: [
            { qty: 150, unit: 'g', name: 'quinoa' },
            { qty: 240, unit: 'g', name: 'chickpeas, drained' },
            { qty: 1, unit: '', name: 'carrot, julienned' },
            { qty: 0.5, unit: '', name: 'red cabbage, shredded' },
            { qty: 1, unit: '', name: 'avocado' },
            { qty: 3, unit: 'tbsp', name: 'tahini' },
            { qty: 1, unit: '', name: 'lemon, juiced' }
        ],
        steps: [
            { text: 'Cook quinoa until spirals unfurl. Fluff with a fork.', mins: 15 },
            { text: 'Whisk tahini, lemon, pinch of salt, water until pourable.' },
            { text: 'Arrange quinoa, chickpeas, vegetables, avocado in sections in bowls.' },
            { text: 'Drizzle dressing generously. Eat the rainbow. 🥗' }
        ]
    }
];

const PAGE_SIZE = 2;
let visibleCount = PAGE_SIZE;
let filter = 'all';
let search = '';
let favorites = JSON.parse(localStorage.getItem('recipe-favs') || '[]');
const servings = {}; // recipeId -> current servings

const fmtQty = n => {
    const rounded = Math.round(n * 4) / 4;
    return Number.isInteger(rounded) ? rounded : rounded.toFixed(2).replace(/0$/, '');
};

function filteredRecipes() {
    return RECIPES.filter(r => {
        const matchesFilter = filter === 'all' || r.type === filter ||
            (filter === 'fav' && favorites.includes(r.id));
        const haystack = (r.title + ' ' + r.ingredients.map(i => i.name).join(' ')).toLowerCase();
        return matchesFilter && haystack.includes(search);
    });
}

function recipeHtml(r) {
    const serve = servings[r.id] || r.baseServings;
    const scale = serve / r.baseServings;
    const isFav = favorites.includes(r.id);
    return `
  <section class="recipe-container" data-id="${r.id}">
    <div class="recipe-hero" style="background:${r.gradient}">
      ${r.emoji}
      <button class="fav-btn" data-action="fav" title="Favorite">${isFav ? '❤️' : '🤍'}</button>
    </div>
    <div class="recipe-body">
      <h2>${r.title}</h2>
      <div class="meta">
        <span>⏱️ ${r.time} min</span><span>📊 ${r.level}</span>
        <span>${r.type === 'veg' ? '🟢 Veg' : '🔴 Non-Veg'}</span>
      </div>
      <p class="description">${r.desc}</p>
      <button class="read-more-button" data-action="readmore">Read More</button>
      <button class="cook-btn" data-action="cook">▶ Cook Along</button>
      <div class="read-more-content"><p>${r.story}</p></div>

      <div class="servings">
        🍽️ Servings
        <button data-action="serve-minus">−</button>
        <span class="count">${serve}</span>
        <button data-action="serve-plus">+</button>
        <small>Quantities update automatically</small>
      </div>

      <h3>Ingredients <small style="color:#bcaaa4">(tap to tick off)</small></h3>
      <ul class="ingredients">
        ${r.ingredients.map(i => `
          <li><label><input type="checkbox">
          <span>${i.qty === null ? '' : `<strong>${fmtQty(i.qty * scale)} ${i.unit}</strong> `}${i.name}</span>
          </label></li>`).join('')}
      </ul>

      <h3>Instructions</h3>
      <ol class="instructions">
        ${r.steps.map(s => `<li>${s.text}${s.mins ? `<button class="step-timer" data-mins="${s.mins}">⏱️ ${s.mins} min</button>` : ''}</li>`).join('')}
      </ol>
    </div>
  </section>`;
}

function render() {
    const list = filteredRecipes();
    document.getElementById('recipe-list').innerHTML =
        list.slice(0, visibleCount).map(recipeHtml).join('');
    document.getElementById('no-results').style.display = list.length ? 'none' : 'block';
    const btn = document.getElementById('load-more-btn');
    btn.style.display = visibleCount < list.length ? 'inline-block' : 'none';
    btn.textContent = `Load More Recipes (${list.length - visibleCount} remaining)`;
}
render();

document.getElementById('load-more-btn').addEventListener('click', () => {
    visibleCount += PAGE_SIZE;
    render();
});
document.getElementById('search-input').addEventListener('input', e => {
    search = e.target.value.toLowerCase().trim();
    visibleCount = PAGE_SIZE;
    render();
});
document.querySelectorAll('.filter-btn').forEach(btn =>
    btn.addEventListener('click', () => {
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        filter = btn.dataset.filter;
        visibleCount = PAGE_SIZE;
        render();
    }));

// One delegated listener for everything inside recipe cards
document.getElementById('recipe-list').addEventListener('click', e => {
    const card = e.target.closest('.recipe-container');
    if (!card) return;
    const recipe = RECIPES.find(r => r.id === card.dataset.id);
    const action = e.target.dataset.action;

    if (action === 'readmore') {
        const content = card.querySelector('.read-more-content');
        content.classList.toggle('open');
        e.target.textContent = content.classList.contains('open') ? 'Read Less' : 'Read More';
    }
    if (action === 'fav') {
        favorites = favorites.includes(recipe.id)
            ? favorites.filter(id => id !== recipe.id)
            : [...favorites, recipe.id];
        localStorage.setItem('recipe-favs', JSON.stringify(favorites));
        render();
    }
    if (action === 'serve-plus' || action === 'serve-minus') {
        const current = servings[recipe.id] || recipe.baseServings;
        servings[recipe.id] = Math.min(12, Math.max(1, current + (action === 'serve-plus' ? 1 : -1)));
        render();
    }
    if (action === 'cook') openCookMode(recipe);
    if (e.target.classList.contains('step-timer')) {
        openCookMode(recipe);
        startStepTimer(Number(e.target.dataset.mins));
    }
    if (e.target.type === 'checkbox') {
        e.target.closest('label').classList.toggle('done', e.target.checked);
    }
});

// --- Cook Along mode ---
let cookRecipe = null, cookStep = 0, timerId = null;
const modal = document.getElementById('cook-modal');

function openCookMode(recipe) {
    cookRecipe = recipe;
    cookStep = 0;
    modal.style.display = 'block';
    showCookStep();
}
function showCookStep() {
    clearInterval(timerId);
    const step = cookRecipe.steps[cookStep];
    document.getElementById('cook-progress').textContent =
        `${cookRecipe.title} · Step ${cookStep + 1} of ${cookRecipe.steps.length}`;
    document.getElementById('cook-fill').style.width =
        `${((cookStep + 1) / cookRecipe.steps.length) * 100}%`;
    document.getElementById('cook-emoji').textContent = cookRecipe.emoji;
    document.getElementById('cook-step').textContent = step.text;
    document.getElementById('timer-area').innerHTML = step.mins
        ? `<button class="timer-btn" onclick="startStepTimer(${step.mins})">⏱️ Start ${step.mins} min timer</button>` : '';
    document.getElementById('cook-prev').disabled = cookStep === 0;
    document.getElementById('cook-next').textContent =
        cookStep === cookRecipe.steps.length - 1 ? 'Finish 🎉' : 'Next Step →';
}
function startStepTimer(mins) {
    clearInterval(timerId);
    let seconds = mins * 60;
    const area = document.getElementById('timer-area');
    const tick = () => {
        const m = Math.floor(seconds / 60), s = seconds % 60;
        area.innerHTML = `<div class="timer-display">⏱️ ${m}:${String(s).padStart(2, '0')}</div>`;
        if (seconds <= 0) {
            clearInterval(timerId);
            area.innerHTML = '<div class="timer-display">🔔 Time\'s up!</div>';
            if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
            return;
        }
        seconds--;
    };
    tick();
    timerId = setInterval(tick, 1000);
}
document.getElementById('cook-prev').addEventListener('click', () => { cookStep--; showCookStep(); });
document.getElementById('cook-next').addEventListener('click', () => {
    if (cookStep === cookRecipe.steps.length - 1) {
        document.getElementById('cook-step').textContent = `🎉 ${cookRecipe.title} is ready. Enjoy your meal!`;
        document.getElementById('timer-area').innerHTML = '';
        document.getElementById('cook-next').textContent = 'Close';
        cookStep++; // next click closes
    } else if (cookStep >= cookRecipe.steps.length) {
        closeCookMode();
    } else { cookStep++; showCookStep(); }
});
function closeCookMode() { modal.style.display = 'none'; clearInterval(timerId); }
document.querySelector('.close').addEventListener('click', closeCookMode);
window.addEventListener('click', e => { if (e.target === modal) closeCookMode(); });
document.addEventListener('keydown', e => {
    if (modal.style.display !== 'block') return;
    if (e.key === 'Escape') closeCookMode();
    if (e.key === 'ArrowRight') document.getElementById('cook-next').click();
    if (e.key === 'ArrowLeft' && cookStep > 0) { cookStep--; showCookStep(); }
});