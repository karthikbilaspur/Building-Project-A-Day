# 82 · Coin Collection

Move with arrow keys or WASD, collect coins, avoid the brick, and beat your high score in 60 seconds.

## Features

- 60-second rounds: coins are worth +10, hitting the brick costs -5 with 1 second of invincibility
- Smooth delta-time movement — same speed on 60Hz and 144Hz screens, diagonals aren't faster
- Character flips to face movement direction and bobs while running
- Spinning coin, floating +10/-5 popups, screen shake and haptic buzz on brick hits
- WebAudio coin ding and hit sound with mute toggle — no audio files
- High score saved in `localStorage`
- Pause with `P`, auto-pauses when the tab is hidden, clock freezes while paused
- On-screen D-pad on touch devices, stuck-key protection on window blur
- Positions clamp inside the arena if the window is resized mid-game
- Respects `prefers-reduced-motion`

## Run

Open `index.html`, or `python -m http.server 8000`. Works fully offline.

## Files

82-coin-collection/
├── index.html
├── styles.css
├── script.js
└── README.md

d navigation: `../../nav.css` and `../../nav.js`.

Note: movement speed is 260px per second regardless of display refresh rate, so scores are comparable across devices.

License

MIT License

This project is open source and available under the MIT License.

Project 82 of the 122 Days · 122 Websites Challenge

© 2026 V.Karthik. All Rights Reserved.
