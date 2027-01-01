# ✨ Interactive Hoverboard

Project 40 · Pointer interaction

A grid of tiles that light up in colour as your pointer sweeps across them, then fade away. Palettes, brush sizes, colour modes, and keyboard painting. No frameworks, no build step.

[HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
[CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
[JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
[License](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)

[▶ Live Demo](index.html) · [🐛 Report Bug](../../issues) · [✨ Request Feature](../../issues)

<!-- Add a screenshot / GIF here: ![Demo](output-images/demo.gif) -->

</div>

---

## 📖 About

Part of my Building-Projects-A-Day challenge. A small project about one thing done well: pointer feedback. Every tile you cross lights up with a glow and fades back, leaving a trail behind your cursor.

Under the surface it is an exercise in event handling at scale. A 30 × 30 board is 900 tiles, and how you listen to them matters.

## ✨ Features

| Feature | Details |

|---|---|
| ✨ Glowing trail | Tiles light up with colour and shadow, then fade |
| 🔲 Grid size | 8 × 8 up to 30 × 30, rebuilt live |
| ⏱ Fade duration | 150 ms to 3 s |
| 🖌 Brush size | Single tile up to a 7 × 7 block |
| 🎨 Five palettes | Rainbow, Sunset, Ocean, Neon, Mono blue |
| 🎲 Colour modes | Random, cycle in order, or mapped by position for a gradient |
| 🎆 Burst | Lights a random third of the board in a ripple |
| 🧹 Clear | Instantly resets every tile and cancels pending fades |
| 👆 Touch drag | Dragging a finger paints continuously |
| ⌨ Keyboard painting | Focus the board, arrow keys move and paint, Space repaints |
| 🌙 Dark / light theme | Remembered across reloads |
| 💾 Settings saved | Size, fade, brush, palette, mode, and theme all persist |
| 📊 Painted counter | Running total of tiles lit this session |
| 📱 Responsive | Controls and board adapt to mobile |
| 🎞 Reduced motion | Transitions removed when the OS asks |

## 🛠 Tech Stack

- HTML5 Semantic markup, range and select controls
- CSS3 Grid, custom properties, transitions, themes, responsive
- Vanilla JavaScript Pointer Events, event delegation, `WeakMap` timers, `localStorage`

## 📁 Project Structure

```text
40-interactive-hoverboard/
├── index.html       # Controls and board
├── styles.css       # Themes, controls, tile grid
├── script.js        # Board generation, painting, palettes, input
├── output-images/   # Screenshots and output images
└── README.md        # You are here
```

> Also uses shared parent files `../../nav.css` and `../../nav.js` for previous/next project navigation.

## 🚀 Getting Started

```bash
git clone https://github.com/<your-username>/Building-Projects-A-Day.git
cd Building-Projects-A-Day/40-interactive-hoverboard
python -m http.server 8000
# visit http://localhost:8000
```

## 🎮 Usage

- Sweep your mouse across the board to paint a trail
- Drag a finger across it on a touchscreen
- Try brush size at maximum with a slow fade for a soft glow cloud
- Switch colour mode to By position and sweep diagonally for a gradient
- Hit Burst for an instant scatter of colour
- Click the board and paint with arrow keys

## 🧠 How It Works

### One listener, not 1800

The obvious approach attaches `pointerenter` to every tile. At 30 × 30 that is 900 tiles and 1800 listeners, all thrown away and rebuilt whenever the grid size changes.

Instead there is one delegated handler on the board. Pointer coordinates are converted to a tile:

```js
const x = Math.floor((e.clientX - rect.left) / rect.width * size);
const y = Math.floor((e.clientY - rect.top) / rect.height * size);
```

This also fixes touch. `pointerenter` does not fire on tiles you drag across with a finger held down, so the per-tile version only painted where you first touched. Coordinate maths paints the whole drag.

### Fade timers

Each lit tile gets a timeout to remove its colour. Timers are stored in a `WeakMap` keyed by the tile element, so re-entering a tile cancels its previous fade instead of letting a stale timer kill the new colour early. `WeakMap` also means entries vanish automatically when tiles are discarded on rebuild.

### Colour modes

- Random picks any palette colour
- Cycle steps through the palette in order, giving striped trails
- By position maps `(x + y)` across the palette, so colour depends on where you are on the board and sweeping creates a smooth gradient

## ⚠️ Limitations

- Trails are temporary by design. There is no way to save a drawing.
- Very large grids with a large brush and long fade can light hundreds of tiles at once, each with its own timer and shadow. Low-end devices may stutter.
- The glow uses `box-shadow`, which is one of the more expensive properties to animate.
- Keyboard painting moves one tile per keypress, with no diagonal movement.
- Settings persist, but the board state does not.

## 🔮 Roadmap

- [x] Adjustable grid, fade, and brush
- [x] Palettes and colour modes
- [x] Touch drag and keyboard painting
- [x] Burst, clear, themes, saved settings
- [ ] Permanent paint mode with download as JPG
- [ ] Ripple effect spreading from a click
- [ ] Shapes: circle brush and spray
- [ ] Rainbow hue rotation over time
- [ ] Sound on paint with Web Audio

## 🤝 Contributing

Issues and PRs are welcome. Fork, branch, commit, open a PR.

## 📄 License

Distributed under the MIT License.

## 👨‍💻 Author

V. Karthik, built as part of the Building-Projects-A-Day challenge.

⭐ Star the repo if this helped you · [⬅ Previous Project](../) · [Next Project ➡](../)
