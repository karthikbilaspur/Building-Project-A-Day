# Sudoku Solver

Project: `117-sudoku-solver`
Stack: HTML5, CSS3 and vanilla JavaScript only.

## Overview

Play generated Sudoku puzzles with a guaranteed unique solution, or load
your own puzzle and solve it with backtracking.

## Features

- Puzzle generator: shuffled backtracking creates a full grid, then cells
  are removed only while exactly one solution remains
- Four difficulties, about 40 / 32 / 27 / 23 clues
- Notes mode with automatic peer-note cleanup, erase and undo
- Live conflict, peer and same-number highlighting
- Mistake and hint counters, timer, number pad with remaining counts
- Full keyboard play: arrows, 1-9, N for notes, Backspace to erase
- Load any 81-character puzzle string, copy the current puzzle
- Solver reports placements and time; progress auto-saves in localStorage
- Previous / next navigation through shared `../nav.js` and `../nav.css`

## Files

- `index.html` — semantic page structure and controls.
- `styles.css` — Sudoku-only responsive styling.
- `script.js` — generator, solver, game state and rendering.
- `output-images/` — reserved for screenshots.

## Run locally

Open `index.html` in a modern browser, or run `python -m http.server 8000`
and visit `http://localhost:8000` so the shared nav files load correctly.

## Notes and limitations

- No framework, package installation or build step.
- Expert generation can take a moment because every removed cell is
  re-checked for a unique solution.
- Saved progress is local to this browser.
