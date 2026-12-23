# Navigation Menu

A responsive, accessible navigation menu with dropdown links.

## Features

- Mobile hamburger menu with animated icon (below 768px)
- Dropdown works on hover (desktop), click, and keyboard
- `aria-expanded`, `aria-haspopup`, `aria-current` support
- Escape closes dropdown/menu and returns focus
- Click outside to close, active link highlighting
- Sticky header, reduced-motion support

## Run

Open `index.html` in a modern browser, or serve locally:
`python -m http.server 8000` then visit `http://localhost:8000`

## Files

- `index.html` — page structure
- `script.js` — dropdown, hamburger, and keyboard logic
- `styles.css` — responsive styling
- `README.md` — project notes
- `../nav.css` / `../nav.js` — shared previous/next project navigation
