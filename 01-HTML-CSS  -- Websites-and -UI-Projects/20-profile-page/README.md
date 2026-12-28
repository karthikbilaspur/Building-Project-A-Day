# Profile's Portfolio

20 Personal portfolio for  Python, JavaScript, and computer-vision projects, including the 100 Days 100 Websites challenge.

![Preview](output-images/image-1.png)

## Features

- Hero with typing effect cycling through roles
- Animated counters: 122 projects, 100 days, 6 languages
- About and Skills sections with animated skill bars
- Project cards rendered from a JavaScript array, filterable by Web / Games / Tools
- Blog cards
- Contact form with validation that opens the visitor's mail app
- Dark mode toggle, saved in `localStorage`, defaults to system preference
- Sticky header, scroll progress bar, active nav link highlighting
- Mobile hamburger menu
- Scroll-reveal animations, reduced-motion support
- Open Graph meta tags and emoji favicon
- Previous / Next navigation and footer via shared `../../nav.js` and `../../nav.css`

## Before Publishing

- Replace `your@email.com` in `script.js` with a real email.
- Replace `linkedin.com/in/yourprofile` and `twitter.com/yourprofile` in `index.html`.
- Replace each project `link:` in `script.js` with its real category path, e.g. `../../04-Games/79-snake/`.

## Getting Started

1. Keep `index.html`, `styles.css`, and `script.js` in the same folder.
2. Keep `../../nav.css` and `../../nav.js` in the repo root.
3. Open `index.html` in your browser.

To add a project, add one object to the `projects` array at the top of `script.js`. The card renders itself.

## Tech Stack

- HTML5
- CSS3: custom properties for theming, Grid, Flexbox
- Vanilla JavaScript: IntersectionObserver, `localStorage`
- Font Awesome 6.5.2 for social icons

## Project Structure

```text
20-profile-page/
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
