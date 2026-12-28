# 🎧 NovaPods Pro — Product Landing Page

A product landing page for NovaPods Pro wireless earbuds, with color and
model selection, cart, offer countdown, reviews, and FAQ.
Part of the Building-Projects-A-Day series by V.Karthik.

## ✨ Features

- Hero product section with floating product visual and 4 color options
  (stage background changes with the selected color)
- Two models (Pro / Pro Max) with live price, MRP strike-through,
  30% OFF badge, and no-cost EMI calculation
- Quantity selector (1–5) with total price updating in real time
- Add to Cart with animated cart badge, persisted in `localStorage`
- Launch-offer countdown timer (resets at midnight)
- Features grid, tech-specs table, customer reviews
- FAQ accordion (one open at a time, smooth height animation)
- Price-drop email signup with validation
- Sticky header, toast notifications, fully responsive,
  `prefers-reduced-motion` support

## 🛠 Technologies Used

- HTML5, CSS3 (grid, gradients, keyframe animations, `clamp()`)
- Vanilla JavaScript (DOM rendering, localStorage, timers)
- Google Fonts (Poppins)

## 📁 Project Structure

31-novapods-landing/
├── index.html # Header, hero, features, specs, reviews, FAQ
├── styles.css # Layout, product stage, cards, accordion
├── script.js # Pricing, cart, countdown, reviews, FAQ data
└── README.md

Also uses shared `../../nav.css` and `../../nav.js` for previous/next
project navigation and the site footer — remove those two lines from
`index.html` if using the project standalone.

## 🚀 Usage

Open `index.html` in a browser. Try switching colors/models, changing
quantity, and adding to cart — the cart count survives a page refresh.

## 🔮 Future Improvements

- [ ] Real product images per color
- [ ] Cart drawer with item list and remove option
- [ ] Checkout form with order summary
- [ ] Image zoom on hover

## 👨‍💻 Author

V. Karthik — Built as part of the 100 Days 100 Websites challenge.
© 2026 V.Karthik. All Rights Reserved.
