# Hangman

Project: `118-hangaman`
Stack: HTML5, CSS3 and vanilla JavaScript only.

## Overview

Guess the hidden word letter by letter before the drawing is complete.
48 words across 8 categories, each with a clue.

## Features

- SVG gallows that draws one part per wrong guess, scaled to difficulty
- On-screen keyboard with correct / wrong states, plus physical keyboard
- Category picker and three difficulties (8 / 6 / 5 attempts)
- Clue for every word, hint reveals a letter at the cost of one attempt
- Guess the whole word from the input box
- Words never repeat until the selected pool is exhausted
- Wins, losses, win rate, streak and best streak saved in localStorage
- Previous / next navigation through shared `../nav.js` and `../nav.css`

## Files

- `index.html` — semantic page structure, SVG drawing and controls.
- `styles.css` — Hangman-only responsive styling.
- `script.js` — word bank, game state, rendering and stats.
- `output-images/` — reserved for screenshots.

## Run locally

Open `index.html` in a modern browser, or run `python -m http.server 8000`
and visit `http://localhost:8000` so the shared nav files load correctly.

## Notes and limitations

- No framework, package installation or build step.
- The word bank is built into `script.js`; add entries to `WORDS` to expand it.
- Stats are local to this browser.
