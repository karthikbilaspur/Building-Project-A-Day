
# ⏳ CSS Loaders

Project 119 · Eight Pure CSS Loading Animations

Spinners, bouncing dots, bars and pulsing rings, built with nothing but borders, transforms and keyframes. Recolour them, retime them, then click to copy the CSS. No frameworks, no build step.

[HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
[CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
[JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
[License](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)

[▶ Live Demo](./) · [🐛 Report Bug](../../issues) · [✨ Request Feature](../../issues)

<!-- Add a screenshot / GIF here: ![Demo](output-images/demo.gif) -->

</div>

---

## 📖 About

Part of my Building-Projects-A-Day challenge. A collection of eight classic CSS loaders. The animations themselves need no JavaScript at all; the script only builds the grid, wires the controls, and copies snippets.

## ✨ The Loaders

| # | Loader | Technique |

|---|---|---|
| 1 | Spinner | Border with one coloured side, rotating |
| 2 | Bouncing Dots | `translateY` with staggered delays |
| 3 | Dual Ring | Two transparent border sides, rotating |
| 4 | Pulsing Dots | Scale and opacity, staggered |
| 5 | Bars | `scaleY` equaliser, staggered |
| 6 | Wave Bars | Rounded bars travelling up and down |
| 7 | Pulse Ring | Scaling ring fading out |
| 8 | Square Flip | 3D `rotateX` / `rotateY` with perspective |

## ✨ Features

| Feature | Details |

|---|---|
| 🎨 Colour picker | Plus six preset swatches, applied to all eight at once |
| ⏩ Speed slider | 0.25× to 3×, retimes durations and delays together |
| 🔍 Size slider | 60% to 160% |
| 🌙 Dark preview | Check loaders against a dark background |
| ⏸ Pause all | Freeze every animation |
| 📋 Click to copy | Copies that loader's CSS in your chosen colour |
| 💾 Persistence | Colour, speed, size and theme remembered |
| 📱 Responsive | 4 columns, then 2, then 1 |
| 🐢 Reduced motion | Loaders slow right down instead of stopping dead |

## 🛠 Tech Stack

- HTML5 Semantic sections, colour and range inputs
- CSS3 Keyframes, custom properties, `calc()` timing, 3D transforms
- Vanilla JavaScript Grid generation, Clipboard API, `localStorage`

## 📁 Project Structure

```text
119-css-loaders/
├── index.html       # Header, controls, empty grid
├── styles.css       # All eight loaders and their keyframes
├── script.js        # Loader data, controls, copy-to-clipboard
├── output-images/   # Screenshots and output images
└── README.md        # You are here
```

> Also uses shared parent files `../../nav.css` and `../../nav.js` for previous/next project navigation.

## 🚀 Getting Started

```bash
git clone https://github.com/<your-username>/Building-Projects-A-Day.git
cd Building-Projects-A-Day/119-css-loaders
python -m http.server 8000
# visit http://localhost:8000
```

## 🎮 Usage

- Pick a colour or tap a swatch
- Drag Speed and Size
- Toggle Dark Preview to test on dark backgrounds
- Pause All to freeze everything
- Click any card to copy that loader's CSS

## 🧠 How It Works

### One variable recolours everything

Every loader paints with `var(--loader-color)` instead of a hardcoded `#333`, so a single custom property change recolours borders, dots, bars and the square together.

### Speed divides the duration

```css
animation: spin calc(1s / var(--speed)) linear infinite;
```

At `2×` the duration halves. Delays use the same division, which matters: if only durations changed, the stagger between dots would drift out of sync at high speed.

### Staggering with delays

Dots and bars share one keyframe animation. Each child gets a slightly larger `animation-delay`, so identical motion reads as a wave travelling across the group.

### The grid is data

Loaders are defined once in a JavaScript array with their name, span count and copyable CSS. The cards are generated from it, so adding a ninth loader is one object plus its CSS rules.

## ⚠️ Limitations

- Copied CSS uses the current colour but the default speed and size.
- Loaders are fixed at 56px before the size slider scales them.
- No skeleton-screen or progress-bar loaders yet.
- Settings are stored per browser in `localStorage`.

## 🔮 Roadmap

- [x] Eight loaders with colour, speed, size and dark preview
- [x] Click to copy CSS in the chosen colour
- [ ] Copy with current speed and size baked in
- [ ] More loaders: skeleton shimmer, orbit, ripple, typing dots
- [ ] Search and filter by type
- [ ] Download a loader as a standalone HTML file

## 🤝 Contributing

Issues and PRs are welcome. Fork, branch, commit, open a PR.

## 📄 License

Distributed under the MIT License.

## 👨‍💻 Author

V. Karthik, built as part of the Building-Projects-A-Day challenge.

⭐ Star the repo if this helped you · [⬅ 118 · Animated Example](../118-animated-example/) · [Next Project ➡](../)
