# Restaurant Website

Project: `127-enhanced-website-restuarant`
Stack: HTML5, CSS3 and vanilla JavaScript only.

## Overview

Explore a restaurant menu, filter dishes, customize quantities and place a local demo order.

## Features

- Menu with search across name, category and description
- Category filter generated from the menu data, plus a veg-only toggle
- Veg / non-veg and spice-level badges on every dish
- Quantity +/− controls on both menu cards and the order panel
- Subtotal, 5% GST and total breakdown
- Current order persisted in `localStorage`, so a refresh keeps it
- Demo order placement with order ID and a last-5-orders history

## Files

- `index.html` — semantic page structure and controls.
- `styles.css` — restaurant-only styling, cleaned of unused shared rules.
- `script.js` — menu data, filtering, order and history.
- `../nav.css`, `../nav.js` — shared previous/next project navigation.
- `output-images/` — intentionally empty folder reserved for screenshots and output images.

## Run locally

1. Open `index.html` in a modern browser, or
2. Run a local static server, for example `python -m http.server 8000`, then visit `http://localhost:8000`.

## Notes and limitations

- No framework or build step is used.
- Demo only: no real payment, table booking or kitchen notification. Menu and prices are hard-coded sample data.
- Order and history are stored locally; clearing site data removes them.

## Customization

Edit the `DISHES` array in `script.js` to change the menu — categories update automatically. Add screenshots to `output-images/` when ready.
