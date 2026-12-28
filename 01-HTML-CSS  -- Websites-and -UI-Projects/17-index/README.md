# Workbench — Mini Tools

 17 Four everyday tools in one page: password generator, countdown, focus timer, and quick notes.

![Preview](output-images/image-1.png)

## Features

- Tabbed interface with arrow-key, Home, and End navigation
- Password generator using `crypto.getRandomValues()`
- Password length 8–64, toggle uppercase / lowercase / numbers / symbols
- At least one character from each selected set, then shuffled
- Look-alike characters excluded: no `I`, `O`, `l`, `0`, `1`
- Copy password to clipboard
- Countdown to a chosen date and time: days, hours, minutes, seconds
- Focus timer, 1–120 minutes, start / pause / reset
- Quick note saved in `localStorage`, max 2000 characters
- Dark theme, responsive layout
- Previous / Next navigation and footer via shared `../../nav.js` and `../../nav.css`

## Notes

- Clipboard copy needs a secure context: HTTPS or `localhost`. On GitHub Pages it works.
- The note is stored only in the current browser on this device. Clearing browser data deletes it.
- Passwords are generated locally and never sent anywhere.

## Getting Started

1. Keep `index.html`, `styles.css`, and `script.js` in the same folder.
2. Keep `../../nav.css` and `../../nav.js` in the repo root.
3. Open `index.html` in your browser.

## Tech Stack

- HTML5
- CSS3
- Vanilla JavaScript: Web Crypto API, Clipboard API, `localStorage`
- Google Fonts: DM Sans, Space Grotesk

## Project Structure

```text
17-workbench-mini-tools/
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
