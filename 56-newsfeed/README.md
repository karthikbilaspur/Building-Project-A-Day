# News Website

A searchable, filterable newsfeed with bookmarks, dark mode, and an article reader.

## Features

- Breaking-news live ticker (pauses on hover)
- Search, category filter, sort (newest / oldest / most read), saved-only filter
- Bookmark articles, persisted in `localStorage`
- Dark / light mode, persisted in `localStorage`
- Article reader modal (`<dialog>`), read counter, Load More pagination
- Responsive hamburger nav, sticky header, back-to-top button
- Contact form with validation (static demo confirmation; no PHP/backend included)
- Shared previous/next navigation via `../nav.css` and `../nav.js`

## Run

Open `index.html`, or serve locally: `python -m http.server 8000`
then visit `http://localhost:8000`

## Files

- `index.html` — page structure
- `script.js` — articles data, filtering, bookmarks, theme, reader, form logic
- `styles.css` — responsive styling with dark mode
- `README.md` — project notes
