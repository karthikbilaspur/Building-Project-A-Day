# Photo Gallery

Project: `133-photo-gallery`
Stack: HTML5, CSS3 and vanilla JavaScript only.

## Overview

Upload local photos, preview them in a responsive gallery, search captions and favourite images.

## Features

- Add photos by file picker, drag and drop, or paste with Ctrl+V
- Duplicate files (same name and size) are skipped automatically
- Editable captions, prefilled from the file name
- Search captions and file names, filter favourites
- Sort by newest, oldest, name or file size
- File size and pixel dimensions shown per photo
- Lightbox viewer with previous/next buttons and arrow keys
- Download the original file, remove one photo, or clear all

## Files

- `index.html` — gallery controls and lightbox markup.
- `styles.css` — gallery and lightbox styling, cleaned of unused shared rules.
- `script.js` — file handling, filtering, captions and lightbox.
- `../nav.css`, `../nav.js` — shared previous/next project navigation.
- `output-images/` — intentionally empty folder reserved for screenshots and output images.

## Run locally

1. Open `index.html` in a modern browser, or
2. Run a local static server, for example `python -m http.server 8000`, then visit `http://localhost:8000`.

## Notes and limitations

- No framework or build step is used.
- Photos live only in this browser session using object URLs. Refreshing the page clears the gallery, and nothing is uploaded anywhere.
- Very large photos use memory at full size, since no thumbnails are generated.

## Customization

Adjust the grid column size in `styles.css`. Add screenshots to `output-images/` when ready.
