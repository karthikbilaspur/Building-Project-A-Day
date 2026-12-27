# Enhanced Preloader

An SVG circle preloader with gradient stroke, dash animation, and a smooth fade-out that reveals the page.

## Getting Started

1. Keep `index.html`, `styles.css`, and `script.js` in the same folder.
2. Keep `../nav.css` and `../nav.js` in the parent folder for previous/next navigation.
3. Open `index.html` in your web browser.

## Features

- SVG circle with blue-to-green gradient stroke
- Rotate + dash drawing animation
- Pulsing "Loading..." text
- Smooth fade-out, scrolling locked until loaded
- Replay Preloader button
- Share links

## Fixes From Original

- Added the missing `<linearGradient id="loaderGradient">` definition.
  Without it, `stroke: url(#loaderGradient)` pointed to nothing.
- Removed `colorChange` animation, which was overriding the gradient stroke.
- Reduced wait from 5s to 2.5s. Change `hidePreloader(2500)` in `script.js` to adjust.
- Preloader is hidden instead of removed from the DOM, so Replay works.

## Files

- `index.html` - structure
- `styles.css` - preloader and page styling
- `script.js` - hide/replay logic and share links
