# Frame — Image Gallery

A responsive, accessible image gallery built with plain HTML, CSS and JavaScript.

## Features
- Responsive gallery layout for desktop, tablet and mobile.
- Category filters and live search.
- Accessible lightbox with previous/next controls.
- Keyboard navigation: Left/Right arrows and Escape.
- Swipe navigation on touch screens.
- Light/dark theme toggle with local preference persistence.
- Lazy-loaded gallery thumbnails.
- Loading indicator, empty search state and descriptive image captions.
- Reduced-motion support and visible keyboard focus.

## Run
Keep `index.html`, `style.css`, `script.js` and `image1.jpeg` through `image6.jpeg` in the same folder. Open `index.html` in a modern browser. No build tools or framework are required.

## Customize
Edit the `.gallery-card` entries in `index.html`. Each card uses:
- `data-category` — `nature`, `urban`, or `art`
- `data-title` — title shown in the lightbox
- `data-description` — caption shown in the lightbox
- `data-image` — image file path

Make sure the `src` and `data-image` values point to the correct image files. Use images you own or have permission to publish.
