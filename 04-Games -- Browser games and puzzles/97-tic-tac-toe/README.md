# ❌⭕ Tic Tac Toe

Player vs Player or vs AI, on boards from 3×3 up to 10×10.

## ✨ Features

- 3 AI difficulties: Easy (blunders), Medium (blocks),
  Hard (minimax + alpha-beta on 3×3 = unbeatable; win/block/
  build heuristic on bigger boards where minimax is impossible)
- Custom board size 3–10 and win length, validated live
- Who starts: X always / alternate / loser starts
- Ghost mark preview on hover, winning line pulses, confetti,
  retro beeps, score board with draws
- Undo (takes back both moves vs AI), next round, reset
  scores, back to settings — no page reloads
- Light/dark mode, fully responsive, keyboard-accessible cells

## 🚀 Run

Open `index.html`. Keep the folder one level below the repo root so
`../nav.css` and `../nav.js` resolve for previous/next navigation.

## 🛠 Tech

HTML5 · CSS grid · Vanilla JS (minimax + alpha-beta pruning)

## Version History

- 1.0.0: Never ran — `import Phaser` in a classic script,
  `style.css` name mismatch, minimax would hang on big boards
- 2.0.0: Vanilla rewrite, difficulty levels, undo, confetti,
  ghost preview, light mode

Made with ❤️ by V.Karthik · KarthikCodingSolutions · MIT
