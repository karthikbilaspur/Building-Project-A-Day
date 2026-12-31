# KarthikCoding News — News Website

A responsive, searchable news-feed interface built with HTML, CSS, and vanilla JavaScript. The project demonstrates client-side article discovery, filtering, bookmarking, reading history, theme preferences, and an in-page article reader using locally defined demo content.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat&logo=javascript&logoColor=black)

## Features

- Breaking-news ticker: Continuously scrolling ticker that pauses on hover.
- Featured story: Highlights a most-read article on the default view.
- Search: Search article titles, descriptions, categories, and tags with debounced input.
- Category filtering: Narrow the feed by article category.
- Sorting: Sort by newest, oldest, or most-read.
- Bookmarks: Save and unsave articles from cards or the article reader.
- Saved-only view: Filter the feed to show bookmarked articles.
- Reading activity: Persist article read counts and estimate reading time.
- Article reader: Open article content in a native HTML `<dialog>`.
- Progressive loading: Use the Load More control to reveal additional articles.
- Theme controls: Switch between light and dark themes; the initial theme respects the system preference.
- Responsive navigation: Includes a mobile menu, back-to-top control, contact form validation, and footer sitemap.

## Technology

- HTML5 semantic elements and native dialog
- CSS3 responsive layouts and theme variables
- Vanilla JavaScript for rendering, search, filtering, sorting, and state
- `localStorage` for bookmarks, read counts, and theme preference

No framework, external news API, package installation, or build step is required. The articles and placeholder images are demo content stored in the project.

## Getting Started

1. Download or clone the repository.
2. Open the `75-news-website` directory.
3. Open `index.html` in a modern browser, or run a local server:

```bash
python -m http.server 8000
```

4.Visit [http://localhost:8000](http://localhost:8000) and open the project page if serving from the repository root.

## How It Works

| Area | Implementation |
| --- | --- |
| Article content | Local article data in `script.js` |
| Search | Debounced matching against title, description, category, and tags |
| Categories and sorting | Client-side filtering and ordering |
| Bookmarks | `localStorage` key: `news-saved` |
| Read counts | `localStorage` key: `news-reads` |
| Theme | `data-theme` on the document element; preference stored as `news-theme` |
| Article reader | Native `<dialog>` element |
| Contact form | Client-side validation and demo confirmation; no server submission |

## Project Structure

```text
75-news-website/
├── index.html
├── styles.css
├── script.js
├── README.md
└── output-images/
```

When used inside the full parent repository, the page also loads shared navigation assets from `../../nav.css` and `../../nav.js`.

## Important Notes

- This is a front-end demonstration and does not retrieve breaking news from a live news provider.
- The contact form validates input and displays a demo confirmation. It does not send messages to a backend or email service.
- Bookmarks, read counts, and theme preferences are stored locally in the browser.

## License

MIT License. See the repository's license file for the full license text.

Project 75 of the *122 Days · 122 Websites Challenge*.

© 2026 V.Karthik.
