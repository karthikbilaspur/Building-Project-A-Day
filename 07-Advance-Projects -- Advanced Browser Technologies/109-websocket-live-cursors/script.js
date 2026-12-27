// Live Cursors — presence over WebSocket + simulated bot peers.
// Point WS_URL at a broadcast server and real users appear too.
const WS_URL = 'wss://echo.websocket.events';
const $ = (id) => document.getElementById(id);
const stage = $('stage');

const COLORS = ['#4299e1', '#ed8936', '#48bb78', '#9f7aea', '#ed64a6', '#38b2ac'];
const NAMES = ['Aarav', 'Priya', 'Rohan', 'Sneha', 'Vikram', 'Ananya'];
const myId = Math.random().toString(36).slice(2, 9);
const myName = NAMES[Math.floor(Math.random() * NAMES.length)];
const myColor = COLORS[Math.floor(Math.random() * COLORS.length)];
$('my-badge').textContent = myName;
$('my-badge').style.color = myColor;

const peers = new Map(); // id -> { el, x, y, targetX, targetY, lastSeen }

function createCursor(id, name, color) {
    const el = document.createElement('div');
    el.className = 'cursor';
    el.innerHTML = `<div class="arrow" style="color:${color}">➤</div>
                  <span class="tag" style="background:${color}"></span>`;
    el.querySelector('.tag').textContent = name;
    stage.appendChild(el);
    const peer = { el, color, x: 0, y: 0, targetX: 0, targetY: 0, lastSeen: Date.now() };
    peers.set(id, peer);
    updatePeerCount();
    return peer;
}

function updatePeerCount() {
    $('peer-count').textContent =
        `${peers.size} peer${peers.size === 1 ? '' : 's'} in the room`;
}

// My own cursor (rendered locally, broadcast to server)
const me = createCursor(myId, `${myName} (you)`, myColor);
peers.delete(myId); // don't count myself
updatePeerCount();

let socket = null;
let lastSent = 0;

function connect() {
    socket = new WebSocket(WS_URL);
    socket.addEventListener('open', () => {
        $('status').classList.add('live');
        $('status-text').textContent = 'Connected';
    });
    socket.addEventListener('message', (event) => {
        let data;
        try { data = JSON.parse(event.data); } catch { return; }
        if (data.type !== 'cursor' || data.id === myId) return;
        const peer = peers.get(data.id) || createCursor(data.id, data.name, data.color);
        peer.targetX = data.x * stage.clientWidth;
        peer.targetY = data.y * stage.clientHeight;
        peer.lastSeen = Date.now();
    });
    socket.addEventListener('close', () => {
        $('status').classList.remove('live');
        $('status-text').textContent = 'Reconnecting…';
        setTimeout(connect, 3000);
    });
    socket.addEventListener('error', () => socket.close());
}
connect();

stage.addEventListener('pointermove', (event) => {
    const rect = stage.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    me.targetX = x;
    me.targetY = y;

    // Throttle broadcasts to ~20/sec
    const now = Date.now();
    if (socket?.readyState === WebSocket.OPEN && now - lastSent > 50) {
        lastSent = now;
        socket.send(JSON.stringify({
            type: 'cursor', id: myId, name: myName, color: myColor,
            x: x / rect.width, y: y / rect.height, // normalized 0–1
        }));
    }
});

// Bots wander with smooth easing so the room feels alive
const bots = [];
function addBot() {
    const index = bots.length % NAMES.length;
    const id = `bot-${Date.now()}-${index}`;
    const bot = createCursor(id, `🤖 ${NAMES[index]}`, COLORS[(index + 2) % COLORS.length]);
    bot.targetX = Math.random() * stage.clientWidth;
    bot.targetY = Math.random() * stage.clientHeight;
    bots.push(bot);
}
addBot();
addBot();
setInterval(() => {
    bots.forEach((bot) => {
        bot.targetX = Math.random() * stage.clientWidth;
        bot.targetY = Math.random() * stage.clientHeight;
        bot.lastSeen = Date.now();
    });
}, 2200);

$('add-bot-btn').addEventListener('click', addBot);
$('clear-btn').addEventListener('click', () => {
    stage.querySelectorAll('.trail-dot').forEach((dot) => dot.remove());
});

// Render loop: lerp every cursor toward its target + leave trails
let frame = 0;
function render() {
    frame++;
    [me, ...peers.values()].forEach((cursor) => {
        cursor.x += (cursor.targetX - cursor.x) * 0.22;
        cursor.y += (cursor.targetY - cursor.y) * 0.22;
        cursor.el.style.transform =
            `translate(${cursor.x}px, ${cursor.y}px) rotate(-45deg)`;
        cursor.el.querySelector('.tag').style.transform = 'rotate(45deg)';

        const moving = Math.abs(cursor.targetX - cursor.x) > 2 ||
            Math.abs(cursor.targetY - cursor.y) > 2;
        if (moving && frame % 4 === 0) {
            const dot = document.createElement('span');
            dot.className = 'trail-dot';
            dot.style.background = cursor.color;
            dot.style.left = `${cursor.x}px`;
            dot.style.top = `${cursor.y}px`;
            stage.appendChild(dot);
            setTimeout(() => dot.remove(), 900);
        }
    });

    // Drop peers silent for 6s (real users who left)
    const now = Date.now();
    peers.forEach((peer, id) => {
        if (!bots.includes(peer) && now - peer.lastSeen > 6000) {
            peer.el.remove();
            peers.delete(id);
            updatePeerCount();
        }
    });

    requestAnimationFrame(render);
}
render();

$('year').textContent = new Date().getFullYear();