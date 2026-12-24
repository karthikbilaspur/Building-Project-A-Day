# 🍽️ Rotating Navigation

A responsive restaurant website with a rotating navigation menu, interactive menu cards, item detail modal, favorites, working cart, and a live ordering progress tracker. Built with HTML, CSS, and Vanilla JavaScript.

## ✨ Features

- Rotating Navigation - Nav items do a full 360° spin on hover
- Hero Section - Gradient banner with Explore Menu smooth-scroll button
- Menu Cards - Dish name, price, description, favorite heart toggle
- View More Modal - Popup with description, ingredients, and price
- Working Cart - Add from card or modal, remove items, auto total, live cart count in nav
- Live Progress Steps - Ordering tracker advances: Choose → Cart → Checkout → Confirmation
- Responsive Design - 3 columns desktop, 2 tablet, 1 mobile
- Project Navigation - Previous / Next linking via shared `../nav.js` and `../nav.css`

## 🛠️ Tech Stack

- HTML5
- CSS3 (Flexbox, Transitions, Transform Rotate, Media Queries)
- JavaScript (Vanilla JS, DOM Manipulation, Event Delegation)
- Font Awesome 6.2.1 (CDN)

## 📁 Project Structure

restaurant-website/
├── index.html    # Header, hero, menu, progress, cart, about, contact, modal, footer
├── styles.css    # Rotating nav, cards, modal, progress steps, responsive styles
├── script.js     # Cart logic, modal, favorites, progress tracker
└── README.md     # Project documentation

> Also uses shared parent files `../nav.css` and `../nav.js` for previous/next project navigation.

## 🚀 How to Run

1. Keep `index.html`, `styles.css`, and `script.js` in the same folder
2. Open `index.html` in your browser, or use VS Code Live Server

## 🔄 Ordering Process

| Step | Trigger |

|---|---|
| 1. Choose Your Meal | Page load |
| 2. Add to Cart | Add to Cart click |
| 3. Checkout | Checkout click |
| 4. Order Confirmation | After checkout, cart clears and resets to Step 1 |

## 🔮 Future Improvements

- [ ] Quantity selector (+ / -) in the cart
- [ ] Food images and menu category filter
- [ ] Save cart and favorites in `localStorage`
- [ ] Reservation and Login/Register sections
- [ ] Backend / payment integration

## 👨‍💻 Author

V. Karthik — Built as part of the 100 Days 100 Websites challenge.
