# 🔐 Secure Auth Portal

Login, registration, password reset and 2FA — front-end demo
with persistent accounts.

## ✨ Features

- Accounts persist in localStorage (refresh-safe, Remember Me works)
- Salted SHA-256 password hashing via WebCrypto — no plain text
- Demo account seeded: `demo@karthik.dev` / `Demo@1234` (2FA on),
  one-click autofill
- Real 2FA: random 6-digit code (shown in demo box), 2-minute
  expiry with countdown, 3 attempts, resend with 30s cooldown
- Brute-force lockout: 5 failed logins = 30s lock
- Password strength meter + live rule checklist (✓/○)
- Forgot password reset flow (doesn't reveal if email exists)
- Dashboard: avatar, member-since, login count, 2FA on/off toggle
- Session expiry (1 day, or 7 with Remember Me), dark mode,
  keyboard-accessible password toggles

## ⚠️ Disclaimer

Front-end demo only. Real authentication needs a server with
bcrypt/argon2, HTTPS and httpOnly cookies. Never reuse a real
password here.

## 🚀 Run

Open `index.html`. Keep the folder one level below the repo root so
`../nav.css` and `../nav.js` resolve for previous/next navigation.

## 🛠 Tech

HTML5 · CSS variables · Vanilla JS · WebCrypto SHA-256 · localStorage

Made with ❤️ by V.Karthik · KarthikCodingSolutions · MIT
