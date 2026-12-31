# 80 · Memora — Memory Game

Flip the cards, find the pairs, and beat your best score.

## Features

- Four difficulties: Easy 6 pairs (3 × 4), Medium 8 pairs (4 × 4), Hard 12 pairs (4 × 6), Expert 18 pairs (6 × 6)
- Four card themes: animals, food, space and symbols (emoji, no image assets)
- 3D card flip animation with match pop and glow, shake on a wrong pair
- Timer, moves and pairs HUD, with best score (fewest moves) saved per difficulty in `localStorage`
- Peek button reveals all hidden cards for 1.5 seconds at a cost of +3 moves
- Pause/resume that blurs and locks the board and stops the clock
- New game reshuffles a fresh board; Restart replays the same shuffle to beat your last run
- Changing difficulty or theme starts a new game immediately
- Win panel with moves, time and accuracy, plus a confetti celebration
- Haptic feedback on match, miss and win on supported mobile devices
- Keyboard accessible cards, `P` to pause and `R` to restart, respects `prefers-reduced-motion`

## Run

Open `index.html`, or `python -m http.server 8000`. Works offline except Google Fonts.

## Files

80-memora-memory-game/
├── index.html
├── styles.css
├── script.js
└── README.md

Shared navigation: `../../nav.css` and `../../nav.js`.

Note: best score is stored per difficulty, so an Easy best never blocks a Hard best.

License

MIT License

This project is open source and available under the MIT License.

Project 80 of the 122 Days · 122 Websites Challenge

© 2026 V.Karthik. All Rights Reserved.
