# Dynamic Analog Clock

Smooth-sweep analog clock with world timezones, themes, and custom colors.
Part of the Building-Projects-A-Day series by V.Karthik.

## Features

- Analog clock with smooth sweep or ticking second hand (requestAnimationFrame)
- Digital readout with date and GMT offset, 12h / 24h toggle
- World clock for 10 cities — click a card to put that timezone on the main clock
- Day/night indicator per city
- 4 preset themes (Light, Dark, Vibrant, Sunset) + fully custom color theme
- Numerals toggle and fullscreen clock mode
- All preferences (theme, zone, format, sweep, numerals, custom colors) persist in localStorage
- Live time in the browser tab title

## Tech

- HTML, CSS custom properties for theming, vanilla JavaScript
- `Intl.DateTimeFormat` with IANA timezones (cached formatters for performance)
- CSS container query units (`cqw`) so clock ticks scale at any size, including fullscreen

## Usage

Open `index.html` in a browser. No build step or dependencies.
Note: the page links `../../nav.css` and `../../nav.js` for series navigation —
remove those two lines if using the project standalone.

## Author

V.Karthik — KarthikCodingSolutions
© 2026 V.Karthik. All Rights Reserved.
