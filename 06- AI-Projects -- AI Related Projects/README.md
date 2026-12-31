
# 🎮 100 · 101 · 102 — AI Games Collection

Rock Paper Scissors · AI Snake Game · Chess

Three browser games, three different kinds of AI: pattern prediction, pathfinding, and minimax search. Built with HTML, CSS, and Vanilla JavaScript. No frameworks, no build step.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![License](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)

[▶ Live Demo](100-rock-paper-scissors/index.html) · [🐛 Report Bug](../../issues) · [✨ Request Feature](../../issues)

<!-- Add screenshots / GIFs here:
![Rock Paper Scissors](100-rock-paper-scissors/output-images/demo.gif)
![AI Snake Game](101-ai-snake-game/output-images/demo.gif)
![Chess](102-chess-using-ai/output-images/demo.gif)
-->

</div>

---

## 📖 About

Part of my Building-Projects-A-Day challenge. These three projects look like simple games, but each one is built around a different AI technique:

| Project | Game | AI technique | Core idea |
| --- | --- | --- | --- |
| 100 | ✊ Rock Paper Scissors | Markov-chain prediction | Learn the player's habits and counter them |
| 101 | 🐍 AI Snake Game | Breadth-first search | Find a safe path to food without trapping itself |
| 102 | ♞ Chess | Minimax + alpha-beta pruning | Search future positions and evaluate them |

No machine-learning library, no external AI API, and no game engine is used. Every algorithm runs locally in the browser.

## ✨ Projects at a Glance

| Feature | 100 · Rock Paper Scissors | 101 · AI Snake Game | 102 · Chess |
| --- | --- | --- | --- |
| Main input | Click / `R` `P` `S` | Arrows, WASD, swipe, D-pad | Click piece and destination |
| Opponent | Adaptive AI or Random | Optional autopilot | AI or local 2-player |
| Difficulty | Easy / Normal / Hard | 4 starting speeds | Depth 1 to 4 |
| Score tracking | Wins, streaks, win rate | Score, best, length, level, time | Captured pieces, material diff |
| History | Last 8 rounds | Best score | Full SAN move history |
| Special feature | Move-habit bars, AI accuracy | Show AI path, obstacles, bonus food | Evaluation bar, Copy PGN |
| Persistence | `localStorage` | `localStorage` | In-memory game state |
| Rendering | DOM | Canvas 2D | DOM grid |

---

## ✊ 100 · Rock Paper Scissors

Rock Paper Scissors against an adaptive AI that learns your patterns, with streaks, win rate, match mode, AI prediction accuracy, and a live readout of your own move habits.

### Features

- 🧠 Adaptive AI that predicts your next move and counters it
- 🎲 Random mode for a pure-chance opponent
- 😌😐😈 Easy, Normal, and Hard difficulty
- 🏆 Endless mode or first to 3, 5, or 10
- 🔍 AI transparency showing what it predicted each round
- 🎯 AI accuracy percentage
- 📊 Live move-habit distribution bars
- 🔥 Current and best win streaks
- 📈 Wins, losses, draws, rounds, and win rate
- 🕘 Last 8 rounds in match history
- ⌨ Keyboard play with `R`, `P`, and `S`
- 💾 Record and settings saved in `localStorage`

### How the AI Works

The AI keeps your last 200 moves and predicts your next move in two ways:

1. Markov transitions: What do you usually play after your last move?
2. Frequency: What do you play most overall?

It plays the counter to its prediction, except for a difficulty-based percentage of random moves:

| Difficulty | Random rounds | Moves before learning |
| --- | ---: | ---: |
| 😌 Easy | 40% | 8 |
| 😐 Normal | 15% | 3 |
| 😈 Hard | 3% | 3 |

Play truly randomly and it cannot beat chance. Fall into a pattern and it will punish you.

---

## 🐍 101 · AI Snake Game

A canvas Snake game with keyboard, swipe, and D-pad controls, speed levels, bonus food, obstacles, saved high score, and a BFS autopilot.

### Game Features

- 🤖 BFS autopilot with tail-safety checking
- 🧭 Show AI path mode to watch the planned route
- 🧱 Obstacles: none, 8 blocks, or 16 blocks
- 🎮 Arrow keys, WASD, touch swipe, and on-screen D-pad
- ⏸ Pause with `Space` or `P`
- ↩ Direction queue prevents accidental reversal
- ⭐ Gold bonus food worth 50 points with countdown ring
- 📈 Levels and increasing speed
- 🧱 Solid or wrap-around walls
- 🔊 Optional Web Audio sound effects
- 🏆 Score, best score, length, level, and timer
- 💾 Best score and sound setting saved in `localStorage`

### How the Autopilot Works

Every tick, the autopilot:

1. Runs breadth-first search from the snake's head to the food.
2. Simulates following that path and growing.
3. Checks whether the new head can still reach the tail.
4. Refuses unsafe food and follows its own tail instead.
5. Uses flood fill as a last resort to choose the move with the most open space.

That safety check is what separates it from a greedy snake that rushes into a trap.

> The autopilot is a pathfinding algorithm, not a trained AI model.

---

## ♞ 102 · Chess

Full legal chess with check, checkmate, castling, en passant, promotion, SAN notation, an evaluation bar, PGN export, and a minimax AI opponent.

### Chess Features

- ♟ Full legal move generation
- 🏰 Castling, including through-check rules
- ♙ En passant, double pawn push, and promotion picker
- 🏁 Checkmate, stalemate, fifty-move rule, threefold repetition, insufficient material, and resign
- 🤖 Minimax AI with alpha-beta pruning
- 🎚 Easy, Medium, Hard, and Expert difficulty
- 👥 Play vs AI as White or Black, or 2 players locally
- 📊 Live evaluation bar
- 📝 SAN move notation with `+`, `#`, `O-O`, and disambiguation
- 📋 Copy PGN for Lichess or 【entity-Chess.com¦canonical_name=Chess.com】 analysis
- 🎯 Toggleable legal-move hints
- 🏆 Captured pieces and material difference
- ↩ Undo a full round against the AI

