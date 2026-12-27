# Chinese Checkers

Project: `122-chinese-checkers`  
Stack: HTML5, CSS3 and vanilla JavaScript only.

## Overview

A simplified local two-player peg-jumping board game inspired by Chinese
Checkers, with move validation, captures, chained jumps and turn tracking.
An optional mode lets Player 2 be controlled by the computer.

## Features

- Two-player local mode and vs-computer mode
- Step into an adjacent empty hole in any of eight directions
- Jump over an opposing peg to capture it
- Chained captures: keep jumping with the same peg in one turn,
  or click the peg again to end the turn
- Legal destinations are highlighted, with captures shown separately
- Captured pegs and remaining pegs tracked for both players
- Move history in board notation, for example `P1: D2 × D4 captured`
- Undo button, which also takes back the computer's reply in vs-computer mode
- Win detection when a player captures every opposing peg
- If no moves remain, the player with more captures wins
- Previous / next project navigation through shared `../nav.js` and `../nav.css`

## How to play

1. Select one of your pegs. Highlighted holes are legal moves.
2. Move into an adjacent highlighted hole, or jump over an opposing peg
   into the highlighted hole behind it to capture that peg.
3. After a capture, jump again with the same peg if another capture is
   highlighted, or click the peg to end your turn.
4. Capture all opposing pegs to win.

## Files

- `index.html` — semantic page structure, board and controls.
- `styles.css` — Chinese Checkers only responsive styling and peg design.
- `script.js` — board state, move validation, captures, chained jumps,
  computer opponent, undo and move history.
- `output-images/` — intentionally empty folder reserved for screenshots
  and output images.

## Run locally

1. Extract the project folder.
2. Open `index.html` in a modern browser.
3. To load the shared navigation correctly, run a local static server from
   the parent folder, for example `python -m http.server 8000`, then visit
   `http://localhost:8000/122-chinese-checkers/`.

## Notes and limitations

- This is a compact peg-jumping adaptation, not the full star-board
  Chinese Checkers game with six triangular home areas.
- No React, Vue, TypeScript, Redux, Bootstrap, Tailwind, Express, GraphQL,
  Webpack or other application framework is used.
- The project has no package installation or build step.
- The computer opponent prefers captures but otherwise moves randomly;
  it does not plan ahead.
- Features that inherently require a trusted backend (secure accounts, real
  payments, shared multiplayer, cloud uploads and central databases) are not
  represented as secure production features.

## Customization

Edit the content in `index.html`, presentation in `styles.css`, and behavior
in `script.js`. Peg colours are the `.peg.p1` and `.peg.p2` rules in
`styles.css`. Add screenshots to `output-images/` when ready.
