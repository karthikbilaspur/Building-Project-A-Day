# 🛍️ ShopKart — Ecommerce Website

A small ecommerce store with searchable products, a persistent cart, quantity controls, promo codes, and checkout. Built with HTML, CSS, and Vanilla JavaScript.

## ✨ Features

- 8 Products - Rendered from a single JS data array (name, price, MRP, rating, description)
- Search + Sort - Filter by name; sort by price or rating
- Cart with Quantities - Add, +/− quantity, remove item
- Cart Badge - Live item count in the navbar
- Persistent Cart - Saved in `localStorage`, survives page refresh
- Promo Code - `WELCOME10` gives 10% off, with success/error feedback
- Smart Totals - Subtotal, discount, delivery (free above $50), grand total
- Checkout - Disabled when cart is empty; success modal with order ID, then cart clears
- Toast Notifications - Confirmation when an item is added
- Accessible - aria-labels on nav, grid, and all cart buttons
- Project Navigation - Previous / Next linking via shared `../nav.js` and `../nav.css`

## 🛠️ Tech Stack

- HTML5
- CSS3 (Grid, Flexbox, Responsive)
- JavaScript (Vanilla JS, localStorage, Event Delegation)
- Google Fonts (Montserrat)
- Font Awesome 6.2.1 (CDN)

## 📁 Project Structure

ecommerce-website/
├── index.html    # Nav, hero, product grid, cart, order modal
├── styles.css    # Product cards, cart items, totals, modal, toast
├── script.js     # Product data, cart logic, promo, checkout
└── README.md     # Project documentation

> Also uses shared parent files `../nav.css` and `../nav.js` for previous/next project navigation.

## 🚀 How to Run

1. Keep `index.html`, `styles.css`, and `script.js` in the same folder
2. Open `index.html` in your browser, or use VS Code Live Server
3. Add items, apply `WELCOME10`, and checkout

## 🛒 How the Cart Works

The cart stores only IDs and quantities; product details are looked up from the catalog:

```javascript
let cart = [{ id: 1, quantity: 2 }, { id: 4, quantity: 1 }];
localStorage.setItem('shopkart-cart', JSON.stringify(cart));
````

Totals are recalculated on every change:

total = subtotal − discount + delivery
delivery = FREE if (subtotal − discount) ≥ $50, else $4.99

## ➕ Adding a Product

Add one object to the `products` array in `script.js` — grid, search, sort, and cart all pick it up automatically.

## 🔮 Future Improvements

- [ ] Product detail modal with image gallery
- [ ] Category filters
- [ ] Wishlist / favorites
- [ ] Address + payment form at checkout
- [ ] Real backend with orders database

## 👨‍💻 Author

V. Karthik — Built as part of the 100 Days 100 Websites challenge.

## 📄 License

MIT License
