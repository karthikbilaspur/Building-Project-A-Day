# Sticky Navigation Bar

24-Responsive sticky navbar with dropdown, scrollspy, shrink-on-scroll, scroll progress, and mobile menu.

![Preview](output-images/image-1.png)

## Features

- Sticky nav with blur backdrop
- Nav shrinks and gains shadow after scrolling 40px
- Scroll progress bar at the top of the page
- Scrollspy highlights the current section via IntersectionObserver
- Projects dropdown: hover on desktop, tap on mobile, Escape / outside click closes
- Hamburger menu that morphs into an X, slide-down mobile panel
- Dark mode saved in `localStorage`, defaults to system preference
- Sections and cards reveal on scroll
- Anchor jumps land below the nav via `scroll-padding-top`
- Contact form with validation and toast feedback
- Previous / Next navigation and footer via shared `../../nav.js` and `../../nav.css`

## How Scrollspy Works

```js
const spyObserver = new IntersectionObserver((entries) => {
  // highlight the nav link matching the visible section
}, { rootMargin: '-40% 0px -55% 0px' });
```

The root margin shrinks the detection zone to a band near the top of the viewport, so exactly one section counts as current.

## Getting Started

1. Keep `index.html`, `styles.css`, and `script.js` in the same folder.
2. Keep `../../nav.css` and `../../nav.js` in the repo root.
3. Open `index.html` in your browser and scroll.

## Tech Stack

- HTML5
- CSS3: sticky positioning, backdrop-filter, custom properties
- Vanilla JavaScript: IntersectionObserver, requestAnimationFrame
- Google Fonts: Poppins

## Project Structure

```text
24-sticky-navigation/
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
