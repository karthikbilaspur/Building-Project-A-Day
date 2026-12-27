# ✊ Rock Paper Scissors ✌️

Rock Paper Scissors against an adaptive AI that learns your patterns, with streaks, win rate, and match history. Built with HTML, CSS, and Vanilla JavaScript.

## ✨ Features

- 🧠 Adaptive AI — Predicts your next move from your history and counters it
- 🎲 Random Mode — Classic pure-chance opponent, switch anytime
- 🔍 AI Transparency — Shows what the AI predicted you'd play each round
- 🔥 Win Streaks — Current streak and best streak, persisted
- 📊 Record + Win Rate — Wins, losses, draws, rounds, win % derived live
- 🕘 Match History — Last 8 rounds with emoji results
- ⌨️ Keyboard Play — Press `R`, `P`, or `S`
- 🎨 Color-Coded Outcomes — Green win, red loss, neutral draw
- 💾 Persistent & Private — Record and move history in `localStorage`
- Project Navigation — Previous / Next linking via shared `../nav.js` and `../nav.css`

## 🛠 Tech Stack

- HTML5
- CSS3 (Grid, Flexbox, responsive)
- JavaScript (Vanilla JS, localStorage, Markov-chain prediction)
- Google Fonts (Montserrat)

## 📁 Project Structure

114-rock-paper-scissors-with-ai/
├── index.html       # Choices, outcome, record, history
├── styles.css       # Choice cards, outcome states, stats
├── script.js        # Game logic, adaptive AI, persistence
├── output-images/   # Screenshots and output images
└── README.md        # Project documentation

> Also uses shared parent files `../nav.css` and `../nav.js` for previous/next project navigation.

## 🚀 Installation

1. Clone the repository
2. Open `index.html` in your browser, or use VS Code Live Server

## 🎮 Usage

- Pick Adaptive AI or Random opponent
- Click Rock, Paper, or Scissors (or press `R` / `P` / `S`)
- Watch your streak and win rate update
- Try playing the same move repeatedly — see how fast the AI catches on

## 🧠 How the AI Works

The AI keeps your move sequence and predicts your next move two ways:
Markov transitions (what you usually play *after* your last move) first,
then overall frequency (what you play most). It plays the counter to its
prediction, with a 15% random move mixed in so it can't be perfectly
exploited back. Play truly randomly and it can't beat chance — fall into a
pattern and it will punish you.

## 🔮 Future Improvements

- [x] Adaptive AI with pattern learning
- [x] Win streaks and win rate
- [ ] Best-of-5 match mode
- [ ] Rock Paper Scissors Lizard Spock
- [ ] AI difficulty (learning speed / randomness)
- [ ] Win-rate chart over time

## 📄 License

MIT License

## 👨‍💻 Author

V. Karthik — Built as part of the 135 websites challenge
