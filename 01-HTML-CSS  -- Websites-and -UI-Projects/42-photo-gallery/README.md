# 42 · Photo Gallery

A photo gallery with category filters, search, sorting, three layouts, favourites, shuffle, slideshow and a full-screen lightbox viewer.

> Vanilla Web Project · 42 — part of the Building-Projects-A-Day / 100 Day 100 Websites challenge.

## ✨ Features

- 18 demo photos across Nature, City, Travel and Lifestyle categories
- Live search by photo title or category
- Category dropdown **and** clickable category chips (kept in sync)
- Sorting: Featured, Most Liked, Title A–Z, Newest First
- **3 layouts** — Grid, Masonry and Large Photos
- ❤️ Favourite photos with favourites-only filter
- 🔀 Shuffle photos button
- **Lightbox viewer** with previous / next, counter, favourite button and full-size link
- ▶️ **Slideshow mode** — auto-advances every 2.5 seconds inside the lightbox
- Keyboard support in lightbox: `←` previous, `→` next, `Esc` close
- Hover zoom effect with title, date and likes overlay
- Lazy-loaded images for faster page load
- Live stats: photos, categories, total likes and my favourites
- Favourites and layout choice saved in `localStorage`
- Responsive: 3 columns on desktop, 2 on tablet, 1 on mobile
- Previous / Next navigation using shared `nav.css` and `nav.js`

## 🛠️ Technologies Used

- HTML5
- CSS3 — Grid, CSS columns for masonry, transitions, media queries
- Vanilla JavaScript
- `localStorage`
- Demo images from [Picsum Photos](https://picsum.photos) with fixed seeds

## 📂 Project Structure

```text
42-photo-gallery/
├── index.html
├── styles.css
├── script.js
└── README.md

🚀 How to Run
Keep index.html, styles.css and script.js in the same folder.
Open index.html in your browser.
An internet connection is needed to load the demo photos.
No build step, server or installation is required.

📸 How to Use
Filter photos using the category chips or dropdown.
Switch between Grid, Masonry and Large layouts.
Tap 🤍 on any photo to save it as a favourite.
Click a photo to open the lightbox, then use arrow keys to browse.
Press Start Slideshow for automatic playback.
💾 Local Storage
Key
Stores
42:favourites

Favourite photo IDs
42:layout

Last selected gallery layout
⚠️ Note
Photo titles, categories, dates and like counts are invented demo data. Images are placeholder photos served by Picsum Photos, so the picture may not exactly match its demo title. To use your own photos, replace the seed values or change photoUrl() in script.js to point to your image files.

👨‍💻 Author
V.Karthik — KarthikCodingSolutions

© 2026 V.Karthik. All Rights Reserved.
