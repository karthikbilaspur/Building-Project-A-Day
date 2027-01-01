
# 💬 Realtime Chat Room

Project 106 · Multi-tab chat with BroadcastChannel, no server

Open the same page in two tabs and chat between them. Rooms, presence, typing indicators, and history sync, all in vanilla JavaScript.

[HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
[CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
[JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
[BroadcastChannel](https://img.shields.io/badge/BroadcastChannel-FF6F00?style=for-the-badge)
[License](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)

[▶ Live Demo](./) · [🐛 Report Bug](../../issues) · [✨ Request Feature](../../issues)

<!-- Add a screenshot / GIF here: ![Demo](output-images/demo.gif) -->

---

## 📖 About

Part of my Building-Projects-A-Day challenge. Project 105 talked to a server over WebSocket. This project needs no server at all: `BroadcastChannel` lets tabs, windows, and iframes on the same origin message each other directly.

That makes it perfect for learning the shape of a chat protocol, presence, typing, join and leave, history, without setting up a backend. The same message types map almost one to one onto a real WebSocket chat server.

## ✨ Features

| Feature | Details |

|---|---|
| 💬 Multi-tab chat | Every tab on the same origin in the same room sees every message |
| 🏠 Rooms | `#general`, `#random`, `#dev`, `#study`, each its own channel |
| 🟢 Presence | Live member list with coloured avatars and online dots |
| 💓 Heartbeat presence | Peers heartbeat every 3s; silent tabs are pruned after 7s |
| ✍ Typing indicators | One, two, or many people typing, with automatic expiry |
| 🕘 History sync | A newly joined tab requests and receives the last 30 messages |
| 🚪 Join and leave | Leave cleanly and rejoin, or switch rooms |
| 🔔 Unread count | Tab title shows `(3)` while the tab is in the background |
| 😀 Emoji picker | Quick-insert emoji row |
| 🔢 Character count | Live count against the 500 character limit |
| 📋 Export chat | Download the transcript as `.txt` |
| 🧹 Clear locally | Clears your view only, other tabs keep theirs |
| 💾 Remembered identity | Display name and room restored on reload |
| 🛡 XSS safe | All names and messages are HTML-escaped before rendering |
| 🎨 Responsive UI | Bubbles and controls adapt to mobile |

## 🛠 Tech Stack

- HTML5 semantic markup, ARIA live regions
- CSS3 Flexbox, custom properties, responsive
- Vanilla JavaScript BroadcastChannel, `crypto.randomUUID()`, Page Visibility API, `localStorage`

## 📁 Project Structure

```text
106-realtime-chat-room/
├── index.html       # Join panel, member list, messages, composer
├── styles.css       # Panels, bubbles, avatars, member chips
├── script.js        # Channel protocol, presence, typing, history sync
├── output-images/   # Screenshots and output images
└── README.md        # You are here
```

> Also uses shared parent files `../../nav.css` and `../../nav.js` for previous/next project navigation.

## 🚀 Getting Started

```bash
git clone https://github.com/<your-username>/Building-Projects-A-Day.git
cd Building-Projects-A-Day/106-realtime-chat-room
python -m http.server 8000
# visit http://localhost:8000 in TWO tabs
```

> Important: use a local server, not `file://`. BroadcastChannel needs a real origin, and file URLs are treated as opaque origins in several browsers, so tabs will not hear each other.

Then, in each tab: enter a different display name, pick the same room, and click Join room.

## 🎮 Usage

- Join with different names in each tab to see presence and typing work
- Send a few messages, then open a third tab and join: it loads recent history
- Switch one tab to `#dev`: it stops receiving `#general` messages
- Close a tab without leaving: within about 7 seconds it is marked disconnected
- Background a tab and send messages from another: the title shows the unread count

## 🧠 How It Works

Every tab creates a channel named after the room and exchanges small typed messages:

| Type | Meaning |

|---|---|
| `join` | I arrived. Existing tabs reply with `hello` and show a join notice |
| `hello` | I was already here, add me to your member list |
| `heartbeat` | Still alive, sent every 3 seconds |
| `leave` | I am going, remove me |
| `message` | A chat message with sender name and timestamp |
| `typing` | Started or stopped typing |
| `history-request` | New tab asking for recent messages |
| `history` | Reply with up to 30 recent messages, addressed to the requester |

Key details:

1. Identity. Each tab gets a `crypto.randomUUID()`. Messages from your own id are ignored, because BroadcastChannel does not echo to the sender but the guard keeps the logic safe.
2. Presence without a server. Nobody is authoritative, so every tab tracks peers itself. `join` plus `hello` replies build the list, heartbeats keep it fresh, and peers silent for 7 seconds are pruned. That handles crashes and force-closed tabs, which never send `leave`.
3. History sync. A new tab asks for history. Tabs that have messages reply, and the requester only accepts history if it has none yet, which prevents duplicates when several tabs answer.
4. Rooms are just channel names. `advanced-browser-chat-general` and `advanced-browser-chat-dev` never hear each other.

### BroadcastChannel vs WebSocket

|  | BroadcastChannel (106) | WebSocket (105) |

|---|---|---|
| Reach | Tabs in one browser, same origin | Any device, anywhere |
| Server needed | No | Yes |
| Persistence | None, history lives in open tabs | Server can store everything |
| Best for | Syncing tabs, logout everywhere, leader election | Real chat, multiplayer, live data |

## ⚠️ Limitations

- Same browser and same origin only. Different browsers, devices, or people cannot join.
- No persistence. If every tab closes, the history is gone.
- No authentication. Anyone in the tab can pick any display name, including yours.
- History sync is best effort. If the only tab with history is busy or closed mid-request, the new tab starts empty.
- Messages are capped at 500 characters and history at 200 entries per tab.
- Requires a secure context or localhost in some browsers, and a real origin rather than `file://`.

## 🔮 Roadmap

- [x] Multi-tab chat with rooms
- [x] Presence with heartbeat and pruning
- [x] Typing indicators
- [x] History sync for late joiners
- [x] Unread title badge, emoji, export
- [ ] Reactions on messages
- [ ] Reply-to and message editing
- [ ] Direct messages between tabs
- [ ] Persist history in `localStorage` per room
- [ ] WebSocket transport toggle, same UI over a real server

## 🤝 Contributing

Issues and PRs are welcome. Fork, branch, commit, open a PR.

## 📄 License

Distributed under the MIT License.

## 👨‍💻 Author

V. Karthik, built as part of the Building-Projects-A-Day challenge.

⭐ Star the repo if this helped you · [⬅ 105 · WebSocket Studio](../105-websocket-studio/) · [Next Project ➡](../)
