# ⏳ Karthik's Advanced Countdown Timer

Upgraded version with presets, progress bar, shareable links, and confetti.

## ✨ What's new in v2

- **Event name** field, shown in status + saved
- **Presets**: +10 min / +1 hour / +1 day / +7 days / New Year
- **Progress bar** + live tab title (`02d 04:12:33 — Countdown`)
- **Real pause/resume** (old version hid the timer and lost your place)
- **Share link**: `?to=ISO_DATE&name=Launch` — copied to clipboard
- **Confetti + beep** on finish (sound toggleable)
- **Keyboard**: `Space` start/pause, `R` reset, `T` theme
- **Persistence**: deadline, name, theme and settings survive reload
- Fixed `getLighterDarkerColor` crash (`p` used before defined), settings message shown as error, and custom background permanently breaking dark mode — plus a **Clear Saved** button

## 🚀 Run

Open `index.html`. Keep it one level below your repo root so `../nav.css` and `../nav.js` resolve.

## 🛠 Tech

HTML5 · CSS variables + dark mode · Vanilla JS · localStorage · Canvas confetti · Web Audio

Made with ❤️ by V.Karthik · KarthikCodingSolutions · MIT
