# Scientific Calculator

**Project:** `124-scientific-calculator`  
**Stack:** HTML5, CSS3 and vanilla JavaScript only.

## Overview

A browser-based scientific calculator with safe expression parsing, memory, history and unit conversion.

## Files

- `index.html` — semantic page structure and controls.
- `styles.css` — responsive styling and layout.
- `script.js` — application state, rendering and interactions.
- `output-images/` — intentionally empty folder reserved for screenshots and output images.

## Run locally

1. Extract the project folder.
2. Open `index.html` in a modern browser.
3. For browser APIs that require a secure context (such as geolocation, clipboard or some media features), run a local static server, for example `python -m http.server 8000`, then visit `http://localhost:8000`.

## Notes and limitations

- No React, Vue, TypeScript, Redux, Bootstrap, Tailwind, Express, GraphQL, Webpack or other application framework is used.
- The project has no package installation or build step.
- Browser storage is local to this browser and device. Clearing site data may remove saved scores, settings or cart contents.
- Features that inherently require a trusted backend (secure accounts, real payments, shared multiplayer, cloud uploads and central databases) are not represented as secure production features. Any demo data is labelled in the interface.
- External data or browser APIs, where used, require an internet connection and may be subject to provider availability and browser permissions.

## Customization

Edit the content in `index.html`, presentation in `styles.css`, and behavior in `script.js`. Add screenshots to `output-images/` when ready.
