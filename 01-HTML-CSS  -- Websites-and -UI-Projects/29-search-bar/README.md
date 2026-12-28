# 29 - Smart Search Bar

Live search bar with suggestions, keyboard navigation, recent searches,
and highlighted results. Part of the Building-Projects-A-Day series by V.Karthik.

## Features

- Live filtering as you type (debounced, 160ms) with relevance ranking:
  title prefix > title match > tag > category > description
- Suggestions dropdown with highlighted matches
- Full keyboard support: ↑ / ↓ to navigate, Enter to pick, Esc to close,
  `/` anywhere on the page to focus the search box
- Recent searches saved in localStorage (shown on focus, individually
  removable, clear-all option)
- Category filter chips (All / UI / Forms / API / Tools / Games)
- Matched text highlighted in both suggestions and result cards
- Result count, empty state, clear button, toast feedback
- Dark mode with saved preference, ARIA combobox semantics

## Tech

- HTML, CSS, vanilla JavaScript — no dependencies
- Search data lives in the `ITEMS` array in `script.js`;
  swap it for a `fetch()` call to search a real API

## Usage

Open `index.html` in a browser and start typing — try "clock", "otp" or "game".
Note: the page links `../../nav.css` and `../../nav.js` for series navigation —
remove those two lines if using the project standalone.

## Author

V.Karthik — KarthikCodingSolutions
© 2026 V.Karthik. All Rights Reserved.
