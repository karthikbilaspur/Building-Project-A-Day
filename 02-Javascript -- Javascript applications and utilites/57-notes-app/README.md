# Notes App

Create, edit, delete and search notes, saved automatically in localStorage.

## Features

- Title + body per note, with last-edited timestamp
- Pin important notes to the top
- Live search across title and body, with match count
- Edit/delete act by note ID, so search results never modify the wrong note
- Notes rendered safely via DOM APIs, so text like `</textarea>` cannot break the page
- Delete confirmation, empty states, and auto-focus on new notes
- Auto-migrates old plain-string notes and survives corrupted localStorage data
- Upgraded unified UI, responsive layout
- Previous / Next navigation via `../../nav.js` and `../../nav.css`

## Run

Open `index.html` in a browser.

## Structure

57-notes-app/
├── index.html
├── styles.css
├── script.js
├── README.md
└── output-images/

Project 57 of the 122 Days · 122 Websites Challenge

© 2026 V.Karthik. All Rights Reserved.
