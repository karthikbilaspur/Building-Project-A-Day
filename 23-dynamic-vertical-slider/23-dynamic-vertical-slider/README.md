# Day 23 - Dynamic Vertical Slider

Part of **100 Day 100 Websites** (`Building-Projects-A-Day`).

Opposite-direction vertical slider: text panel and image panel move against each other.

## Features
- 5 slides, arrows, dots, keyboard, mouse wheel, touch swipe
- Autoplay with pause/play, pause on hover and hidden tab, respects prefers-reduced-motion
- Progress bar, live stats, fullscreen
- Dark mode, sidebar, accordion, font-size, share links, back-to-top
- Previous/Next via `../nav.js` + `../nav.css`

## Structure
```
23-dynamic-vertical-slider/
|-- index.html
|-- styles.css
|-- script.js
|-- README.md
`-- output-images/   (empty)
```

## Run
Keep inside repo, open `index.html`. Change `data-project` if needed.

## Bugs Fixed
- Malformed first right-slide div (missing `>`)
- `slideLeft.style.top=-400vh` did nothing after position:absolute was removed for flexbox, so left panel was misaligned
- Slides fixed at 100vh while mobile container was 50vh, breaking translate math
- Autoplay kept running on hidden tab / hover; dots were non-focusable divs
- Footer overlapped slider buttons; Freepik hotlink replaced
