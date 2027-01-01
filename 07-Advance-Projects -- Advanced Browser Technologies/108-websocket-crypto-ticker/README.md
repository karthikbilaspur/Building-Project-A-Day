
# 📈 Live Crypto Ticker

Project 108 · Streaming market data over WebSocket

Live prices for 8 assets from Binance public feeds, with sparklines, 24h stats, sorting, and a real-time chart. No API key, no frameworks, no build step.

[HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
[CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
[JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
[WebSocket](https://img.shields.io/badge/WebSocket-010101?style=for-the-badge&logo=socketdotio&logoColor=white)
[License](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)

[▶ Live Demo](./index.html) · [🐛 Report Bug](../../issues) · [✨ Request Feature](../../issues)

<!-- Add a screenshot / GIF here: ![Demo](output-images/demo.gif) -->

---

## 📖 About

Part of my Building-Projects-A-Day challenge. Project 105 was a WebSocket client you point at any server. This project points one at a real production feed: Binance's public `miniTicker` streams, which push a price update roughly every second per symbol, no API key required.

One socket carries all 8 symbols using Binance's combined stream endpoint.

> Prices are market data for learning purposes, not investment advice.

## ✨ Features

| Feature | Details |

|---|---|
| 📡 Live streaming | 8 assets over one combined WebSocket connection |
| 💱 Quote currency | Switch between USDT and BTC pairs, choice remembered |
| 🃏 Asset cards | Price, 24h change, 24h low/high, volume, sparkline |
| ⚡ Price flash | Card border flashes green or red on each tick direction |
| 📉 Sparklines | Per-asset mini chart of recent prices |
| 📊 Main chart | Canvas chart with gridlines, price labels, area fill, last-point marker |
| 🧠 Per-asset history | Switching assets keeps each one's history instead of resetting |
| 🔀 Sorting | By 24h change, price, or volume |
| 🏆 Best performer | Top 24h mover shown in the stats row |
| ⏸ Pause feed | Freeze the display without dropping the connection |
| 🔁 Auto-reconnect | Exponential backoff from 1s to 30s if the feed drops |
| 🔢 Smart formatting | Decimal places adapt to price, from BTC down to DOGE in BTC |
| 🖥 HiDPI chart | Canvas scaled by `devicePixelRatio`, redrawn on resize |
| 🎨 Responsive UI | Card grid adapts from 4 to 2 columns |

## 🛠 Tech Stack

- HTML5 Canvas charts
- CSS3 Grid, Flexbox, custom properties, responsive
- Vanilla JavaScript WebSocket, combined streams, Canvas 2D, `localStorage`

## 📁 Project Structure

```text
108-live-crypto-ticker/
├── index.html       # Controls, stats, coin grid, chart
├── styles.css       # Panels, stat grid, coin cards
├── script.js        # Feed connection, rendering, sparklines, chart
├── output-images/   # Screenshots and output images
└── README.md        # You are here
```

> Also uses shared parent files `../../nav.css` and `../../nav.js` for previous/next project navigation.

## 🚀 Getting Started

```bash
git clone https://github.com/<your-username>/Building-Projects-A-Day.git
cd Building-Projects-A-Day/108-live-crypto-ticker
python -m http.server 8000
# visit http://localhost:8000
```

An internet connection is required. Some regions, ISPs, and corporate networks block Binance endpoints, in which case the status will show disconnected and keep retrying.

## 🎮 Usage

- Watch prices tick and cards flash green or red
- Click View chart on any card, or use the Asset dropdown
- Switch Quote currency to BTC to see prices denominated in Bitcoin
- Sort by 24h change to see the day's movers first
- Pause feed to freeze values while you read them

## 🧠 How It Works

1. Combined stream. Instead of 8 sockets, one connection subscribes to all symbols:
   `wss://stream.binance.com:9443/stream?streams=btcusdt@miniTicker/ethusdt@miniTicker/...`
   Each message arrives wrapped as `{ stream, data }`.
2. miniTicker fields. `c` is the latest close price, `o` the 24h open, `h` and `l` the 24h high and low, `q` the quote-asset volume. The 24h change is `(c - o) / o × 100`.
3. Quote switching. Symbols are built as `base + quote`, so `eth` + `btc` becomes `ethbtc`. BTC itself is dropped from the list when quoting in BTC, since `btcbtc` does not exist. Changing quote reconnects with the new stream list.
4. History. Each symbol keeps its last 120 prices, which feeds both its sparkline and the main chart. History is per symbol, so switching assets does not lose data.
5. Targeted updates. Only the card that ticked is re-rendered, not the whole grid, so buttons and hover states are never destroyed mid-click.
6. Reconnect. On close, it retries with exponential backoff, 1s doubling to a 30s cap, resetting after a successful connection.

## ⚠️ Limitations

- Requires internet access and an unblocked Binance endpoint. There is no offline or demo mode.
- Prices are from Binance only. Other exchanges will differ slightly.
- History starts empty on load and only covers the current session. It is not historical chart data.
- `miniTicker` updates about once per second. For trade-by-trade data you would use the `@trade` or `@aggTrade` streams, which are far busier.
- The asset list is fixed in code. Adding a coin means editing `BASES` in `script.js`.
- Not investment advice, and not suitable for trading decisions.

## 🔮 Roadmap

- [x] Live combined-stream feed
- [x] Quote currency switching
- [x] Sparklines, main chart, sorting, pause
- [x] Auto-reconnect with backoff
- [ ] Load historical candles from the REST klines API on start
- [ ] Price alerts with browser notifications
- [ ] Add and remove assets from a watchlist UI
- [ ] Candlestick chart with `@kline_1m` stream
- [ ] Portfolio tracker with holdings and total value

## 🤝 Contributing

Issues and PRs are welcome. Fork, branch, commit, open a PR.

## 📄 License

Distributed under the MIT License.

## 👨‍💻 Author

V. Karthik, built as part of the Building-Projects-A-Day challenge.

⭐ Star the repo if this helped you · [⬅ 107 · Image Lab](../107-image-lab/) · [Next Project ➡](../)
