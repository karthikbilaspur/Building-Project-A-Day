# 39 · Demo Tours and Travels

A demo tours and travels website for **Karthik Tours & Travels** with tour packages, destination search, wishlist, demo trip booking and traveller reviews.

> Vanilla Web Project · 39 — part of the Building-Projects-A-Day / 100 Day 100 Websites challenge.

## ✨ Features

- 15 demo tour packages across Beach, Hill Station, Heritage, Nature, Adventure, Pilgrimage categories
- Live search by package name, place or category
- Trip-type filter automatically generated from the package data
- 🏷️ Offers-only toggle with discount percentage badges
- Sorting: Featured, Price low to high, Price high to low, Top rated, Shortest trip, Name A–Z
- ❤️ Wishlist — save packages and filter to wishlist only
- Package cards with duration, rating, inclusions and per-person pricing
- 📅 Trip booking form with phone validation and live price estimate
- Generated booking ID like `TRIP-XXXXXX`
- My Bookings section with cancel option
- Why Travel With Us section with 6 feature cards
- 6 traveller reviews with star ratings
- Live stats: total packages, destinations, traveller rating and starting price
- Wishlist and bookings persisted in `localStorage`
- Responsive dark UI: 3 columns on desktop, 2 on tablet, 1 on mobile
- Previous / Next navigation using shared `nav.css` and `nav.js`

## 🛠️ Technologies Used

- HTML5
- CSS3 — CSS variables, Grid, Flexbox, media queries
- Vanilla JavaScript
- `localStorage`

## 📂 Project Structure

```text
39-demo-tours-and-travels/
├── index.html
├── styles.css
├── script.js
└── README.md

🚀 How to Run
Keep index.html, styles.css and script.js in the same folder.
Open index.html in your browser.
No build step, server or installation is required.

✈️ How to Use
Search destinations, filter by trip type, or turn on Offers only.
Tap 🤍 to save a package to your wishlist.
Click Book This Trip on any package.
Fill the booking form and check the live price estimate.
View or cancel bookings in My Bookings.
💾 Local Storage
Key
Stores
39:wishlist

Wishlisted package IDs
39:bookings

Bookings with ID, date, travellers and total
⚠️ Note
All packages, prices, offers and reviews are invented demo data. Booking here does not reserve a real trip, hotel or ticket, and no payment is collected.

👨‍💻 Author
V.Karthik — KarthikCodingSolutions

© 2026 V.Karthik. All Rights Reserved.
