# Karthik Profile

Project: `128-karthik-profile`
Stack: HTML5, CSS3 and vanilla JavaScript only.

## Overview

A personal portfolio landing page with about, skills, projects, contact links and a responsive layout.

## Features

- Hero section with copy-email button and profile stats
- Skills rendered from a single `PROFILE` config object
- Selected projects linking to the real sibling project folders
- Project filter: games, apps and tools
- Sticky-style section navigation with active-section highlighting
- Scroll-reveal animations, disabled for `prefers-reduced-motion`
- Labelled contact form that prepares a `mailto:` message

## Files

- `index.html` — semantic page structure and controls.
- `styles.css` — portfolio-only styling, cleaned of unused shared rules.
- `script.js` — profile data, project rendering and interactions.
- `../nav.css`, `../nav.js` — shared previous/next project navigation.
- `output-images/` — intentionally empty folder reserved for screenshots and output images.

## Run locally

1. Open `index.html` in a modern browser, or
2. Run a local static server from the repository root, for example `python -m http.server 8000`, then visit `http://localhost:8000/128-karthik-profile/`.

Project links use relative `../` paths, so keep this folder inside the repository for them to work.

## Notes and limitations

- No framework or build step is used.
- The contact form cannot send mail by itself; it opens the visitor's email application. Set your real address in `PROFILE.email` in `script.js`.
- Clipboard access may be unavailable on `file://` pages; the address is then shown as text instead.

## Customization

Edit `PROFILE` and `PROJECTS` at the top of `script.js`. Add screenshots to `output-images/` when ready.
