// ============================================================
// WebSocket Tester — script.js
// ============================================================

const $ = (id) => document.getElementById(id);

const store = {
    get(key, fallback) {
        try {
            const value = localStorage.getItem(key);
            return value === null ? fallback : JSON.parse(value);
        } catch { return fallback; }
    },
    set(key, value) {
        try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* ignore */ }
    },
};

// ---------- State ----------
let socket = null;
let manuallyClosed = false;
let reconnectAttempts = 0;
let reconnectTimer = null;
let connectedAt = 0;
let uptimeTimer = null;
let sentCount = 0;
let receivedCount = 0;
let pingSentAt = 0;
const PING_TOKEN = '__latency_ping__';
const MAX_LOG_ENTRIES = 300;

// ============================================================
// Logging
// ============================================================

function log(type, body) {
    if ($('pause-log').checked && type === 'received') return;
    $('log-empty')?.remove();

    const arrows = { sent: '➤', received: '⬅', system: '•', error: '✕' };
    const entry = document.createElement('div');
    entry.className = `log-entry ${type}`;

    const time = document.createElement('span');
    time.className = 'log-time';
    time.textContent = new Date().toLocaleTimeString('en-GB');

    const arrow = document.createElement('span');
    arrow.className = 'log-arrow';
    arrow.textContent = arrows[type];

    const content = document.createElement('span');
    content.className = 'log-body';
    content.textContent = prettyPrint(body); // textContent: no XSS from server

    entry.append(time, arrow, content);
    const logEl = $('log');
    logEl.appendChild(entry);

    // Cap the DOM so live streams (Binance) don't melt the page
    while (logEl.children.length > MAX_LOG_ENTRIES) {
        logEl.removeChild(logEl.firstChild);
    }
    logEl.scrollTop = logEl.scrollHeight;
}

/** Pretty-print JSON payloads, leave plain text alone. */
function prettyPrint(text) {
    if (typeof text !== 'string') return String(text);
    const trimmed = text.trim();
    if ((trimmed.startsWith('{') && trimmed.endsWith('}')) ||
        (trimmed.startsWith('[') && trimmed.endsWith(']'))) {
        try {
            const parsed = JSON.parse(trimmed);
            const pretty = JSON.stringify(parsed, null, 2);
            return pretty.length <= 600 ? pretty : trimmed;
        } catch { return text; }
    }
    return text;
}

// ============================================================
// Connection lifecycle
// ============================================================

function setStatus(state, text) {
    $('status-pill').className = `status-pill ${state}`;
    $('status-text').textContent = text;
    const connected = state === 'connected';
    $('connect-btn').textContent = connected || state === 'connecting'
        ? 'Disconnect' : 'Connect';
    $('connect-btn').classList.toggle('disconnect', connected || state === 'connecting');
    $('send-btn').disabled = !connected;
    $('url-input').disabled = connected || state === 'connecting';
    $('preset-select').disabled = connected || state === 'connecting';
    $('send-hint').textContent = connected
        ? 'Connected. Ctrl + Enter to send.'
        : 'Connect first, then send.';
}

function connect() {
    const url = $('url-input').value.trim();
    if (!/^wss?:\/\/.+/i.test(url)) {
        log('error', `Invalid URL: "${url}". It must start with ws:// or wss://`);
        return;
    }
    store.set('wsTesterUrl', url);
    manuallyClosed = false;
    setStatus('connecting', 'Connecting…');
    log('system', `Connecting to ${url}`);

    try {
        socket = new WebSocket(url);
    } catch (error) {
        setStatus('', 'Disconnected');
        log('error', `Could not create socket: ${error.message}`);
        return;
    }

    socket.addEventListener('open', () => {
        reconnectAttempts = 0;
        connectedAt = Date.now();
        setStatus('connected', 'Connected');
        log('system', `✅ Connected to ${url}`);
        startUptime();
    });

    socket.addEventListener('message', (event) => {
        receivedCount++;
        $('stat-received').textContent = receivedCount;

        if (event.data === PING_TOKEN && pingSentAt) {
            const latency = Math.round(performance.now() - pingSentAt);
            $('stat-latency').textContent = `${latency}ms`;
            log('system', `⚡ Latency: ${latency}ms (echo round-trip)`);
            pingSentAt = 0;
            return;
        }
        log('received', event.data);
    });

    socket.addEventListener('error', () => {
        log('error', 'Connection error. Check the URL, and note browsers block ws:// from https:// pages (use wss://).');
    });

    socket.addEventListener('close', (event) => {
        stopUptime();
        setStatus('', 'Disconnected');
        log('system',
            `🔌 Closed (code ${event.code}${event.reason ? `, "${event.reason}"` : ''}` +
            `${event.wasClean ? ', clean' : ', unclean'})`);
        socket = null;

        if (!manuallyClosed && $('auto-reconnect').checked) {
            reconnectAttempts++;
            const waitSeconds = Math.min(2 ** reconnectAttempts, 30);
            log('system', `↻ Reconnecting in ${waitSeconds}s (attempt ${reconnectAttempts})…`);
            setStatus('connecting', `Reconnecting in ${waitSeconds}s…`);
            reconnectTimer = setTimeout(connect, waitSeconds * 1000);
        }
    });
}

