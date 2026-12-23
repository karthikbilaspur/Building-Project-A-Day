# Strong Password Generator

Cryptographically secure password, PIN, and passphrase generator. Runs fully client-side.

## Features

- Presets: Strong 16, Max 32, PIN 6, Passphrase, Easy to type
- Length slider + number input (4–128), live regeneration on any change
- Uppercase / lowercase / numbers / symbols, custom symbol set
- Exclude similar (i l 1 o O 0) and ambiguous symbols
- Passphrase mode: word count, separator, capitalize, add number/symbol
- Entropy in bits, strength meter, offline crack-time estimate
- Bulk generate 5 / 10 / 20, copy individually, download as .txt
- Show/hide password, copy with optional 30s clipboard auto-clear
- Masked history with SHA-256 / SHA-512 hash (password itself never stored)
- Dark mode, keyboard shortcuts (Space/G regenerate, C copy)
- Shared previous/next navigation via `../nav.css` and `../nav.js`

## Security notes

- Uses `crypto.getRandomValues()` with rejection sampling (no modulo bias)
- At least one character from each selected type, then secure Fisher-Yates shuffle
- History is a local demo only, use a real password manager to store passwords

## Run

Open `index.html`, or serve locally: `python -m http.server 8000`
(Hashing and clipboard need a secure context: localhost or HTTPS.)

## Files

- `index.html` — page structure
- `script.js` — generation, entropy, history, theme, menu
- `styles.css` — responsive styling with dark mode
- `README.md` — project notes
