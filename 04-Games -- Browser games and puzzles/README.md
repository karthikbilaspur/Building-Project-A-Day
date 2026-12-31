# Games: Browser Games and Puzzles

A collection of 19 standalone browser games covering arcade action, puzzles, board games and quizzes.

Built with HTML, CSS, and vanilla JavaScript, from short single-mechanic games to fuller experiences with difficulty levels, saved scores and touch controls.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Projects](https://img.shields.io/badge/Projects-19-6C5CE7?style=for-the-badge)

---

## Overview

This folder brings together 19 independent games, numbered 79–97, from the *Building Projects a Day / 122 Days · 122 Websites Challenge*.

The collection practices game loops, collision detection, turn-based rules, random generation, pathfinding, timers, scoring and local storage.

Each project has its own `index.html`, `styles.css`, `script.js`, screenshots and `README.md`.

## Project Gallery

### Arcade & reflex games

| # | Project | What it includes |

|---:|---|---|
| 79 | [Bug Catch](./79-insect-catch-match/) | Catch moving insects across three difficulties, with golden bugs, combos and per-difficulty best scores. |
| 81 | [Retro Snake Classic](./81-snake/) | Snake with levels, obstacles, power-ups, golden apples, sound and touch controls. |
| 82 | [Coin Collection](./82-coin-collection/) | Collect coins and avoid the brick in 60-second rounds, with keyboard and touch controls. |
| 84 | [Stacking Game](./84-stacking-game/) | Drop moving blocks to build a tower; overhanging parts are cut off and the pace increases. |
| 89 | [Space Invaders](./89-space-invaders/) | Move, shoot and clear a 4 × 8 alien formation before it reaches your ship. |
| 92 | [Tetris](./92-tetris/) | All seven pieces with next preview, ghost piece, wall kicks, levels, pause and touch buttons. |
| 96 | [Breakout Brick Breaker](./96-breakout-brick-breaker/) | Levels, three lives, two-hit bricks, angled paddle bounces and particle effects. |
| 97 | [Pong](./97-pong-game/) | Play an AI at three difficulties or a local two-player match to 7 points. |

### Puzzle & memory games

| # | Project | What it includes |

|---:|---|---|
| 80 | [Memora](./80-memory-game/) | Card matching with four difficulties, four themes, peek, pause and saved best moves. |
| 85 | [Simon Says](./85-simon-says/) | Repeat a colour sequence that grows by one step each level. |
| 88 | [Minesweeper](./88-minesweeper/) | 9 × 9 board with 10 mines, flagging and flood-fill reveal. |
| 90 | [Match 3](./90-match-3-game/) | Swap fruit on an 8 × 8 grid, with cascades, combo scoring and automatic reshuffles. |
| 93 | [Maze Labyrinth](./93-maze-labyrinth/) | Randomly generated mazes in four sizes, with hints, timer and saved best times. |

### Board, word & quiz games

| # | Project | What it includes |

|---:|---|---|
| 83 | [Rock Paper Scissors Lizard Spock](./83-rock-paper-scissors/) | Classic and five-choice modes, match play, statistics and a computer that learns your patterns. |
| 86 | [Tic Tac Toe](./86-tic-tac-toe/) | Two-player game with turn indicator, win and draw detection. |
| 87 | [Hangman](./87-hangman/) | Guess programming-themed words with an on-screen keyboard and six wrong guesses. |
| 91 | [Checkers](./91-checkers/) | Two-player checkers with move highlighting, mandatory captures, multi-jumps and kings. |
| 94 | [Guess the Number](./94-guess-the-number/) | Four difficulties, hot/cold hints, guess history and saved scores. |
| 95 | [Quiz Game](./95-quiz-game/) | Timed multiple-choice rounds across categories, with speed and streak bonuses. |

## Tech Stack

- HTML5: page structure.
- CSS3: layouts, styling, transitions and animations.
- Vanilla JavaScript: game logic, DOM interaction and state.
- Canvas API: rendering for games such as Tetris, Breakout, Pong and Maze Labyrinth.
- Web Audio API: generated sound effects in games such as Snake and Coin Collection.
- localStorage: saved best scores, times and records.
- Google Fonts: used by some games, which need a connection to load them.

## Getting Started

### 1. Download or clone the repository

Clone the parent repository, or download and extract the ZIP archive.

### 2. Start a local server

The games load shared navigation files (`../../nav.css`, `../../nav.js`), so run this from the repository root:

```bash
python -m http.server 8000
```

### 3. Open a game

Visit `http://localhost:8000/`, browse to a numbered project folder and open it. You can also open its `index.html` directly in a browser.

## Repository Structure

```text
04-Games -- Browser games and puzzles/
├── README.md
├── 79-insect-catch-match/
├── 80-memory-game/
├── 81-snake/
├── 82-coin-collection/
├── 83-rock-paper-scissors/
├── 84-stacking-game/
├── 85-simon-says/
├── 86-tic-tac-toe/
├── 87-hangman/
├── 88-minesweeper/
├── 89-space-invaders/
├── 90-match-3-game/
├── 91-checkers/
├── 92-tetris/
├── 93-maze-labyrinth/
├── 94-guess-the-number/
├── 95-quiz-game/
├── 96-breakout-brick-breaker/
└── 97-pong-game/
```

Each project folder contains:

- `index.html`: page markup.
- `styles.css`: styling.
- `script.js`: game logic.
- `output-images/`: screenshots (`output-image/` in project 79).
- `README.md`: project-specific documentation.

## What You Can Explore

- Real-time game loops and keyboard, mouse and touch input.
- Collision detection in Pong, Breakout and Space Invaders.
- Rule enforcement in Checkers, Tic Tac Toe and Tetris.
- Maze generation and pathfinding.
- A pattern-learning computer opponent.

## Learning Goals

1. Managing game state, turns and win conditions.
2. Animating with `requestAnimationFrame` and timers.
3. Drawing with the Canvas API.
4. Handling keyboard, pointer and touch events.
5. Persisting scores with local storage.

## Project Documentation

See each project's `README.md` for features, rules, controls and screenshots.

## Contributing

Suggestions, bug reports and improvements are welcome.

1. Keep changes scoped to the relevant project folder.
2. Test in a browser at desktop and mobile widths.
3. Update the project README when features or controls change.

## License

Released under the MIT License. © 2026 V.Karthik.

---

Built to learn, experiment, and play, one JavaScript game at a time.
