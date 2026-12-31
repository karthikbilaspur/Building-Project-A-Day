# Reel — Movie & TV Discovery

A responsive movie and television discovery application built with vanilla HTML, CSS, and JavaScript. Reel connects to The Movie Database (TMDB) to display popular titles, search the catalogue, inspect title details, and maintain a personal watchlist.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat&logo=javascript&logoColor=black)
![TMDB API](https://img.shields.io/badge/TMDB-API-01B4E4?style=flat)

## Features

- Popular discovery: Browse popular movies and TV shows in separate sections.
- Pagination: Load additional results from the TMDB catalogue.
- Catalogue search: Search movies and TV shows with debounced input and request cancellation.
- Title details: Open a dialog with poster artwork, release year, rating, overview, and TMDB ID.
- Personal watchlist: Add or remove titles from any result grid; the list persists in browser storage.
- API connection controls: Connect or disconnect a TMDB Read Access Token from the interface.
- Loading and empty states: Skeleton placeholders and clear status messages support the browsing experience.
- Responsive and accessible UI: Semantic page regions, keyboard-friendly controls, visible focus states, and reduced-motion support.

## Technology

- HTML5 and CSS3 (Grid, Flexbox, custom properties)
- Vanilla JavaScript (Fetch API, DOM APIs, `AbortController`, native `<dialog>`)
- TMDB API for movie and TV metadata and poster paths
- Browser `sessionStorage` and `localStorage`

No framework, package installation, or build process is required.

## Getting Started

### 1. Get a TMDB Read Access Token

1. Create an account at [The Movie Database](https://www.themoviedb.org/signup).
2. Open your account settings and navigate to API.
3. Request API access and copy the API Read Access Token (Bearer token).
4. Do not use a private server secret in this client-side application.

### 2. Run the application

Open `index.html` in a modern browser, or start a local server from this project directory:

```bash
python -m http.server 8000
```

Visit [http://localhost:8000](http://localhost:8000).

### 3. Connect TMDB

Select API settings, paste your Read Access Token, and choose Connect. The app validates the token before loading catalogue data. Use Disconnect to clear the session token.

## Storage & API Notes

| Data | Storage / Source |
| --- | --- |
| Popular movies and TV shows | TMDB API |
| Search results and title metadata | TMDB API |
| API Read Access Token | `sessionStorage` (`reel-token`) |
| Watchlist | `localStorage` (`reel-watchlist`) |

The token is kept in the current browser session and is cleared when the session ends. API requests send it to TMDB for authorization. The watchlist remains in the browser on the current device.

## Project Structure

```text
74-movie-app/
├── index.html
├── styles.css
├── script.js
├── README.md
└── output-images/
```

The page also references the shared navigation assets at `../../nav.css` and `../../nav.js` when this project is run inside the complete parent repository. If those shared files are not present, remove those two references or provide the files at the expected relative path.

## Attribution

Movie and TV metadata and images are provided by [TMDB](https://www.themoviedb.org/). This product uses the TMDB API but is not endorsed or certified by TMDB.

## License

MIT License. See the repository's license file for the full license text.

Project 74 of the *122 Days · 122 Websites Challenge*.

© 2026 V.Karthik.
