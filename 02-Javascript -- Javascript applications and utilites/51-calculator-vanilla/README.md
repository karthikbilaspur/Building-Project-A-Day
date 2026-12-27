# Calculator Suite — Vanilla JavaScript

A framework-free rewrite of 51 – My Calculator App. The original React application contained five tools; this version keeps those tools in a small browser-native project.

Included calculators
Basic calculator — addition, subtraction, multiplication, division, parentheses, decimal values, clear and delete. Supports keyboard input, Enter and Escape.
Scientific calculator — trigonometric functions (sin, cos, tan), logarithms (log, ln), square root, powers, π, e, parentheses, previous answer, and degree/radian modes.
Unit converter — length, weight and temperature conversions, including unit swapping.
Tip calculator — bill amount, adjustable tip percentage, number of people, tip total and per-person amount.
BMI calculator — height in centimetres, weight in kilograms, BMI value and category.
Files

calculator-suite/
├── index.html   # Page structure and calculator controls
├── styles.css   # Layout, theme, responsive styles and states
├── script.js    # Navigation, calculation logic and event handling
└── README.md    # Project documentation
Run locally
No package installation, build tool, framework or compilation is required.

Extract the project ZIP.
Open index.html in a modern browser.
For a local development server, you can also run python -m http.server 8000 from this folder and visit [http://localhost:8000](http://localhost:8000).
The app has no server-side requirements. Google Fonts are loaded from an external stylesheet; system fonts remain as fallbacks if the network is unavailable.

This project also loads shared navigation files from the parent folder (../nav.css and ../nav.js). Remove those two lines from index.html if you run it standalone.

Implementation notes
Uses plain HTML, CSS and modern browser JavaScript; there is no React, JSX, Vite or npm dependency.
The expression evaluator is a small parser, not eval() or the Function constructor.
Supports implicit multiplication, e.g. 2(3+4), 2pi, (2)(3).
Unit conversions use base-unit factors; temperature conversions use dedicated formulas.
Tip amounts use the original project's dollar ($) display convention.
BMI categories follow the thresholds used in the original project. BMI is a screening measure, not a medical diagnosis.
