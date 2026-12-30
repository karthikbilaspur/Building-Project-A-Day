# Infinite Scroll Gallery

IntersectionObserver pagination, skeleton loading, search filter, lazy images.

## Advanced Features

- Real photos + authors from the Picsum list API, 12 per page, 10 pages
- Animated skeleton cards while each page loads
- `rootMargin` preloading so the next page starts before you reach the bottom
- Debounced search by photo ID or author, with "X of Y loaded match" count
- Lightbox viewer with prev/next, arrow keys, Esc, and click-outside to close
- Broken-image fallback, proper `alt` text, keyboard-openable cards
- Fetch error state with Retry button, end-of-gallery message
- Back-to-top button appears only after scrolling
- Vanilla JS core, no framework
- Previous/Next via `../../nav.js` + `../../nav.css`
- Responsive, keyboard friendly, no hardcoded footer

## Run

Open `index.html`. Internet connection required for Picsum images.

## Structure

67-infinite-scroll-gallery/
├── index.html
├── styles.css
├── script.js
├── README.md
└── output-images/

Project 67 of the 122 Days · 122 Websites Challenge

© 2026 V.Karthik. All Rights Reserved.
