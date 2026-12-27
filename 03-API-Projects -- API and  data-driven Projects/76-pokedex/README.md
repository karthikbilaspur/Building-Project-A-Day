# Pokédex

Pokémon browser powered by the public [PokéAPI](https://pokeapi.co). Internet required.

## Features

- All 9 generations (1–1025) or one generation at a time, loaded in batches with skeletons
- Live search by name or #id, filter by all 18 types, sort by id / name / total / HP / speed
- Detail panel: official artwork, genus, Pokédex description, height, weight, catch rate
- Base stat bars with total, abilities (hidden marked)
- Weaknesses / resistances / immunities calculated from the type chart (dual types included)
- Evolution chain with clickable stages (jumps generation automatically)
- ✨ Shiny toggle (grid + detail), 🔊 cry sound, ⭐ favorites saved in `localStorage`
- Previous / Next / Random, keyboard: `←` `→` navigate, `/` focuses search
- Dark mode, lazy-loaded images, paginated grid (60 at a time)
- Shared previous/next navigation via `../nav.css` and `../nav.js`

## Run

Open `index.html`, or serve locally: `python -m http.server 8000`

## Files

- `index.html` — page structure
- `script.js` — PokéAPI fetching, filtering, detail view, type chart
- `styles.css` — responsive styling with dark mode
- `README.md` — project notes
