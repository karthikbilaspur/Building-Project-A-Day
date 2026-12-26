# 📔 Mood Journal

A private mood journal with an emoji mood picker, intensity tracking, streaks, a 28-day mood heatmap, and Chart.js stats. Built with HTML, CSS, and Vanilla JavaScript.

## ✨ Features

- -Emoji Mood Picker- - Happy, Calm, Neutral, Tired, Sad, Angry
- -Intensity Slider- - Rate each mood 1–10, shown as dots on entries
- -🔥 Streak Counter- - Consecutive journaling days
- -28-Day Heatmap- - Your month at a glance, one emoji per day
- -Mood Chart- - Chart.js bar chart that updates in place
  (the original recreated the chart every save and crashed)
- -Stats + Insight- - Counts per mood, dominant mood, % positive entries
- -Tag Correlation Insight- - "You're happiest on #family days" —
  tags ranked by intensity-weighted mood score (min. 2 uses per tag)
- -Search & Filters- - Filter by mood, search text/tags, click a tag to search it
- -Tag Suggestions- - Reuse your own previous tags in one tap
- -Persistent & Private- - Everything in `localStorage`, nothing leaves your browser
- -Sample Week- - One click loads demo entries to explore the visuals
- -Project Navigation- - Previous / Next linking via shared `../nav.js` and `../nav.css`

## 🛠️ Tech Stack

- HTML5
- CSS3 (Grid, Flexbox, responsive)
- JavaScript (Vanilla JS, localStorage, derived stats)
- [Chart.js 4](https://www.chartjs.org/)
- Google Fonts (Montserrat)

## 📁 Project Structure

mood-journal/
├── index.html # Entry form, stats, heatmap, chart, entry list
├── styles.css # Mood picker, heatmap, entry cards
├── script.js # Entries, streak, heatmap, chart, filters
└── README.md # Project documentation

> Also uses shared parent files `../nav.css` and `../nav.js` for previous/next project navigation.

## 🚀 Installation

1. Clone the repository
2. Open `index.html` in your browser, or use VS Code -Live Server-

## 🎮 Usage

- Pick a mood emoji, set intensity, write your entry, add tags, save
- Watch your streak, heatmap and chart update instantly
- Filter entries by mood or search by tag like `work`
- Delete individual entries, or load the sample week to preview

## 📊 How Stats Work

Counts are -derived from entries- every render instead of kept in separate
counter variables — the original counters desynced whenever an entry was
deleted. One source of truth, no drift.

## 🔮 Future Improvements

- [x] Mood vs. tag correlation ("you're happiest on #family days")
- [ ] Monthly trend line chart
- [ ] Daily reminder notification
- [ ] Export journal as PDF/text
- [ ] PIN lock for privacy

## 📄 License

MIT License

## 👨‍💻 Author

-V. Karthik- — Built as part of the 135 websites challenge
