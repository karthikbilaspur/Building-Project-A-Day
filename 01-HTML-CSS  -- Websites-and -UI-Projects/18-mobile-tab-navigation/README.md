# Tabs — Responsive Navigation

 18 - A responsive tab interface with Home, About, and Contact panels, plus a locally validated contact form.

![Preview](output-images/image-1.png)

## Features

- 3 tabs: Home, About, Contact
- Proper tab semantics: `tablist`, `tab`, `tabpanel`, `aria-selected`
- Keyboard: `←` `→` move between tabs, `Home` / `End` jump to first / last
- Roving tabindex, only the active tab is in the tab order
- Active tab saved in the URL hash, so `index.html#contact` opens Contact directly
- In-panel buttons jump to the next tab
- Contact form validated locally with native browser validation
- On mobile the tab bar becomes a sticky bottom bar with icons
- Fade-in panel transition, reduced-motion support
- Previous / Next navigation and footer via shared `../../nav.js` and `../../nav.css`

## Note

The contact form does not send or store anything. It only checks that the name, a valid email, and a message are entered.

## Getting Started

1. Keep `index.html`, `styles.css`, and `script.js` in the same folder.
2. Keep `../../nav.css` and `../../nav.js` in the repo root.
3. Open `index.html` in your browser.

## Tech Stack

- HTML5: ARIA tab pattern
- CSS3: Flexbox, Grid, sticky positioning
- Vanilla JavaScript
- Google Fonts: DM Sans, Space Grotesk

## Project Structure

```text
18-tabs-responsive-navigation/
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
