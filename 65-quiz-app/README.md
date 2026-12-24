# 🎨 CSS Quiz Challenge

An interactive quiz that tests your CSS knowledge — now with streaks,
explanations, answer review and a real leaderboard.

## ✨ Features

- 15 questions (added Flexbox, rem, sticky, :hover, CSS variables),
  shuffled every run with a proper Fisher-Yates shuffle
- 20s per question with a shrinking timer bar; timeout reveals the
  answer and moves on instead of ending the quiz
- Streak bonus 🔥 — 3+ correct in a row earns +1 extra point
- Hints cost 1 point, so they are a real decision
- Explanation after every answer, plus a full Review Answers screen
- Leaderboard (top 10, saved in `localStorage`) + personal best score
- Keyboard play: `1`–`4` to answer, `Enter` for next
- Dark mode, confetti on 80%+, ARIA live feedback, responsive

## 🚀 Run

Open `index.html`. Keep the folder one level below the repo root so
`../nav.css` and `../nav.js` resolve for previous/next navigation.

## ✏️ Customize

- Questions: edit the `quizData` array in `script.js`
  (each needs `question`, `options`, `answer`, `hint`, `explain`)
- Time per question / hint cost: `TIME_PER_QUESTION`, `HINT_COST`

## 🛠 Tech

HTML5 · CSS variables + Grid · Vanilla JS · Canvas confetti · localStorage

Made with ❤️ by V.Karthik · KarthikCodingSolutions · MIT
