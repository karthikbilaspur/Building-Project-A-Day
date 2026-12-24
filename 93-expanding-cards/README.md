# 🍽️ Expanding Cards

A responsive restaurant website with menu cards, item detail modal, favorites, and a working shopping cart. Built with HTML, CSS, and Vanilla JavaScript.

## ✨ Features

- Sticky Navigation - Home, Menu, About, Contact, and Cart with live item count
- Hero Section - Explore Menu button with smooth scroll to the menu
- Menu Cards - Dish name, price, description, favorite (heart) button
- View More Modal - Popup with description, ingredients, and price
- Working Cart - Add from card or modal, remove items, auto total calculation
- Favorites - Toggle heart icon on any dish
- Checkout - Order confirmation with empty-cart check
- Responsive Design - 3 columns on desktop, 2 on tablet, 1 on mobile
- Project Navigation - Previous / Next linking via shared `../nav.js` and `../nav.css`

## 🛠️ Tech Stack

- HTML5
- CSS3 (Flexbox, Media Queries, Modal)
- JavaScript (Vanilla JS, DOM Manipulation, Event Delegation)
- Font Awesome 6.2.1 (CDN)

## 📁 Project Structure

restaurant-website/
├── index.html # Header, hero, menu, modal, about, contact, cart, footer
├── styles.css # Layout, cards, modal, cart, responsive styles
├── script.js # Cart logic, modal, favorites, checkout
└── README.md # Project documentation

> Also uses shared parent files `../nav.css` and `../nav.js` for previous/next project navigation.

## 🚀 How to Run

1. Keep `index.html`, `styles.css`, and `script.js` in the same folder
2. Open `index.html` in your browser
3. Or run it with VS Code Live Server

## 🛒 How the Cart Works

1. Click Add to Cart on a card, or View More → Add to Cart in the modal
2. Item is added to the Cart section and the total updates automatically
3. Click Remove to delete an item and recalculate the total
4. Click Checkout to place the order and clear the cart

## 🔮 Future Improvements

- [ ] Quantity selector (+ / -) instead of duplicate cart items
- [ ] Menu search and category filter
- [ ] Food images on cards
- [ ] Save cart and favorites in `localStorage`
- [ ] Reservation and Login/Register sections
- [ ] Backend / payment integration

## 👨‍💻 Author

Built as part of the 100 Days 100 Websites challenge.

## 📄 License

Open source, for learning purposes.
