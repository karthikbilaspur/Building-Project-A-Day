# 45 · Dynamic Background Color

Change the entire page background dynamically — solid colors, gradients, animated gradients, mesh blobs, presets, HSL fine-tuning, a palette generator and color history.

> Vanilla Web Project · 45 — part of the Building-Projects-A-Day / 100 Day 100 Websites challenge.

## ✨ Features

- 🎲 Random Color button and `Space` keyboard shortcut
- 4 background modes
- Solid Color
- Gradient (2 colors)
- Animated Gradient (moving background)
- Mesh / Blobs (layered radial gradients)
- Two native color pickers with live hex codes
- Gradient angle slider from 0° to 360°
- 🔀 Random Gradient generator (`G` key)
- ⇄ Swap Colors button
- ▶️ Auto Change mode — new gradient every 3 seconds
- 🌈 12 preset backgrounds with live preview cards
- 🎚️ HSL sliders — Hue, Saturation and Lightness with RGB + HSL readout
- 🧩 Color Palette Generator — 5 harmonious colors, click to apply
- 📋 Copy ready-to-paste CSS like `background: linear-gradient(...)`
- 🕘 Recent Colors history — click any swatch to re-apply
- Smooth 0.6s background transitions
- Glassmorphism panels that stay readable on every background
- Current background and history saved in `localStorage`
- Responsive layout for desktop, tablet and mobile
- Previous / Next navigation using shared `nav.css` and `nav.js`

## 🛠️ Technologies Used

- HTML5
- CSS3 — gradients, `backdrop-filter`, keyframe animation, transitions
- Vanilla JavaScript
- Clipboard API
- `localStorage`

## 📂 Project Structure

```text
45-dynamic-background-color/
├── index.html
├── styles.css
├── script.js
└── README.md


🚀 How to Run
Keep index.html, styles.css and script.js in the same folder.
Open index.html in your browser.
No build step, server or installation is required.

🎨 How to Use
Press Random Color or hit Space.
Switch the Mode dropdown to Gradient, Animated or Mesh.
Pick your own colors with the two color pickers.
Drag the angle and HSL sliders to fine-tune.
Click Copy Code and paste the CSS into your own project.
⌨️ Keyboard Shortcuts
Key
Action
Space

Random solid color
G

Random gradient
💾 Local Storage
Key
Stores
45:current

Current background name, mode, colors and angle
45:history

Last 14 applied backgrounds
⚠️ Note
All colors are generated in the browser. Nothing is uploaded, and your last background is restored automatically when you reopen the page.

👨‍💻 Author
V.Karthik — KarthikCodingSolutions

© 2026 V.Karthik. All Rights Reserved.
