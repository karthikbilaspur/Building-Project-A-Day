
# 🎬 Animated Example

Project 118 · A CSS Transition Playground

One box, one transition, and every knob exposed: duration, delay, easing, and which properties animate, with the generated CSS ready to copy. No frameworks, no build step.

[HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
[CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
[JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
[License](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)

[▶ Live Demo](./index.html) · [🐛 Report Bug](../../issues) · [✨ Request Feature](../../issues)

<!-- Add a screenshot / GIF here: ![Demo](output-images/demo.gif) -->

---

## 📖 About

Part of my Building-Projects-A-Day challenge. A small playground for the CSS `transition` property: change a slider and feel the difference between `ease-in` and a bouncy cubic-bezier, then copy the exact CSS that produced it.

## ✨ Features

| Feature | Details |

|---|---|
| ▶ Animate / Reverse | Toggle the transition both ways |
| ⏱ Duration slider | 0.1s to 5s, applied live |
| ⏳ Delay slider | 0s to 5s, with a progress bar showing the wait |
| 📈 Easing picker | ease, linear, bounce cubic-bezier, steps |
| ☑ Property toggles | Rotate, scale, move, colour, circle, any combination |
| 🎛 Presets | Snappy, Smooth, Bouncy, Slow-mo |
| 🔁 Loop mode | Ping-pongs using `transitionend`, not a timer guess |
| 📊 Progress bar | Mirrors delay plus duration |
| 💻 Generated CSS | Live code output with one-click copy |
| 🔗 Share links | Facebook, X, LinkedIn, WhatsApp, copy link |
| 💾 Persistence | Settings restored on reload |
| 🐢 Reduced motion | Transitions become instant, with a note explaining why |

## 🛠 Tech Stack

- HTML5 Semantic sections, range inputs, fieldset
- CSS3 Transitions, keyframe title entrance, custom properties
- Vanilla JavaScript Live style updates, `transitionend`, Clipboard API, `localStorage`

## 📁 Project Structure

```text
118-animated-example/
├── index.html       # Preview, controls, generated CSS, share links
├── styles.css       # Panels, box, progress bar, code block
├── script.js        # Settings, animation, presets, sharing
├── output-images/   # Screenshots and output images
└── README.md        # You are here
```

> Also uses shared parent files `../../nav.css` and `../../nav.js` for previous/next project navigation.

## 🚀 Getting Started

```bash
git clone https://github.com/<your-username>/Building-Projects-A-Day.git
cd Building-Projects-A-Day/118-animated-example
python -m http.server 8000
# visit http://localhost:8000
```

## 🎮 Usage

- Click Animate, then Reverse
- Drag Duration and Delay, pick an Easing
- Tick properties to combine rotate, scale, move, colour, circle
- Try a preset, or turn on Loop
- Copy CSS and paste it into your own project

## 🧠 How It Works

### A transition needs two states

```css
.box { transition: transform 1s ease-in-out; }
.box.animate { transform: rotate(360deg) scale(2); }
```

The browser interpolates between the states. JavaScript only toggles the class and sets the timing values; it never animates frame by frame.

### Timing is set inline, state is a class

Duration, delay and easing are written as inline styles from the sliders, while the end state comes from the selected property toggles. Changing a slider mid-animation retimes the transition already running, which is the fastest way to feel what each value does.

### Looping on `transitionend`

Loop mode listens for the transition to actually finish instead of guessing with `setTimeout`. That keeps it correct at any duration and delay, including when a slider changes halfway through.

### Generated CSS is the real CSS

The code panel is built from the same settings object that drives the preview, so what you copy is exactly what you saw, including the combined transform.

## ⚠️ Limitations

- One box and five fixed properties. No keyframe editor.
- `steps()` easing looks jumpy by design.
- Share links share the page URL, not your current settings.
- Settings are stored per browser in `localStorage`.

## 🔮 Roadmap

- [x] Duration, delay, easing and property controls
- [x] Presets, loop mode, generated CSS with copy
- [ ] Custom cubic-bezier curve editor with draggable handles
- [ ] Encode settings in the URL so shared links reproduce them
- [ ] Multiple boxes with staggered delays
- [ ] Keyframes mode alongside transitions

## 🤝 Contributing

Issues and PRs are welcome. Fork, branch, commit, open a PR.

## 📄 License

Distributed under the MIT License.

## 👨‍💻 Author

V. Karthik, built as part of the Building-Projects-A-Day challenge.

⭐ Star the repo if this helped you · [⬅ 117 · 3D Boxes Background](../117-3d-boxes-background/) · [Next Project ➡](../)
