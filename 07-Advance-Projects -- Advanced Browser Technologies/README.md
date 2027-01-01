
# 🚀 Building-Projects-A-Day

A collection of vanilla HTML, CSS, and JavaScript projects

Chatbots, AI games, Web Workers, WebSockets, image processing, live market data, and real-time collaboration. No frameworks and no build step.

[HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
[CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
[JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
[License](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)

[🐛 Report Bug](../../issues) · [✨ Request Feature](../../issues)

<!-- Add a banner or collage here: ![Projects](output-images/banner.jpg) -->

</div>

---

## 📖 About

This repository is part of my Building-Projects-A-Day challenge, where I build and upgrade front-end projects using only HTML, CSS, and vanilla JavaScript.

The projects below cover conversational interfaces, browser-based AI opponents, parallel processing with Web Workers, real-time communication, Canvas graphics, public APIs, and multi-tab collaboration.

Each project is self-contained and uses shared `nav.css` and `nav.js` files for previous/next project navigation.

## 📚 Projects

| Project | Description | Main Concepts |

|---|---|---|
| [98 · RestroBot Chatbot](98-chatbot/) | Multilingual restaurant chatbot for menu, prices, ordering, and recommendations | Intent matching, chat UI, i18n |
| [MediBot](medibot/) | Health-information assistant with symptom, medicine, and wellness information | Rule-based chatbot, safety disclaimers |
| [100 · Rock Paper Scissors](100-rock-paper-scissors/) | Play against an AI that learns and predicts your moves | Markov prediction, game logic, statistics |
| [101 · AI Snake Game](101-ai-snake-game/) | Snake game with manual play and an AI autopilot | Canvas, pathfinding, game loops |
| [102 · Chess Using AI](102-chess-using-ai/) | Playable chess game against a computer opponent | Chess rules, minimax, alpha-beta pruning |
| [103 · Advanced Worker Pool](103-advanced-worker-pool/) | Managed pool of Web Workers for parallel tasks | Worker pools, queues, priorities, cancellation |
| [104 · Worker Pool Basics](104-worker-pool-basics/) | Introductory example of distributing work across Web Workers | Web Workers, task scheduling |
| [105 · WebSocket Studio](105-websocket-studio/) | Tool for connecting to WebSocket servers and inspecting messages | WebSocket client, message logs |
| [106 · Realtime Chat Room](106-realtime-chat-room/) | Multi-tab chat room with presence and typing indicators | BroadcastChannel, presence, chat state |
| [107 · Image Lab](107-image-lab/) | Browser-based image editor with filters and effects | Canvas, image processing, file handling |
| [108 · Live Crypto Ticker](108-live-crypto-ticker/) | Streaming cryptocurrency prices with sparklines and charts | 【entity-Binance¦canonical_name=Binance】 WebSocket API, Canvas charts |
| [109 · Collaborative Whiteboard](109-collaborative-whiteboard/) | Shared drawing board with live cursors across browser tabs | BroadcastChannel, Canvas, shared state |

## ✨ Highlights

### 🤖 Chatbots

RestroBot answers restaurant questions, displays the menu, takes simple orders, and supports English, Hindi, Spanish, French, German, and Arabic.

Example menu:

| Item | Price |

|---|---:|
| Pizza | ₹299 |
| Burger | ₹149 |
| Salad | ₹129 |
| Pasta | ₹249 |
| Biryani | ₹279 |
| Dosa | ₹99 |
| Coffee | ₹79 |
| Juice | ₹89 |
| Cake | ₹119 |

MediBot provides general health information about symptoms, medicines, nutrition, fitness, and wellness.

> ⚠️ MediBot provides general information only. It does not provide medical advice, diagnosis, or treatment. For emergencies or serious symptoms, contact a qualified medical professional or emergency services.

### 🎮 AI Games

- Rock Paper Scissors: The computer studies previous moves and predicts the player's next choice.
- AI Snake: Watch the snake navigate toward food automatically or take manual control.
- Chess Using AI: Play against a computer opponent powered by chess move generation and search algorithms.

### ⚙️ Web Workers

Projects 103 and 104 demonstrate how JavaScript can move heavy work off the main thread.

- Create and manage multiple workers
- Queue and distribute tasks
- Track worker status and progress
- Keep the interface responsive during computation
- Handle priorities, cancellation, and completed results in the advanced version

### 🌐 Real-Time Communication

- WebSocket Studio: Connect to WebSocket endpoints, send messages, and inspect incoming events.
- Realtime Chat Room: Chat between tabs with usernames, presence, typing indicators, and message history.
- Collaborative Whiteboard: Draw together across tabs with named cursors, tools, undo, rooms, and late-joiner board synchronization.

> BroadcastChannel projects work between tabs of the same browser and origin. Use a local server instead of opening them through `file://`.

### 🖼 Image Lab

Edit images directly in the browser using Canvas.

- Upload and preview images
- Apply filters and visual effects
- Adjust image properties
- Compare original and edited versions
- Download the processed result

### 📈 Live Crypto Ticker

Streams live prices for assets such as BTC, ETH, SOL, DOGE, XRP, ADA, BNB, and LTC from Binance public market feeds.

- USDT and BTC quote currencies
- 24-hour change, high, low, and volume
- Per-asset sparklines
- Live main chart
- Sorting, pause, and automatic reconnection

> Cryptocurrency prices are market data for learning purposes, not investment advice.

## 🛠 Tech Stack

- HTML5 Semantic markup, Canvas, forms, and file inputs
- CSS3 Flexbox, Grid, custom properties, responsive layouts
- Vanilla JavaScript DOM, Canvas 2D, Web Workers, WebSocket, BroadcastChannel, Fetch, and `localStorage`
- Public APIs Binance public WebSocket market streams

No JavaScript frameworks or build tools are required. JavaScript libraries may be used in selected projects where appropriate.

## 📁 Repository Structure

```text
Building-Projects-A-Day/
├── nav.css
├── nav.js
├── 98-chatbot/
├── medibot/
├── 100-rock-paper-scissors/
├── 101-ai-snake-game/
├── 102-chess-using-ai/
├── 103-advanced-worker-pool/
├── 104-worker-pool-basics/
├── 105-websocket-studio/
├── 106-realtime-chat-room/
├── 107-image-lab/
├── 108-live-crypto-ticker/
├── 109-collaborative-whiteboard/
└── README.md
```

Most project folders follow this structure:

```text
project-name/
├── index.html
├── styles.css
├── script.js
├── output-images/
└── README.md
```

## 🚀 Getting Started

Clone the repository:

```bash
git clone https://github.com/<your-username>/Building-Projects-A-Day.git
cd Building-Projects-A-Day
```

Start a local server from the repository root:

```bash
python -m http.server 8000
```

Then open:

```text
http://localhost:8000
```

Open any project folder from the browser, for example:

```text
http://localhost:8000/109-collaborative-whiteboard/
```

Running from the repository root is recommended because projects use shared navigation files:

```html
<link rel="stylesheet" href="../../nav.css">
<script src="../../nav.js" defer></script>
```

## 🎮 Things to Try

- Ask RestroBot for the menu or place an order in another language
- Ask MediBot a general wellness question
- Try to outsmart the Rock Paper Scissors AI
- Enable Snake autopilot and watch its pathfinding
- Play a full game against the chess AI
- Compare the basic and advanced worker pools under heavy tasks
- Connect WebSocket Studio to a public echo server
- Open the chat room and whiteboard in multiple tabs
- Edit and download an image in Image Lab
- Switch the crypto ticker between USDT and BTC quotes

## ⚠️ Limitations

- Chatbots use rule-based matching and are not large language models.
- MediBot is not a substitute for professional medical care.
- BroadcastChannel collaboration works only between tabs in the same browser and origin.
- Whiteboard and chat data are not permanently stored on a server.
- Live Crypto Ticker requires internet access and an unblocked Binance endpoint.
- Crypto history covers the current session unless historical data is loaded separately.
- Browser support may vary for Web Workers, BroadcastChannel, and newer JavaScript features.

## 🔮 Roadmap

- [x] Restaurant and health-information chatbots
- [x] AI-powered browser games
- [x] Basic and advanced Web Worker pools
- [x] WebSocket testing studio
- [x] Multi-tab chat and collaborative whiteboard
- [x] Browser image editor
- [x] Live cryptocurrency dashboard
- [ ] Add screenshots and demo GIFs for every project
- [ ] Add live demo links
- [ ] Add persistent storage where appropriate
- [ ] Add WebSocket-server versions of chat and whiteboard
- [ ] Continue the project series beyond Project 109

## 🤝 Contributing

Issues and pull requests are welcome.

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Commit with a clear message
5. Open a pull request

## 📄 License

Distributed under the MIT License.

## 👨‍💻 Author

V. Karthik

Built as part of the Building-Projects-A-Day challenge.

⭐ Star the repository if these projects helped you learn something new.
