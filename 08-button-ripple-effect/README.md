# Button Ripple Variations

A showcase of four button ripple effect variations built with HTML, CSS custom properties, and vanilla JavaScript. Click each button to see its unique ripple.

## Variations

| Variation | Color | Duration | Effect |
| --- | --- | --- | --- |
| Classic Ripple | Pink `#e94560` | 700ms | Standard ripple from the click point |
| Gentle Wave | Blue `#0e86b4` | 1000ms | Slower, softer, more transparent ripple |
| Fast Flash | Yellow `#ffee00` | 300ms | Quick dark ripple on a light button |
| Big Pulse | Purple `#6a1b9a` | 1200ms | Slow lingering pulse with its own keyframes |

## Features

- Ripple starts exactly where you click
- Ripple is sized from the button dimensions, so it fully covers the button even from a corner click
- Keyboard support: pressing Enter or Space ripples from the center of the button
- Each variation is controlled entirely by CSS custom properties, no JavaScript branching
- Hover lift and press-down button effects
- Visible focus ring in each button's own color using `:focus-visible`
- Responsive grid: 2 columns on desktop, 1 column on mobile
- Respects `prefers-reduced-motion` by disabling the ripple and hover movement
- Button text stays above the ripple layer

## Project Structure

```text
button-ripple-variations/
├── index.html
├── styles.css
├── script.js
└── README.md
```

## How to Run

1. Clone or download this project.
2. Open `index.html` in your browser.

No build step or installation is required. An internet connection is needed only for the Roboto font from Google Fonts.

## How It Works

1. JavaScript listens for a click on any `.ripple` button.
2. It calculates the click position relative to the button using `getBoundingClientRect()`.
3. For keyboard activation (`event.detail === 0`), it uses the center of the button instead.
4. It creates a `<span class="circle">`, positions it at the click point, and sizes it to twice the button's largest dimension.
5. CSS animates the circle scaling up and fading out.
6. The circle removes itself on the `animationend` event.

## Customization

### Add a new variation

Add a section in `index.html`:

```html
<section class="ripple-section">
  <h2>My Ripple</h2>
  <button type="button" class="ripple my-ripple"><span>Click Me</span></button>
</section>
```

Then define it in `styles.css` using the custom properties:

```css
.my-ripple {
  --button-color: #2e7d32;
  --button-hover-color: #1b5e20;
  --ripple-color: rgba(255, 255, 255, 0.6);
  --animation-duration: 800ms;
  --animation-timing: ease-out;
}
```

No JavaScript changes are needed.

### Available custom properties

| Property | Purpose |
| --- | --- |
| `--button-color` | Button background and focus ring color |
| `--button-hover-color` | Button background on hover |
| `--ripple-color` | Ripple circle color |
| `--animation-name` | Keyframes to use, `scale` or `bigPulseScale` |
| `--animation-duration` | How long the ripple lasts |
| `--animation-timing` | Animation timing function |
| `--button-width` | Button width |
| `--button-height` | Button height |
| `--button-border-radius` | Button corner radius |

### Use a custom animation

Define new keyframes in `styles.css` and point `--animation-name` at them:

```css
@keyframes myScale {
  to {
    transform: translate(-50%, -50%) scale(1);
    opacity: 0;
  }
}

.my-ripple {
  --animation-name: myScale;
}
```

## Technologies Used

- HTML5
- CSS3 with custom properties and keyframe animations
- Vanilla JavaScript
- Google Fonts (Roboto)

## Accessibility Notes

- Buttons use `type="button"` and their visible text as the accessible name
- Keyboard activation ripples from the center instead of the corner
- Focus is shown with `:focus-visible`, so it appears for keyboard users but not mouse clicks
- Text color on the yellow Fast Flash button is dark for readable contrast
- Animation is disabled when `prefers-reduced-motion` is enabled

## License

This project is open source and available for learning and personal use.
