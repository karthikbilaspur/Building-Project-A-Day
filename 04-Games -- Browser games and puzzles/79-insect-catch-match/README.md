# 79 · Bug Catch — Arcade Game

A fast reflex game: pick an insect, choose your difficulty, and catch the moving bugs before they escape.

## Features

- Easy, Normal and Hard difficulty — time, lives, bug size and speed all scale
- Four selectable insects: fly, mosquito, spider and beetle (emoji, no image assets)
- Moving bugs that bounce off the playfield walls and rotate to face their direction
- Golden bug with an 8% spawn chance — faster, worth +50, and no life lost if it escapes
- Combo multiplier up to ×5 for catches chained within 1.2 seconds, with a decay bar
- Floating score popups, squash animation on catch, screen shake and red flash on a miss
- Countdown, score, lives and combo HUD
- Result screen with caught, missed, accuracy and best combo stats
- Best score saved per difficulty in `localStorage`
- Pause/resume that truly freezes bugs, timers and combo, plus end-round and play-again controls
- Mouse and touch friendly, keyboard accessible buttons, respects `prefers-reduced-motion`

## Run

Open `index.html`, or `python -m http.server 8000`. Works offline except Google Fonts.

## Files

79-bug-catch-arcade/
├── index.html
├── styles.css
├── script.js
└── README.md

Shared navigation: `../../nav.css` and `../../nav.js`.

Note: sound is intentionally omitted, so the game works without audio files or autoplay permissions.

License

MIT License

This project is open source and available under the MIT License.

Project 79 of the 122 Days · 122 Websites Challenge

© 2026 V.Karthik. All Rights Reserved.
