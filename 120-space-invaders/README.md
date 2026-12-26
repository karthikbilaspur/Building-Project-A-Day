# Space Invaders

Project: `120-space-invaders`
Stack: HTML5, CSS3 and vanilla JavaScript only.

## Overview

A canvas arcade shooter with keyboard and touch controls, alien waves,
shields, a mystery UFO, score, lives and increasing difficulty.

## Features

- Formation marches side to side and drops at each edge
- Speed increases as aliens are destroyed and with every wave
- Aliens shoot back from the lowest alien in a column
- Three destructible shields that block shots from both sides
- Three pixel-sprite alien types worth 30 / 20 / 10 points
- Mystery UFO worth 100 to 300 points, extra life every 1000 points
- Starfield, explosion particles, screen shake, respawn invincibility
- Pause with P, Web Audio sound effects with mute
- Touch drag to move, tap to shoot, plus on-screen buttons
- High score and best wave saved in localStorage
- Previous / next navigation through shared `../nav.js` and `../nav.css`

## Files

- `index.html` — semantic page structure, canvas and controls.
- `styles.css` — Space Invaders only responsive styling.
- `script.js` — game loop, sprites, collision, sound and saved bests.
- `output-images/` — reserved for screenshots.

## Run locally

Open `index.html` in a modern browser, or run `python -m http.server 8000`
and visit `http://localhost:8000` so the shared nav files load correctly.

## Notes and limitations

- No framework, package installation or build step.
- Sound starts after the first user interaction, as browsers require.
- High score is local to this browser and device.
