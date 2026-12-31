# Multi Utility — Everyday Tools

A collection of practical browser-based utilities in a single responsive interface. The application combines unit and timestamp conversion, text helpers, simple generators, a live Unix timestamp, and locally stored activity history.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat&logo=javascript&logoColor=black)

## Features

### Unit Converter

Convert between the following units:

- Kilometres and miles
- Kilograms and pounds
- Celsius and Fahrenheit
- Megabytes and gigabytes

### Timestamp Converter

- Convert Unix timestamps supplied in seconds or milliseconds into a readable date and ISO timestamp.
- Convert a selected date and time into Unix seconds and milliseconds.

### Live Timestamp

- Display the current Unix timestamp.
- Update the value every second.
- Copy the current timestamp using the copy control.

### Text Tools

- Count words and characters.
- Convert text to uppercase.
- Convert text to lowercase.
- Convert text to title case.

### Generators

- Generate passwords with a configurable length (bounded by the interface).
- Use `crypto.getRandomValues` for password character selection.
- Generate a random positive integer up to a chosen maximum.

### Local History & Languages

- Save tool results with timestamps in browser `localStorage`.
- Keep password entries masked in history rather than storing the generated password.
- Clear the saved history from the interface.
- Select English, Hindi, Kannada, or Marathi; the language preference is remembered locally.

## Technology

- HTML5 and CSS3
- Vanilla JavaScript
- Web Crypto API (`crypto.getRandomValues`)
- Browser `localStorage`, Clipboard API, and Date APIs

The application works offline and does not require an API key, framework, package installation, or build process.

## Getting Started

1. Open the `77-multi-utility` directory.
2. Open `index.html` in a modern browser, or start a local server:

```bash
python -m http.server 8000
```

3.Visit [http://localhost:8000](http://localhost:8000).
4.Choose a utility, provide the required input, and use its action button.

## Project Structure

```text
77-multi-utility/
├── index.html
├── styles.css
├── script.js
└── README.md
```

When run within the full parent repository, the project also references shared navigation files at `../../nav.css` and `../../nav.js`.

## Privacy & Storage

- Utility calculations and text transformations run in the browser.
- The selected language is stored under `util-lang`.
- The latest 30 history entries are stored under `util-history`.
- Passwords are not written to history; history records a masked placeholder.
- The project does not upload utility inputs or history to a server.

## License

MIT License. See the repository's license file for the full license text.

Project 77 of the *122 Days · 122 Websites Challenge*.

© 2026 V.Karthik.
