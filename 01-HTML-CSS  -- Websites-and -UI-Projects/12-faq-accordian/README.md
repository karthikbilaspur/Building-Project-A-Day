# FAQ Accordion

A frequently asked questions accordion made from the Expanding Cards project. Click a question to expand its answer, only one answer stays open at a time.

![Preview](output-images/image-1.png)

## Features

- 5 questions, one answer open at a time
- Clicking the open question closes it
- Smooth height animation with no fixed pixel heights
- Plus icon rotates into a close icon on the open question
- First question open by default
- Keyboard support: Tab, Enter/Space, Arrow Up/Down
- Accessible: `aria-expanded`, `aria-controls`, labelled answer regions
- Responsive layout for mobile
- Reduced-motion support
- Previous / Next navigation and footer via shared `../../nav.js` and `../../nav.css`

## How It Works

Same idea as expanding cards: one `.active` class controls everything. The answer animates using the grid rows trick:

```css
.faq-answer {
  display: grid;
  grid-template-rows: 0fr;
  transition: grid-template-rows 0.4s ease;
}

.faq.active .faq-answer {
  grid-template-rows: 1fr;
}

.faq-answer-inner {
  overflow: hidden;
}
```

```js
question.addEventListener('click', () => {
  const faq = question.closest('.faq');
  const wasActive = faq.classList.contains('active');

  faqs.forEach(closeFaq);

  if (!wasActive) {
    openFaq(faq);
  }
});
```

## Getting Started

1. Keep `index.html`, `styles.css`, and `script.js` in the same folder.
2. Keep `../../nav.css` and `../../nav.js` in the repo root.
3. Open `index.html` in your browser.

To add a question, copy one `.faq` block in `index.html` and give it the next numbers, for example `question-6` and `answer-6`. No JavaScript change needed.

## Tech Stack

- HTML5
- CSS3: Grid animation, transitions, media queries
- Vanilla JavaScript

## Project Structure

```text
faq-accordion/
├── index.html
├── styles.css
├── script.js
├── README.md
└── output-images/
    └── image-1.png
```

## Author

V.Karthik

Part of the Building a Project a Day challenge.
