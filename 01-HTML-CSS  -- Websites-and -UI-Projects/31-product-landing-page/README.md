
# 💻 Laptop Comparison

Compare any two laptops side by side with a full spec table, automatic winner highlighting per category, and an overall verdict. Built with HTML, CSS, and Vanilla JavaScript.

## ✨ Features

- Pick Any 2 of 6 Laptops - Dropdown selectors for both slots
- Spec Table - Price, processor, RAM, storage, display, resolution, battery, weight, graphics, OS, rating
- Winner Highlighting - Better value in each row is highlighted green with a ✓
- Smart Scoring - Lower is better for price and weight, higher is better for the rest
- Verdict Banner - Overall winner, tie detection, and same-laptop warning
- Win Count Badges - Each card shows how many categories it won
- Recommended Grid - All laptops as cards; "Compare This" loads one into the comparison and scrolls up
- Responsive - Cards stack on mobile, table scrolls horizontally
- Project Navigation - Previous / Next linking via shared `../nav.js` and `../nav.css`

## 🛠️ Tech Stack

- HTML5
- CSS3 (Flexbox, Grid, Gradients)
- JavaScript (Vanilla JS, Array methods, Event Delegation)
- Google Fonts (Montserrat)
- Font Awesome 6.2.1 (CDN)

## 📁 Project Structure

laptop-comparison/
├── index.html    # Selectors, versus cards, spec table, recommendations
├── styles.css    # Cards, table, winner highlight, responsive layout
├── script.js     # Laptop data, comparison logic, verdict
└── README.md     # Project documentation

> Also uses shared parent files `../nav.css` and `../nav.js` for previous/next project navigation.

## 🚀 How to Run

1. Keep `index.html`, `styles.css`, and `script.js` in the same folder
2. Open `index.html` in your browser, or use VS Code Live Server
3. Change either dropdown to compare a different pair

## ⚙️ How Scoring Works

Each spec row defines whether higher or lower is better:

```javascript
{ label: "Price",  value: l => l.price,  higherBetter: false }
{ label: "RAM",    value: l => l.ram,    higherBetter: true }
{ label: "Weight", value: l => l.weight, higherBetter: false }
````

Text-only specs (resolution, graphics, OS) are shown but not scored. Ties in a row award no point.

## ➕ Adding a Laptop

Add one object to the `LAPTOPS` array in `script.js` — dropdowns, table, and recommendation grid update automatically.

MIT License
