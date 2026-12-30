# Expression Calculator

Type full expressions, DEG/RAD, history, keyboard support. No eval().

## Advanced Features

- Real tokenizer + recursive descent parser, no `eval()` and no `Function()`
- Nested functions: `sin(cos(0))`, `sqrt(sqrt(16))`
- Implicit multiplication: `2(3+4)`, `2pi`, `3sqrt(9)`
- Operators `+ - * / % ^` (right-associative) and factorial `5!`
- Functions: sin, cos, tan, asin, acos, atan, sqrt, log, ln, abs, exp, floor, ceil, round
- Constants: `pi` / `π`, `e`, `tau`
- DEG/RAD toggle saved in `localStorage`, recalculates instantly
- Clickable history (last 10, persisted), ↑ / ↓ to recall, Esc to clear
- Quick-insert function keys, clear inline error messages
- History rendered with `textContent`, so expressions cannot inject HTML
- Vanilla JS core, no framework
- Previous/Next via `../../nav.js` + `../../nav.css`
- Responsive, keyboard friendly, no hardcoded footer

## Run

Open `index.html`.

## Structure

62-expression-calculator/
├── index.html
├── styles.css
├── script.js
├── README.md
└── output-images/

Project 62 of the 122 Days · 122 Websites Challenge

© 2026 V.Karthik. All Rights Reserved.
