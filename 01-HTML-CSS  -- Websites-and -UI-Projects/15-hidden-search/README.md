# Hidden Search

Project 15 from my Building a Project a Day challenge.

Click the search icon and the input expands smoothly. Type to filter the project list live.

![Preview](output-images/image-1.png)

## Features

- Search box hidden behind an icon, expands on click
- Input auto-focuses when opened
- Live filtering of the project list as you type
- Result count: Showing X of Y projects
- "No projects found" message when nothing matches
- Press `/` anywhere to open search
- Press `Esc` or click the icon again to close and reset
- Clicking outside closes it when the input is empty
- Accessible: `aria-expanded`, labelled input, focus states
- Reduced-motion support
- Previous / Next navigation and footer via shared `../../nav.js` and `../../nav.css`

## How It Works

The container and input grow from 50px to 360px, and the button slides to the end:

```css
.search {
  position: relative;
  height: 50px;
  width: 50px;
  transition: width 0.4s ease;
}

.search.active {
  width: min(360px, 100%);
}

.search.active .input {
  width: 100%;
  opacity: 1;
}
```

```js
searchBtn.addEventListener('click', () => {
  if (search.classList.contains('active')) {
    closeSearch();
  } else {
    openSearch();
  }
});
```

## Getting Started

1. Keep `index.html`, `styles.css`, and `script.js` in the same folder.
2. Keep `../../nav.css` and `../../nav.js` in the repo root.
3. Open `index.html` in your browser.

To search your own items, edit the `projects` array at the top of `script.js`.

## Tech Stack

- HTML5
- CSS3: transitions, transforms
- Vanilla JavaScript

## Project Structure

```text
15-hidden-search/
├── index.html
├── styles.css
├── script.js
├── README.md
└── output-images/
    └── image-1.png
```

## Author

V.Karthik

Part of the Building a Project a Day challenge.
