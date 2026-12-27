# Day 21 - Custom Range Slider

Part of the **100 Day 100 Websites** challenge (`Building-Projects-A-Day`).

A responsive custom range slider built with pure HTML, CSS, and JavaScript, upgraded to match the Responsive Dashboard template.

## Features

- Custom gradient slider (yellow -> orange -> red) with growing fill track
- Floating value label and thumb positioned by percentage (resize-safe)
- Live stats: current value, percentage filled, and max value
- Zone label that changes with value: Cool / Warm / Hot / Extreme
- Preset buttons: 0, 25, 50, 75, 100
- Increment / decrement buttons (- / +)
- Tick marks under the slider
- Copy Value button
- Dark mode toggle, saved in `localStorage`
- Slider value saved in `localStorage`
- Sidebar navigation, accordion section, and font-size toggle
- Share links: Facebook, X, LinkedIn, WhatsApp
- Back-to-top button and auto-updating year
- Previous / Next project navigation via `../nav.js` and `../nav.css`
- Keyboard accessible with visible focus state

## Tech Stack

- HTML5
- CSS3 (custom properties, flexbox, responsive design)
- Vanilla JavaScript

## Project Structure

21-custom-range-slider/
|-- index.html
|-- styles.css
|-- script.js
|-- README.md
`-- output-images/

> `output-images/` is intentionally left empty. Add your screenshots / output images here.

## How to Run

1. Clone or download this project folder.
2. Keep it inside the `Building-Projects-A-Day` repo so `../nav.js` and `../nav.css` resolve correctly.
3. Open `index.html` in your browser.

No build step or dependencies required.

## Navigation Setup

In `index.html`, the project is registered as:

```html
<body data-project="21-custom-range-slider">
```

Change this value if your project number / folder name is different, and make sure the same entry exists in `nav.js`.

## Bugs Fixed From Original Version

- Thumb/label not initialized on page load for the default value
- Pixel-based positioning breaking on window resize (now percentage-based)
- Whole track recoloring instead of a proper gradient fill
- Thumb/label blocking pointer drag (`pointer-events: none` added)
- Native browser thumb showing in some browsers

## Author

Built as part of the 100 Day 100 Websites challenge.
