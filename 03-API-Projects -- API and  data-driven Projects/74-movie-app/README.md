# Reel — Movie Discovery

A movie and TV discovery app built with vanilla HTML, CSS, and JavaScript. Browse trending movies and popular TV shows, search the TMDB catalogue, view details, and save titles to a personal watchlist.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat&logo=javascript&logoColor=black)
![TMDB API](https://img.shields.io/badge/TMDB-API-01B4E4?style=flat)

## Features

- **Trending Movies** — Loads popular movies from TMDB
- **Popular TV Shows** — Loads popular TV shows from TMDB
- **Search** — Search movies and TV shows together using TMDB multi-search
- **Details Dialog** — View poster, release year, rating, and overview in a modal
- **Watchlist** — Add or remove titles, saved in `localStorage`
- **Watchlist Counter** — Live count badge in the header
- **API Settings** — Connect or disconnect your TMDB token from the UI
- **Responsive Layout** — 5-column grid on desktop, down to 2 columns on mobile
- **Accessible** — Semantic landmarks, `aria-live` status messages, visible focus states, and reduced-motion support

## Tech Stack

- HTML5
- CSS3 — custom properties, Grid, Flexbox, sticky header, `backdrop-filter`
- Vanilla JavaScript — Fetch API, DOM creation, `sessionStorage`, `localStorage`, `<dialog>`
- [TMDB API](https://developer.themoviedb.org/) for movie/TV data and posters
- Google Fonts — DM Sans and Space Grotesk

No frameworks, no build step, no dependencies.

## Getting a TMDB Token

This project needs a free TMDB API Read Access Token.

1. Create an account at [themoviedb.org](https://www.themoviedb.org/signup)
2. Go to **Settings → API**
3. Request an API key and copy the **API Read Access Token** (the long Bearer token, not the short API key)
4. Open the app, click **API settings**, paste the token, and click **Connect**

> The token is stored in `sessionStorage` only, so it is cleared when the tab is closed. It is never sent anywhere except TMDB. Do not paste a private server secret into this app.

## How to Run

Clone the repository and open the project folder:

```bash
git clone https://github.com/your-username/Building-Projects-A-Day.git
cd Building-Projects-A-Day/50-movie-app 


reel-movie-discovery/
├── index.html   # Page structure: header, hero, API panel, grids, dialog
├── style.css    # Shared dark theme + Reel gold accent and movie grid
├── script.js    # TMDB fetch, card rendering, search, watchlist logic
└── README.md

<link rel="stylesheet" href="../nav.css">
<script defer src="../nav.js"></script>

How It Works
Part
Implementation
Popular titles
GET /movie/popular and GET /tv/popular loaded in parallel with Promise.all

Search
GET /search/multi, filtered to movie and tv results only

Posters
https://image.tmdb.org/t/p/w500 + poster_path, with a placeholder fallback

Watchlist
Array saved to localStorage under reel-watchlist

Token
Saved to sessionStorage under reel-token, verified via GET /configuration

Details
Native <dialog> with showModal(), closes on backdrop click

XSS safety
All API text is inserted with textContent, never innerHTML

Attribution
Movie data and images provided by TMDB. This product uses the TMDB API but is not endorsed or certified by TMDB.

License
This project is open source and available under the MIT License
