# Pixel Battle

A real-time collaborative pixel arena client with canvas drawing, chat and mini-games.

## Run
Open `index.html` in a modern browser. If the project uses browser APIs or fetch requests, serve this folder with a local static server (for example, `python -m http.server 8000`) and visit `http://localhost:8000`.

## Files
- `index.html` — page structure
- `script.js` — application logic
- `styles.css` — styling
- `README.md` — project notes

## Multiplayer server

The original project includes a Node.js WebSocket server (`server.js`). Because this deliverable contains exactly the four requested static files, that server is not included. The canvas/game UI expects a WebSocket server on port `8080`; without it, local drawing remains available but multiplayer sync, chat and shared state will not connect.
