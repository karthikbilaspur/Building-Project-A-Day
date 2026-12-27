# 🖱️ Live Cursors
Figma-style multiplayer presence: your cursor is broadcast
over WebSocket (throttled, normalized coordinates), peers
render with smooth lerp interpolation and fading trails.
Two wandering bots keep the room alive in the demo;
point `WS_URL` at a broadcast server for real users.
Silent peers auto-expire after 6s. Touch supported.
Run: open index.html one level below repo root so
`../nav.css` / `../nav.js` resolve.
Made by V.Karthik · KarthikCodingSolutions · MIT
