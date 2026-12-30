# Pomodoro Timer

Focus and break cycles with start, pause, reset and session count.

## Features

- Timestamp-based timing, so it stays accurate in background tabs (no `setInterval` drift)
- Auto-starts the next phase with a beep and optional browser notification, no blocking `alert()`
- Long break automatically after every 4 focus sessions, with cycle dots
- Adjustable focus / break / long-break durations
- Skip button (skipping focus does not count as a session)
- Progress bar, break-mode color change, and live countdown in the tab title
- Sessions-today count saved in `localStorage`, auto-resets on a new day
- Upgraded unified UI, responsive layout
- Previous / Next navigation via `../../nav.js` and `../../nav.css`

## Run

Open `index.html` in a browser.

## Structure

60-pomodoro-timer/
├── index.html
├── styles.css
├── script.js
├── README.md
└── output-images/

Project 60 of the 122 Days · 122 Websites Challenge

© 2026 V.Karthik. All Rights Reserved.
