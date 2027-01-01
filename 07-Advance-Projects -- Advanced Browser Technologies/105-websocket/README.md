
# 🔌 WebSocket Studio

Project 105 · A browser WebSocket inspector

Connect to any `ws://` or `wss://` server, send payloads, measure round-trip latency, and inspect live traffic. No frameworks, no build step.

[HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
[CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
[JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
[WebSocket](https://img.shields.io/badge/WebSocket-010101?style=for-the-badge&logo=socketdotio&logoColor=white)
[License](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)

[▶ Live Demo](./index.html) · [🐛 Report Bug](../../issues) · [✨ Request Feature](../../issues)

<!-- Add a screenshot / GIF here: ![Demo](output-images/demo.gif) -->

</div>

---

## 📖 About

Part of my Building-Projects-A-Day challenge. HTTP is request and response. WebSocket is a persistent two-way pipe: either side can send at any time. This is a small inspector for that pipe, useful for testing echo servers, chat backends, and real-time APIs without installing a desktop client.

## ✨ Features

| Feature | Details |

|---|---|
| 🔌 Connect anywhere | Any `ws://` or `wss://` URL, with presets and remembered URL history |
| 🟢 Connection status | Status dot, state, uptime timer, close code and reason |
| 📤 Send payloads | Plain text or JSON, Ctrl + Enter to send, send 10× burst |
| 🧩 Payload templates | Hello, ping, subscribe, and chat message starters |
| ✅ JSON awareness | Live valid / invalid JSON indicator, payload size, Format JSON button |
| ⏱ Latency probes | Round-trip measurement with last, average, and min / max |
| 🔁 Auto-reconnect | Exponential backoff from 1s up to 30s, stops on manual disconnect |
| 💓 Heartbeat | Optional keep-alive message every 25 seconds |
| 📊 Traffic stats | Sent, received, bytes in and out |
| 📜 Traffic log | Timestamped, colour-coded, JSON pretty-printed, capped at 300 rows |
| 🔍 Log filter | All, sent only, received only, or system only |
| ↩ Resend | One click resends any previous outgoing message |
| 📋 Copy and export | Copy the log to clipboard or download it as `.txt` |
| 🧱 Binary frames | Binary messages reported with their size instead of breaking the log |
| 🎨 Responsive UI | Stat grid and log adapt to mobile |

## 🛠 Tech Stack

- HTML5 semantic markup, datalist, ARIA live region
- CSS3 Grid, Flexbox, custom properties, responsive
- Vanilla JavaScript WebSocket API, `TextEncoder`, Clipboard API, Blob download, `localStorage`

## 📁 Project Structure

```text
105-websocket-studio/
├── index.html       # Connection panel, payload editor, traffic log
├── styles.css       # Panels, stat grid, status dot, log rows
├── script.js        # Socket lifecycle, probes, reconnect, heartbeat, log
├── output-images/   # Screenshots and output images
└── README.md        # You are here
```

> Also uses shared parent files `../../nav.css` and `../../nav.js` for previous/next project navigation.

## 🚀 Getting Started

```bash
git clone https://github.com/<your-username>/Building-Projects-A-Day.git
cd Building-Projects-A-Day/105-websocket-studio
python -m http.server 8000
# visit http://localhost:8000
```

Then click Connect. The default server, `wss://ws.postman-echo.com/raw`, echoes back whatever you send.

### Test against your own server

```bash
npm install ws
node -e "const {WebSocketServer}=require('ws');const s=new WebSocketServer({port:8080});s.on('connection',ws=>ws.on('message',m=>ws.send(m)));console.log('echo server on ws://localhost:8080')"
```

Pick the Localhost :8080 preset and connect.

## 🎮 Usage

- Enter a URL or pick a preset, then Connect
- Type a payload, or load a template, then Send message or Ctrl + Enter
- Measure round trip sends a ping probe and times the reply
- Turn on Auto-reconnect and kill your server to watch backoff work
- Filter the log, resend old messages, copy or export the session

## 🧠 How It Works

1. Connect. `new WebSocket(url)` starts the HTTP upgrade handshake. The four `readyState` values, Connecting, Open, Closing, Closed, drive the UI.
2. Send and receive. `ws.send()` pushes a frame. `onmessage` fires for every incoming frame, text or binary.
3. Latency. Browsers do not expose WebSocket ping/pong frames to JavaScript, so latency is measured at the application level: send `{"type":"ping","id":7}`, and when a message with that id comes back, subtract the timestamps. Echo servers return the payload, so the id survives the round trip. For servers that reply with something else, the oldest pending probe is matched instead.
4. Reconnect. On an unclean close with auto-reconnect enabled, it retries after 1s, 2s, 4s, doubling to a 30s cap, and resets the delay after a successful connection. Manual disconnect never reconnects.
5. Heartbeat. Many proxies drop idle sockets after 30 to 60 seconds. An optional message every 25s keeps the connection warm.

## ⚠️ Limitations

- Mixed content: an `https://` page cannot open `ws://` connections, the browser blocks it. Use `wss://`, or run the project locally over `http://` to test local servers.
- Public echo servers can be slow, rate-limited, or offline. If the default does not connect, try another preset or your own server.
- Latency is application round-trip time, not network ping. It includes server processing.
- No support for subprotocols, custom headers, or authentication. Browsers do not allow custom headers on WebSocket handshakes at all; tokens usually go in the URL query string.
- Binary frames are reported by size only, not decoded.
- The log keeps the last 300 entries and is not persisted across reloads. URL history is saved locally.

## 🔮 Roadmap

- [x] Connect, send, receive, traffic log
- [x] Latency probes with average and min / max
- [x] Auto-reconnect with exponential backoff
- [x] Heartbeat, templates, JSON formatting
- [x] Log filter, resend, copy, export
- [ ] Subprotocol field
- [ ] Saved payload collections
- [ ] Latency chart over time
- [ ] Binary frame hex viewer
- [ ] Message scheduler, send every N seconds

## 🤝 Contributing

Issues and PRs are welcome. Fork, branch, commit, open a PR.

## 📄 License

Distributed under the MIT License.

## 👨‍💻 Author

V. Karthik, built as part of the Building-Projects-A-Day challenge.

⭐ Star the repo if this helped you · [⬅ 104 · Worker Pool Basics](../104-worker-pool-basics/) · [Next Project ➡](../)
