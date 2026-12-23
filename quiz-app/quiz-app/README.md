# Quiz App

Timed multiple-choice quiz. Questions live in `json/` — one file per topic
(html, css, javascript, python, java, php), 30 questions each
(10 easy, 10 medium, 10 hard), loaded with `fetch()` when you press Start.

## Run it
`fetch()` does not work from `file://`, so serve the folder:

    python -m http.server 8000

then open http://localhost:8000 — or just deploy (GitHub Pages works).

## Adding questions
Append objects to any `json/<topic>.json`:

    { "id": "html-31", "difficulty": "easy", "question": "...",
      "options": ["correct", "wrong", "wrong", "wrong"],
      "answer": "correct", "hint": "..." }

`answer` must match one option exactly. Options are shuffled at runtime,
so putting the correct one first in the file is fine.
