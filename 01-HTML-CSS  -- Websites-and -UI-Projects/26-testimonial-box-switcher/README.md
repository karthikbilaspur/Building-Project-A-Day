# Client Success Stories — Testimonial Carousel

A client testimonials page for **KarthikCodingSolutions** with a flip-card
carousel, autoplay, an all-reviews grid, and an add-your-review form.
Part of the Building-Projects-A-Day series.

## Features

- **Flip cards** — click (or press Enter/Space) to flip between the front
  review and a follow-up quote on the back
- **Autoplay** — advances every 6 seconds with a `requestAnimationFrame`
  progress bar; pauses on hover, keyboard focus, hidden tab, or the
  play/pause button, and resumes where it left off
- **Navigation** — prev/next buttons, clickable dots, counter,
  ← / → arrow keys, and touch swipe
- **Shuffle** — Fisher–Yates shuffle of all testimonials
- **Summary bar** — live average rating, total reviews, % five-star
- **All Reviews grid** — filter by rating (5★ only / 4★ & up),
  sort by rating or name; click a card to jump to it in the carousel
- **Add Your Review** — star picker with hover preview, validation,
  and persistence via `localStorage` (your reviews survive reloads
  and are tagged `YOURS`)
- **Dark mode** — toggle in the header, respects
  `prefers-color-scheme` on first visit, choice is persisted
- **Accessible** — ARIA labels, live region announcements,
  visible focus outlines, `prefers-reduced-motion` support
- **Safe rendering** — all user-submitted text is HTML-escaped
  before insertion, so reviews can't inject markup

## Tech Stack

- HTML5 (semantic sections, inline SVG icons)
- CSS3 (custom properties for theming, 3D transforms for flip,
  grid for the reviews layout, `clamp()` fluid type)
- Vanilla JavaScript (no dependencies)
- Google Fonts: Montserrat, Poppins, Merriweather

## Project Structure

26-client-success-stories/
├── index.html # Page markup: header, carousel, grid, form
├── styles.css # Theming, flip/slide animations, responsive layout
├── script.js # Rendering, navigation, autoplay, form, storage
└── README.md

Shared `../../nav.css` and `../../nav.js` provide the project
previous/next navigation and footer across the series.

## How to Run

Open `index.html` in a browser, or serve the folder:

```bash
npx serve .
