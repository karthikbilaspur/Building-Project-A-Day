# Expense Tracker

CRUD, localStorage, category chart with Chart.js, CSV export.

## Advanced Features

- Full CRUD: add, edit, delete (with confirmation), all by transaction ID
- Income/Expense toggle with matching categories, no signed-amount confusion
- Amounts stored in paise and formatted with `Intl.NumberFormat('en-IN')`, no float errors
- Balance, total income, total expense, and this-month net cards
- Date picker per transaction, list sorted newest first
- Search + category filter
- Doughnut chart updated in place with colors, ₹ tooltips, and an empty state
- CSV export with proper quoting (commas/quotes in titles are safe) and Excel BOM
- Titles rendered with `textContent`, old data auto-migrated, corrupted storage safe
- Vanilla JS core, Chart.js via CDN, no framework
- Previous/Next via `../../nav.js` + `../../nav.css`
- Responsive, keyboard friendly, no hardcoded footer

## Run

Open `index.html`. Internet connection required for Chart.js.

## Structure

66-expense-tracker/
├── index.html
├── styles.css
├── script.js
├── README.md
└── output-images/

Project 66 of the 122 Days · 122 Websites Challenge

© 2026 V.Karthik. All Rights Reserved.