### How the Chess AI Works

1. Move generation: Generate pseudo-legal moves, apply each move, and reject any move that leaves the king in check.
2. Search: Run minimax to the selected depth with alpha-beta pruning.
3. Move ordering: Search captures first to improve pruning.
4. Evaluation: Combine material values with piece-square tables.
5. Tie-breaking: Shuffle equal root moves so games vary.

| Difficulty | Search depth |
| --- | ---: |
| Easy | 1 |
| Medium | 2 |
| Hard | 3 |
| Expert | 4 |

---

## 🛠 Tech Stack

- HTML5 semantic markup, canvas, ARIA labels, and live regions
- CSS3 Grid, Flexbox, custom properties, responsive layouts, reduced-motion support
- Vanilla JavaScript
  - Markov-chain prediction
  - Breadth-first search and flood fill
  - Minimax and alpha-beta pruning
  - Piece-square table evaluation
  - Canvas 2D rendering
  - Web Audio API
  - Clipboard API
  - `localStorage`
- Google Fonts Montserrat where used

## 📁 Project Structure

```text
Building-Projects-A-Day/
├── 100-rock-paper-scissors/
│   ├── index.html
│   ├── styles.css
│   ├── script.js
│   ├── output-images/
│   └── README.md
├── 101-ai-snake-game/
│   ├── index.html
│   ├── styles.css
│   ├── script.js
│   ├── output-images/
│   └── README.md
├── 102-chess-using-ai/
│   ├── index.html
│   ├── styles.css
│   ├── script.js
│   ├── output-images/
│   └── README.md
├── nav.css
├── nav.js
└── README.md
```

> Each project uses the shared parent files `../../nav.css` and `../../nav.js` for previous/next project navigation.

## 🚀 Getting Started

```bash
git clone https://github.com/<your-username>/Building-Projects-A-Day.git
cd Building-Projects-A-Day
python -m http.server 8000
```

Then open:

```text
http://localhost:8000/100-rock-paper-scissors/
http://localhost:8000/101-ai-snake-game/
http://localhost:8000/102-chess-using-ai/
```

A local server is recommended so shared navigation files and browser APIs work correctly.

## 🎮 How to Play

### 100 · Rock Paper Scissors Controls

- Choose Adaptive AI or Random
- Select difficulty and match target
- Click a move or press `R`, `P`, or `S`
- Watch the AI accuracy and your move-habit bars

### 101 · AI Snake Game Controls

- Move with arrow keys, WASD, swipe, or D-pad
- Press `Space` or `P` to pause
- Turn on Autopilot to let BFS play
- Turn on Show AI Path to see its planned route
- Add obstacles for a harder board

### 102 · Chess Controls

- Click a piece to see legal moves
- Click a destination square to move
- Choose a promotion piece when a pawn reaches the last rank
- Flip the board, toggle hints, resign, undo, or copy the PGN

## 🧠 Three Kinds of Game AI

| Technique | Used in | Strength | Weakness |
| --- | --- | --- | --- |
| Pattern prediction | Rock Paper Scissors | Exploits repeated human habits | Cannot beat genuine randomness |
| Graph search | Snake | Finds shortest safe routes | Needs safety checks to avoid traps |
| Game-tree search | Chess | Plans several moves ahead | Limited by depth and evaluation quality |

Together, these projects show that "AI" in games does not always mean machine learning. Sometimes it means modelling the player, sometimes searching a grid, and sometimes searching possible futures.

## ⚠️ Limitations

- Rock Paper Scissors uses an order-1 Markov model, so longer move sequences can fool it.
- Snake BFS treats board edges as solid, so the autopilot does not use wrap-around shortcuts.
- Chess has no opening book, transposition table, or quiescence search.
- Chess search runs on the main thread, so Expert depth may pause the UI briefly.
- Saved records are local to the browser and device.
- No online multiplayer, accounts, or cloud saves.

## 🔮 Roadmap

### 100 · Rock Paper Scissors

- [x] Adaptive AI with pattern learning
- [x] Difficulty and match mode
- [x] AI accuracy and move-habit bars
- [ ] Rock Paper Scissors Lizard Spock
- [ ] Order-2 Markov model
- [ ] Win-rate chart

### 101 · AI Snake Game

- [x] BFS autopilot with tail-safety check
- [x] AI path visualisation
- [x] Obstacles and sound effects
- [ ] Wrap-aware BFS
- [ ] Hamiltonian cycle mode
- [ ] High-score table

### 102 · Chess

- [x] Full legal rules and SAN notation
- [x] Minimax AI with alpha-beta pruning
- [x] Evaluation bar and PGN export
- [x] Repetition and insufficient-material draws
- [ ] Chess clock
- [ ] Web Worker search
- [ ] Opening book
- [ ] Drag-and-drop pieces
- [ ] FEN import/export

## 🤝 Contributing

Issues and pull requests are welcome.

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Open a pull request

## 📄 License

Distributed under the MIT License.

## 👨‍💻 Author

V. Karthik

Built as part of the Building-Projects-A-Day challenge.

102 align="center">

⭐ Star the repo if these projects helped you

[⬅ Previous Projects](../) · [100 · Rock Paper Scissors](100-rock-paper-scissors/) · [101 · AI Snake Game](101-ai-snake-game/) · [102 · Chess](102-chess-using-ai/) · [Next Projects ➡](../)

</div>
