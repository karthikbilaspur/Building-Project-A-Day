# 🐍 Retro Snake Classic

Classic Snake with levels, obstacles, power-ups and golden apples.
Zero external assets — everything is canvas + WebAudio.

## ✨ Features

- Levels: speed up every 5 foods, shown in the HUD
- ⭐ Golden apple: +5 points, appears randomly, vanishes in 6s (blinks)
- Power-ups (8s each): 🛡️ Shield survives one crash,
  ✖️ Double points, 🐌 Slow-mo — with live countdown
- Obstacles 🔺 spawn over time (never right in front of you), toggleable
- Options: Easy/Normal/Hard, wrap-walls mode, obstacles on/off
- High score saved per difficulty
- Direction queue: fast double-turns work, 180° suicide impossible
- Controls: arrows/WASD, swipe, on-screen D-pad, P/Space pause,
  auto-pause when tab hidden
- Checkerboard board, gradient snake with eyes that look where
  you're going, synthesized retro beeps (mutable)

## 🚀 Run

Open `index.html`. Keep the folder one level below the repo root so
`../nav.css` and `../nav.js` resolve for previous/next navigation.

## 🛠 Tech

HTML5 Canvas · CSS · Vanilla JS · WebAudio · localStorage

## Version History

- 1.0.0: Asset-based version (crashed on first food — undefined constant)
- 2.0.0: Asset-free rewrite, working power-ups, golden apples,
  difficulty/wrap options, touch controls

Made with ❤️ by V.Karthik · KarthikCodingSolutions · MIT
