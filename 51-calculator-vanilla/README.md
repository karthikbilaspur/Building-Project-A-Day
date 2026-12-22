# Calculator Suite — Vanilla JavaScript

A framework-free rewrite of **51 – My Calculator App**. The original React application contained five tools; this version keeps those tools in a small browser-native project.

## Included calculators

1. **Basic calculator** — addition, subtraction, multiplication, division, parentheses, decimal values, clear and delete. Supports keyboard input, Enter and Escape.
2. **Scientific calculator** — trigonometric functions (`sin`, `cos`, `tan`), logarithms (`log`, `ln`), square root, powers, π, e, parentheses, previous answer, and degree/radian modes.
3. **Unit converter** — length, weight and temperature conversions, including unit swapping.
4. **Tip calculator** — bill amount, adjustable tip percentage, number of people, tip total and per-person amount.
5. **BMI calculator** — height in centimetres, weight in kilograms, BMI value and category.

## Files

```text
51-calculator-vanilla/
├── index.html   # Page structure and calculator controls
├── styles.css   # Layout, theme, responsive styles and states
├── script.js    # Navigation, calculation logic and event handling
└── README.md    # Project documentation
```

## Run locally

No package installation, build tool, framework or compilation is required.

1. Extract the project ZIP.
2. Open `index.html` in a modern browser.
3. For a local development server, you can also run `python -m http.server 8000` from this folder and visit `http://localhost:8000`.

The app has no server-side requirements. Google Fonts are loaded from an external stylesheet; system fonts remain as fallbacks if the network is unavailable.

## Implementation notes

- Uses plain HTML, CSS and modern browser JavaScript; there is no React, JSX, Vite or npm dependency.
- The expression evaluator is a small parser, not `eval()` or the `Function` constructor.
- Unit conversions use base-unit factors; temperature conversions use dedicated formulas.
- Tip amounts use the original project's dollar (`$`) display convention.
- BMI categories follow the thresholds used in the original project. BMI is a screening measure, not a medical diagnosis.

## Scope and known limitations

This is a functional sample migration, not a byte-for-byte visual copy of the React starter. It keeps the original five calculator tools while refreshing the interface and correcting several limitations in the original implementation (for example, basic operator precedence and direct-only unit conversions). The scientific parser supports the functions and operators shown in the interface; it is intentionally not a complete symbolic mathematics engine.
