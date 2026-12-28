# HTML Form

Project 14 from my Building a Project a Day challenge.

Login, register, and password-reset form interface in one tabbed panel. Front-end demo only, no credentials are sent or saved.

![Preview](output-images/image-1.png)

## Features

- 3 modes: Login, Register, Reset
- Fields change per mode: name only on Register, no password on Reset
- Show / Hide password toggle
- Correct autocomplete values: `current-password` for login, `new-password` for register
- Validation: valid email, name required on register, password minimum 8 characters
- Error message focuses the invalid field
- Success message explains what a real backend would do
- Dark theme, responsive layout
- Previous / Next navigation and footer via shared `../../nav.js` and `../../nav.css`

## How It Works

One form is reused for all three modes. A config object holds the heading and button text per mode:

```js
const config = {
  login: ['Welcome back', 'Sign in'],
  register: ['Create an account', 'Create account'],
  reset: ['Reset your password', 'Send reset instructions']
};

function setMode(nextMode) {
  mode = nextMode;
  title.textContent = config[mode][0];
  submitBtn.textContent = config[mode][1];
  nameWrap.hidden = mode !== 'register';
  passwordWrap.hidden = mode === 'reset';
}
```

## Getting Started

1. Keep `index.html`, `styles.css`, and `script.js` in the same folder.
2. Keep `../../nav.css` and `../../nav.js` in the repo root.
3. Open `index.html` in your browser.

## Tech Stack

- HTML5: form validation, autocomplete
- CSS3
- Vanilla JavaScript

## Project Structure

```text
14-html-form/
├── index.html
├── styles.css
├── script.js
├── README.md
└── output-images/
    └── image-1.png
```

## Author

V.Karthik
