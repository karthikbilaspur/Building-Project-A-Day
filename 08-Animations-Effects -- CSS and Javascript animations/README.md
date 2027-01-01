
# 🎨 Projects 110–121 · Animations, Effects & Interactions

Building-Projects-A-Day · Twelve Vanilla Web Projects

Sliders, loaders, preloaders, scroll effects and double-tap hearts. Pure HTML, CSS and JavaScript, no frameworks, no build step.

[HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
[CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
[JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
[License](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)

[🐛 Report Bug](../../issues) · [✨ Request Feature](../../issues)

<!-- Add a collage / GIF here: ![Demo](output-images/110-121-demo.gif) -->

---

## 📖 About

Part of my Building-Projects-A-Day challenge. Projects 110 to 121 focus on motion: CSS transitions, keyframe animations, scroll-driven effects and touch interactions. Several are rebuilt versions of classics from the 50 Projects in 50 Days course, upgraded with controls, persistence, keyboard support and accessibility.

Every project is standalone, shares the same previous/next navigation, and remembers your settings in `localStorage` under its own project number.

## 🗂 The Projects

| # | Project | What it does | Key technique |

|---|---|---|---|
| 110 | [Dynamic Vertical Slider](./110-dynamic-vertical-slider/) | Image and text panels slide in opposite directions | Synchronised `translateY`, autoplay, swipe |
| 111 | [Hoverboard](./111-hoverboard/) | Grid of squares that light up and fade under your cursor | Event delegation, colour trails, ripple modes |
| 112 | [Kinetic Loader](./112-kinetic-loader/) | Two triangles chasing each other in a kinetic loop | Rotating pseudo-elements, curve controls |
| 113 | [Progress Steps](./113-progress-steps/) | Multi-step progress bar with animated fill | Width calculation, step states, validation |
| 114 | [Rotating Navigation](./114-rotating-navigation/) | Whole page rotates to reveal a hidden menu | `transform-origin`, staggered nav links |
| 115 | [Dynamic Scroll Experience](./115-dynamic-scroll-experience/) | Content boxes fly in as you scroll | `IntersectionObserver`, reveal animations |
| 116 | [Restaurant Website](./116-restaurant-website/) | Full restaurant site with menu, cart and booking | Filtering, cart state, form validation |
| 117 | [3D Boxes Background](./117-3d-boxes-background/) | One image sliced across cubes that explode apart | Background positioning, skew cube faces |
| 118 | [Animated Example](./118-animated-example/) | CSS transition playground with live generated code | Duration, delay, easing, property toggles |
| 119 | [CSS Loaders](./119-css-loaders/) | Eight pure CSS loading animations | Keyframes, staggered delays, click to copy |
| 120 | [CSS Preloader](./120-css-preloader/) | SVG gradient ring with progress counter and exits | Stroke dash animation, eased progress |
| 121 | [Double Click Heart](./121-double-click-heart/) | Double tap a photo to burst a heart where you tapped | Manual double-tap detection, tap coordinates |

## ✨ Shared Features

| Feature | Details |

|---|---|
| 🧭 Project navigation | Shared `../../nav.css` and `../../nav.js` previous/next bar on every project |
| 💾 Persistence | Settings saved per project, e.g. `117:`, `121:`, so nothing collides |
| ⌨ Keyboard support | Arrows, `M`, `Esc`, `Enter` and focus states where they make sense |
| 📱 Responsive | Layouts collapse cleanly from desktop to phone |
| 🐢 Reduced motion | `prefers-reduced-motion` respected in every animation project |
| ♿ Accessible | ARIA pressed states, roles, labels and live status messages |
| 📋 Copy-ready | Generated CSS in 118, click-to-copy loaders in 119 |
| 🚫 No build step | Open the file or serve the folder, that's it |

## 🛠 Tech Stack

- HTML5 Semantic markup, forms, inline SVG, range and colour inputs
- CSS3 Keyframes, transitions, custom properties, `@property`, 3D transforms, skew, gradients
- Vanilla JavaScript DOM generation, event delegation, `IntersectionObserver`, `requestAnimationFrame`, Clipboard API, `localStorage`
- CDNs where needed Font Awesome icons, Unsplash and picsum images, Google Fonts

## 📁 Project Structure

```text
110-dynamic-vertical-slider/   # Opposite-direction slider
111-hoverboard/                # Hover colour grid
112-kinetic-loader/            # Kinetic triangle loader
113-progress-steps/            # Step progress bar
114-rotating-navigation/       # Rotating page menu
115-dynamic-scroll-experience/ # Scroll reveal boxes
116-restaurant-website/        # Menu, cart, booking
117-3d-boxes-background/       # Exploding image cubes
118-animated-example/          # Transition playground
119-css-loaders/               # Eight CSS loaders
120-css-preloader/             # SVG ring preloader
121-double-click-heart/        # Double tap to like
```

Each project folder follows the same layout:

```text
<project>/
├── index.html       # Structure
├── styles.css       # Styling and animations
├── script.js        # Logic and persistence
├── output-images/   # Screenshots and output images
└── README.md        # Individual project readme
```

> All twelve also use shared parent files `../../nav.css` and `../../nav.js` for previous/next project navigation, injected footer included.

## 🚀 Getting Started

```bash
git clone https://github.com/<your-username>/Building-Projects-A-Day.git
cd Building-Projects-A-Day
python -m http.server 8000
# visit http://localhost:8000 and open any project folder
```

Serving from the repo root matters: the shared navigation lives two levels up, so opening a single `index.html` directly from disk can break the prev/next links.

## 🎮 Highlights

- 110 Arrow keys, swipe, autoplay and dots all drive one slider state
- 111 Paint trails that fade, with ripple and rainbow modes
- 112 Tune the kinetic curve and watch the triangles change character
- 114 The page itself becomes the menu animation
- 115 Boxes reveal once, or re-animate every time they enter view
- 116 The biggest build here: filterable menu, working cart, table booking
- 117 Change the grid from 3×3 to 6×6 and the image re-slices itself
- 118 Copy the exact CSS for the transition you just tuned
- 119 Click any loader to copy it in your chosen colour
- 120 Four exit styles: fade, slide, zoom, split doors
- 121 Heart lands under your finger, comments and saves persist

## 🧠 Concepts Covered

### Transitions vs keyframes

118 is built on transitions between two states, 119 and 120 on looping keyframes. Knowing which to reach for is most of CSS animation: transitions respond to state changes, keyframes run on their own timeline.

### One variable, many elements

117 recolours and re-slices with `--box-size`, 119 recolours eight loaders with `--loader-color` and retimes them by dividing durations by `--speed`. Custom properties turn a pile of hardcoded values into a control panel.

### Staggering

Dots, bars, nav links and scroll boxes all share one animation with increasing `animation-delay`. Identical motion, offset in time, reads as a wave.

### Coordinates

121 converts viewport tap coordinates into container coordinates with `getBoundingClientRect()`, so the heart appears where you tapped instead of where the element starts.

### The bug that kept coming back

Several projects crashed on `document.getElementById('year')` with no `#year` element in the page, because the shared `nav.js` injects the footer. In 120 that meant the preloader never hid and the page stayed scroll-locked forever. Lesson: one null reference early in a script silently kills everything after it.

## ⚠️ Limitations

- Images and icons load from Unsplash, picsum, Giphy, pravatar and cdnjs, so they need internet.
- Settings and state live in `localStorage`, per browser, per project.
- Progress in 120 is simulated on a timer, not tied to real asset loading.
- No backend anywhere: carts, bookings and comments are front-end only.

## 🔮 Roadmap

- [x] Twelve animation and interaction projects, 110 to 121
- [x] Shared navigation, persistence and reduced-motion support
- [ ] Combined demo page linking all twelve with live previews
- [ ] Screenshot or GIF for every project in `output-images/`
- [ ] Dark mode across the whole set
- [ ] Continue with project 122 onwards

## 🤝 Contributing

Issues and PRs are welcome. Fork, branch, commit, open a PR.

## 📄 License

Distributed under the MIT License.

## 👨‍💻 Author

V. Karthik, built as part of the Building-Projects-A-Day challenge.

⭐ Star the repo if this helped you · [⬅ 109 · Collaborative Whiteboard](../109-collaborative-whiteboard/) · [122 · Next Project ➡](../)