function disconnect() {
    manuallyClosed = true;
    clearTimeout(reconnectTimer);
    if (socket) socket.close(1000, 'Closed by user');
    else setStatus('', 'Disconnected');
}

$('connect-btn').addEventListener('click', () => {
    if (socket || reconnectTimer) {
        clearTimeout(reconnectTimer);
        reconnectTimer = null;
        disconnect();
    } else {
        connect();
    }
});

// Uptime ticker
function startUptime() {
    stopUptime();
    uptimeTimer = setInterval(() => {
        const seconds = Math.floor((Date.now() - connectedAt) / 1000);
        const pad = (n) => String(n).padStart(2, '0');
        $('stat-uptime').textContent =
            `${pad(Math.floor(seconds / 60))}:${pad(seconds % 60)}`;
    }, 1000);
}
function stopUptime() {
    clearInterval(uptimeTimer);
    $('stat-uptime').textContent = '00:00';
}

// ============================================================
// Sending
// ============================================================

function sendMessage(text) {
    if (!socket || socket.readyState !== WebSocket.OPEN) {
        log('error', 'Not connected. Connect to a server first.');
        return false;
    }
    // Stamp JSON pings with the real time
    let payload = text;
    try {
        const parsed = JSON.parse(text);
        if (parsed && parsed.type === 'ping') {
            parsed.ts = Date.now();
            payload = JSON.stringify(parsed);
        }
    } catch { /* plain text, send as-is */ }

    socket.send(payload);
    sentCount++;
    $('stat-sent').textContent = sentCount;
    log('sent', payload);
    return true;
}

$('send-btn').addEventListener('click', () => {
    const text = $('message-input').value;
    if (text.trim() && sendMessage(text)) {
        $('message-input').select();
    }
});

$('message-input').addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
        event.preventDefault();
        $('send-btn').click();
    }
});

document.querySelectorAll('.chip[data-message]').forEach((chip) => {
    chip.addEventListener('click', () => {
        $('message-input').value = chip.dataset.message;
        if (socket && socket.readyState === WebSocket.OPEN) {
            sendMessage(chip.dataset.message);
        }
    });
});

// Latency: echo servers bounce the token straight back
$('ping-btn').addEventListener('click', () => {
    if (!socket || socket.readyState !== WebSocket.OPEN) {
        log('error', 'Connect to an echo server first to measure latency.');
        return;
    }
    pingSentAt = performance.now();
    socket.send(PING_TOKEN);
    sentCount++;
    $('stat-sent').textContent = sentCount;
    setTimeout(() => {
        if (pingSentAt) {
            pingSentAt = 0;
            $('stat-latency').textContent = 'n/a';
            log('system', '⚡ No echo received. This server does not echo messages back.');
        }
    }, 4000);
});

// ============================================================
// Presets / log actions / init
// ============================================================

$('preset-select').addEventListener('change', (event) => {
    if (event.target.value !== 'custom') {
        $('url-input').value = event.target.value;
    } else {
        $('url-input').value = 'ws://localhost:8080';
        $('url-input').focus();
        $('url-input').select();
    }
});

$('clear-log-btn').addEventListener('click', () => {
    $('log').innerHTML =
        '<p class="log-empty" id="log-empty">Log cleared.</p>';
    sentCount = 0;
    receivedCount = 0;
    $('stat-sent').textContent = '0';
    $('stat-received').textContent = '0';
});

$('copy-log-btn').addEventListener('click', async () => {
    const text = [...document.querySelectorAll('.log-entry')]
        .map((entry) => entry.innerText.replace(/\n/g, ' '))
        .join('\n');
    try {
        await navigator.clipboard.writeText(text || 'Log is empty.');
        $('copy-log-btn').textContent = '✓ Copied!';
        setTimeout(() => { $('copy-log-btn').textContent = '📋 Copy'; }, 1800);
    } catch {
        log('error', 'Copy failed. Your browser blocked clipboard access.');
    }
});

// Restore last URL
const savedUrl = store.get('wsTesterUrl', null);
if (savedUrl) {
    $('url-input').value = savedUrl;
    const matchingPreset = [...$('preset-select').options]
        .find((option) => option.value === savedUrl);
    $('preset-select').value = matchingPreset ? savedUrl : 'custom';
}

setStatus('', 'Disconnected');
$('current-year').textContent = new Date().getFullYear();