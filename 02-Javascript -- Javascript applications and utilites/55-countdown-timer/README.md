# Dynamic Countdown Timer

A countdown timer built with HTML, CSS, and vanilla JavaScript. Set a named deadline, watch it count down, save multiple countdowns, and get a browser notification before time runs out. No frameworks, no build step.

## Features

- Live countdown in days, hours, minutes, and seconds
- Name each countdown, for example "Project deadline" or "Birthday"
- Save multiple countdowns in `localStorage`, sorted by soonest deadline first
- Load or delete any saved countdown, finished ones are marked and struck through
- The next upcoming countdown auto loads when you reopen the page
- Optional browser notification a set number of minutes before the deadline
- Past deadlines are rejected with an inline message instead of an alert
- Stop and reset controls for the active countdown
- Share buttons for Facebook, X, LinkedIn, and WhatsApp that share the actual page URL
- Responsive layout, visible focus states, and reduced motion support

## Project Structure

```text
dynamic-countdown-timer/
├── index.html
├── styles.css
├── script.js
└── README.md
```

## How to Run

1. Clone or download this project.
2. Keep `index.html`, `styles.css`, and `script.js` in the same folder.
3. Open `index.html` in your browser.
4. Enter a name, pick a future date and time, and click **Start New Countdown**.

## How It Works

1. The deadline is stored as an ISO string, so it survives reloads and timezone changes.
2. A timer recalculates the remaining time from the deadline on every tick instead of subtracting one second each time, so it does not drift and stays correct after the tab sleeps.
3. When the remaining time crosses your notification threshold, one notification fires. It will not repeat for the same countdown.
4. Saved countdowns live in `localStorage` under the key `savedCountdowns`.

## Notifications

Tick **Enable Notifications** and set how many minutes before the deadline you want to be alerted. The browser will ask for permission the first time you start a countdown with notifications on.

Notes:

- Notifications only work while the page is open. Closing the tab stops the timer and the alert.
- If permission is denied, the alert is shown as a message on the page instead.
- Some browsers block notifications on pages opened as local files. Serve the folder over `http://localhost` if that happens.

## Timezone Note

`datetime-local` inputs work in your local time, while `toISOString()` is UTC. Converting between them by slicing the ISO string shifts the deadline by your timezone offset. This project converts using `getTimezoneOffset()`, so the time you pick is the time you get back when you load a saved countdown.

## Saved Data Format

```json
[
  {
    "id": "unique-id",
    "name": "Project deadline",
    "deadline": "2026-12-31T06:30:00.000Z",
    "notificationEnabled": true,
    "notificationThreshold": 5
  }
]
```

## Limitations

- One countdown runs in the main display at a time. Saved countdowns do not tick in the list.
- No sound alert.
- Data is stored per browser, so countdowns do not sync across devices.

## Tech Stack

- HTML5
- CSS3
- Vanilla JavaScript

## Future Ideas

- Live remaining time next to every saved countdown
- Sound alert when time is up
- Edit a saved countdown instead of deleting and recreating it
- Dark mode toggle
- Repeat countdowns, for example every week

## Author

V.Karthik

## License

This project is open source and available for learning and personal use.
