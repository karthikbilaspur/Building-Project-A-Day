
# ⏳ Kinetic Loader Playground

Project 112 · Kinetic Loader

Preview six CSS loaders, tune colour, size, and speed, simulate realistic progress, then copy a complete snippet into your own project. No frameworks, no build step.

[HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
[CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
[JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
[License](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)

[▶ Live Demo](index.html) · [🐛 Report Bug](../../issues) · [✨ Request Feature](../../issues)

<!-- Add a screenshot / GIF here: ![Demo](output-images/demo.gif) -->

</div>

---

## 📖 About

Part of my Building-Projects-A-Day challenge. Loading indicators are small, but they set the tone for how fast an app *feels*. This playground lets you compare six treatments side by side, tune them, and take the CSS with you.

It also simulates how progress actually behaves. Real loading is rarely a smooth ramp. It sprints, stalls at 60%, then rushes to done.

## ✨ Features

| Feature | Details |

|---|---|
| ⏳ Six loaders | Kinetic squares, circular progress, bouncing dots, equalizer bars, spinner, pulse rings |
| 🎨 Accent colour | Recolours every loader, buttons, and highlights instantly |
| 📏 Size control | Scale any loader from 0.6× to 1.8× |
| 🏃 Animation speed | 0.4× to 2.4×, delays scale with it so the rhythm holds |
| ⏱ Simulation duration | 2 to 15 seconds |
| 📈 Progress behaviour | Linear, ease out, realistic stalls, or indeterminate |
| ⏸ Pause and resume | Freeze the simulation mid-run |
| 📊 Live readout | Percentage, elapsed time, and state label |
| ⭕ SVG ring | Stroke-dashoffset progress with centred percentage |
| 📋 Copy full CSS | Complete self-contained snippet, not just a variable |
| 🧩 HTML included | Each snippet ends with the markup it needs |
| 💾 Settings saved | Loader, colour, size, speed, duration, and behaviour persist |
| ♿ Accessible | `progressbar` role with live `aria-valuenow` |
| 📱 Responsive | Workspace stacks on mobile |
| 🎞 Reduced motion | Loader animations disabled when the OS asks |

## 🛠 Tech Stack

- HTML5 Semantic markup, SVG, ARIA progressbar
- CSS3 Keyframe animations, custom properties, Grid, responsive
- Vanilla JavaScript `requestAnimationFrame`, progress shaping, Clipboard API, `localStorage`
- Google Fonts DM Sans and Space Grotesk, via CDN

## 📁 Project Structure

```text
41-kinetic-loader-playground/
├── index.html       # Preview stage, controls, code panel
├── styles.css       # Layout plus all six loader animations
├── script.js        # Simulation, settings, snippet generation
├── output-images/   # Screenshots and output images
└── README.md        # You are here
```

> Also uses shared parent files `../../nav.css` and `../../nav.js` for previous/next project navigation.

## 🚀 Getting Started

```bash
git clone https://github.com/<your-username>/Building-Projects-A-Day.git
cd Building-Projects-A-Day/41-kinetic-loader-playground
python -m http.server 8000
# visit http://localhost:8000
```

## 🎮 Usage

- Pick a loader type and watch it in the preview stage
- Change accent colour, size, and animation speed
- Set a duration and progress behaviour, then Start demo
- Try Realistic stalls to see the classic stuck-at-60% effect
- Pause mid-run, then resume
- Click Copy CSS and paste the snippet into your own project

## 🧠 How It Works

### CSS variables as the control surface

Three variables on `:root` drive every loader:

```css
--loader-accent: #a8e063;
--loader-size: 1;
--loader-speed: 1;
```

JavaScript only sets those variables. Size is a `transform: scale()`, and speed divides both duration and delay:

```css
animation: kinetic calc(.85s / var(--loader-speed)) ease-in-out infinite alternate;
animation-delay: calc(.14s / var(--loader-speed));
```

Dividing the delays too is the important part. Speeding up duration alone would bunch the squares together and break the wave.

### Progress shaping

The simulation tracks elapsed time with `requestAnimationFrame`, then maps it through a shaping function before painting:

| Behaviour | Shape |

|---|---|
| Linear | `t` |
| Ease out | `1 - (1 - t)³` |
| Realistic stalls | Fast to 60%, crawl, then rush |
| Indeterminate | Sliding bar, no percentage |

The same shaped value drives the bar, the percentage text, and the SVG ring, so they never disagree.

### The ring

For a circle of radius 42, the circumference is `2πr ≈ 263.9`. Setting `stroke-dasharray` to that value and animating `stroke-dashoffset` from 263.9 down to 0 draws the arc. Rotating the SVG by -90 degrees makes it start at the top.

### Generated snippets

The copy panel is not static text. It is generated from your current colour, size, and speed, with delays already divided out, so what you paste behaves exactly like the preview.

## ⚠️ Limitations

- This simulates progress. It is not wired to a real fetch, upload, or task.
- The ring needs one line of JavaScript to update. The other five loaders are pure CSS.
- Copied snippets assume a dark background for track colours.
- Clipboard API requires a secure context. On plain HTTP it falls back to selecting the code.
- Fonts load from Google Fonts CDN, with system fallbacks offline.
- Size uses `transform: scale()`, so a scaled-up loader does not reserve extra layout space.

## 🔮 Roadmap

- [x] Six loaders with colour, size, and speed controls
- [x] Progress behaviours including realistic stalls
- [x] Pause, resume, and reset
- [x] Copyable complete CSS snippets
- [ ] Skeleton screen loader
- [ ] Progress tied to a real `fetch` with streaming reader
- [ ] Export as a standalone HTML file
- [ ] Light theme
- [ ] Loader gallery view showing all six at once

## 🤝 Contributing

Issues and PRs are welcome. Fork, branch, commit, open a PR.

## 📄 License

Distributed under the MIT License.

## 👨‍💻 Author

V. Karthik, built as part of the Building-Projects-A-Day challenge.

⭐ Star the repo if this helped you · [⬅ 40 · Interactive Hoverboard](../112-kinetic-loader/) · [Next Project ➡](../)
