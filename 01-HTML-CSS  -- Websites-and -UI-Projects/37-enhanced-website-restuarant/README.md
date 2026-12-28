# 37 · Enhanced Website Restaurant

An enhanced restaurant website with live menu search, category and veg filters, favourites, table reservation and a demo food order cart.

> Vanilla Web Project · 37 — part of the Building-Projects-A-Day / 100 Day 100 Websites challenge.

## ✨ Features

- 20 demo dishes across 8 categories: South Indian, Biryani, North Indian, Fast Food, Chinese, Starters, Desserts and Beverages
- Live search by dish name, category or description
- Category filter automatically generated from the menu data
- 🟢 Veg-only toggle with veg / non-veg badges on every dish
- Sorting: Featured, Price low to high, Price high to low, Top rated, Fastest first, Name A–Z
- ❤️ Favourites — mark dishes and filter to favourites only
- Order cart with quantity controls, remove item and clear order
- Promo codes: `FOOD10` for 10% off, `FIRST20` for 20% off
- GST (5%), delivery charge and grand total calculation
- Free delivery above ₹499 after discount, otherwise ₹49
- Demo checkout with generated order ID and estimated delivery time
- 📅 Table reservation form with phone validation and booking ID
- Cart, favourites, promo code and last reservation saved in `localStorage`
- Live stats: total dishes, average rating, veg options and starting price
- Responsive dark UI: 3 columns on desktop, 2 on tablet, 1 on mobile
- Previous / Next navigation using shared `nav.css` and `nav.js`

## 🛠️ Technologies Used

- HTML5
- CSS3 — CSS variables, Grid, Flexbox, media queries
- Vanilla JavaScript
- `localStorage`

## 📂 Project Structure

```text
37-enhanced-website-restuarant/
├── index.html
├── styles.css
├── script.js
└── README.md

🚀 How to Run
Keep index.html, styles.css and script.js in the same folder.
Open index.html in your browser.
No build step, server or installation is required.

🍽️ How to Use
Search dishes, filter by category, or turn on Veg only.
Tap 🤍 to save a dish to favourites.
Click Add to order on any dish.
Adjust quantities in Your order.
Apply FOOD10 or FIRST20.
Click Place demo order.
Or book a table using the reservation form.
💾 Local Storage
Key
Stores
37:cart

Order items as { dishId: quantity }

37:favourites

Favourite dish IDs
37:promo

Applied promo code
37:reservation

Last table reservation
⚠️ Note
This is a front-end demo only. No real payment is collected, no food will be delivered and no real table is booked. All dishes and prices are demo data.

👨‍💻 Author
V.Karthik — KarthikCodingSolutions

© 2026 V.Karthik. All Rights Reserved.
