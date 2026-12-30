# Reel — Movie Discovery

A movie and TV discovery app built with vanilla HTML, CSS, and JavaScript. Browse trending movies and popular TV shows, search the TMDB catalogue, view details, and save titles to a personal watchlist.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat&logo=javascript&logoColor=black)
![TMDB API](https://img.shields.io/badge/TMDB-API-01B4E4?style=flat)

## Features

- Trending Movies / Popular TV Shows — loaded independently, so one failing section never blocks the other
- Load More — paginate each grid through the full TMDB catalogue
- Live Search — debounced multi-search with request cancellation, so stale results never overwrite newer ones
- Details Dialog — poster, year, rating, and overview in a native `<dialog>` modal
- Watchlist — add/remove from any grid, saved in `localStorage`, with a live counter badge
- Skeleton Loading — shimmer placeholders while titles load
- API Settings — connect/disconnect your TMDB token from the UI
- Responsive — 5-column grid on desktop down to 2 columns on mobile
- Accessible — skip link, semantic landmarks, `aria-live`, `aria-expanded`, `aria-pressed`, `aria-busy`, visible focus, reduced-motion support

## Tech Stack

- HTML5
- CSS3 — custom properties, Grid, Flexbox, sticky header, `backdrop-filter`
- Vanilla JavaScript — Fetch API with `AbortController`, DOM creation, `sessionStorage`, `localStorage`, `<dialog>`
- [TMDB API](https://developer.themoviedb.org/) for movie/TV data and posters
- Google Fonts — DM Sans and Space Grotesk

No frameworks, no build step, no dependencies.

## Getting a TMDB Token

1. Create an account at [themoviedb.org](https://www.themoviedb.org/signup)
2. Go to Settings → API
3. Request an API key and copy the API Read Access Token (the long Bearer token, not the short API key)
4. Open the app, click API settings, paste the token, and click Connect

> The token is stored in `sessionStorage` only, so it is cleared when the tab is closed. It is never sent anywhere except TMDB. Do not paste a private server secret into this app.

## How to Run

```bash
git clone https://github.com/your-username/Building-Projects-A-Day.git
cd Building-Projects-A-Day/50-movie-app
```

Then open `index.html` in your browser, or serve the folder:

```bash
npx serve .
```

## Project Structure

74-movie-app/
├── index.html
├── styles.css
├── script.js
├── README.md
└── output-images/

```html
<link rel="stylesheet" href="../../nav.css">
<script defer src="../../nav.js"></script>
```

## How It Works

| Part | Implementation |
| --- | --- |
| Popular titles | `GET /movie/popular` and `GET /tv/popular`, loaded independently |
| Pagination | Load More buttons fetch `page + 1` and append cards |
| Search | `GET /search/multi`, debounced 400ms, previous request aborted, filtered to movie/tv |
| Posters | `https://image.tmdb.org/t/p/w500` + `poster_path`, placeholder fallback on error |
| Watchlist | Array saved to `localStorage` under `reel-watchlist` |
| Token | Saved to `sessionStorage` under `reel-token`, verified via `GET /configuration` |
| Details | Native `<dialog>` with `showModal()`, closes on backdrop click |
| XSS safety | All API text inserted with `textContent`, never `innerHTML` |

## Attribution

Movie data and images provided by TMDB. This product uses the TMDB API but is not endorsed or certified by TMDB.

## License

MIT License

This project is open source and available under the MIT License.

Project 74 of the 122 Days · 122 Websites Challenge

© 2026 V.Karthik. All Rights Reserved.
