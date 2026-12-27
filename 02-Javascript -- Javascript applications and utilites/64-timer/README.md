# ⏳ Ultimate Timer

Countdown + count-up timer with progress ring and laps.

## ✨ Features

- **Timestamp-based** — stays accurate in background tabs and
  restores a *running* timer correctly after reload (finishes
  immediately if it expired while you were away)
- **Progress ring** that turns yellow under 25% and pulses red
  in the last 10 seconds
- Presets (1m–1h incl. 🍅 Pomodoro), custom h/m/s, timer label
- **+1:00** extend button mid-countdown
- **Laps** in count-up mode with split times and
  fastest/slowest highlighting
- 3 WebAudio alarms (beep/chime/alarm) — no mp3 file needed,
  mute, vibration, browser notification, live tab title
- Fullscreen focus mode, keyboard: Space / R / L

## 🚀 Run

Open `index.html`. Keep the folder one level below the repo root so
`../nav.css` and `../nav.js` resolve for previous/next navigation.

## 🛠 Tech

HTML5 · SVG ring · Vanilla JS · WebAudio · Notifications API

## Version History

- 1.0.0: All `<lin>` tags broken (no CSS/fonts), Reset/mode
  change caused infinite recursion, missing alarm.mp3
- 2.0.0: Fixed tags and recursion, ring progress, presets,
  laps, +1 minute, generated alarms, running-state restore

Made with ❤️ by V.Karthik · KarthikCodingSolutions · MIT
