# 🕐 Dynamic Analog Clock

Smooth-sweep analog clock that is now an actual world clock.

## ✨ Features

- requestAnimationFrame sweep — second hand glides with
  milliseconds (toggle to classic ticking); no backwards spin
  at 59s → 0s
- Generated face: 60 ticks + 12 numerals (toggleable),
  second-hand counterweight tail
- World clock grid: 10 cities with day/night ☀️🌙, weekday
  and GMT offset via `Intl.DateTimeFormat` (DST-correct);
  click a city to put it on the main clock
- 12h/24h toggle, fullscreen clock, live time in the tab title
- 5 themes: Light, Dark, Vibrant, Sunset, Custom — custom
  color pickers apply live and save automatically
- Everything persisted: theme, zone, format, sweep, numerals

## 🚀 Run

Open `index.html`. Keep the folder one level below the repo root so
`../nav.css` and `../nav.js` resolve for previous/next navigation.

## 🛠 Tech

HTML5 · CSS variables · Vanilla JS · Intl API · localStorage

## Version History

- 1.0.0: Dead on load — selectors missing descendant spaces
  tripped its own error check; preview permanently hidden
- 2.0.0: Fixed selectors, smooth sweep, world clock grid,
  working custom themes, Sunset theme

Made with ❤️ by V.Karthik · KarthikCodingSolutions · MIT
