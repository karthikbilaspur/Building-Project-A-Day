# Frame — Photo Gallery

Project 16 from my Building a Project a Day challenge.

A curated, responsive photography gallery with category filters, search, dark/light theme, and an accessible lightbox.

![Preview](output-images/image-1.png)

## Features

- 6 photographs in a masonry-style grid with tall and wide cards
- Filter by category: All work, Nature, Urban, Art & spaces
- Live search across title, description, and category
- Result count and empty-state message
- Lightbox with title, description, category, and counter
- Lightbox navigates only through currently visible photos
- Keyboard: `←` `→` navigate, `Esc` closes, `Tab` stays inside the lightbox
- Swipe left/right on touch devices
- Focus returns to the clicked card after closing
- Dark / light theme toggle, saved in `localStorage`
- Skip link, ARIA labels, reduced-motion support
- Previous / Next navigation and footer via shared `../../nav.js` and `../../nav.css`

## Getting Started

1. Keep `index.html`, `styles.css`, and `script.js` in the same folder.
2. Keep the photos in `project-images/` as `image1.jpeg` to `image6.jpeg`.
3. Keep `../../nav.css` and `../../nav.js` in the repo root.
4. Open `index.html` in your browser.

To add a photo, copy a `.gallery-card` button in `index.html` and change `data-category`, `data-title`, `data-description`, `data-image`, and the `img` `src`/`alt`.

## Tech Stack

- HTML5
- CSS3: Grid, custom properties for theming
- Vanilla JavaScript
- Google Fonts: DM Sans, Playfair Display

## Project Structure

```text
16-frame-photo-gallery/
├── index.html
├── styles.css
├── script.js
├── README.md
├── project-images/
│   ├── image1.jpeg
│   ├── image2.jpeg
│   ├── image3.jpeg
│   ├── image4.jpeg
│   ├── image5.jpeg
│   └── image6.jpeg
└── output-images/
    └── image-1.png
```

## Author

V.Karthik

Part of the Building a Project a Day challenge.
