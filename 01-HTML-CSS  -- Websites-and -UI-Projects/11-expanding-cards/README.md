# Dynamic Expanding Cards

Project **30** from my 100 Days 100 Websites challenge.

Expanding Nature and City adventure cards with category
filter, live search, and grid/list view.

![Preview](output-images/image-1.png)

## Features

- 8 cards: 4 Nature, 4 City
- Click card title to expand, only one open at a time
- Smooth expand/collapse with View Transitions API
- Category filter: All, Nature, City
- Live search across title, excerpt, details, and features
- Grid / list view toggle
- Theme, category, and view saved in `localStorage`
- Direct links: `?category=nature` and `#card=nature-1`
- Sidebar navigation with active section highlighting
- Contact form with toast confirmation
- Dark mode, respects system preference on first visit
- Responsive layout, sidebar stacks on mobile
- Previous / Next navigation via shared `../../nav.js` and `../../nav.css`

## How It Works

Cards are rendered from a data array in `script.js`.
Each render re-applies category and search filters.
Expanding a card updates the URL hash to `#card=<id>`,
so a specific open card can be linked directly.

## Getting Started

1. Keep `index.html`, `styles.css`, and `script.js` in the same folder.
2. Keep images in `project-images/`: `hero.jpg`, `nature-1.jpg` to `nature-4.jpg`, `city-1.jpg` to `city-4.jpg`.
3. Keep `../../nav.css` and `../../nav.js` in the repo root.
4. Open `index.html` in your browser.

## Tech Stack

- HTML5
- CSS3: Grid, custom properties, View Transitions
- Vanilla JavaScript

## Author

V.Karthik
