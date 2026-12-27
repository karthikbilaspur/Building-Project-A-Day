# 🎨 Drawing App

Project **25** of the 100 Days 100 Websites challenge.

Draw on a canvas with mouse, touch, or pen. Undo, redo, erase, and
download your artwork as a PNG.

## Features

- Pointer Events: one code path for mouse, touch, and stylus
- Brush size buttons + slider (1–50), color picker + preset swatches
- Eraser tool, undo / redo, clear with undo-to-restore
- Keyboard shortcuts: `B` brush, `E` eraser, `[` `]` size, `Ctrl+Z` undo
- Auto-save to `localStorage`, drawing restored on reload
- Retina-crisp rendering via `devicePixelRatio` scaling
- Responsive canvas that keeps coordinates accurate at any width
- Download as PNG with white background
- Dark mode, large-font toggle, sidebar, share links
- Previous / next project navigation via `../nav.js` and `../nav.css`

## How it works

Each stroke is stored as `{ tool, color, size, points: [[x, y], ...] }`.
Undo pops a stroke onto a redo stack and replays the rest. Pointer
coordinates are converted with the canvas bounding rect:

```js
const x = ((e.clientX - rect.left) / rect.width) * 800;

so drawing stays under your finger even when CSS shrinks the canvas.

Files
File
Purpose
index.html

Markup, loads ../nav.css and ../nav.js

styles.css

Layout, toolbox, dark mode, responsive styles
script.js

Drawing engine, tools, undo/redo, theme, share
README.md

This file


Run
Open index.html in a browser, or serve the repo root so ../nav.js
resolves correctly:

Bash
npx serve .
Tech
HTML, CSS, vanilla JavaScript, Canvas 2D. No build step, no SCSS.
