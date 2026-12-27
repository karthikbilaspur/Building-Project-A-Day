# Portfolio Website

A portfolio page that dynamically renders project cards for the 100 Days 100 Websites challenge, with grid/list view toggle and live search.

![Preview](output-images/image-1.png)

## Live Demo

Open `index.html` in a browser, or visit the deployed version from the main project index.

## Getting Started

1. Keep `index.html`, `styles.css`, and `script.js` in the same folder.
2. Keep `../nav.css` and `../nav.js` in the parent folder for previous/next navigation.
3. Open `index.html` in your web browser.

> Project cards link to `../<project-folder>/index.html`, so this folder must sit inside the main repo next to the other project folders for links to work.

## Features

- Dynamic project cards generated from a JavaScript array
- Real projects 06 to 17 with titles and descriptions
- Grid / List view toggle
- View preference saved in `localStorage`
- Live search by project title
- Smooth scroll to projects section
- Active nav link highlighting
- Responsive grid: 3 columns, 2 on tablet, 1 on mobile
- Share links: Facebook, X, LinkedIn, WhatsApp

## How It Works

Projects are stored as objects in `script.js`:

```javascript
const projects = [
  { folder: "06-super-awesome-product", title: "06 Super Awesome Product", description: "Product landing page." },
  { folder: "11-countdown-timer", title: "11 Countdown Timer", description: "Dynamic countdown with saved timers." }
];
