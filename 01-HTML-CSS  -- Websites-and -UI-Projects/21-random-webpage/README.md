# Random Webpage — Color Playground

21 - A random webpage with a proper color palette generator: 5 harmonious colors, lock the ones you like, copy hex codes, apply a gradient theme.

![Preview](output-images/image-1.png)

## Features

- 5-color palette generated from one base hue, so colors harmonize instead of clashing
- Press `Space` or click Random Palette for a new palette
- Lock individual colors and re-roll the rest
- Click a hex code to copy it, or copy the full palette
- First palette color becomes the page accent color live
- Gradient mode paints the page background from the palette
- History of the last 8 palettes, click one to restore it
- Random photo from Picsum with a New Image button
- Dark mode saved in `localStorage`, defaults to system preference
- Mobile hamburger menu, scroll-spy nav, reveal animations
- Contact form with validation and toast feedback
- Previous / Next navigation and footer via shared `../../nav.js` and `../../nav.css`

## How It Works

Colors come from HSL: one random base hue plus fixed offsets, converted to hex.

```js
const baseHue = Math.floor(Math.random() * 360);
const offsets = [0, 40, 90, 180, 220];
```

Text on each swatch switches black/white based on perceived brightness, so hex codes stay readable.

## Getting Started

1. Keep `index.html`, `styles.css`, and `script.js` in the same folder.
2. Keep `../../nav.css` and `../../nav.js` in the repo root.
3. Open `index.html` in your browser. Internet needed for the random image.

## Tech Stack

- HTML5
- CSS3: custom properties, Flexbox, Grid
- Vanilla JavaScript: Clipboard API, IntersectionObserver, `localStorage`
- Picsum Photos API

## Project Structure

```text
21-random-webpage/
├── index.html
├── styles.css
├── script.js
├── README.md
└── output-images/
    └── image-1.png
```

## Author

V.Karthik

Part of the Building a Project a Day challenge.
