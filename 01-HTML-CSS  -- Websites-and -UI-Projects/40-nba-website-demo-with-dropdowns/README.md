# 40 · Demo NBA Website with Dropdowns

A demo NBA website built around dropdown controls — season, conference, division, team, stat category, player comparison, position filter and game day.

> Vanilla Web Project · 40 — part of the Building-Projects-A-Day / 100 Day 100 Websites challenge.

## ✨ Features

## 🎛️ Dropdowns (main feature)

- Season dropdown — 2026–27, 2025–26, 2024–25
- Conference dropdown — All, Eastern, Western
- Division dropdown — updates automatically based on the selected conference
- Sort dropdown — Most Wins, Win %, Points Per Game, Best Defense, Name A–Z
- Stat Leader dropdown — Points, Rebounds, Assists, Steals or Blocks per game
- Team dropdown — select any team to view its full profile
- Player 1 / Player 2 dropdowns — side-by-side player comparison
- Position dropdown — Guard, Forward or Center; player dropdowns update automatically
- Game Day dropdown — Today, Yesterday or Tomorrow demo results

## 🏀 Content

- 18 demo teams across both conferences and all 6 divisions
- Team standings with record, win %, PPG and opponent PPG
- Selected team profile with arena, star player and point difference
- ⭐ Favourite teams with favourites-only filter
- Top 5 stat leaders for the selected category
- Player comparison table with the better stat highlighted in green
- Demo game results with winners and upcoming game times
- Live team search
- Favourite teams and selected team saved in `localStorage`
- Responsive dark UI: 3 columns on desktop, 2 on tablet, 1 on mobile
- Previous / Next navigation using shared `nav.css` and `nav.js`

## 🛠️ Technologies Used

- HTML5
- CSS3 — CSS variables, Grid, Flexbox, media queries
- Vanilla JavaScript
- `localStorage`

## 📂 Project Structure

```text
40-demo-nba-website/
├── index.html
├── styles.css
├── script.js
└── README.md

🚀 How to Run
Keep index.html, styles.css and script.js in the same folder.
Open index.html in your browser.
No build step, server or installation is required.

🏀 How to Use
Pick a conference, then watch the division dropdown update.
Sort teams by wins, win % or defense.
Select a team from the team dropdown or click any team card.
Change the stat dropdown to see different league leaders.
Choose two players to compare them side-by-side.
Switch the game day dropdown to see other demo results.
💾 Local Storage
Key
Stores
40:favourites

Favourite team IDs
40:selectedTeam

Last selected team
⚠️ Note
This is an unofficial fan-made demo project. Team records, player stats and game scores are invented demo data and are not real or live NBA data.

👨‍💻 Author
V.Karthik — KarthikCodingSolutions

© 2026 V.Karthik. All Rights Reserved.
