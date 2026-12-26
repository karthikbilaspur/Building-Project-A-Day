# Memory Match

Project: `119-memory-match`
Stack: HTML5, CSS3 and vanilla JavaScript only.

## Overview

A responsive card-matching game with difficulty levels, themes, timer,
move counter, accuracy, streaks and best scores.

## Features

- 3D card flip animation, matched glow, wrong-pair shake
- Difficulties: Easy 8 pairs, Medium 12 pairs, Hard 18 pairs
- Themes: Fruits, Animals, Space, Faces, with a random subset each game
- Timer starts on first flip, pause hides the board with a blur
- Peek reveals all cards for 2 seconds at a cost of 3 moves
- Score with streak combo bonus, accuracy percentage
- Best 5 scores saved per difficulty in localStorage
- Previous / next navigation through shared `../nav.js` and `../nav.css`

## Files

- `index.html` — semantic page structure and controls.
- `styles.css` — Memory Match only responsive styling and flip animation.
- `script.js` — game state, scoring, timer and saved best scores.
- `output-images/` — reserved for screenshots.

## Run locally

Open `index.html` in a modern browser, or run `python -m http.server 8000`
and visit `http://localhost:8000` so the shared nav files load correctly.

## Notes and limitations

- No framework, package installation or build step.
- Best scores are local to this browser and device.
