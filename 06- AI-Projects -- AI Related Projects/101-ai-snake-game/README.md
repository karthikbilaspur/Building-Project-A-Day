
# 🐍 AI Snake Game

Project 101 · Canvas Snake with a BFS autopilot

Keyboard, swipe, and D-pad controls, speed levels, bonus food, obstacles, and an autopilot you can watch think. No frameworks, no build step.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Canvas](https://img.shields.io/badge/Canvas_2D-FF6F00?style=for-the-badge)
![License](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)

[▶ Live Demo](./index.html) · [🐛 Report Bug](../../issues) · [✨ Request Feature](../../issues)

<!-- Add a screenshot / GIF here: ![Demo](output-images/demo.gif) -->

</>

---

## 📖 About

Part of my Building-Projects-A-Day challenge. A canvas Snake game where the interesting part is not the snake, it is the driver: a breadth-first search autopilot that refuses food it cannot safely escape from.

> The autopilot is a pathfinding algorithm, not a trained AI model. No machine learning, no API, just graph search running every tick.

## ✨ Features

| Feature | Details |
| --- | --- |
| 🤖 BFS autopilot | Pathfinds to food, simulates eating, verifies the tail is still reachable, otherwise follows its tail |
| 🧭 Show AI path | Draws the autopilot's planned route as dots, works as a hint system while you play manually |
| 🧱 Obstacles | None / 8 / 16 blocks, respected by spawning, collision, and the autopilot |
| 🎮 Controls | Arrow keys, WASD, touch swipe, on-screen D-pad |
| ⏸ Pause | `Space` / `P`, plus auto-pause when the tab or window loses focus |
| ↩ Direction queue | Fast double-turns cannot reverse the snake into itself |
| ⭐ Bonus food | Gold star worth 50 every 5 foods, with a shrinking countdown ring before it expires |
| 📈 Levels and speed | Level up every 5 foods, speed rises as you eat, 4 starting speeds |
| 🧱 Walls | Solid (game over) or wrap-around |
| 🔊 Sound | Web Audio beeps for food, bonus, and game over, toggle persisted |
| 🏆 Score tracking | Score, best score in `localStorage`, length, level, timer |
| 🎨 Canvas rendering | Checkerboard board, gradient snake with directional eyes, pause and game-over overlays |
| ♿ Accessible | Focusable canvas, `aria-live` status, pressed states on toggles, reduced-motion support |

## 🛠 Tech Stack

- HTML5 semantic markup, canvas, meta theme colour
- CSS3 Grid and Flexbox, custom properties, responsive, coarse-pointer D-pad
- Vanilla JavaScript game loop, BFS, flood fill, Web Audio, `localStorage`, touch events

## 📁 Project Structure

```text
101-ai-snake-game/
├── index.html       # Board, stats, controls, settings
├── styles.css       # Layout, panels, D-pad, responsive
├── script.js        # Game loop, rendering, input, autopilot, sound
├── output-images/   # Screenshots and output images
└── README.md        # You are here
```

> Also uses shared parent files `../../nav.css` and `../../nav.js` for previous/next project navigation.

## 🚀 Getting Started

```bash
git clone https://github.com/<your-username>/Building-Projects-A-Day.git
cd Building-Projects-A-Day/101-ai-snake-game
```

Open `index.html`, or serve it so the shared nav files load correctly:

```bash
python -m http.server 8000
# visit http://localhost:8000
```

## 🎮 Usage

| Action | How |
| --- | --- |
| Move | Arrow keys / `WASD` / swipe / D-pad |
| Pause / resume | `Space` or `P` |
| Start after game over | `Enter` or Start button |
| Watch the AI think | Turn on Show AI path, with or without autopilot |
| Harder board | Obstacles: Few or Many, then Start |

## 🧠 How the Autopilot Works

Every tick, in order:

1. BFS to the target (bonus food if present, else regular food), treating the body minus the tail tip, plus obstacles, as blocked.
2. Safety check. Simulate following that path and growing by one, then run BFS again from the new head to the new tail. No path back means the food is a trap, so it is refused.
3. Follow the tail. If the food is unsafe or unreachable, BFS to its own tail and chase it. The tail keeps moving away, so this stalls safely until food becomes reachable.
4. Flood-fill fallback. If even the tail is cut off, pick the legal move with the largest reachable open area.

That second step is the whole trick. A greedy shortest-path snake dies young; checking tail reachability after eating is what lets this one survive to a nearly full board.

## ⚠️ Limitations

- BFS treats the board edges as solid, so in wrap-around mode the autopilot does not use the wrap shortcut.
- It can still trap itself on a nearly full board, especially with many obstacles.
- Best score and sound preference are stored locally in this browser only, under the `101:` prefix.
- No framework, package installation, or build step.

## 🔮 Roadmap

- [x] BFS autopilot with tail-safety check
- [x] Bonus food, speed levels, wrap walls
- [x] AI path visualisation
- [x] Obstacles mode and sound effects
- [ ] Wrap-aware BFS for wrap mode
- [ ] Hamiltonian cycle mode for a guaranteed full-board clear
- [ ] High-score table with dates
- [ ] Themes / snake skins

## 🤝 Contributing

Issues and PRs are welcome. Fork, branch, commit, open a PR.

## 📄 License

Distributed under the MIT License.

## 👨💻 Author

V. Karthik, built as part of the Building-Projects-A-Day challenge.

< align="center">

⭐ Star the repo if this helped you · [⬅ 100 · Rock Paper Scissors](../100-rock-paper-scissors/) · [Next Project ➡](../)

</>
