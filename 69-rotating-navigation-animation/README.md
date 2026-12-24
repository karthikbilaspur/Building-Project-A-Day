# 🔄 Rotating Navigation

The whole page swings around its top-left corner to reveal a menu
hiding underneath.

## ✨ Features

- Rotating page + counter-rotating circle button (the classic effect)
- 4 real pages — Home, About, Projects, Contact — nav switches
  content instead of dead `#` links; deep-linkable via `#about` etc.
- Staggered nav links sliding in one by one
- Rotation angle slider (8°–35°) — see how the effect changes
- Theme color swatches recolor the revealed background + circle, saved
- Dark mode for the article page, saved
- Esc key / click page to close, `aria-expanded`, focus moved into
  the menu on open, visible focus outlines
- `prefers-reduced-motion` respected — no rotation, menu becomes a
  simple panel (instead of just showing a warning banner)
- Working contact form with validation + toast

## 🚀 Run

Open `index.html`. Keep the folder one level below the repo root so
`../nav.css` and `../nav.js` resolve for previous/next navigation.

## 💡 How it works

`.container { transform-origin: top left; }` +
`.show-nav { transform: rotate(-20deg); }` swings the page.
The body background must be dark — that's what gets revealed.

## 🛠 Tech

HTML5 · CSS transforms/transitions · Vanilla JS · Font Awesome · localStorage

Made with ❤️ by V.Karthik · KarthikCodingSolutions · MIT
