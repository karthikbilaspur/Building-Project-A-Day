# Knowledge Quiz

A vanilla JavaScript quiz app using the original HTML, CSS, JavaScript,
Python, Java and PHP question banks. Includes topic selection, timed
questions, hints, scoring and theme toggle.

## Features

- 6 topics, 30 questions each: 10 easy, 10 medium, 10 hard
- Per-question timer by difficulty (20s / 40s / 60s)
- Points by difficulty (2 / 3 / 5), shown before you answer
- 5 hints per run, one per question
- Instant correct/wrong feedback, timer stops on answering
- Questions and answer options shuffled every run
- End-of-quiz review of missed and timed-out questions
- Best score saved per topic
- Light/dark theme, saved and defaults to system preference

## Run

Open `index.html` in a modern browser, or serve the folder:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Files

- `index.html` — page structure
- `script.js` — question banks (base64-encoded) and quiz logic
- `styles.css` — styling
- `README.md` — project notes

The question banks are bundled into `script.js`, so no build step or
JSON fetch is required. This project also loads shared navigation from
`../nav.css` and `../nav.js`; remove those two lines to run standalone.

Other fixes: options weren't shuffled (correct answer sat in bank position every time), hint button could drain all 5 hints on one question, no correct/wrong feedback at all, timer kept running after answering, biased `sort(() => Math.random() - .5)` shuffle.

Want the full `script.js` with the BANK line included as a downloadable file, since pasting that base64 back is painful?
