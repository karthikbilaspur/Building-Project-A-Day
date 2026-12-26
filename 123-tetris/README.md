# Tetris

Project: `123-tetris`
Stack: HTML5, CSS3 and vanilla JavaScript only.

## Overview

A classic falling-block puzzle with rotation, line clears, levels, keyboard controls and saved high score.

## Features

- 10 × 20 board rendered on canvas, with a ghost piece showing the landing position
- All seven tetrominoes dealt with a 7-bag randomizer, so droughts and floods do not happen
- Next-piece preview
- Rotation with simple wall kicks
- Line clears scoring 100 / 300 / 500 / 800 × level for 1 / 2 / 3 / 4 lines
- Soft drop scores 1 point per cell, hard drop 2 points per cell
- Level increases every 10 lines and speeds up the fall
- Pause with `P` or the Pause button
- Touch buttons for mobile play
- Best score saved in `localStorage`

## Controls

| Key | Action |
| --- | --- |
| `←` / `→` | Move |
| `↓` | Soft drop |
| `↑` or `X` | Rotate |
| `Space` | Hard drop |
| `P` | Pause / resume |

## Files

- `index.html` — semantic page structure and controls.
- `styles.css` — Tetris-only styling, cleaned of unused shared rules.
- `script.js` — game state, rendering and interactions.
- `../nav.css`, `../nav.js` — shared previous/next project navigation.
- `output-images/` — intentionally empty folder reserved for screenshots and output images.

## Run locally

1. Open `index.html` in a modern browser, or
2. Run a local static server, for example `python -m http.server 8000`, then visit `http://localhost:8000`.

## Notes and limitations

- No framework or build step is used.
- Browser storage is local to this browser and device. Clearing site data removes the saved best score.
- There is no hold piece, T-spin detection, or lock delay; pieces lock as soon as they land on the drop tick.

## Customization

Edit the content in `index.html`, presentation in `styles.css`, and behavior in `script.js`. Add screenshots to `output-images/` when ready.
