
# 🌀 CSS Preloader

Project 120 · SVG Ring Preloader

An SVG circle with a gradient stroke that draws itself while a percentage counts up, then exits with a fade, slide, zoom or split. No frameworks, no build step.

[HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
[CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
[JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
[License](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)

[▶ Live Demo](./index.html) · [🐛 Report Bug](../../issues) · [✨ Request Feature](../../issues)

<!-- Add a screenshot / GIF here: ![Demo](output-images/demo.gif) -->

---

## 📖 About

Part of my Building-Projects-A-Day challenge. The classic full-screen preloader: scroll locked, an animated ring in the middle, then a smooth reveal. This version adds a progress counter, gradient controls and four exit styles so it can be tuned before dropping into a real site.

## ✨ Features

| Feature | Details |

|---|---|
| 🌀 SVG gradient ring | Blue-to-green stroke, rotating while it draws |
| 🔢 Progress counter | Eased 0 to 100%, centred in the ring |
| 📊 Progress bar | Matching gradient bar under the text |
| ⏱ Duration slider | 0.5s to 6s |
| 🎨 Gradient colours | Two colour pickers plus four presets |
| 🚪 Four exits | Fade, slide up, zoom out, split doors |
| ⏭ Skip button | Plus `Esc`, so nobody is trapped watching it |
| ↻ Replay | Re-run without reloading the page |
| 🔒 Scroll lock | Page cannot scroll until the preloader leaves |
| 💾 Persistence | All settings remembered |
| 🚫 No-JS safe | `<noscript>` removes the overlay entirely |
| 🐢 Reduced motion | Short, still, fade-only version |

## 🛠 Tech Stack

- HTML5 Inline SVG with `linearGradient`, semantic sections
- CSS3 Stroke dash animation, transitions, custom properties, pseudo-element doors
- Vanilla JavaScript `requestAnimationFrame` progress, timers, `localStorage`

## 📁 Project Structure

```text
120-css-preloader/
├── index.html       # Preloader overlay, controls, noscript fallback
├── styles.css       # Ring animation, four exits, page styling
├── script.js        # Progress, show/hide logic, settings
├── output-images/   # Screenshots and output images
└── README.md        # You are here
```

> Also uses shared parent files `../../nav.css` and `../../nav.js` for previous/next project navigation.

## 🚀 Getting Started

```bash
git clone https://github.com/<your-username>/Building-Projects-A-Day.git
cd Building-Projects-A-Day/120-css-preloader
python -m http.server 8000
# visit http://localhost:8000
```

## 🎮 Usage

- Watch it load, or press Skip / `Esc`
- Change duration, colours or exit style
- Toggle the percentage and bar
- Click Replay Preloader to see your version

## 🧠 How It Works

### Drawing a circle with dashes

```css
.arc {
  stroke-dasharray: 240;
  animation: dash 1.5s ease-in-out infinite;
}
@keyframes dash {
  0%   { stroke-dashoffset: 240; }
  50%  { stroke-dashoffset: 60; }
  100% { stroke-dashoffset: 240; }
}
```

The circle's circumference is about 251 units (`2πr`, r = 40). A dash pattern of 240 with a shifting offset makes the visible arc grow and shrink, while the whole SVG rotates. Two simple animations combine into the familiar material-style spinner.

### Gradient stroke

`stroke: url(#loaderGradient)` paints the arc with an SVG gradient instead of a flat colour. The gradient stops are updated from the colour pickers, and the same two colours drive the progress bar through CSS variables.

### Eased fake progress

Real progress needs real assets to measure. Here the counter uses a cubic ease-out over the chosen duration, racing early and crawling near the end, which is how genuine loading feels. It only reaches 100% when the preloader actually finishes.

## 🔮 Roadmap

- [x] Gradient ring, progress counter and bar, four exits, skip
- [x] Colour, duration and visibility controls with persistence
- [ ] Wait for real `window.load` with a minimum display time
- [ ] Show once per session using `sessionStorage`
- [ ] Logo or text reveal inside the ring
- [ ] Copy the preloader as a drop-in snippet

## 🤝 Contributing

Issues and PRs are welcome. Fork, branch, commit, open a PR.

## 📄 License

Distributed under the MIT License.

## 👨‍💻 Author

V. Karthik, built as part of the Building-Projects-A-Day challenge.

⭐ Star the repo if this helped you · [⬅ 119 · CSS Loaders](../119-css-loaders/) · [Next Project ➡](../)
