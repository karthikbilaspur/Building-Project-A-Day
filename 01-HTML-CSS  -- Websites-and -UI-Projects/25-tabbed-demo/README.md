# Tabbed Demo

25-Accessible tabbed content with demo data: projects, skills, timeline and FAQ.

![Preview](output-images/image-1.png)

## Features

- 5 tabs: Overview, Projects, Skills, Timeline, FAQ
- Sliding underline indicator follows the active tab
- Keyboard support: `←` `→` to move, `Home` / `End` to jump, roving tabindex
- Hash deep-linking: open `#projects`, `#skills`, `#timeline` or `#faq` directly
- Switching tabs updates the URL hash and page title without scrolling
- All panels render from one `DEMO_DATA` object in `script.js`
- Projects tab: live search, category filter, sort by day or name
- Count badges on Projects and FAQ tabs
- Animated skill bars on first visit to the Skills tab
- Timeline with dots and connecting line
- FAQ accordion, one answer open at a time
- Dark mode saved in `localStorage`, defaults to system preference
- Previous / Next navigation and footer via shared `../../nav.js` and `../../nav.css`

## How It Works

```js
history.replaceState(null, '', `#${tab.dataset.tab}`);
```

`replaceState` updates the hash without a page jump and without adding a history entry for every tab click. Arrow keys call `stopPropagation()` so they switch tabs instead of triggering the global Previous / Next shortcut.

## Getting Started

1. Keep `index.html`, `styles.css`, and `script.js` in the same folder.
2. Keep `../../nav.css` and `../../nav.js` in the repo root.
3. Open `index.html` in your browser. Try adding `#projects` to the URL.

## Tech Stack

- HTML5: `tablist`, `tab`, `tabpanel` roles
- CSS3: Flexbox, Grid, custom properties, transitions
- Vanilla JavaScript
- Google Fonts: Poppins

## Project Structure

```text
25-tabbed-demo/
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
