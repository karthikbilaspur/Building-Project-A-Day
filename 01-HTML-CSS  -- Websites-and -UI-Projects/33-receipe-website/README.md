# 🍳 33 · Recipe Website

A recipe website with live search, veg filter, serving scaler,
ingredient checklist, and a built-in cooking timer.
Part of the Building-Projects-A-Day series by V.Karthik.

## ✨ Features

- Recipe of the Day hero card + responsive recipe grid
- Live search across recipe names, categories, and ingredients
  (search "paneer" or "coconut" to find recipes using them)
- Category filter chips, 🟢 veg-only toggle, sorting
  (popular / quickest / easiest / A–Z)
- Recipe reader modal with:
  - Serving scaler — quantities recalculate with nice fractions (¼ ½ ¾)
  - Ingredient checklist with progress ("3/9 ready")
  - Cooking timer preset to the recipe time, with vibration + toast
  - Favourite, copy-link, and print-friendly view
- Favourites persisted in `localStorage`, favourites-only view
- Deep links: `index.html#recipe-3` opens that recipe directly
- Dark mode with saved preference, `prefers-reduced-motion` support

## 🛠 Technologies Used

- HTML5, CSS3 (grid, gradients, custom properties, print styles)
- Vanilla JavaScript (rendering from data, localStorage, timers)
- Google Fonts (Poppins)

## 📁 Project Structure

33-recipe-website/
├── index.html # Header, hero, recipes, about, reader modal
├── styles.css # Layout, cards, reader, dark mode, print
├── script.js # RECIPES data, search/filter, scaler, timer
└── README.md

Also uses shared `../../nav.css` and `../../nav.js` for previous/next
project navigation and the site footer — remove those two lines from
`index.html` if using the project standalone.

## ✍ Adding a Recipe

Add one object to the `RECIPES` array in `script.js`.
Ingredients are `[quantity, unit, name]` for the base `servings`,
so the scaler can recalculate them:

```js

{ id: 10, emoji: '🍲', cover: 'linear-gradient(135deg,#111,#555)',
  category: 'Main Course', veg: true, time: 30, difficulty: 'Easy',
  rating: 4.8, servings: 2, title: 'My Recipe', desc: 'One-line summary.',
  ingredients: [[2, 'cup', 'Rice'], [1, 'tsp', 'Salt']],
  steps: ['First step…', 'Second step…'] }
  Categories, filters, and stats update automatically.
Set featured: true on one recipe for the hero card.

🚀 Usage
Open index.html in a browser. Search, filter, click a recipe,
scale servings, tick ingredients, and start the timer.

🔮 Future Improvements
 Real food photos per recipe
 Shopping list from checked ingredients
 User-submitted recipes with a form
 Nutrition info per serving
👨‍💻 Author
V. Karthik — Built as part of the 100 Days 100 Websites challenge.
© 2026 V.Karthik. All Rights Reserved.
