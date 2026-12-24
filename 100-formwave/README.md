
# 🌊 Formwave

An interactive animated wave generator built with HTML5 Canvas, CSS, and Vanilla JavaScript. Tweak the waves live, try presets, push them with your mouse, and download your creation as a PNG.

## ✨ Features

- Live Wave Animation - Layered sine waves rendered on HTML5 Canvas at 60fps
- 6 Controls - Amplitude, frequency, speed, layer count, wave color, background color
- Mouse Interaction - Waves rise toward your cursor (works with touch too)
- 6 Presets - Ocean, Sunset, Neon Night, Calm Lake, Storm, Lava
- Randomize - One click for a completely new look
- Pause / Play - Freeze the perfect frame
- Download PNG - Save the current frame as `forwave.png`
- Responsive - Canvas resizes with the window
- Project Navigation - Previous / Next linking via shared `../nav.js` and `../nav.css`

## 🛠️ Tech Stack

- HTML5 (Canvas API)
- CSS3 (Grid, Flexbox, Backdrop Blur)
- JavaScript (Vanilla JS, `requestAnimationFrame`, Trigonometry)
- Google Fonts (Montserrat)
- Font Awesome 6.2.1 (CDN)

## 📁 Project Structure

forwave/
├── index.html    # Hero, canvas, controls, presets, about
├── styles.css    # Dark ocean theme, controls, buttons
├── script.js     # Wave rendering, controls, presets, download
└── README.md     # Project documentation

> Also uses shared parent files `../nav.css` and `../nav.js` for previous/next project navigation.

## 🚀 How to Run

1. Keep `index.html`, `styles.css`, and `script.js` in the same folder
2. Open `index.html` in your browser, or use VS Code Live Server
3. Drag the sliders and move your mouse over the waves

## 🌊 How It Works

Each wave layer is a sine curve:

y = baseY + sin(x × frequency + time + phase) × amplitude

- Layers are stacked with increasing opacity and amplitude for depth
- A second, slower sine is added so waves look organic, not mechanical
- Mouse influence uses a Gaussian falloff `exp(-dx² / 12000)` so the lift is smooth
- `requestAnimationFrame` drives the animation; `time` advances by the speed setting

## 🎮 Controls

| Control | What it does |

|---|---|
| Amplitude | Wave height (0–150) |
| Frequency | How tight the waves are |
| Speed | Animation speed (0 = frozen) |
| Wave Layers | 1–8 stacked waves |
| Wave / Background Color | Full color picker |
| 🎲 Randomize | Random settings + colors |
| ⬇️ Download PNG | Saves current frame |

## 🔮 Future Improvements

- [ ] Copy settings as CSS / SVG wave for website dividers
- [ ] Audio-reactive mode using microphone input
- [ ] Save favorite presets to `localStorage`
- [ ] Gradient wave colors
- [ ] Fullscreen mode

## 👨‍💻 Author

V. Karthik — Built as part of the 100 Days 100 Websites challenge.

## 📄 License

MIT License
