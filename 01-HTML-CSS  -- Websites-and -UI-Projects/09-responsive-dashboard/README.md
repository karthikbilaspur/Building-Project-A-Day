# Responsive Dashboard

A responsive dashboard layout with dark mode, stat cards, accordion sidebar, and font-size toggle.

![Preview](output-images/image-1.png)

## Live Demo

Open `index.html` in a browser, or visit the deployed version from the main project index.

## Getting Started

1. Keep `index.html`, `styles.css`, and `script.js` in the same folder.
2. Keep `../../nav.css` and `../../nav.js` in the repo root for previous/next navigation, home button, footer, and back-to-top.
3. Open `index.html` in your web browser.

## Features

- Dashboard grid layout with sidebar and main content
- Stat cards: Projects Done, Projects Left, Total Projects
- Dark mode toggle, preference saved in `localStorage`
- Accordion in sidebar with `aria-expanded` state
- Increase / decrease font size toggle
- Features list section
- Responsive: sidebar and stats stack on tablet and mobile

## How It Works

Dark mode toggles a class on `body`, updates the button text, and saves the preference:

```javascript
function setDark(isDark) {
  document.body.classList.toggle('dark-mode', isDark);
  toggleButton.textContent = isDark
    ? 'Toggle Light Mode'
    : 'Toggle Dark Mode';
  localStorage.setItem('darkMode', String(isDark));
}

setDark(localStorage.getItem('darkMode') === 'true');
```

## Tech Stack

- HTML5
- CSS3: Grid layout, dark mode classes, responsive breakpoints
- Vanilla JavaScript: `localStorage`, class toggling

## Project Structure

```text
20-responsive-dashboard/
├── index.html
├── styles.css
├── script.js
├── README.md
└── output-images/
    └── image-1.png
```

## Author

V.Karthik

Part of the Building a Project a Day challenge.
