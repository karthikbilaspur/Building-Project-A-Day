# Dynamic Splitscreen Experience

23 Hover to explore visionary solutions or join the community. The hovered side expands, the other shrinks and dims.

![Preview](output-images/image-1.png)

## Features

- Split screen: hovered or focused side grows to 1.7fr, other shrinks to 0.65fr
- Center divider with diamond badge that tracks the split
- Tap to expand on touch devices, stacked layout on mobile
- Services modal with 4 service cards
- Newsletter signup modal with validation
- Subscribers persisted in `localStorage` with duplicate detection
- Live subscriber count on the community side
- Weekly digest opt-in checkbox
- Progress bar during signup, toast on success
- Modals: Escape to close, click outside, focus trap, focus returns to opener
- Entrance animations, floating icons, reduced-motion support
- Previous / Next navigation and footer via shared `../../nav.js` and `../../nav.css`

## How It Works

```css
.split-screen.hover-left .left-side { flex: 1.7; }
.split-screen.hover-left .right-side { flex: 0.65; }
```

JavaScript only toggles `hover-left` / `hover-right` classes. CSS transitions animate the flex change and divider position.

## Getting Started

1. Keep `index.html`, `styles.css`, and `script.js` in the same folder.
2. Keep `../../nav.css` and `../../nav.js` in the repo root.
3. Open `index.html` in your browser.

## Tech Stack

- HTML5
- CSS3: Flexbox, Grid, custom properties, transitions
- Vanilla JavaScript: `localStorage`
- Google Fonts: Montserrat, Poppins

## Project Structure

```text
23-dynamic-splitscreen/
├── index.html
├── styles.css
├── script.js
├── README.md
└── output-images/
    └── image-1.png
```

## Author

V.Karthik

Part of the Building a Project a Day challenge.
