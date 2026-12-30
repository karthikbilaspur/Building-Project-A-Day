# Password Generator

Generate strong passwords with length and character options, plus strength meter and copy.

## Features

- Cryptographically secure randomness via `crypto.getRandomValues` (not `Math.random`), with no modulo bias
- Guarantees at least one character from every selected type, then securely shuffles
- Length slider from 6 to 64, regenerates live on any option change
- Uppercase, lowercase, numbers, symbols, plus "exclude ambiguous" (l, 1, I, O, 0)
- Strength meter based on real entropy in bits, not length alone
- Copy with "Copied ✓" feedback and a fallback for non-secure contexts
- Inline error instead of `alert()` when nothing is selected
- Upgraded unified UI, responsive layout
- Previous / Next navigation via `../../nav.js` and `../../nav.css`

## Run

Open `index.html` in a browser.

## Structure

59-password-generator/
├── index.html
├── styles.css
├── script.js
├── README.md
└── output-images/

Project 59 of the 122 Days · 122 Websites Challenge

© 2026 V.Karthik. All Rights Reserved.
