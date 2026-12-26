# 👨‍🍳 Recipe Page — Cook Along

An interactive recipe page with a serving scaler, tick-off ingredients, step-by-step cooking mode with timers, search, and favorites. Built with HTML, CSS, and Vanilla JavaScript.

## ✨ Features

- **▶ Cook Along Mode** - One step at a time, big readable text, progress bar,
  arrow-key navigation — designed for floury hands and phone-on-counter use
- **⏱️ Step Timers** - Steps with times get a countdown timer (with vibration on mobile)
- **🍽️ Serving Scaler** - Change servings 1–12 and every ingredient quantity
  recalculates (450g chicken for 4 → 675g for 6)
- **✅ Tick-Off Ingredients** - Tap to strike through as you prep
- **🔍 Search** - By recipe name or ingredient ("garlic", "paneer")
- **Filters** - All / Veg / Non-Veg / ❤️ Favorites (saved in `localStorage`)
- **Load More** - Real recipes, 2 at a time, with remaining count
- **Read More Stories** - The technique/history behind each dish
- **No Broken Images** - Emoji hero banners instead of missing .jpg files
- **Project Navigation** - Previous / Next linking via shared `../nav.js` and `../nav.css`

## 🛠️ Tech Stack

- HTML5
- CSS3 (Grid, Flexbox, gradients, responsive)
- JavaScript (Vanilla JS, event delegation, localStorage, Vibration API)
- Google Fonts (Montserrat + Playfair Display)

## 📁 Project Structure

recipe-page/
├── index.html # Search/filter toolbar, recipe list, cook-mode modal
├── styles.css # Recipe cards, scaler, cook mode, responsive
├── script.js # Recipe data, rendering, scaler, timers, favorites
└── README.md # Project documentation

Code

> Also uses shared parent files `../nav.css` and `../nav.js` for previous/next project navigation.

## 🚀 Installation

1. Clone the repository
2. Open `index.html` in your browser, or use VS Code **Live Server**

## 🎮 Usage

- **Search** "chicken" or tap **🟢 Veg** to filter
- Tap **+** on Servings and watch quantities scale
- Tick ingredients off as you gather them
- Hit **▶ Cook Along** and use **Next Step** (or `→` key) while cooking
- Start the built-in timer on timed steps
- Tap 🤍 to favorite a recipe for the Favorites filter

## 🍳 Recipes Included

Chicken Fajitas · Creamy Garlic Pasta · Crispy Masala Dosa ·
Chicken Biryani · Fluffy Pancakes · Rainbow Buddha Bowl

Add your own to the `RECIPES` array in `script.js` — quantities are stored
per base serving so the scaler works automatically:

```javascript
{ qty: 450, unit: 'g', name: 'chicken' }   // scales
{ qty: null, unit: '', name: 'Salt to taste' } // doesn't

📄 License
MIT License

👨‍💻 Author
V. Karthik — Built as part of the 100 Days 100 Websites challenge.
