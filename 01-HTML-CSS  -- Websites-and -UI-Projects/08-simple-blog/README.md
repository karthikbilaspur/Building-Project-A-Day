# Simple Blog

A simple blog layout with a searchable, category-filterable post table and sidebar.

![Preview](output-images/image-1.png)

## Live Demo

Open `index.html` in a browser, or visit the deployed version from the main project index.

## Getting Started

1. Keep `index.html`, `styles.css`, and `script.js` in the same folder.
2. Keep `../../nav.css` and `../../nav.js` in the repo root for previous/next navigation, home button, and footer.
3. Open `index.html` in your web browser.

## Features

- Blog post table: Title, Author, Date, Category
- Live search filtering by title or author as you type
- Category filter buttons: All, CSS, JavaScript, Design
- Search and category filters work together
- "No posts found" message when nothing matches
- Result count message, for example: Showing 6 posts
- Responsive layout: sidebar stacks below posts on mobile
- Table scrolls horizontally on small screens instead of breaking layout

## How It Works

Posts are stored as arrays in `script.js` in this order:
`[title, author, date, category]`

```javascript
const posts = [
  ['Getting Started with CSS Grid', 'John Doe', '2026-01-01', 'CSS'],
  ['JavaScript DOM Basics', 'Jane Doe', '2026-01-15', 'JavaScript'],
  ['Flexbox vs Grid', 'John Doe', '2026-02-02', 'CSS'],
  ['LocalStorage Explained', 'Priya Sharma', '2026-02-20', 'JavaScript'],
  ['Responsive Design Tips', 'Jane Doe', '2026-03-05', 'Design'],
  ['Building a Coin Game', 'V.Karthik', '2026-03-18', 'JavaScript']
];
```

Category buttons are generated automatically from the posts, so adding a post with a new category adds its button too. Every render re-applies both the selected category and the current search text.

## Tech Stack

- HTML5
- CSS3: Grid layout, responsive breakpoints
- Vanilla JavaScript: array filtering, DOM rendering, event delegation

## Project Structure

```text
19-simple-blog/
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
