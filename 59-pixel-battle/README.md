# Pixel Wars Arena

Real-time pixel territory battle with chat, emoji rain, and a target mini-game.

## Modes

- **Online:** if a WebSocket server is running on port `8080`, the client connects
  and syncs pixels, chat, players, and leaderboard in real time.
- **Offline (default):** if no server answers within 2.5s, 3 bots join automatically
  and battle you, so the game is fully playable from these 4 static files alone.

## Features

- 50×50 grid, click **and drag** to paint (mouse + touch), brush sizes 1×1 / 2×2 / 3×3
- 4 teams + custom color picker, territory % bar per team
- Flood fill in a Web Worker (UI never freezes), undo, reset, save canvas as PNG
- 3-minute rounds with winner announcement
- Chat with `/startgame` and `/clear` commands, emoji rain reactions
- Mini-game: hit the moving 🎯 for bonus points
- Leaderboard, streak, score; grid + username saved in `localStorage`
- Keys: `1`–`4` switch team, `Ctrl+Z` undo
- Shared previous/next navigation via `../nav.css` and `../nav.js`

## Run

Open `index.html`, or serve locally: `python -m http.server 8000`
Optional multiplayer: run your Node WebSocket server on port `8080`.

## Files

- `index.html` — page structure
- `script.js` — game logic, bots, WebSocket client, worker
- `styles.css` — responsive styling
- `README.md` — project notes
