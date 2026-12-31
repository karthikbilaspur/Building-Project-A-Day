# 81 · Retro Snake Classic

Classic Snake with levels, obstacles, power-ups, golden apples and touch controls.

## Features

- Three difficulties (Easy, Normal, Hard) with separate high scores saved in `localStorage`
- Levels every 5 foods — speed ramps up with a level-up banner
- Golden apples worth +5 that blink and vanish after 6 seconds
- Four power-ups: 🛡 shield (survive one crash with 2s invincibility), ✖2 double points, 🐌 slow-mo, 👻 ghost (pass through walls, body and spikes)
- Spikes spawn over time at a fair distance from the snake, optional wrap-walls mode
- Floating score popups, pulsing food, tongue flick, screen shake and red flash on crash
- Canvas-drawn snake with gradient body and eyes that look where it travels
- WebAudio beeps with mute toggle — no audio files, no icon fonts, no external assets
- Keyboard (arrows/WASD, `P`/Space pause), swipe on the canvas, and an on-screen D-pad on touch devices
- Pause truly freezes power-up, golden apple and obstacle timers; auto-pauses when the tab is hidden
- Fill the entire board to win

## Run

Open `index.html`, or `python -m http.server 8000`. Works offline except Google Fonts.

## Files

81-retro-snake-classic/
├── index.html
├── styles.css
├── script.js
└── README.md

Shared navigation: `../../nav.css` and `../../nav.js`.

Note: the game logic ticks on a timer while drawing runs on `requestAnimationFrame`, so animations stay smooth between moves.

License

MIT License

This project is open source and available under the MIT License.

Project 81 of the 122 Days · 122 Websites Challenge

© 2026 V.Karthik. All Rights Reserved.
