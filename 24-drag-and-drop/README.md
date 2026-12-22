# 🧲 Drag N Drop

Project **24** of the 100 Days 100 Websites challenge.

Drag the image between 5 drop zones using mouse, touch, or keyboard.

## Features

- Native HTML5 drag and drop on desktop
- Pointer Events fallback for touch / mobile, with floating clone
- Keyboard support: focus the image, use `←` / `→`
- Move counter, current zone, and zones-visited stats
- Progress saved in `localStorage`
- Change image (Picsum) and change board color
- Reset button that actually returns the image to zone 1
- Dark mode, large-font toggle, sidebar, share links
- Previous / next project navigation via `../nav.js` and `../nav.css`

## How it works

Desktop uses `dragstart`, `dragover`, `dragenter`, `dragleave`, and `drop`.
HTML5 drag does not fire on touch screens, so touch input creates a fixed
clone that follows the finger, and `document.elementFromPoint()` finds the
zone underneath on release.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Markup, loads `../nav.css` and `../nav.js` |
| `styles.css` | Layout, drag board, dark mode, responsive styles |
| `script.js` | Drag logic, touch fallback, stats, theme, share |
| `README.md` | This file |

## Run

Open `index.html` in a browser, or serve the repo root so `../nav.js`
resolves correctly:

```bash
npx serve .
