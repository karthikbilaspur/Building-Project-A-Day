# 🎨 Collaborative Whiteboard

Project 109 · Live cursors and shared drawing across tabs

Open the page in two tabs and draw together: presence, named cursors, tools, undo, and board sync for late joiners. No server, no frameworks, no build step.

[HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
[CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
[JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
[BroadcastChannel](https://img.shields.io/badge/BroadcastChannel-FF6F00?style=for-the-badge)
[Canvas](https://img.shields.io/badge/Canvas-E34F26?style=for-the-badge)
[License](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)

[▶ Live Demo](./index.html) · [🐛 Report Bug](../../issues) · [✨ Request Feature](../../issues)

<!-- Add a screenshot / GIF here: ![Demo](output-images/demo.gif) -->

</div>

---

## 📖 About

Part of my Building-Projects-A-Day challenge. Project 106 used `BroadcastChannel` for chat. This project uses the same channel for something harder: shared state. Cursors move continuously, strokes stream while you draw, and a tab that joins late has to catch up with everything already on the board.

The key design choice: the board is a list of strokes, not a pile of pixels. That one decision makes resize, undo, erasing, and late-joiner sync all simple.

## ✨ Features

| Feature | Details |

|---|---|
| 🖱 Live cursors | Named, coloured cursors for every other tab |
| 🟢 Presence | Participant count and names, heartbeat pruning for closed tabs |
| 🏠 Rooms | `general`, `design`, and `notes`, each its own channel |
| ✏️ Tools | Pen, line, rectangle, circle, eraser |
| 🎨 Colour and size | Colour picker and brush size slider, both remembered |
| 🕘 Board sync | A late-joining tab receives all existing strokes |
| ↩ Undo mine | Removes your last stroke only, synced to everyone |
| 🧹 Clear board | Clears for everyone, with confirmation |
| 📐 Resolution independent | Coordinates normalised to 0–1, so different window sizes align |
| 🖥 HiDPI canvas | Scaled by `devicePixelRatio`, redrawn cleanly on resize |
| 👆 Touch support | Pointer events with capture, works with mouse, touch, and pen |
| 💾 Download JPG | Exports the board flattened onto its background |
| ⚡ Throttled cursors | Cursor broadcasts capped at one per animation frame |
| 🎨 Responsive UI | Controls wrap, board height adapts on mobile |

## 🛠 Tech Stack

- HTML5 Canvas, Pointer Events
- CSS3 Grid background, Flexbox, custom properties, responsive
- Vanilla JavaScript BroadcastChannel, stroke model, `requestAnimationFrame`, `localStorage`

## 📁 Project Structure

```text
109-collaborative-whiteboard/
├── index.html       # Controls, toolbar, shared canvas stage
├── styles.css       # Panels, stage grid, remote cursors
├── script.js        # Stroke model, sync protocol, presence, tools
├── output-images/   # Screenshots and output images
└── README.md        # You are here
```

> Also uses shared parent files `../../nav.css` and `../../nav.js` for previous/next project navigation.

## 🚀 Getting Started

```bash
git clone https://github.com/<your-username>/Building-Projects-A-Day.git
cd Building-Projects-A-Day/109-collaborative-whiteboard
python -m http.server 8000
# visit http://localhost:8000 in TWO tabs
```

> Important: use a local server, not `file://`. BroadcastChannel needs a real origin, and file URLs are treated as opaque origins in several browsers, so tabs will not hear each other.

Give each tab a different name and colour, then draw.

## 🎮 Usage

- Draw in one tab, watch it appear live in the other, with your cursor and name
- Draw a few strokes, then open a third tab: the board syncs to it
- Resize one tab much smaller: drawings still line up
- Try line, rect, and circle, they preview while you drag
- Undo mine removes only your strokes, not other people's
- Switch room in one tab: it leaves the shared board behind
- Close a tab: its cursor and presence entry disappear within about 7 seconds

## 🧠 How It Works

### The stroke model

A stroke is plain data:

```js
{ id, author, tool, color, size, points: [{ x, y }, ...] }
```

The canvas is rendered by replaying every stroke in order. That means:

- Resize is just a redraw at the new size, no pixel stretching or data loss
- Undo is removing one stroke from the list
- Late joiner sync is sending the list
- Eraser is a stroke drawn with `destination-out`, so it replays correctly too

### Normalised coordinates

Points are stored as fractions of the board, `0` to `1`, not pixels. A tab at 1400px wide and a tab at 700px wide multiply by their own size and land in the same relative place.

### Protocol

| Type | Meaning |

|---|---|
| `hello` / `hello-ack` | Announce arrival, existing tabs reply |
| `heartbeat` | Still here, every 3 seconds |
| `leave` | Tab closing, remove cursor and presence |
| `move` | Cursor position, throttled to animation frames |
| `stroke` | A stroke, sent live while drawing and again on release |
| `undo` | Remove this stroke id |
| `clear` | Empty the board for everyone |
| `state-request` / `state` | Late joiner asks for, and receives, all strokes |

Strokes are keyed by id and replaced on update, so the live preview messages and the final stroke never duplicate.

## 🔮 Roadmap

- [x] Live cursors and presence with pruning
- [x] Rooms, tools, colour, brush size
- [x] Stroke model with undo and late-joiner sync
- [x] Normalised coordinates and HiDPI rendering
- [x] JPG export
- [ ] Text tool and sticky notes
- [ ] Fill shapes and colour palette presets
- [ ] Persist board in `localStorage` per room
- [ ] Pan and zoom with an infinite canvas
- [ ] WebSocket transport for real multi-device collaboration

## 🤝 Contributing

Issues and PRs are welcome. Fork, branch, commit, open a PR.

## 📄 License

Distributed under the MIT License.

## 👨‍💻 Author

V. Karthik, built as part of the Building-Projects-A-Day challenge.

⭐ Star the repo if this helped you · [⬅ 108 · Live Crypto Ticker](../108-live-crypto-ticker/) · [Next Project ➡](../)
