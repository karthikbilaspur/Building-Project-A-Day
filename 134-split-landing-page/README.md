# Split Landing Page

Project: `134-split-landing-page`
Stack: HTML5, CSS3 and vanilla JavaScript only.

## Overview

A responsive split-screen product landing page with hover emphasis and clear calls to action.

## Features

- True split expansion: the hovered side grows to 75%, the other shrinks and dims
- Works with mouse hover, touch tap (tap again to reset) and keyboard focus
- Animated VS badge that follows the split line
- Stacks vertically on mobile and expands by height instead
- "I'd pick" vote with an animated result bar, saved in `localStorage`
- Fictional comparison table, clearly labelled as imagined
- Demo notify form with email validation, stored locally only
- Respects `prefers-reduced-motion`

## Files

- `index.html` — split hero, concept cards, comparison table and notify form.
- `styles.css` — split layout and animations, cleaned of unused shared rules.
- `script.js` — expansion states, voting and form validation.
- `../nav.css`, `../nav.js` — shared previous/next project navigation.
- `output-images/` — intentionally empty folder reserved for screenshots and output images.

## Run locally

1. Open `index.html` in a modern browser, or
2. Run a local static server, for example `python -m http.server 8000`, then visit `http://localhost:8000`.

## Notes and limitations

- No framework or build step is used.
- PlayStation 6 and PlayStation 7 here are fictional concepts, not official products or announcements. All comparison values are invented for layout practice.
- Votes and the notify email are stored only in this browser. Nothing is sent to a server.

## Customization

Change the expansion ratio with `flex-grow` on `.split-hero.hover-left .left` in `styles.css`, and keep the divider `left` value in sync. Add screenshots to `output-images/` when ready.
