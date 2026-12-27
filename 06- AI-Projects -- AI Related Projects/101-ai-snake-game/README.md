# Snake Game

Project: `115-snake-game-using-ai`
Stack: HTML5, CSS3 and vanilla JavaScript only.

## Overview

A canvas Snake game with keyboard, swipe and D-pad controls, speed
levels, solid or wrap-around walls, bonus food, saved high score and
a pathfinding autopilot.

## Features

- Arrow keys, WASD, touch swipe and on-screen D-pad
- Pause with Space or P, direction queue so fast double-turns cannot
  reverse the snake into itself
- Food and bonus food never spawn on the snake
- Gold bonus worth 50 points every 5 foods, expires if ignored
- Speed increases as you eat; four starting speeds
- Score, best score (saved in localStorage), length and timer
- Autopilot: breadth-first search to the food, simulates eating and
  verifies the tail is still reachable, otherwise follows its tail
- Previous / next navigation through shared `../nav.js` and `../nav.css`

## Files

- `index.html` — semantic page structure and controls.
- `styles.css` — Snake-only responsive styling.
- `script.js` — game loop, rendering, input and autopilot.
- `output-images/` — reserved for screenshots.

## Run locally

Open `index.html` in a modern browser, or run `python -m http.server 8000`
and visit `http://localhost:8000` so the shared nav files load correctly.

## Notes and limitations

- No framework, package installation or build step.
- The autopilot is a BFS pathfinding algorithm, not a trained AI model.
  It survives far longer than a greedy version but can still trap itself
  on a nearly full board.
- Best score is stored locally in this browser only.
