# Weather Application

Project: `125-weather-application`
Stack: HTML5, CSS3 and vanilla JavaScript only.

## Overview

Search current weather and a multi-day forecast using the free Open-Meteo geocoding and forecast APIs.

## Features

- City search with up to 5 matching places to choose from, so same-named cities are not guessed
- Current conditions: temperature, feels-like, humidity, wind speed and direction, pressure
- Weather condition labels and icons from WMO weather codes
- Next-24-hours strip with rain probability
- 7-day forecast with high/low, rain chance, UV index, sunrise and sunset
- °C / °F toggle that re-renders instantly without a new request
- "Use my location" via the Geolocation API
- Recent searches and last viewed place remembered in `localStorage`
- Stale responses are ignored when searches overlap

## APIs used

- Geocoding: `https://geocoding-api.open-meteo.com/v1/search`
- Forecast: `https://api.open-meteo.com/v1/forecast`

No API key is required for non-commercial use. See <https://open-meteo.com> for terms.

## Files

- `index.html` — semantic page structure and controls.
- `styles.css` — weather-only styling, cleaned of unused shared rules.
- `script.js` — API calls, rendering and interactions.
- `../nav.css`, `../nav.js` — shared previous/next project navigation.
- `output-images/` — intentionally empty folder reserved for screenshots and output images.

## Run locally

1. Open `index.html` in a modern browser, or
2. Run a local static server, for example `python -m http.server 8000`, then visit `http://localhost:8000`.

An internet connection is required for weather data. Geolocation requires HTTPS or `localhost`.

## Notes and limitations

- No framework or build step is used.
- Forecast accuracy depends on Open-Meteo's models; this is not an official warning service.
- Recent searches and the last place are stored locally; clearing site data removes them.

## Customization

Edit the content in `index.html`, presentation in `styles.css`, and behavior in `script.js`. Add screenshots to `output-images/` when ready.
