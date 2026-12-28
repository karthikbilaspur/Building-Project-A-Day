# 41 · Responsive Navbar

A fully responsive navbar built with vanilla HTML, CSS and JavaScript — animated hamburger, slide-in mobile panel, dropdown menu, sticky header, scrollspy and a live style switcher.

> Vanilla Web Project · 41 — part of the Building-Projects-A-Day / 100 Day 100 Websites challenge.

## ✨ Features

- **Desktop navbar** — logo, links, dropdown, theme toggle, Login / Sign Up buttons
- **Mobile navbar (below 900px)** — animated hamburger that morphs into an X
- **Slide-in menu panel** with dark overlay and body scroll lock
- **Dropdown menu** — works on desktop and expands inside the mobile panel
- **Scrollspy** — active link highlights automatically while scrolling
- **Sticky / Static** position switcher
- **5 navbar styles** — Glass, Solid Dark, Gradient, Light, Transparent
- **Shadow toggle** for the navbar
- **Dark / Light theme** toggle
- Live viewport width indicator showing desktop vs mobile mode
- Menu auto-closes on link click, overlay click, Esc key or window resize
- Back-to-top button
- Demo sections: Features, Pricing and Contact form for scrollspy testing
- Keyboard shortcuts: `Esc` close, `M` menu, `T` theme
- Theme and navbar preferences saved in `localStorage`
- Previous / Next navigation using shared `nav.css` and `nav.js`

## 🛠️ Technologies Used

- HTML5
- CSS3 — Flexbox, Grid, `backdrop-filter`, transitions, media queries
- Vanilla JavaScript
- `localStorage`

## 📂 Project Structure

```text
41-responsive-navbar/
├── index.html
├── styles.css
├── script.js
└── README.md

🚀 How to Run
Keep index.html, styles.css and script.js in the same folder.
Open index.html in your browser.
Shrink the browser below 900px to see the hamburger menu.
No build step, server or installation is required.

📱 How to Test Responsiveness
Open the page and slowly shrink the browser window.
At 900px the links disappear and the hamburger appears.
Tap the hamburger — the panel slides in from the right.
Open the Projects dropdown inside the panel.
Scroll the page and watch the active link change in the navbar.
💾 Local Storage
Key
Stores
41:theme

Dark or light theme
41:navStyle

Selected navbar style
41:navPosition

Sticky or static
41:navShadow

Shadow on or off
⚠️ Note
Login, Sign Up, pricing and the contact form are demo actions only. No data is sent anywhere.

👨‍💻 Author
V.Karthik — KarthikCodingSolutions

© 2026 V.Karthik. All Rights Reserved.
