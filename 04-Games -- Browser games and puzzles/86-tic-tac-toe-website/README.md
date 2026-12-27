# ❌⭕ Tic Tac Toe

A polished Tic Tac Toe game with human-vs-human and unbeatable computer play, score tracking, and settings. Built with HTML, CSS, and Vanilla JavaScript.

## ✨ Features

- **👥 2 Player Mode** — Play locally against a friend on the same device
- **🤖 Unbeatable Computer** — Play against an AI that never loses
- **🏆 Score Tracking** — Wins for X, wins for O, and draws tracked across rounds
- **⚙️ Settings** — Customize your game before you start
- **🎯 Win Detection** — Instantly highlights the winning line
- **🔄 Round Restart** — Play again in one click without resetting scores
- **🧹 Reset Scores** — Clear the scoreboard whenever you want a fresh start
- **📱 Responsive Design** — Board scales cleanly on mobile and desktop
- **💾 Persistent Scores** — Scores and settings saved in `localStorage`
- **Project Navigation** — Previous / Next linking via shared `../nav.js` and `../nav.css`

## 🛠 Tech Stack

- HTML5
- CSS3 (Grid, Flexbox, responsive)
- JavaScript (Vanilla JS, localStorage, Minimax algorithm)
- Google Fonts (Montserrat)

## 📁 Project Structure

112-tic-tac-toe-website/
├── index.html       # Board, controls, scoreboard, settings
├── styles.css       # Board layout, cells, win highlight
├── script.js        # Game state, AI, score tracking
├── output-images/   # Screenshots and output images
└── README.md        # Project documentation

> Also uses shared parent files `../nav.css` and `../nav.js` for previous/next project navigation.

## 🚀 Installation

1. Clone the repository
2. Open `index.html` in your browser, or use VS Code **Live Server**

## 🎮 Usage

- Choose **2 Players** or **vs Computer** mode
- Player X always makes the first move
- Click any empty cell to place your mark
- First to get 3 in a row — horizontally, vertically, or diagonally — wins the round
- Watch the scoreboard update after every round
- Hit **Play Again** for the next round, or **Reset Scores** to start over

## 🧠 How the AI Works

The computer uses the **Minimax algorithm** — it simulates every possible future move, assumes you play perfectly, and picks the move with the best guaranteed outcome. It will always win or draw, never lose. The best you can do against it is force a draw.

## 🔮 Future Improvements

- [x] Unbeatable AI with Minimax
- [ ] Difficulty levels (Easy / Medium / Unbeatable)
- [ ] Choose to play as X or O
- [ ] Win streak counter
- [ ] Sound effects and animations
- [ ] Online multiplayer

## 📄 License

MIT License

## 👨‍💻 Author

**V. Karthik** — Built as part of the 135 websites challenge
