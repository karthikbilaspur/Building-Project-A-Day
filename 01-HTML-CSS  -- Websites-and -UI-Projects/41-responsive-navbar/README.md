# Responsive Navbar

Project: `131-responsive-navbar`
Stack: HTML5, CSS3 and vanilla JavaScript only.

## Overview

A responsive navigation and travel landing-page demo with mobile menu, destination search and sections.

## Features

- Sticky navbar that gains a shadow on scroll
- Hamburger menu below 760px, driven by a CSS class so resizing never breaks it
- Menu closes on link click, Escape key and outside click, with `aria-expanded` state
- Scrollspy highlighting the section currently in view
- Destination search across name, state and tag, with result count
- Travel story cards and a contact form that composes an email

## Files

- `index.html` — navbar, hero, destinations, stories and contact sections.
- `styles.css` — navbar and landing-page styling, cleaned of unused shared rules.
- `script.js` — menu behaviour, scrollspy, search and contact form.
- `../nav.css`, `../nav.js` — shared previous/next project navigation.
- `output-images/` — intentionally empty folder reserved for screenshots and output images.

## Run locally

1. Open `index.html` in a modern browser, or
2. Run a local static server, for example `python -m http.server 8000`, then visit `http://localhost:8000`.

Resize the browser below 760px wide to see the hamburger menu.

## Notes and limitations

- No framework or build step is used.
- Destinations and stories are sample content.
- The contact form only opens your email application; replace `hello@example.com` in `script.js` and `index.html` with a real address.

## Customization

Edit `PLACES` and `STORIES` in `script.js`, and the breakpoint in `styles.css`. Add screenshots to `output-images/` when ready.
