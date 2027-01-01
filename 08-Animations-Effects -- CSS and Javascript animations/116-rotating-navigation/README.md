
# 🍽 Restaurant Website

Project 116 · Karthik's Kitchen

A restaurant site with a searchable, filterable menu, favourites, a cart with quantities and a full bill, and a four-step ordering process. No frameworks, no build step.

[HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
[CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
[JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
[License](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)

[▶ Live Demo](./) · [🐛 Report Bug](../../issues) · [✨ Request Feature](../../issues)

<!-- Add a screenshot / GIF here: ![Demo](output-images/demo.gif) -->

</>

---

## 📖 About

Part of my Building-Projects-A-Day challenge. It combines three earlier projects into one page: rotating navigation (114), progress steps (113), and a working cart.

The menu is data, not markup. Nine dishes live in one array and the cards render from it, so adding a dish is one object, not a block of copied HTML.

## ✨ Features

| Feature | Details |

|---|---|
| 🌀 Rotating nav | Links spin on hover, sticky header, live cart count |
| 🍕 Nine dishes | Pizza, pasta, burgers, desserts |
| 🔍 Search | Matches name, description and ingredients |
| 🏷 Category filters | All, Pizza, Pasta, Burger, Dessert, Favourites |
| ↕ Sorting | Price, name, or rating |
| 🟢 Veg / non-veg markers | Indian-style green and red indicators |
| ⭐ Ratings and times | Per-dish rating and prep time |
| ❤ Favourites | Heart toggle, saved between visits |
| 🪟 Detail modal | Ingredients, quantity picker, live line total |
| 🛒 Cart with quantities | Increase, decrease, remove, clear |
| 🧾 Full bill | Subtotal, 5% tax, delivery, free over $30 |
| 🚚 Free-delivery hint | Shows how much more to add |
| 🪜 Ordering steps | Choose, Cart, Checkout, Confirmation |
| 💾 Persistence | Cart and favourites survive a reload |
| 🔔 Toasts | Add-to-cart and order feedback, no alerts |
| ♿ Accessible | Dialog role, Esc to close, focus returns, aria-pressed |
| 📱 Responsive | Grid menu, steps collapse to two then one column |

## 🛠 Tech Stack

- HTML5 Semantic sections, dialog, search input
- CSS3 Grid, Flexbox, sticky header, transitions, custom properties
- Vanilla JavaScript Data-driven rendering, event delegation, `localStorage`
- Font Awesome 6.5.2 Heart and social icons, via CDN

## 📁 Project Structure

```text
116-restaurant-website/
├── index.html       # Header, hero, menu tools, steps, cart, modal
├── styles.css       # Nav, cards, steps, bill, modal, responsive
├── script.js        # Menu data, rendering, cart, checkout
├── output-images/   # Screenshots and output images
└── README.md        # You are here
```

> Also uses shared parent files `../../nav.css` and `../../nav.js` for previous/next project navigation.

## 🚀 Getting Started

```bash
git clone https://github.com/<your-username>/Building-Projects-A-Day.git
cd Building-Projects-A-Day/116-restaurant-website
python -m http.server 8000
# visit http://localhost:8000
```

## 🎮 Usage

- Explore Menu, then search or filter by category
- Heart a dish, then filter by Favourites
- View More for ingredients and a quantity picker
- Add to Cart, adjust quantities in the cart
- Watch the bill: delivery is free over $30
- Checkout and follow the four ordering steps

## 🧠 How It Works

### Menu as data

```js
const MENU = [{ id, name, price, category, veg, rating, time, desc, ingredients }];
```

Search, filter and sort are one pipeline over that array, and the grid re-renders from the result. Prices are numbers in the data, never parsed back out of `$9.99` text, which is where rounding and formatting bugs usually start.

### Cart as a map

```js
cart = { margherita: 2, tiramisu: 1 };
```

Storing quantities by dish id means adding the same dish twice increases its quantity instead of creating a duplicate row. Totals, count and the bill are all derived from this one object, and it is what gets saved to `localStorage`.

### One delegated listener

Menu and cart buttons are created and destroyed on every render, so they share a single document-level click handler keyed on `data-` attributes. No rebinding after each render, and no stale handlers on removed elements.

### The confirmation step

Clearing the cart after checkout would normally reset the steps to step 1, wiping the confirmation the user just earned. A `confirmed` flag tells the renderer to leave the steps alone until the next item is added.

### Modal behaviour

The modal is a real dialog: `role="dialog"`, `aria-modal`, Esc and backdrop click to close, focus moved in on open and returned to the button that opened it.

## ⚠️ Limitations

- Front-end only. Checkout is simulated, no payment or order is sent anywhere.
- Prices, tax and the free-delivery threshold are hardcoded.
- No dish photos. Cards are text and colour.
- Cart is stored per browser in `localStorage`.
- Social links are placeholders.

## 🔮 Roadmap

- [x] Data-driven menu with search, filters, sorting
- [x] Favourites, quantities, full bill, persistence
- [x] Accessible modal and toast feedback
- [ ] Dish photos with lazy loading
- [ ] Promo codes
- [ ] Delivery address and time-slot picker at checkout
- [ ] Order history
- [ ] Dark mode

## 🤝 Contributing

Issues and PRs are welcome. Fork, branch, commit, open a PR.

## 📄 License

Distributed under the MIT License.

## 👨‍💻 Author

V. Karthik, built as part of the Building-Projects-A-Day challenge.

< align="center">

⭐ Star the repo if this helped you · [⬅ 115 · Dynamic Scroll Experience](../115-dynamic-scroll-experience/) · [Next Project ➡](../)
