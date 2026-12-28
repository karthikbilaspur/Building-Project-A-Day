# Customer Feedback

Project 13 from my Building a Project a Day challenge.

Pick a satisfaction rating, add an optional comment, and send feedback.

![Preview](output-images/image-1.png)

## Features

- 3 rating options: Unhappy, Okay, Happy
- Only one rating selected at a time, with `aria-pressed` state
- Optional comment, maximum 500 characters
- Send button stays disabled until a rating is chosen
- Feedback saved to `localStorage` with rating, comment, and timestamp
- Success message after sending
- Send another button resets the form
- Dark theme with responsive layout, ratings stack on mobile
- Previous / Next navigation and footer via shared `../../nav.js` and `../../nav.css`

## How It Works

Clicking a rating stores it and enables the send button:

```js
options.forEach((button) => {
  button.addEventListener('click', () => {
    selected = button.dataset.rating;

    options.forEach((option) => {
      const isActive = option === button;
      option.classList.toggle('selected', isActive);
      option.setAttribute('aria-pressed', String(isActive));
    });

    submitBtn.disabled = false;
  });
});
```

Submitted feedback is appended to an array in `localStorage` under the key `customer-feedback`.

## Getting Started

1. Keep `index.html`, `styles.css`, and `script.js` in the same folder.
2. Keep `../../nav.css` and `../../nav.js` in the repo root.
3. Open `index.html` in your browser.

## Tech Stack

- HTML5
- CSS3: Grid, custom properties, media queries
- Vanilla JavaScript: `localStorage`

## Project Structure

```text
32-customer-feedback/
├── index.html
├── styles.css
├── script.js
├── README.md
└── output-images/
    └── image-1.png
```

## Author

V.Karthik
