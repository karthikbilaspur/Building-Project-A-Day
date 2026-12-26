# 🛍️ Product Comparison

A sample product catalogue with live search, category filters, sorting, and side-by-side comparison of up to 3 products. Built with HTML, CSS, and Vanilla JavaScript.

## ✨ Features

- 🔍 Live Search — Matches name, category, and specs (try "HEPA" or "OLED")
- 🗂️ Category Filter — Electronics, Home, Fitness
- ↕️ Sorting — Price low→high, high→low, or highest rated
- ⚖️ Compare up to 3 — Checkboxes lock at 3, no annoying alerts
- 🏆 Best-Value Highlight — Cheapest price and highest rating marked ✓ in the table
- 💾 Persistent Selection — Your picks survive a refresh via `localStorage`
- 🧹 Clear Comparison — Reset selection and table in one click
- 🇮🇳 INR Formatting — Prices formatted with `toLocaleString('en-IN')`
- Project Navigation — Previous / Next linking via shared `../nav.js` and `../nav.css`

## 🛠 Tech Stack

- HTML5
- CSS3 (Grid, Flexbox, responsive)
- JavaScript (Vanilla JS, localStorage, derived rendering)
- Google Fonts (Montserrat)

## 📁 Project Structure

113-product-comparison/
├── index.html       # Toolbar, product grid, comparison panel
├── styles.css       # Product cards, table, best-value highlight
├── script.js        # Catalogue data, filters, sort, comparison
├── output-images/   # Screenshots and output images
└── README.md        # Project documentation

> Also uses shared parent files `../nav.css` and `../nav.js` for previous/next project navigation.

## 🚀 Installation

1. Clone the repository
2. Open `index.html` in your browser, or use VS Code Live Server

## 🎮 Usage

- Search or filter to narrow the catalogue
- Tick Compare on 2–3 products
- Hit Compare selected to see them side by side
- Look for the ✓ marks — cheapest and highest rated

## 📊 How Comparison Works

Best values are derived from the selected products at render time (`Math.min` price, `Math.max` rating) instead of stored flags — so highlights are always correct no matter which combination you pick, including ties.

## 🔮 Future Improvements

- [x] Highlight cheapest / highest rated
- [x] Sort by price and rating
- [ ] Price range slider
- [ ] More spec rows (battery, warranty, weight)
- [ ] "Best overall" score combining price + rating
- [ ] Load products from a JSON file

## 📄 License

MIT License

## 👨‍💻 Author

V. Karthik — Built as part of the 135 websites challenge
