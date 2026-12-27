# NBA Teams Explorer

Project: `130-demo-nba-website-using-dropdowns`
Stack: HTML5, CSS3 and vanilla JavaScript only.

## Overview

Browse all 30 NBA teams by conference and division, search teams and inspect team details.

## Features

- All 30 teams with city, abbreviation and primary team colour
- Dependent dropdowns: choosing a conference limits the division list
- Search by team name, city or abbreviation (for example `LAL`)
- Sorting by division, team name or city
- Detail panel with division rivals you can click through
- Favourite team saved in `localStorage` and restored on load
- Random team button and one-click filter reset

## Files

- `index.html` — semantic page structure and controls.
- `styles.css` — explorer-only styling, cleaned of unused shared rules.
- `script.js` — team data, dependent dropdowns, filtering and details.
- `../nav.css`, `../nav.js` — shared previous/next project navigation.
- `output-images/` — intentionally empty folder reserved for screenshots and output images.

## Run locally

1. Open `index.html` in a modern browser, or
2. Run a local static server, for example `python -m http.server 8000`, then visit `http://localhost:8000`.

## Notes and limitations

- No framework or build step is used.
- Team data is static: no live standings, schedules, scores or player statistics.
- Team colours are approximations for visual accent only; no official logos are used.
- The favourite team is stored locally; clearing site data removes it.

## Customization

Edit the `TEAMS` array in `script.js`. Add screenshots to `output-images/` when ready.
