# Beautiful Background Slider

A dynamic full-screen background slider showcasing beautiful landscapes with smooth fade transitions, autoplay, and interactive controls.

## Features

- Full-screen background slides with smooth fade transitions
- Autoplay every 5 seconds
- Previous / Next navigation buttons
- Pagination dots for direct slide navigation
- Keyboard navigation with Left and Right arrow keys
- Touch swipe support for mobile devices
- Autoplay pauses on hover, keyboard focus, touch, and when the tab is hidden
- Loading overlay with spinner while images preload
- One failed image does not break the whole slider
- Responsive design using `100dvh` and `clamp()` for fluid text sizing
- Accessible controls with ARIA labels, `aria-current`, and `inert` inactive slides
- Respects `prefers-reduced-motion` for users who prefer less animation
- Optional high-contrast mode styles

## Slides

1. Majestic Mountains
2. Serene Lake Views
3. Lush Green Forests
4. Coastal Wonders
5. Desert Landscapes

Images are loaded from Unsplash.

## Project Structure

```text
beautiful-background-slider/
├── index.html
├── styles.css
├── script.js
└── README.md
```

## How to Run

1. Clone or download this project.
2. Open `index.html` in your browser.

No build step or installation is required. An internet connection is needed for the Unsplash images and Font Awesome icons.

## Controls

| Action | Control |
| --- | --- |
| Next slide | Next button, Right arrow key, or swipe left |
| Previous slide | Previous button, Left arrow key, or swipe right |
| Go to a specific slide | Click a pagination dot |

Keyboard arrow navigation works when focus is inside the slider.

## Customization

### Change slides

Edit the `slidesData` array in `script.js`:

```js
const slidesData = [
  {
    backgroundImage: 'your-image-url.jpg',
    title: 'Your Title',
    text: 'Your description text.'
  }
];
```

Add or remove objects to change the number of slides. Pagination dots are generated automatically.

### Change autoplay speed

Edit this value in `script.js`:

```js
const AUTO_PLAY_DELAY = 5000; // milliseconds
```

### Enable high-contrast mode

Add the class to the `body` tag in `index.html`:

```html
<body class="high-contrast-mode">
```

## Technologies Used

- HTML5
- CSS3
- Vanilla JavaScript
- Font Awesome 5.15.4
- Unsplash images

## Accessibility Notes

- Navigation buttons and pagination dots are real `<button>` elements
- Inactive slides are hidden from assistive technology with `aria-hidden` and `inert`
- The active pagination dot is marked with `aria-current="true"`
- Focus outlines are visible on buttons and dots
- Autoplay is disabled when `prefers-reduced-motion` is enabled

## License

This project is open source and available for learning and personal use.
