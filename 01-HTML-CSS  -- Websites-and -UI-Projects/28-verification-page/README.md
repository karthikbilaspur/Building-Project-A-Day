# 28 Ultimate Verification

OTP verification portal with expiry countdown, attempt limits, and resend cooldown.
Part of the Building-Projects-A-Day series by V.Karthik.

## Features

- 6-digit code inputs with auto-advance, backspace/arrow navigation, paste-to-fill,
  and SMS autofill support (`autocomplete="one-time-code"`)
- Auto-submit when all 6 digits are entered
- 2-minute code expiry with animated countdown bar (green → yellow → red)
- 5 attempts max, then the code locks; attempt dots show remaining tries
- Resend cooldown that escalates: 15s → 30s → 60s
- Switch destination between email and phone
- Simulated inbox panel showing the "sent" code, with copy-to-clipboard
- Shake animation + vibration on wrong code, success state with restart
- Accessible: ARIA labels per digit, live-region feedback, reduced-motion support

## How it works

The backend is simulated in `script.js` — `apiGenerateCode()` and
`apiVerifyCode()` stand in for real API calls. Codes are generated with
`crypto.getRandomValues()` (rejection sampling to avoid modulo bias).
In production, the code must be generated and checked server-side only;
it should never reach the client like it does in this demo's simulated inbox.

## Tech

- HTML, CSS, vanilla JavaScript — no dependencies

## Usage

Open `index.html` in a browser. A code is "sent" automatically and appears
in the simulated inbox panel.
Note: the page links `../../nav.css` and `../../nav.js` for series navigation —
remove those two lines if using the project standalone.

## Author

V.Karthik — KarthikCodingSolutions
© 2026 V.Karthik. All Rights Reserved.
