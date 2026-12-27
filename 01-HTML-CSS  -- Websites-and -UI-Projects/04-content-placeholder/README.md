# Content Placeholder

A skeleton loading card built with HTML, CSS, and vanilla JavaScript. It shows an animated placeholder while fetching a random post, then swaps in the real content. Includes a light and dark theme toggle that remembers your choice.

## Features

- Animated skeleton loading state for the header image, title, excerpt, avatar, and author
- Fetches a random post from JSONPlaceholder and the matching author for that post
- Header image from Picsum using a seed, so the same post always gets the same image
- Avatar from Random User, with an inline SVG fallback that works offline
- Error state if the fetch fails, with the button re-enabled so you can retry
- Dark mode toggle saved in `localStorage`, applied before first paint to avoid a flash
- Respects `prefers-color-scheme` on first visit and `prefers-reduced-motion` for animations
- Accessible: `aria-busy` on the card, a live status message, `aria-pressed` on the theme button, visible focus states
- Responsive down to small phones, no horizontal overflow

## Project Structure

```text
content-placeholder/
├── index.html
├── styles.css
├── script.js
└── README.md
```

## How to Run

1. Clone or download this project.
2. Keep `index.html`, `styles.css`, and `script.js` in the same folder.
3. Open `index.html` in your browser.
4. Click **Load New Content** for another post.

An internet connection is needed for the post, author, and images. Without one, the error state is shown.

## How It Works

1. The card starts with a `loading` class. CSS uses that one class to show every shimmer block, so JavaScript never tracks individual skeleton elements.
2. A random post is fetched from `https://jsonplaceholder.typicode.com/posts/{id}`, alongside a minimum delay so the skeleton is actually visible.
3. The author is fetched using the post's `userId`, so the name matches the post. The avatar is fetched in parallel.
4. Content is inserted with `textContent`, not `innerHTML`, so API data cannot inject markup.
5. The `loading` class is removed in a `finally` block, so the card and button recover even if a request fails.

## APIs Used

| API | Used for |
| --- | --- |
| JSONPlaceholder | Random post and its author |
| Picsum | Header image, seeded by post ID |
| Random User | Avatar image |

## Theme

The theme is stored under the `theme` key in `localStorage` with a value of `light` or `dark`. A small inline script in the `<head>` reads it before the page paints. If nothing is saved, your operating system preference is used.

Colours are CSS variables defined on `:root` and overridden on `:root.dark-mode`, so adding a third theme only means adding one more variable block.

## Notes

- The excerpt is truncated to about 120 characters.
- The line under the author name is their username, not a date. The API does not provide a publish date, so none is invented.
- Fallback images are inline SVG data URIs, so they cannot 404.

## Tech Stack

- HTML5
- CSS3 with custom properties
- Vanilla JavaScript with `fetch` and `async` / `await`

## Future Ideas

- Load several cards at once
- Cache the last post so reloads are instant
- Add a copy link or share button
- Retry automatically once on network failure

## License

This project is open source and available for learning and personal use.
