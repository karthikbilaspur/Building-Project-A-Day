# Navigation Menu

19 - A responsive, accessible navigation menu with a Services dropdown.

![Preview](output-images/image-1.png)

## Features

- Sticky header
- Desktop: horizontal links, Services dropdown on hover or click
- Mobile (below 768px): hamburger menu with animated icon
- Dropdown arrow rotates when open
- `aria-expanded`, `aria-haspopup`, `aria-controls`, `aria-current` support
- Escape closes the dropdown/menu and returns focus to its button
- Click outside to close
- Clicked link becomes the active link
- Menu resets when resizing back to desktop width
- Reduced-motion support
- Previous / Next navigation and footer via shared `../../nav.js` and `../../nav.css`

## Try It

1. Resize the window below 768px and tap the hamburger icon.
2. Tab to **Services**, press Enter to open, Tab through the submenu.
3. Press Escape to close it.

## Getting Started

1. Keep `index.html`, `styles.css`, and `script.js` in the same folder.
2. Keep `../../nav.css` and `../../nav.js` in the repo root.
3. Open `index.html` in your browser.

The links use `href="#"` as placeholders. Replace them with real page URLs to use this in a site, and remove `event.preventDefault()` from the active-link handler in `script.js` so navigation works.

## Tech Stack

- HTML5
- CSS3: Flexbox, media queries, transitions
- Vanilla JavaScript

## Project Structure

```text
19-navigation-menu/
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
