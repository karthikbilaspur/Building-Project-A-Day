
# ✊ Rock Paper Scissors ✌

Project 100 · Play against an AI that learns your patterns

Streaks, win rate, match mode, AI prediction accuracy, and a live readout of your own move habits. No frameworks, no build step.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![License](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)

[▶ Live Demo](index.html) · [🐛 Report Bug](../../issues) · [✨ Request Feature](../../issues)

<!-- Add a screenshot / GIF here: ![Demo](output-images/demo.gif) -->

---

## 📖 About

Part of my Building-Projects-A-Day challenge. A classic game with a twist: the computer is not rolling dice. It models you, predicts your next move, and plays the counter. Play truly randomly and it cannot beat chance. Fall into a pattern and it will punish you.

## ✨ Features

| Feature | Details |
| --- | --- |
| 🧠 Adaptive AI | Predicts your next move from your history and counters it |
| 🎲 Random mode | Classic pure-chance opponent, switch anytime |
| 😌😐😈 Difficulty | Easy / Normal / Hard controls how often the AI ignores its prediction (40% / 15% / 3%) and how much data it needs before learning |
| 🏆 Match mode | Endless, or first to 3 / 5 / 10, with a live match badge and auto-restart |
| 🔍 AI transparency | Shows what the AI predicted each round, and whether it was right |
| 🎯 AI accuracy | Percentage of predictions that correctly guessed your move |
| 📊 Move habits | Live distribution bars for your rock / paper / scissors, with a warning when one move dominates |
| 🔥 Win streaks | Current and best streak, persisted, celebrated from 3 in a row |
| 📈 Record | Wins, losses, draws, rounds, win rate derived live |
| 🕘 Match history | Last 8 rounds with emoji results |
| ⌨ Keyboard play | Press `R`, `P`, or `S` |
| 🎨 Colour-coded outcomes | Green win, red loss, neutral draw, shake animation on your pick |
| 💾 Persistent and private | Record, settings, and move history in `localStorage` under the `100:` prefix |
| ♿ Accessible | `aria-live` outcome, visible focus states, reduced-motion support |

## 🛠 Tech Stack

- HTML5 semantic markup, meta description and theme colour
- CSS3 Grid and Flexbox, custom properties, responsive, reduced-motion aware
- Vanilla JavaScript Markov-chain prediction, frequency analysis, `localStorage`
- Google Fonts Montserrat

## 📁 Project Structure

```text
100-rock-paper-scissors/
├── index.html       # Choices, outcome, record, habits, history
├── styles.css       # Choice cards, outcome states, stats, habit bars
├── script.js        # Game logic, adaptive AI, match mode, persistence
├── output-images/   # Screenshots and output images
└── README.md        # You are here
```

> Also uses shared parent files `../../nav.css` and `../../nav.js` for previous/next project navigation.

## 🚀 Getting Started

```bash
git clone https://github.com/<your-username>/Building-Projects-A-Day.git
cd Building-Projects-A-Day/100-rock-paper-scissors
```

Open `index.html` in your browser, or serve it with `npx serve .` / VS Code Live Server.

## 🎮 Usage

- Pick Adaptive AI or Random, a difficulty, and Endless or a first-to match target
- Click Rock, Paper, or Scissors, or press `R` / `P` / `S`
- Watch your streak, win rate, AI accuracy, and habit bars update
- Try playing the same move repeatedly and see how fast the AI catches on
- Then try to beat it: the only winning strategy is genuine randomness

## 🧠 How the AI Works

The AI keeps your last 200 moves and predicts your next move two ways, in order:

1. Markov transitions. What do you usually play *after* your last move? If you have played `rock → paper` three times, it expects paper and plays scissors. Needs at least 2 recorded transitions from that move.
2. Frequency. What do you play most overall? It counters your favourite.

It then plays the counter to its prediction, except for an epsilon share of rounds where it plays randomly anyway:

| Difficulty | Random rounds (epsilon) | Moves before learning starts |
| --- | --- | --- |
| 😌 Easy | 40% | 8 |
| 😐 Normal | 15% | 3 |
| 😈 Hard | 3% | 3 |

That randomness matters. A perfectly predictable AI could itself be exploited, so epsilon keeps both sides honest. AI accuracy in the record panel tells you how readable you are: near 33% means you are playing well, 50% or more means you have a tell.

## ⚠️ Limitations

- The AI only models order-1 patterns, what follows your last move. Longer sequences fool it.
- Move history is capped at 200, so very old habits fade out by design.
- Everything is stored locally. Clearing site data resets your record and retrains the AI from zero.

## 🔮 Roadmap

- [x] Adaptive AI with pattern learning
- [x] Win streaks and win rate
- [x] Best-of match mode (first to 3 / 5 / 10)
- [x] AI difficulty (learning speed and randomness)
- [ ] Rock Paper Scissors Lizard Spock
- [ ] Order-2 Markov model (what follows your last *two* moves)
- [ ] Win-rate chart over time
- [ ] Two-player pass-and-play mode

## 🤝 Contributing

Issues and PRs are welcome. Fork, branch, commit, open a PR.

## 📄 License

Distributed under the MIT License.

## 👨💻 Author

V. Karthik, built as part of the Building-Projects-A-Day challenge.

⭐ Star the repo if this helped you · [⬅ Previous Project](../) · [Next Project ➡](../)
