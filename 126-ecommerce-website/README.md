# Ecommerce Website

Project: `126-ecommerce-webstie`
Stack: HTML5, CSS3 and vanilla JavaScript only.

## Overview

A responsive storefront with product search, category filters, cart persistence and a demo checkout.

## Features

- Product grid with search across name, category and spec
- Category filter generated from the product data, so it can never drift out of sync
- Sorting by price, rating or name
- Ratings, stock levels and low-stock warnings; cart quantity is capped at stock
- Cart with quantity +/−, remove line and clear cart, persisted in `localStorage`
- Subtotal, discount, delivery and total breakdown
- Free delivery above ₹999, otherwise ₹79
- Promo codes: `DEMO10` (10% off), `STUDENT15` (15% off)
- Demo checkout that issues an order ID and clears the cart

## Files

- `index.html` — semantic page structure and controls.
- `styles.css` — storefront-only styling, cleaned of unused shared rules.
- `script.js` — catalogue, filtering, sorting, cart and checkout.
- `../nav.css`, `../nav.js` — shared previous/next project navigation.
- `output-images/` — intentionally empty folder reserved for screenshots and output images.

## Run locally

1. Open `index.html` in a modern browser, or
2. Run a local static server, for example `python -m http.server 8000`, then visit `http://localhost:8000`.

## Notes and limitations

- No framework or build step is used.
- Demo only: no real payment, accounts, inventory or order fulfilment. Prices and stock are hard-coded sample data.
- The cart is stored locally; clearing site data removes it.

## Customization

Edit the `PRODUCTS` array in `script.js` to change the catalogue — categories, search and sorting update automatically. Add screenshots to `output-images/` when ready.
