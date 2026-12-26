# ✅ DoitNow — Todo List App

A todo list app with priorities, completion tracking, filters, per-user lists, and local storage persistence. Built with HTML, CSS, and Vanilla JavaScript.

## ✨ Features

- Create, edit (inline, no popups), and delete todo items
- Mark tasks done with a checkbox — strikethrough + progress bar
- Priorities - Low / Medium / High badges
- Filters - All / Active / Done
- Sort A–Z, Clear Done, Clear All (with confirmation)
- Emoji-safe storage - Unicode tasks like "Buy milk 🥛" save correctly
- XSS-safe rendering - Task text is escaped before display
- Per-user lists - Guest and logged-in user have separate lists
- Login modal with demo account, session remembered across refreshes
- Local storage persistence, base64-encoded
- Project Navigation - Previous / Next linking via shared `../nav.js` and `../nav.css`

## 🛠️ Tech Stack

- HTML5
- CSS3 (Flexbox, Responsive)
- JavaScript (Vanilla JS, localStorage, Event Delegation)
- Google Fonts (Montserrat)
- Font Awesome 6.2.1 (CDN)

## 📁 Project Structure

doitnow/
├── index.html # Header, todo section, login modal
├── styles.css # Task list, badges, filters, modal
├── script.js # CRUD, filters, auth, storage encoding
└── README.md # Project documentation

> Also uses shared parent files `../nav.css` and `../nav.js` for previous/next project navigation.

## 🚀 Installation

1. Clone the repository
2. Open `index.html` in your browser, or use VS Code Live Server

## 🎮 Usage

- Type a task, pick a priority, click Add Todo (or press Enter)
- Tick the checkbox to complete a task
- Edit turns the task into an input — Enter saves, Esc cancels
- Use All / Active / Done to filter
- Click Login for the demo account:
- Username: `admin`
- Password: `password`

## ⚠️ Security Notes (Honest Version)

- `btoa`/`atob` is base64 encoding, not encryption — anyone can decode it in seconds. It only keeps data from being plainly readable.
- The demo password is hardcoded in `script.js` and visible to anyone. This is fine for a learning project, never for a real app.
- Real authentication needs a backend that hashes passwords (e.g. bcrypt) and issues sessions/tokens.

## 💾 Storage Format

Tasks are stored per user under keys like `todoList-guest` and `todoList-admin`:

```javascript
// Unicode-safe encoding
btoa(encodeURIComponent(JSON.stringify(todoList)))
📄 License
MIT License

🙏 Acknowledgments
Inspired by the TodoMVC project.

👨‍💻 Author
V. Karthik — Built as part of the 134 Days challenge
