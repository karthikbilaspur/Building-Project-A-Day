# 💬 WebSocket Chat

Real-time chat UI: join with a name, message bubbles,
typing indicator, presence status, auto-reconnect.
Demo uses a public echo server (EchoBot replies).
Set `WS_URL` in script.js to your own broadcast server
for true multi-user chat. Message protocol is JSON:
`{type:"join"|"chat"|"typing", name, text}`.
Run: open index.html one level below repo root so
`../nav.css` / `../nav.js` resolve.
Made by V.Karthik · KarthikCodingSolutions · MIT
