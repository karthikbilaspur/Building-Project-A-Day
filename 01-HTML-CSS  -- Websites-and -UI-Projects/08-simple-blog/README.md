
# `19-simple-blog/README.md`

```markdown
# Simple Blog

A simple blog layout with a searchable, category-filterable post table and sidebar.

![Preview](output-images/image-1.png)

## Live Demo

Open `index.html` in a browser, or visit the deployed version from the main project index.

## Getting Started

1. Keep `index.html`, `styles.css`, and `script.js` in the same folder.
2. Keep `../nav.css` and `../nav.js` in the parent folder for previous/next navigation.
3. Open `index.html` in your web browser.

## Features

- Blog post table: Title, Author, Date, Category
- Live search filtering by title or author as you type
- Category filter buttons: All, CSS, JavaScript, Design
- Search and category filters work together
- "No posts found" message when nothing matches
- Result count: Showing X of Y posts
- Responsive layout: sidebar stacks below posts on mobile
- Share links: Facebook, X, LinkedIn, WhatsApp

## How It Works

Posts are stored as objects in `script.js` and rendered into the table:

```javascript
const posts = [
  { title: "CSS Grid Basics", author: "V.Karthik", date: "2026-12-01", category: "CSS" },
  { title: "JavaScript DOM Tips", author: "V.Karthik", date: "2026-12-05", category: "JavaScript" }
];
