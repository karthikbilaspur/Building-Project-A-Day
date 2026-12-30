
# 🎨 Drawing App

Project 48 · 100 Days · 100 Websites

A canvas drawing app — brush, eraser, shapes, fill, undo/redo and PNG export.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![No Dependencies](https://img.shields.io/badge/Dependencies-None-success?style=for-the-badge)

[⬅ Previous Project](../47-drag-and-drop/index.html) · [Next Project ➡](../49-coming-soon/index.html)

</div>

---

## 📖 Overview

A canvas drawing app — brush, eraser, shapes, fill, undo/redo and PNG export. No frameworks, no build step.

## ✨ Features

| Feature | Description |
| --- | --- |
| 🖌️ Brush & Eraser | Smooth round strokes, mouse and touch |
| 📏 Shapes | Line, rectangle and circle with live preview |
| 🪣 Fill | Fill the canvas with the current color |
| 🎨 Color & Size | Color picker, brush size 1–60px, opacity |
| 🧩 Palette | Generated harmonious colors, click to use |
| ↩️ Undo / Redo | 30-step history, Ctrl+Z / Ctrl+Shift+Z |
| ⬇️ Download PNG | Export your drawing as an image |
| 💾 Persistence | Settings and drawing restored on reload |
| ⌨️ Shortcuts | B for brush, E for eraser |
| 📱 Touch Ready | Pointer events with `touch-action: none` |

## 🚀 Getting Started

```bash
git clone <your-repo-url>
cd Building-Project-A-Day/48-drawing-app
```

Open `index.html`, or serve locally with `npx serve .`

> Links to `../../nav.css` and `../../nav.js` for previous/next navigation.
> Works standalone without them — only the nav bar will be missing.

## 🗂️ Project Structure

```text
48-drawing-app/
├── index.html
├── styles.css
├── script.js
└── README.md
```

## 🧠 How It Works

- Pointer events unify mouse and touch; coordinates are scaled from CSS size to canvas pixels.
- Shape preview — a snapshot (`getImageData`) is restored on each move so shapes do not smear.
- History — canvas snapshots as data URLs, capped at 30 steps.

## 🔧 Improvements Carried Forward

- ✅ History/state saves on committed actions, not every input — no spam
- ✅ Copy buttons actually copy and don't trigger other actions
- ✅ Keyboard guard includes `button` — no double-trigger
- ✅ Stored state validated before use — corrupted data falls back safely
- ✅ `prefers-reduced-motion` respected, `word-break` on code
- ✅ No hardcoded footer — injected once by `nav.js`

## 🛠️ Built With

- HTML5 — semantic markup
- CSS3 — custom properties, responsive grid
- Vanilla JavaScript — no libraries

## 🔮 Future Ideas

- [ ] Flood fill (bucket) by region
- [ ] Text tool
- [ ] Layers
- [ ] Save to gallery / share

---

Project 48 of the 100 Days · 100 Websites Challenge

© 2026 V.Karthik. All Rights Reserved.

</div>
