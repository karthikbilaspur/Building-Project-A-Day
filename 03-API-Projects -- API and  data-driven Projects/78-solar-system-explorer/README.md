# 78 · Solar System Explorer

An interactive solar system: planets orbit the Sun, click any planet to explore its details.

## Features

- Animated orbits with pause/resume and speed control (respects `prefers-reduced-motion`)
- Click orbiting planets or use the planet bar — keyboard accessible buttons
- Detail card per planet: distance, year/day length, moons, temperature, diameter
- Read more / Read less expandable description
- More on Wikipedia link for every planet (opens in a new tab)
- Starfield background, responsive stage that rescales on resize

## Run

Open `index.html`, or `python -m http.server 8000`. Works offline except Wikipedia links.

## Files

78-solar-system-explorer/
├── index.html
├── styles.css
├── script.js
└── README.md

Shared navigation: `../../nav.css` and `../../nav.js`.

Note: planet sizes and orbit distances are stylised for visibility, not to scale.

License

MIT License

This project is open source and available under the MIT License.

Project 78 of the 122 Days · 122 Websites Challenge

© 2026 V.Karthik. All Rights Reserved.
