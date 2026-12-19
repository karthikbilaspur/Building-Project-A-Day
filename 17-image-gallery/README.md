# Dynamic Image Gallery

A responsive image gallery with Load More pagination and a click-to-view lightbox.

## Getting Started

1. Keep `index.html`, `styles.css`, and `script.js` in the same folder.
2. Keep `../nav.css` and `../nav.js` in the parent folder for previous/next navigation.
3. Open `index.html` in your web browser.

## Features

- Responsive CSS Grid gallery with hover lift + zoom
- Load More: 3 images per click, button hides at the end
- Showing X of 12 counter
- Click any image for lightbox, Esc / ✕ / outside click to close
- Lazy loading
- Share links

## Fixes From Original

- Initial HTML had image1 + image3, but index started at 2,
  so image3 loaded twice and image2 was skipped.
  Now all images load from one JS list, no duplicates.
- Removed dependency on missing local image1.jpeg - image12.jpeg files.
  Uses picsum.photos seeds. To use your own photos, replace
  the `src` values in `allImages` in script.js.

## Files

- `index.html` - structure
- `styles.css` - grid, hover, lightbox
- `script.js` - load more and lightbox logic
