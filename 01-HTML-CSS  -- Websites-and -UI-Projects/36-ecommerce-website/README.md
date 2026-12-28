# 36 · Ecommerce Website

A responsive demo storefront with product search, category filters, cart persistence, promo codes and a demo checkout.

> Vanilla Web Project · 126 — part of the Building-Projects-A-Day / 100 Day 100 Websites challenge.

## ✨ Features

- 11 demo products across 4 categories: Electronics, Home, Fitness and Accessories
- Live product search by name, category or specification
- Category filter automatically generated from the product data
- Sorting: Featured, Price low to high, Price high to low, Top rated, Name A–Z
- Shopping cart with quantity controls, remove item and clear cart
- Stock limits with "Only X left" warnings for low stock
- Cart and promo code persistence using `localStorage`
- Promo codes: `DEMO10` for 10% off, `STUDENT15` for 15% off
- Free delivery on orders above ₹999 after discount, otherwise ₹79
- Subtotal, discount, delivery and grand total calculation
- Demo checkout with generated order ID, no real payment
- Responsive dark UI: 3 columns on desktop, 2 on tablet, 1 on mobile
- Previous / Next navigation using shared `nav.css` and `nav.js`

## 🛠️ Technologies Used

- HTML5
- CSS3 — CSS variables, Grid, Flexbox, media queries
- Vanilla JavaScript
- `localStorage`

## 📂 Project Structure

```text
36-ecommerce-website/
├── index.html
├── styles.css
├── script.js
└── README.md

../../nav.css
../../nav.js

🚀 How to Run
Keep index.html, styles.css and script.js in the same folder.
Open index.html in your browser.
No build step, server or installation is required.

🛒 How to Use
Search or filter products by category.
Sort by price, rating or name.
Click Add to cart.
Open the cart and adjust quantities.
Apply DEMO10 or STUDENT15.
Click Demo checkout.
💾 Local Storage
Key
Stores
36:cart

Cart items as { productId: quantity }

36:promo

Applied promo code
⚠️ Note
This is a front-end demo only. No real payment is collected and nothing will be shipped. All products, prices and stock values are demo data.

👨‍💻 Author
V.Karthik — KarthikCodingSolutions

© 2026 V.Karthik. All Rights Reserved.

