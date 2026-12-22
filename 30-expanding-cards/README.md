# 30 - Expanding Cards

Dynamic expanding cards (Nature / City) with category filter, live search,
grid/list view, saved theme/view/category, and direct card links.
Vanilla HTML, CSS, JavaScript. No external images or fonts.

## Structure

```text
30-expanding-cards/
  index.html
  styles.css
  script.js
  README.md
  project-images/
    hero.jpg
    nature-1.jpg  Mountain Serenity
    nature-2.jpg  Enchanted Forest
    nature-3.jpg  Desert Dunes
    nature-4.jpg  Coastal Wonders
    city-1.jpg    Urban Pulse
    city-2.jpg    Old Town Charm
    city-3.jpg    Metropolitan Horizon
    city-4.jpg    Market Bustle
  output-images/   (empty - for your screenshots/output)
```

Images were fetched from the web and saved locally as JPG (800x600),
so the project works offline and alt text matches the actual image.
Check the original sources before using them commercially.

Image source pages:

- nature-1 / hero: [freepik medium wallpapers](https://freepik.site/medium-wallpapers/)
- nature-2: [Kaya Platt](https://kayaplatt.com/anxiety/)
- nature-3: [Vecteezy](https://www.vecteezy.com/free-png/sahara)
- nature-4: [Fine Art America](https://fineartamerica.com/featured/waves-hitting-the-rocks-rick-strobaugh.html)
- city-1: [WallpaperWeb](https://wallpaperweb.org/dark-city)
- city-2: [My Global Viewpoint](https://www.myglobalviewpoint.com/most-beautiful-cities-in-europe/)
- city-3: [Midelman](https://www.midelman.com/assets/midelman-hk-CrlBCJbm.jpg)
- city-4: [Holiday Weather](https://www.holiday-weather.com/hong_kong)

## Project navigation

- `<link rel="stylesheet" href="../nav.css">`
- `<body data-project="30-expanding-cards">`
- `<script src="../nav.js"></script>` before `script.js`

Make sure `30-expanding-cards` exists in nav.js PROJECTS with that exact folder name.

## Links

- Category: `index.html?category=nature` or `?category=city`
- Specific card: `index.html#card=nature-1` (opens expanded, sets its category)
- Sections still work normally: `#home`, `#features-section`, etc.

## Upgrades over the original

- style.css renamed to styles.css; broken @import-after-:root removed
- Picsum random images replaced with local project-images/ that match titles
- Placeholder SEO (yourwebsite.com, @YourTwitterHandle) removed
- Card hash no longer clashes with section hashes; no history.replaceState(' ')
- One delegated click listener; title is a real button with aria-expanded;
  collapsed details are not in the DOM, so no focusable aria-hidden content
- No focus stealing / scrollIntoView on every toggle; no alert() (toast instead)
- Contact form handled without page reload; Reset button added
- Theme, view mode and category saved in localStorage; search debounced
- Active sidebar link highlighting; result count; lazy-loaded images
