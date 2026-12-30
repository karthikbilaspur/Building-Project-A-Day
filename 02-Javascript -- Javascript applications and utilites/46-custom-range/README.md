# 🎚️ Custom Range Slider

Project 46 · 100 Days · 100 Websites

Design your own range slider — track, thumb, fill, bubble and ticks —
then copy the production-ready CSS with one click.

HTML5
CSS3
JavaScript
No Dependencies

⬅ Previous Project ·
Next Project ➡

</div>

📖 Overview
A vanilla HTML, CSS and JavaScript playground for building custom
 sliders. Style the main slider live, generate
copy-ready CSS, try a dual price-range filter, and see sliders used
for volume, brightness and zoom — no frameworks, no build step.

✨ Features
Feature Description
🎛️ Main Slider Custom fill track, thumb, floating value bubble and tick marks
🔢 Configurable Range Editable min, max, step and unit (%, px, ₹, …)
🎨 Style Designer 5 themes, fill/track color pickers, thumb shape & size, track height
📋 CSS Generator Live, copy-ready CSS for WebKit and Firefox
🌈 Presets 8 one-click styles, matched by color values
↔️ Dual Range Price filter with minimum-gap protection
🔊 Real-World Uses Volume, brightness and zoom sliders with live preview
🧩 Palette Generator 5 harmonious colors — click to apply, 📋 to copy
🕘 Recent Styles Last 14 styles saved and re-appliable
💾 Persistence Current style and history saved in localStorage
♿ Accessible Labels, focus rings, aria-live status, reduced-motion support
📱 Responsive Layout adapts from desktop down to mobile
🚀 Getting Started
No installation required.

Open the project

cd Building-Project-A-Day/46-custom-range
Then open index.html in your browser, or serve it locally:

npx serve .
Note: This project is part of a larger series and links to
../../nav.css and ../../nav.js for previous/next navigation.
It works standalone without them — only the nav bar will be missing.

⌨️ Keyboard Shortcuts
Key Action
← / → Adjust the focused slider
R Random value + fill color
🗂️ Project Structure
46-custom-range/
├── index.html    # Markup — panels, sliders, controls
├── styles.css    # Custom range styling, layout, responsive rules
├── script.js     # State, rendering, presets, palette, history
└── README.md     # You are here
🧠 How It Works
Single source of truth — one state object drives every control;
a central render() function syncs the DOM, CSS variables and storage.
CSS variables — --fill, --track, --pct, --th, --ts and
--shape style the slider, so the generated CSS always matches the preview.
Fill track — a linear-gradient split at --pct paints the
filled portion of the track.
Dual range — two overlapping inputs with pointer-events
managed so both thumbs stay draggable, plus a 50-unit minimum gap.
🔧 Improvements Over Project 45
Lessons from reviewing
45 — Dynamic Background Color,
applied here:

✅ History saves on change, not every input — no history spam
✅ Palette copy button actually copies (and doesn't trigger apply)
✅ Keyboard guard includes button — no double-trigger on Space/R
✅ Stored state is validated before use — corrupted data falls back safely
✅ Contrast ratio check warns when bubble text becomes hard to read
✅ prefers-reduced-motion respected
✅ No hardcoded footer — injected once by nav.js
✅ Preset selection matched by colors, not by name
🛠️ Built With
HTML5 — semantic markup, native range inputs
CSS3 — custom properties, ::-webkit-slider-thumb, ::-moz-range-thumb
Vanilla JavaScript — no libraries, no build tools
🔮 Future Ideas
 Vertical slider variant
 Export style as JSON / import a shared style
 Snap-to-value markers with labels
 Animated value counter on the bubble

Project 46 of the 100 Days · 100 Websites Challenge

© 2026 V.Karthik. All Rights Reserved.
