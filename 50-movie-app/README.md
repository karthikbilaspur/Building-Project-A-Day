# Reel — Movie Discovery

A responsive movie and TV discovery app using The Movie Database (TMDB) API.

## Features
- Popular movies and TV shows.
- Multi-search across movies and TV shows.
- Detail dialog with overview, release year and rating.
- Local watchlist saved in browser storage.
- Responsive poster cards, loading and error states.
- Safe DOM text rendering (no API content inserted as HTML).

## TMDB setup
1. Create or sign in to a TMDB account and request API access.
2. Copy your **API Read Access Token** (Bearer token), not your account password.
3. Open the app and select **API settings**.
4. Paste the token and connect. The token is kept in `sessionStorage` for this browser tab session only.

A token used in a browser is visible to that browser's user. For a public production deployment, route API requests through your own backend rather than embedding a private credential. TMDB data and images are subject to TMDB terms. This product uses the TMDB API but is not endorsed or certified by TMDB.

## Run
Open `index.html` in a modern browser with internet access. No build step is required.
