# 🎲 Random Webpage — Color Playground

A random webpage with a real random color palette generator.

## ✨ Features

- Harmonious palettes — 5 colors generated from one base hue
  (not 5 clashing random RGB values), shown as expandable swatches
- Lock colors 🔒 and re-roll only the rest
- Click any color to copy its hex, or copy the whole palette
- Gradient mode paints the page background from the palette;
  first color becomes the live `--accent` theme color
- Palette history — click any past palette to restore it
- Spacebar generates a new palette
- Random image via picsum.photos (replaces the broken `image.jpg`)
- Auto black/white text on swatches for readability (contrast check)
- Dark mode (button added — its absence previously crashed the
  whole script), mobile menu, scroll-spy, form validation, toasts

## 🚀 Run

Open `index.html`. Keep the folder one level below the repo root so
`../nav.css` and `../nav.js` resolve for previous/next navigation.
Note: the random image needs internet (picsum.photos).

## 🛠 Tech

HTML5 · CSS variables + Flexbox/Grid · Vanilla JS · Clipboard API · localStorage

Made with ❤️ by V.Karthik · KarthikCodingSolutions · MIT
