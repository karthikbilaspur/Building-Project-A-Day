# Event KeyCodes

Press any key to see its `key`, `code`, legacy `keyCode`, location
(Standard / Left / Right / Numpad) and active modifiers.

Features: filter, sort by name / code / key code (asc → desc → default),
remove single cards, clear, copy visible keys, stats, saved dark/light theme.

## Structure

```text

event-keycodes/
  index.html
  styles.css
  script.js
  README.md
```

No images needed for this project.

## Project navigation

`index.html` includes, like the other projects:

- `<link rel="stylesheet" href="../nav.css">`
- `<body data-project="event-keycodes">`
- `<script src="../nav.js"></script>` before `script.js`

Change `data-project` to your exact folder name in nav.js PROJECTS
(e.g. `11-event-keycodes`) if it differs, otherwise prev/next will not match.

## Notes

- Typing in the filter box does not record keys.
- Holding a key down records it once (`event.repeat` is ignored).
- Copy uses the Clipboard API, which needs HTTPS or localhost.
- `keyCode` is deprecated in browsers but shown here because that is the point of the project; prefer `key` / `code` in real code.
