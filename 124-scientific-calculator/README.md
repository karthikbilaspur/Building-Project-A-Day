# Scientific Calculator

Project: `124-scientific-calculator`
Stack: HTML5, CSS3 and vanilla JavaScript only.

## Overview

A browser-based scientific calculator with safe expression parsing, memory, history and unit conversion.

## Features

- Hand-written tokenizer and recursive-descent parser — no `eval`, so typed input can never run code
- Operators `+ − × ÷ ^`, parentheses, postfix factorial `!` and percent `%`
- Functions `sin`, `cos`, `tan`, `sqrt`, `log` (base 10), `ln`, `abs`
- Constants `π` and `e`, plus `ans` for the previous result
- Implicit multiplication: `2π`, `3(4+1)`, `2sin(30)`
- DEG / RAD angle toggle
- On-screen keypad with backspace, plus full keyboard entry (`Enter` to calculate, `Esc` to clear)
- Memory `M+`, `M−`, `MR`, `MC`, persisted in `localStorage`
- Clickable history (last 10), persisted, with clear-history
- Unit converter for length, mass and temperature
- Copy result to clipboard

## Examples

| Expression | Result (DEG) |
| --- | --- |
| `2+3×4` | `14` |
| `sin(30)+sqrt(16)` | `4.5` |
| `2^3^2` | `512` |
| `5!` | `120` |
| `50%×200` | `100` |

## Files

- `index.html` — semantic page structure and controls.
- `styles.css` — calculator-only styling, cleaned of unused shared rules.
- `script.js` — parser, keypad, memory, history and converter.
- `../nav.css`, `../nav.js` — shared previous/next project navigation.
- `output-images/` — intentionally empty folder reserved for screenshots and output images.

## Run locally

1. Open `index.html` in a modern browser, or
2. Run a local static server, for example `python -m http.server 8000`, then visit `http://localhost:8000`. A server (or HTTPS) is needed for the clipboard button in some browsers.

## Notes and limitations

- No framework or build step is used.
- Factorial accepts non-negative whole numbers up to 170.
- History and memory are stored locally; clearing site data removes them.
- The converter covers length, mass and temperature only.

## Customization

Edit the content in `index.html`, presentation in `styles.css`, and behavior in `script.js`. Add screenshots to `output-images/` when ready.
