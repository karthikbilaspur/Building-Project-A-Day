# News Website

A searchable, filterable newsfeed with bookmarks, dark mode, and an article reader.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat&logo=javascript&logoColor=black)

## Features

- Breaking-news live ticker with a seamless loop (pauses on hover)
- Featured "Most read" story on the default view
- Search across title, description, category, and tags (debounced)
- Category filter, sort (newest / oldest / most read), saved-only filter
- Bookmark articles from cards or the reader, persisted in `localStorage`
- Read counts persist across visits; reading-time estimate on every card
- Dark / light mode with no flash on load, respects `prefers-color-scheme` first visit
- Article reader modal (`<dialog>`), Load More pagination
- Responsive hamburger nav, sticky header, back-to-top button, footer sitemap
- Contact form with validation (static demo confirmation; no PHP/backend included)
- Shared previous/next navigation via `../../nav.css` and `../../nav.js`

## Run

Open `index.html`, or serve locally:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000`

## Files

75-news-website/
├── index.html   # Page structure
├── styles.css   # Responsive styling with dark mode
├── script.js    # Articles data, filtering, bookmarks, theme, reader, form logic
└── README.md

## How It Works

| Part | Implementation |
| --- | --- |
| Articles | Local data array in `script.js` with category, tags, date, reads |
| Search | Debounced input, matches title + description + category + tags |
| Bookmarks | Set saved to `localStorage` under `news-saved` |
| Read counts | Increments saved to `localStorage` under `news-reads` |
| Theme | `data-theme` on `<html>`, set pre-paint by an inline script, saved as `news-theme` |
| Ticker | Two identical spans, `translateX(-50%)` loop |
| XSS safety | All article text inserted with `textContent`, never `innerHTML` |

## License

MIT License

This project is open source and available under the MIT License.

© 2026 V.Karthik. All Rights Reserved.

License

MIT License

This project is open source and available under the MIT License.

Project 75 of the 122 Days · 122 Websites Challenge

© 2026 V.Karthik. All Rights Reserved.
