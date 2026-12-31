# 83 · Rock Paper Scissors Lizard Spock

Rock Paper Scissors Lizard Spock with match mode, streaks, history and a computer that learns your patterns.

## Features

- Two modes: Classic (3 choices) and Lizard Spock (5 choices) with the full verb lines — "Lizard poisons Spock", "Spock vaporizes Rock"
- Match play: first to 5, first to 10, or endless, with a glowing match-point indicator
- 🧠 Smart AI learns your patterns (what you throw after each move) and counters its prediction 70% of the time — and tells you what it predicted after every round
- Throwing-habits breakdown: live percentage bars for your choices vs the computer's, so you can see the pattern the AI is exploiting
- Hand-shake animation with mirrored computer hand, reveal pop, score bump, growing streak flames 🔥
- Round history dots (last 20), win % of decisive rounds, persistent match record (W–L) in `localStorage`
- WebAudio shake ticks and win/lose/tie stingers with mute toggle — no audio files
- Confetti on match win, dark mode following system preference, keyboard play (`R` `P` `S` `L` `V`)
- Resetting mid-shake safely cancels the pending round; respects `prefers-reduced-motion`

## Run

Open `index.html`, or `python -m http.server 8000`. Works fully offline.

## Files

83-rock-paper-scissors-lizard-spock/
├── index.html
├── styles.css
├── script.js
└── README.md

Shared navigation: `../../nav.css` and `../../nav.js`.

Note: Smart AI needs at least 4 rounds of history before it starts predicting, and it only counters 70% of the time so it stays beatable.

License

MIT License

This project is open source and available under the MIT License.

Project 83 of the 122 Days · 122 Websites Challenge

© 2026 V.Karthik. All Rights Reserved.
