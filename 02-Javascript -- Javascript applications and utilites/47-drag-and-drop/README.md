
# 🗂️ Drag and Drop

Project 47 · 100 Days · 100 Websites

A drag-and-drop kanban board — move tasks between To Do, In Progress and Done.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![No Dependencies](https://img.shields.io/badge/Dependencies-None-success?style=for-the-badge)

[⬅ Previous Project](../46-custom-range/index.html) · [Next Project ➡](../48-drawing-app/index.html)

</div>

---

## 📖 Overview

A drag-and-drop kanban board — move tasks between To Do, In Progress and Done. No frameworks, no build step.

## ✨ Features

| Feature | Description |
| --- | --- |
| 🗂️ Kanban Board | Three columns: To Do, In Progress, Done |
| 🖱️ Drag & Drop | Drag cards between columns and reorder within a column |
| ➕ Add Tasks | Custom text with low / medium / high priority |
| ✏️ Edit & Delete | Inline actions on every card |
| 🔍 Search | Live filter across all columns |
| 📊 Progress Stats | Done count and completion percentage |
| 🎲 Sample Tasks | One-click random task |
| ⌨️ Keyboard Support | ← → moves a focused card, N focuses new task |
| 💾 Persistence | Board saved in `localStorage` |
| 📱 Responsive | Columns stack on mobile |

## 🚀 Getting Started

Open `index.html`, or serve locally with `npx serve .`

> Links to `../../nav.css` and `../../nav.js` for previous/next navigation.
> Works standalone without them — only the nav bar will be missing.

## 🗂️ Project Structure

```text
47-drag-and-drop/
├── index.html
├── styles.css
├── script.js
└── README.md
```

## 🧠 How It Works

- HTML5 Drag and Drop API — `dragstart` stores the card id, `dragover` highlights the column, `drop` moves/reorders in the `tasks` array.
- Single source of truth — `render()` rebuilds the board from `tasks` and saves it.
- Keyboard alternative — arrow keys move cards for users who cannot drag.

## 🔧 Improvements Carried Forward

- ✅ History/state saves on committed actions, not every input — no spam
- ✅ Copy buttons actually copy and don't trigger other actions
- ✅ Keyboard guard includes `button` — no double-trigger
- ✅ Stored state validated before use — corrupted data falls back safely
- ✅ `prefers-reduced-motion` respected, `word-break` on code
- ✅ No hardcoded footer — injected once by `nav.js`

## 🛠️ Built With

- HTML5 — semantic markup
- CSS3 — custom properties, responsive grid
- Vanilla JavaScript — no libraries

## 🔮 Future Ideas

- [ ] Touch drag support (pointer events)
- [ ] Due dates and labels
- [ ] Multiple boards
- [ ] Undo delete

---

Project 47 of the 122 Days ·

© 2026 V.Karthik. All Rights Reserved.

</div>
