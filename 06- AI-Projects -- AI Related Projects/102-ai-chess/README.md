
# ♞ Chess

102Project 102 · Full legal chess with a minimax AI, in vanilla JS102

Check, checkmate, castling, en passant, promotion, SAN notation, evaluation bar, and PGN export. No chess library, no frameworks, no build step.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![License](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)

[▶ Live Demo](./index.html) · [🐛 Report Bug](../../issues) · [✨ Request Feature](../../issues)

<!-- Add a screenshot / GIF here: ![Demo](output-images/demo.gif) -->

</div>

---

## 📖 About

Part of my 102 Building-Projects-A-Day. Every rule is implemented from scratch: move generation, legality filtering, search, and evaluation. Nothing is imported.

## ✨ Features

| Feature | Details |

|---|---|
| ♟ Full legal rules | Castling (including through-check rules), en passant, promotion picker, double pawn push |
| 🏁 Game endings | Checkmate, stalemate, fifty-move rule, threefold repetition, insufficient material, resign |
| 🤖 AI opponent | Minimax with alpha-beta pruning, capture-first move ordering, piece-square tables |
| 🎚 Difficulty | Depth 1 Easy, 2 Medium, 3 Hard, 4 Expert |
| 👥 Modes | Vs AI as White or Black (board auto-flips), or 2 players local |
| 📊 Evaluation bar | Live centipawn score squashed through a sigmoid, flips with the board |
| 📝 SAN notation | Proper algebraic notation with disambiguation, `+`, `#`, `O-O`, `exd8=Q` |
| 📋 Copy PGN | Full PGN with headers and result, paste into Lichess analysis |
| 🎯 Move hints | Dots for moves, rings for captures, toggleable |
| 🔴 Board feedback | Selected square, last-move highlight, king in check, rank/file coordinates |
| 🏆 Captured pieces | Sorted by value with material difference |
| ↩ Undo | Takes back a full round vs AI, one move in 2-player |
| ♿ Accessible | Grid roles, square labels like "e4 white p", `aria-live` status |

## 🛠 Tech Stack

- 102HTML5102 semantic markup, ARIA grid
- 102CSS3102 Grid board, custom properties, responsive
- 102Vanilla JavaScript102 move generation, minimax, alpha-beta, PST evaluation, Clipboard API

## 📁 Project Structure

```text
102-ches-using-ai/
├── index.html       # Board, evaluation bar, controls, promotion picker
├── styles.css       # Board squares, hints, coordinates, eval bar
├── script.js        # Rules engine, AI search, SAN, PGN, UI
├── output-images/   # Screenshots and output images
└── README.md        # You are here

Also uses shared parent files ../../nav.css and ../../nav.js for previous/next project navigation.

🚀 Getting Started
🚀 Getting Started
Bash
git clone https://github.com/<your-username>/Building-Projects-A-Day.git
cd Building-Projects-A-Day/102-ches-using-ai
python -m http.server 8000
# visit http://localhost:8000
A local server is recommended so the shared nav files and clipboard API work.

🎮 Usage
Click a piece to see its legal moves, click a destination to move
Promoting opens a picker, underpromotion included
Flip board anytime, Hints toggles move dots, Resign ends the game
Copy PGN exports the game so far for analysis elsewhere
Changing opponent, side, or difficulty starts a new game
🧠 How the AI Works
Move generation. Pseudo-legal moves per piece, then each is applied to a cloned state and rejected if it leaves the king in check. Castling additionally checks the king does not pass through an attacked square.
Search. Minimax to the selected depth with alpha-beta pruning. Captures are searched first, which makes pruning far more effective.
Evaluation. Material values (P=100, N=320, B=330, R=500, Q=900) plus piece-square tables that reward central knights, advanced pawns, and a sheltered king. Checkmate scores near ±100000, adjusted by depth so faster mates are preferred.
Tie-breaking. Root moves are shuffled, so equal moves vary between games.
The evaluation bar shows the same static evaluation the AI uses, in pawns from White's perspective.

⚠️ Limitations
No opening book, transposition table, or quiescence search, so depth 4 can still miss tactics beyond its horizon and may take a few seconds in complex positions.
Search runs on the main thread. The UI pauses briefly while the AI thinks.
Draw offers are not implemented; repetition and fifty-move draws are automatic.
🔮 Roadmap
 Full legal rules and SAN notation
 Minimax AI with alpha-beta and PST
 Evaluation bar, PGN export, resign
 Threefold repetition and insufficient material draws
 Chess clock (blitz / rapid)
 Web Worker search so the UI never blocks
 Opening book for the first few moves
 Drag-and-drop pieces
 FEN import / export
🤝 Contributing
Issues and PRs are welcome. Fork, branch, commit, open a PR.

📄 License
Distributed under the MIT License.

👨💻 Author
V. Karthik, built as part of the Building-Projects-A-Day challenge.


⭐ Star the repo if this helped you · ⬅️ 101 · AI Snake Game · Next Project ➡️

