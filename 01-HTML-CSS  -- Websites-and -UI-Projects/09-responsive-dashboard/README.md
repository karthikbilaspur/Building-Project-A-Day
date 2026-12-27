
# `20-responsive-dashboard/README.md`

```markdown
# Responsive Dashboard

A responsive dashboard layout with dark mode, stat cards, accordion sidebar, and font-size toggle.

![Preview](output-images/image-1.png)

## Live Demo

Open `index.html` in a browser, or visit the deployed version from the main project index.

## Getting Started

1. Keep `index.html`, `styles.css`, and `script.js` in the same folder.
2. Keep `../nav.css` and `../nav.js` in the parent folder for previous/next navigation.
3. Open `index.html` in your web browser.

## Features

- Dashboard grid layout with sidebar and main content
- Stat cards: Projects Done, Remaining, Goal
- Dark mode toggle, preference saved in `localStorage`
- Accordion in sidebar
- Increase / decrease font size toggle
- Back to top button
- Features list section
- Responsive: sidebar stacks on tablet and mobile
- Share links: Facebook, X, LinkedIn, WhatsApp

## How It Works

Dark mode toggles a class on `body` and saves it:

```javascript
document.body.classList.toggle('dark-mode');
localStorage.setItem('darkMode', document.body.classList.contains('dark-mode'));
