# ◆ Dynamic Splitscreen Experience

A splitscreen landing page where the side you hover (or tap)
expands — services on the left, community signup on the right.

## ✨ Features

- Animated split: hovered/focused side grows to ~72%, the other
  dims; center divider diamond tracks the seam
- Tap-to-expand on mobile (stacked layout), keyboard-focus aware
- Services modal: 4 service cards, cross-link into signup
- Signup modal: validation, simulated async submit with progress
  bar, subscribers saved in localStorage with duplicate-email
  detection and a live "X people have joined" counter
- Accessible modals: Esc to close, click-outside, focus trap,
  focus returns to the button that opened it
- Toast notifications (no `alert()` anywhere), floating icons,
  staggered entrance animations, `prefers-reduced-motion` support

## 🚀 Run

Open `index.html`. Keep the folder one level below the repo root so
`../nav.css` and `../nav.js` resolve for previous/next navigation.

## 🛠 Tech

HTML5 · CSS flex transitions · Vanilla JS · localStorage

## Version History

- 1.0.0: Static split, footer clipped by overflow:hidden, alert() UX
- 2.0.0: Expanding split, services panel, persistent subscribers,
  focus-trapped modals, toasts

Made with ❤️ by V.Karthik · KarthikCodingSolutions · MIT
