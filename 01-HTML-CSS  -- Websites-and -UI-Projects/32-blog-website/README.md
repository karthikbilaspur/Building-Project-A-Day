# 📝 32 · Blog Website

A blog website with live search, category filters, a full article reader,
bookmarks, likes, and dark mode.
Part of the Building-Projects-A-Day series by V.Karthik.

## ✨ Features

- Featured post hero card + responsive post grid with gradient covers
- Live search (debounced) across title, excerpt, and category
- Category filter chips generated automatically from the post data
- Article reader modal with reading-progress bar, serif body text,
  like / bookmark / copy-link actions, Esc and backdrop to close
- Deep links: `index.html#post-3` opens that article directly
- Bookmarks and likes persisted in `localStorage`, bookmarks-only view
- Load-more pagination, result count, empty state
- Reading time and formatted dates computed from post data
- About section with live stats, newsletter signup with validation
- Dark mode with saved preference, `prefers-reduced-motion` support

## 🛠 Technologies Used

- HTML5, CSS3 (grid, gradients, custom properties, `clamp()`)
- Vanilla JavaScript (rendering from data, localStorage, timers)
- Google Fonts (Poppins + Merriweather)

## 📁 Project Structure

32-blog-website/
├── index.html # Header, hero, posts, about, newsletter, reader
├── styles.css # Layout, cards, reader modal, dark mode
├── script.js # POSTS data, search/filter, reader, bookmarks
└── README.md

Also uses shared `../../nav.css` and `../../nav.js` for previous/next
project navigation and the site footer — remove those two lines from
`index.html` if using the project standalone.

## ✍ Adding a Post

Add one object to the `POSTS` array in `script.js`:

```js
{ id: 10, emoji: '🎯', cover: 'linear-gradient(135deg,#111,#555)',
  category: 'JavaScript', date: '2026-12-30', likes: 0,
  title: 'My New Post', excerpt: 'One-line summary.',
  body: ['First paragraph…', 'Second paragraph…'] }
  🚀 Usage
Open index.html in a browser. Search, filter, click a card to read,
bookmark with 🔖, and toggle dark mode with 🌙.

🔮 Future Improvements
 Markdown support for post bodies
 Comments section
 Tags page and related posts
 RSS feed generation
👨‍💻 Author
V. Karthik — Built as part of the 100 Days 100 Websites challenge.
© 2026 V.Karthik. All Rights Reserved.
