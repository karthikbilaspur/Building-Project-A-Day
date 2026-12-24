# 🔌 WebSocket Tester

Connect to any WebSocket server and inspect traffic live.

## ✨ Features

- Presets: two public echo servers, Binance BTC live
  trade stream, or any custom `ws://` / `wss://` URL
  (e.g. your own `ws://localhost:8080`)
- Traffic log with direction arrows, timestamps,
  JSON pretty-printing, pause, copy and clear;
  capped at 300 entries so live streams stay smooth
- Stats: sent / received counts, uptime, and latency
  measured by echo round-trip
- Auto-reconnect with exponential backoff (2s → 30s)
  and close-code reporting
- Quick-send chips, Ctrl+Enter to send, last URL remembered
- Server messages rendered with `textContent` (no XSS)

## 🚀 Run

Open `index.html` and click Connect. Keep the folder one level
below the repo root so `../nav.css` and `../nav.js` resolve for
previous/next navigation.

> Note: browsers block `ws://` from `https://` pages.
> Use `wss://` in production, `ws://localhost` works locally.

## 🛠 Tech

HTML5 · CSS · Vanilla JS · WebSocket API

## Version History

- 1.0.0: Initial release

Made with ❤️ by V.Karthik · KarthikCodingSolutions · MIT
