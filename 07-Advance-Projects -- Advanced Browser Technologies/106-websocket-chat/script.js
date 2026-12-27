// WebSocket Chat — swap WS_URL for your own broadcast server
const WS_URL = 'wss://echo.websocket.events';
const $ = (id) => document.getElementById(id);

let socket = null;
let myName = '';
let typingTimer = null;

function setStatus(online, text) {
    $('status').classList.toggle('online', online);
    $('status-text').textContent = text;
}

function addMessage(kind, text, meta = '') {
    const bubble = document.createElement('div');
    bubble.className = `msg ${kind}`;
    bubble.textContent = text; // textContent = no XSS
    if (meta) {
        const small = document.createElement('span');
        small.className = 'meta';
        small.textContent = meta;
        bubble.appendChild(small);
    }
    $('messages').appendChild(bubble);
    $('messages').scrollTop = $('messages').scrollHeight;
}

const timeNow = () =>
    new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

function connect() {
    socket = new WebSocket(WS_URL);
    setStatus(false, 'Connecting…');

    socket.addEventListener('open', () => {
        setStatus(true, 'Online');
        addMessage('system', `✅ ${myName} joined the room`);
        socket.send(JSON.stringify({ type: 'join', name: myName }));
    });

    socket.addEventListener('message', (event) => {
        let data;
        try { data = JSON.parse(event.data); } catch { return; }

        if (data.type === 'chat' && data.name !== myName) {
            addMessage('theirs', data.text, `${data.name} · ${timeNow()}`);
        } else if (data.type === 'chat') {
            // Echo server bounced our own message: show simulated reply
            $('typing').hidden = false;
            clearTimeout(typingTimer);
            typingTimer = setTimeout(() => {
                $('typing').hidden = true;
                addMessage('theirs', `Echo: ${data.text}`, `EchoBot · ${timeNow()}`);
            }, 900);
        } else if (data.type === 'typing' && data.name !== myName) {
            $('typing').textContent = `${data.name} is typing…`;
            $('typing').hidden = false;
            clearTimeout(typingTimer);
            typingTimer = setTimeout(() => { $('typing').hidden = true; }, 2000);
        }
    });

    socket.addEventListener('close', () => {
        setStatus(false, 'Offline');
        addMessage('system', '🔌 Disconnected. Reconnecting in 3s…');
        setTimeout(connect, 3000);
    });

    socket.addEventListener('error', () => socket.close());
}

$('join-btn').addEventListener('click', join);
$('name-input').addEventListener('keydown', (e) => { if (e.key === 'Enter') join(); });

function join() {
    myName = $('name-input').value.trim() || 'Guest';
    $('join-panel').hidden = true;
    $('chat-panel').hidden = false;
    $('message-input').focus();
    connect();
}

$('send-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const text = $('message-input').value.trim();
    if (!text || !socket || socket.readyState !== WebSocket.OPEN) return;
    addMessage('mine', text, `${myName} · ${timeNow()}`);
    socket.send(JSON.stringify({ type: 'chat', name: myName, text }));
    $('message-input').value = '';
});

// Throttled typing signal
let lastTypingSent = 0;
$('message-input').addEventListener('input', () => {
    const now = Date.now();
    if (socket?.readyState === WebSocket.OPEN && now - lastTypingSent > 1500) {
        lastTypingSent = now;
        socket.send(JSON.stringify({ type: 'typing', name: myName }));
    }
});

$('year').textContent = new Date().getFullYear();