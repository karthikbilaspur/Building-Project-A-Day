# Secure Auth Portal

22 Login, registration, password reset, and 2FA demo. Accounts persist in `localStorage` with salted SHA-256 password hashes.

![Preview](output-images/image-1.png)

## Demo Account

- Email: `demo@karthik.dev`
- Password: `Demo@1234`
- 2FA is on, the code is shown on screen in demo mode.

## Features

- Login / Register tabs
- Passwords stored as salt + SHA-256 hash, never plain text
- Password strength meter with live rule checklist
- Show / hide password toggles
- Lockout: 5 failed logins locks the account for 30 seconds
- 2FA: 6-digit code, 2-minute expiry, 3 attempts, resend with 30s cooldown
- Forgot password reset that does not reveal whether an account exists
- Remember me: 7-day session in `localStorage`, otherwise 1-day `sessionStorage`
- Session restored on page load
- Dashboard with avatar, member-since, login count, and 2FA toggle
- Dark mode saved in `localStorage`, defaults to system preference
- Previous / Next navigation and footer via shared `../../nav.js` and `../../nav.css`

## Important

This is a front-end demo. Real authentication needs a server: anyone can read `localStorage`, and the 2FA code is displayed on screen.

`crypto.subtle` requires HTTPS or localhost. It will not work from `file://` in some browsers. Run a local server:

```powershell
python -m http.server 8000
```

Then open `http://localhost:8000`.

## Getting Started

1. Keep `index.html`, `styles.css`, and `script.js` in the same folder.
2. Keep `../../nav.css` and `../../nav.js` in the repo root.
3. Serve over localhost or HTTPS and open the page.

## Tech Stack

- HTML5
- CSS3: custom properties for theming
- Vanilla JavaScript: Web Crypto API, `localStorage`, `sessionStorage`
- Google Fonts: Poppins
- Font Awesome 6.5.2

## Project Structure

```text
22-secure-auth-portal/
├── index.html
├── styles.css
├── script.js
├── README.md
└── output-images/
    └── image-1.png
```

## Author

V.Karthik

Part of the Building a Project a Day challenge.
