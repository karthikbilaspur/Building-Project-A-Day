# Day 22 - Double Click Heart

Part of **100 Day 100 Websites** (`Building-Projects-A-Day`).

Double click / double tap a social-media post to like it, with burst hearts.

## Features
- Double-click **and mobile double-tap** (300ms detection)
- Burst heart + mini hearts at exact click position
- Like/unlike toggle, save/bookmark, share (Web Share API + copy fallback)
- Live stats, image switcher (Mountain/Beach/Forest), reset
- Dark mode + liked state + counter saved in localStorage
- Sidebar, accordion, font-size toggle, share links, back-to-top
- Previous/Next via `../nav.js` + `../nav.css`
- Keyboard accessible (Enter/Space on image)

## Structure
```
22-double-click-heart/
|-- index.html
|-- styles.css
|-- script.js
|-- README.md
`-- output-images/   (empty - add screenshots here)
```

## Run
Keep inside the repo so `../nav.js` resolves, open `index.html`. Change `data-project="22-double-click-heart"` if your number differs.

## Bugs Fixed
- `e.target.getBoundingClientRect()` gave wrong offset when clicking img/heart -> now container rect
- `.image-container .fa-heart` also animated the persistent feedback heart -> separate `.burst` class
- `dblclick` doesn't fire reliably on mobile -> manual double-tap
- Action icons were non-clickable `<i>` -> real `<button>`s with aria-pressed
- No unlike, no persistence, image could be dragged/selected
