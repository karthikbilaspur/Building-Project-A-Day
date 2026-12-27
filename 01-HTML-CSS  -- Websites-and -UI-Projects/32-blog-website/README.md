# 🍽️  Table — Restaurant Website

A family restaurant website with a filterable menu, table reservations, and a blog with persistent comments. Built with HTML, CSS, and Vanilla JavaScript.

## ✨ Features

- Hero Section - Rating/dish stats, reservation + menu shortcuts
- Filterable Menu - 9 dishes with prices, filter by Veg / Non-Veg / Desserts
- Table Reservation - Modal form with phone validation, past-date blocking,
  and a confirmation summary
- Blog with Comments - 3 real posts; comments are saved per post in
  `localStorage` and survive refresh
- XSS-Safe Comments - User text is escaped before rendering
- Contact Section - Clickable phone/email links + working message form
- Sticky Header with smooth-scroll navigation
- Project Navigation - Previous / Next linking via shared `../nav.js` and `../nav.css`

## 🛠️ Tech Stack

- HTML5 (semantic sections)
- CSS3 (Grid, Flexbox, sticky header, responsive)
- JavaScript (Vanilla JS, event delegation, localStorage)
- Google Fonts (Montserrat + Playfair Display)

## 📁 Project Structure

Table/
├── index.html    # Hero, menu, about, blog, contact, reservation modal
├── styles.css    # Layout, menu cards, blog, modal, responsive
├── script.js     # Menu rendering, comments, reservation, contact
└── README.md     # Project documentation

> Also uses shared parent files `../nav.css` and `../nav.js` for previous/next project navigation.

## 🚀 Installation

1. Clone the repository
2. Open `index.html` in your browser, or use VS Code Live Server

## 🎮 Usage

- Filter the menu by Veg / Non-Veg / Desserts
- Click Make a Reservation, fill the form, get instant confirmation
- Read a blog post and leave a comment — refresh the page, it's still there
- Send a message via the contact form

## 💬 How Comments Work

Comments are stored per post ID in `localStorage`:

```javascript
{ "butter-chicken": [{ "name": "Arun", "text": "Tried this at home!" }] }
````

One delegated submit listener handles all posts, so adding a post to the
`POSTS` array in `script.js` automatically gets a working comment section —
no duplicate element IDs.

## 📄 License

MIT License

## 👨‍💻 Author

V. Karthik — Built as part of the 135 Websites challenge.
