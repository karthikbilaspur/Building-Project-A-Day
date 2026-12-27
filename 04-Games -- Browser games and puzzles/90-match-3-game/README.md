# Match 3 Game

Project: `121-match-3-game`  
Stack: HTML5, CSS3 and vanilla JavaScript only.

## Overview

Swap adjacent gems to make matches, clear tiles, build cascade combos and
reach the target score of 500 points within 25 moves.

## Features

- 8 × 8 gem board with six gem types
- Click-to-swap and swipe / drag controls
- Invalid swaps are reversed and do not use a move
- Cascade combos multiply points on chain reactions
- Bonus scoring for matches of four and five or more gems
- Unused-move bonus when the target is reached early
- Hint button highlights a possible swap
- Free shuffle button
- Board always starts with at least one possible move
- Automatic free shuffle when no possible moves remain
- Progress bar showing progress toward the target
- Best score saved in `localStorage`
- Previous / next project navigation through shared `../nav.js` and `../nav.css`

## Scoring

| Match | Points |
| --- | --- |
| 3 gems | 30 |
| 4 gems | 60 |
| 5 or more gems | 100 |
| Cascade combo | Points × combo number |
| Each unused move at win | +20 |

## Files

- `index.html` — semantic page structure, board and controls.
- `styles.css` — Match 3 only responsive styling and gem animations.
- `script.js` — board generation, swap validation, match detection,
  gravity, cascades, hints and saved best score.
- `output-images/` — intentionally empty folder reserved for screenshots
  and output images.

## Run locally

1. Extract the project folder.
2. Open `index.html` in a modern browser.
3. To load the shared navigation correctly, run a local static server from
   the parent folder, for example `python -m http.server 8000`, then visit
   `http://localhost:8000/121-match-3-game/`.

## Notes and limitations

- No React, Vue, TypeScript, Redux, Bootstrap, Tailwind, Express, GraphQL,
  Webpack or other application framework is used.
- The project has no package installation or build step.
- Best score is stored locally in this browser and device. Clearing site
  data may remove it.
- Features that inherently require a trusted backend (secure accounts, real
  payments, shared multiplayer, cloud uploads and central databases) are not
  represented as secure production features.

## Customization

Edit the content in `index.html`, presentation in `styles.css`, and behavior
in `script.js`. Change `TARGET`, the starting moves, or the `GEMS` list in
`script.js` to adjust difficulty. Add screenshots to `output-images/` when
ready.
