# 🛡️ Ultimate Verification

6-digit OTP verification portal with a simulated inbox.

## ✨ Features

- Simulated inbox card shows the "sent" code (replaces
  debug mode) with copy button and slide-in animation
- Digit boxes: auto-advance, backspace/arrow navigation,
  paste anywhere fills from that box, SMS autofill via
  `autocomplete="one-time-code"`, auto-submit when complete
- Expiry bar drains green → yellow → red over 2 minutes
- Attempt dots: 5 tries, then the code locks and inputs
  disable; shake + vibration on wrong code
- Escalating resend cooldown: 15s → 30s → 60s, with the
  countdown inside the button; old code invalidated on resend
- Switch destination email ⇄ phone, success screen with
  restart, crypto-random codes (leading zeros allowed)
- Backend is two stub functions (`apiGenerateCode`,
  `apiVerifyCode`) ready to swap for real `fetch()` calls

## ⚠️ Production note

In a real app the code must be generated and checked on the
server and never sent to the client. This demo keeps it in
memory only to simulate the flow.

## 🚀 Run

Open `index.html`. Keep the folder one level below the repo root so
`../nav.css` and `../nav.js` resolve for previous/next navigation.

## 🛠 Tech

HTML5 · CSS animations · Vanilla JS · Clipboard API

## Version History

- 1.0.0: No code ever sent (disabled-button guard), paste
  broken, hidden-input event loop, debug code in localStorage
- 2.0.0: Simulated inbox, expiry bar, attempt dots, escalating
  cooldown, lockout, paste-anywhere, success state

Made with ❤️ by V.Karthik · KarthikCodingSolutions · MIT
