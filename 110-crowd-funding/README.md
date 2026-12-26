# 🌱 GreenTarget — Tree Planting Charity

A charity campaign site raising ₹100 crores to plant 1 crore trees, with live impact stats, a donation flow, a plantation map, and a live updates feed.Built with HTML, CSS, JavaScript, and Leaflet.

## ✨ Features

    -  Live Campaign Stats  - Amount raised(Indian formatting: ₹12.40 Cr),
        progress bar to ₹100 Cr goal, donor count
            -  Real Impact Math  - ₹100 = 1 tree; trees, CO₂ absorbed / year(21 kg / tree),
                and oxygen equivalent all derived from the total
                    -  Donation Flow  - Preset amounts with tree equivalents, live impact preview
  as you type, anonymous option, validation, animated total on donate
    -  Persistent Donations  - Your donations save in `localStorage` and
reappear in stats + feed after refresh
    - 🗺️ Plantation Map  - Leaflet + OpenStreetMap with 8 sites across India,
        circle size scaled by trees planted, click for details
            - 🔴 Live Updates Feed  - Your donations highlighted, plus simulated
  incoming donations every ~14 seconds
    -  FAQ + Blog Accordions  - One open at a time, smooth chevron rotation
        -  Project Navigation  - Previous / Next linking via shared `../nav.js` and`../nav.css`

## 🛠️ Tech Stack

    - HTML5
    - CSS3(Grid, Flexbox, sticky header, responsive)
    - JavaScript(Vanilla JS, localStorage, requestAnimationFrame counter)
    - [Leaflet](https://leafletjs.com) + OpenStreetMap tiles
        - Google Fonts(Montserrat)

## 📁 Project Structure

greentarget/
├── index.html    # Hero stats, donate, map, feed, FAQ, blog
├── styles.css    # Green theme, progress bar, accordions
├── script.js     # Impact math, donations, map, live feed
└── README.md     # Project documentation

- Also uses shared parent files `../ nav.css` and `../ nav.js` for previous/next project navigation.

## 🚀 Installation

1. Clone the repository
2. Open `index.html` in your browser, or use VS Code Live Server
3. Internet needed for map tiles and fonts

## 🎮 Usage

- Tap a preset (₹500 = 5 trees) or type any amount — watch the impact preview
- Donate with your name, or tick Donate anonymously
- See your donation appear in Live Updates and the total animate upward
- Click map markers to explore plantation sites
- Expand FAQs and blog posts

## 🌳 Impact Math

const COST_PER_TREE = 100;        // ₹100 plants + cares for 1 tree
const CO2_PER_TREE_YEAR = 21;     // kg CO₂ per tree per year
trees = Math.floor(totalRaised / COST_PER_TREE);

- The original code planted a tree only when the total hit an exact multiple
- of ₹1 crore(`total % 10000000 === 0`), so most donations did nothing.

## ⚠️ Demo Note

No real payment is processed.A production version needs a payment gateway
    (Razorpay / PayU), a backend to verify payments, and 80G receipt generation.

## 🔮 Future Improvements

- Razorpay test - mode integration
- Donor leaderboard and recent - donor wall
- "Gift a tree" certificate generator
- Monthly recurring donation option
- Photo gallery per plantation site

## 📄 License

MIT License

## 👨‍💻 Author

     V.Karthik  — Built as part of the  100 Days 100 Websites  challenge.
