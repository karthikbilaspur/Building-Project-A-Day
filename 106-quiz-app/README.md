
# 🧠 Quiz App — HTML Quiz

A quiz app with 31 HTML questions across Easy, Middle, and Hard levels, shuffled answers, a per-question timer, and a full answer review. Built with HTML, CSS, and Vanilla JavaScript.

## ✨ Features

- 3 Levels + All - Easy (10), Middle (10), Hard (11), or all 31 questions
- Shuffled Questions & Answers - Different order every run
  > The original data had `correctAnswer: 0` for every question, so always
  > clicking the first option scored 100%. Shuffling fixes that.
- 60-Second Timer per question, with low-time warning and auto-timeout
- Instant Feedback - Correct turns green, wrong turns red, answers lock
- Progress Bar + Live Score
- Result Screen - Percentage, grade message, play again / change level
- Answer Review - Every question with your answer vs. the correct one
- Best Score saved per level in `localStorage`
- Keyboard Support - `1–4` or `A–D` to answer, `Enter` for next
- Project Navigation - Previous / Next linking via shared `../nav.js` and `../nav.css`

## 🛠️ Tech Stack

- HTML5
- CSS3 (Grid, Flexbox, Responsive)
- JavaScript (Vanilla JS, Fisher–Yates shuffle, localStorage)
- Google Fonts (Montserrat)

## 📁 Project Structure

quiz-app/
├── index.html    # Start / quiz / result screens
├── styles.css    # Level cards, answer states, review list
├── script.js     # Question bank, timer, scoring, review
└── README.md     # Project documentation

> Also uses shared parent files `../nav.css` and `../nav.js` for previous/next project navigation.
>
> Questions are embedded in `script.js` instead of `easy.json` / `middle.json` /
> `hard.json`, because `fetch()` of local JSON fails when opening `index.html`
> directly from disk (`file://` CORS). Embedded = works everywhere, no server needed.

## 🚀 Installation

1. Clone the repository
2. Open `index.html` in your browser, or use VS Code Live Server

## 🎮 Usage

- Pick a level to start
- Click an answer (or press `1–4` / `A–D`) — it locks immediately
- Click Next (or press `Enter`) to continue
- Finish to see your score and review every answer

## ❓ Adding Questions

Add entries to `QUESTION_BANK` in `script.js`. Format is
`[question, correctAnswer, wrong1, wrong2, wrong3]` — position doesn't
matter, answers get shuffled:

```javascript
["What does HTML stand for?",
 "HyperText Markup Language", "HighText Machine Language",
 "Hyperlink Text Mode Language", "Home Tool Markup Language"]
````

## 🔮 Future Improvements

- [ ] CSS and JavaScript question packs
- [ ] Speed bonus points for fast answers
- [ ] Lifelines (50:50, skip)
- [ ] Explanation text per question
- [ ] Sound effects

## 📄 License

MIT License

## 👨‍💻 Author

V. Karthik — Built as part of the 135 challenge.
