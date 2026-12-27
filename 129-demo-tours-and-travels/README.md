# Karthik Tours and Travels

Project: `129-karthik-tours-and-travels`
Stack: HTML5, CSS3 and vanilla JavaScript only.

## Overview

Explore destination cards, search and filter trips, save favourites and open map searches.

## Features

- Search across destination name, location and trip type
- Region and trip-type filters generated from the destination data
- Sorting by price, duration and rating
- Duration, rating, best season and estimated price on every card
- Favourites saved in `localStorage`, with a favourites-only view
- Shortlist panel totalling estimated cost and days
- Map links opening a 【entity-Google Maps¦canonical_name=Google Maps】 location search

## Files

- `index.html` — semantic page structure and controls.
- `styles.css` — travel-only styling, cleaned of unused shared rules.
- `script.js` — destination data, filtering, sorting and shortlist.
- `../nav.css`, `../nav.js` — shared previous/next project navigation.
- `output-images/` — intentionally empty folder reserved for screenshots and output images.

## Run locally

1. Open `index.html` in a modern browser, or
2. Run a local static server, for example `python -m http.server 8000`, then visit `http://localhost:8000`.

## Notes and limitations

- No framework or build step is used.
- Destinations, prices, ratings and seasons are sample content. No booking, availability check or payment is processed.
- Favourites are stored locally; clearing site data removes them.
- Map links require an internet connection.

## Customization

Edit the `PLACES` array in `script.js`; region and type filters update automatically. Add screenshots to `output-images/` when ready.
