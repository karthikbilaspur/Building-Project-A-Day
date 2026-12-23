# Notes App

Markdown notes with search, pinning, colors, tags, archive, and backup.

## Features

- Add, edit/preview (Markdown), duplicate, archive/restore, delete with Undo
- Title per note, color picker per note, pin important notes to top
- Search, `#tag` filter chips, sort (edited / newest / oldest / A–Z)
- Word + character count and last-edited time per note
- Copy note, download single note as `.md`
- Export all notes to JSON and import them back
- Dark mode, `Ctrl+K` search, `Ctrl+Enter` new note
- Auto-saves to `localStorage`; old string-array notes are auto-migrated
- Shared previous/next navigation via `../nav.css` and `../nav.js`

## Run

Open `index.html`, or serve locally: `python -m http.server 8000`

## Files

- `index.html` — page structure
- `script.js` — notes state, rendering, search, import/export
- `styles.css` — responsive styling with dark mode
- `README.md` — project notes
