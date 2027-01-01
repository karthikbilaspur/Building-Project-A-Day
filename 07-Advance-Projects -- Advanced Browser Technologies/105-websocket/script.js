const PROJECT_ID = "105";
const $ = id => document.getElementById(id);

const store = {
    get(k, fallback) {
        try { return JSON.parse(localStorage.getItem(PROJECT_ID + ":" + k)) ?? fallback; }
        catch { return fallback; }
    },
    set(k, v) {
        try { localStorage.setItem(PROJECT_ID + ":" + k, JSON.stringify(v)); } catch {}
    }
};

const READY = ["Connecting", "Open", "Closing", "Closed"];
const TEMPLATES = {
    hello: "Hello from WebSocket Studio",
    ping: JSON.stringify({ type: "ping", time: Date.now() }, null, 2),
    subscribe: JSON.stringify({ type: "subscribe", channel: "updates" }, null, 2),
    chat: JSON.stringify({ type: "chat", user: "karthik", message: "Hello everyone" }, null, 2)
};

let ws = null;
let sent = 0, received = 0, bytesOut = 0, bytesIn = 0;
let lines = [];
let latencies = [];
let pending = new Map();      // probe id -> performance.now()
let probeSeq = 0;
let connectedAt = null;
let uptimeTimer = null;
let heartbeatTimer = null;
let reconnectTimer = null;
let reconnectDelay = 1000;
let manualClose = false;

const encoder = new TextEncoder();
const byteLength = s => encoder.encode(s).length;
const fmtBytes = n => n < 1024 ? n + " B" : (n / 1024).toFixed(1) + " KB";

function escapeHtml(s) {
    return s.replace(/[&<>"']/g, c =>
        ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

/* Pretty-print JSON in the log, leave plain text alone */
function display(msg) {
    try { return JSON.stringify(JSON.parse(msg), null, 2); }
    catch { return msg; }
}

/* ---------- Log ---------- */

function log(type, msg) {
    lines.push({ time: new Date().toLocaleTimeString(), type, msg: String(msg) });
    if (lines.length > 300) lines.shift();
    renderLog();
}

function renderLog() {
    const filter = $("filter").value;
    const shown = lines.filter(x =>
        filter === "all" ? true
        : filter === "system" ? !["IN", "OUT"].includes(x.type)
        : x.type === filter);

    const el = $("log");
    if (!shown.length) {
        el.className = "log muted";
        el.textContent = lines.length ? "Nothing matches this filter." : "No traffic yet.";
        return;
    }
    el.className = "log";
    el.innerHTML = [...shown].reverse().map(x => `
        <div class="log-row">
            <small>${x.time}</small>
            <b class="${x.type.toLowerCase()}">${x.type}</b>
            <span>${escapeHtml(display(x.msg))}</span>
            ${x.type === "OUT"
                ? `<button class="resend" data-resend="${escapeHtml(x.msg)}">Resend</button>`
                : "<span></span>"}
        </div>`).join("");
}

/* ---------- Connection ---------- */

function setUi(stateLabel, statusText, dotClass) {
    $("state").textContent = stateLabel;
    $("status").textContent = statusText;
    $("dot").className = "dot " + dotClass;
    const open = stateLabel === "Open";
    $("send").disabled = $("ping").disabled = $("burst").disabled = !open;
    $("connect").disabled = open || stateLabel === "Connecting";
    $("disconnect").disabled = !open && stateLabel !== "Connecting";
}

function connect() {
    const url = $("url").value.trim();
    if (!/^wss?:\/\//i.test(url)) {
        log("ERROR", "URL must start with ws:// or wss://");
        return;
    }
    /* Browsers block ws:// from an https:// page as mixed content */
    if (location.protocol === "https:" && url.startsWith("ws://")) {
        log("ERROR", "This page is HTTPS, so the browser will block ws://. Use wss:// or run locally.");
    }

    manualClose = false;
    clearTimeout(reconnectTimer);
    setUi("Connecting", `Connecting to ${url} …`, "connecting");

    try {
        ws = new WebSocket(url);
    } catch (e) {
        setUi("Closed", "Disconnected", "error");
        log("ERROR", e.message);
        return;
    }
    ws.binaryType = "arraybuffer";

    ws.onopen = () => {
        reconnectDelay = 1000;
        connectedAt = performance.now();
        setUi("Open", `Connected to ${url}`, "open");
        log("OPEN", "Connection established");
        saveUrl(url);
        startUptime();
        startHeartbeat();
    };

    ws.onmessage = e => {
        received++;
        let text;
        if (typeof e.data === "string") {
            text = e.data;
            bytesIn += byteLength(text);
        } else {
            const size = e.data.byteLength ?? e.data.size ?? 0;
            bytesIn += size;
            text = `[binary frame, ${fmtBytes(size)}]`;
        }
        $("received").textContent = received;
        paintBytes();
        matchProbe(text);
        log("IN", text);
    };

    ws.onerror = () => {
        $("dot").className = "dot error";
        log("ERROR", "Socket error. Check the URL, server, and browser console.");
    };

    ws.onclose = e => {
        stopTimers();
        pending.clear();
        setUi("Closed", "Disconnected", "");
        log("CLOSE", `Connection closed · code ${e.code}${e.reason ? " · " + e.reason : ""}` +
            (e.wasClean ? " · clean" : " · unclean"));

        if (!manualClose && $("auto-reconnect").checked) {
            log("SYSTEM", `Reconnecting in ${reconnectDelay / 1000}s …`);
            reconnectTimer = setTimeout(connect, reconnectDelay);
            reconnectDelay = Math.min(reconnectDelay * 2, 30000);  // exponential backoff
        }
    };
}

function disconnect() {
    manualClose = true;
    clearTimeout(reconnectTimer);
    ws?.close(1000, "Closed by user");
}

function startUptime() {
    clearInterval(uptimeTimer);
    uptimeTimer = setInterval(() => {
        if (!connectedAt) return;
        const s = Math.floor((performance.now() - connectedAt) / 1000);
        $("uptime").textContent =
            `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
    }, 1000);
}

function startHeartbeat() {
    clearInterval(heartbeatTimer);
    if (!$("heartbeat").checked) return;
    heartbeatTimer = setInterval(() => {
        if (ws?.readyState === WebSocket.OPEN) sendRaw(JSON.stringify({ type: "heartbeat" }), true);
    }, 25000);
}

function stopTimers() {
    clearInterval(uptimeTimer);
    clearInterval(heartbeatTimer);
    connectedAt = null;
    $("uptime").textContent = "—";
}

function saveUrl(url) {
    const history = [url, ...store.get("urls", []).filter(u => u !== url)].slice(0, 8);
    store.set("urls", history);
    renderUrlHistory();
}

function renderUrlHistory() {
    $("url-history").innerHTML =
        store.get("urls", []).map(u => `<option value="${escapeHtml(u)}">`).join("");
}

/* ---------- Sending ---------- */

function sendRaw(text, quiet = false) {
    if (ws?.readyState !== WebSocket.OPEN) return false;
    ws.send(text);
    sent++;
    bytesOut += byteLength(text);
    $("sent").textContent = sent;
    paintBytes();
    if (!quiet) log("OUT", text);
    return true;
}

function paintBytes() {
    $("bytes").textContent = `${fmtBytes(bytesOut)} / ${fmtBytes(bytesIn)}`;
}

/* Latency probes carry an id, so replies are matched to the right probe
   instead of assuming the next message is the answer. */
function measureRoundTrip() {
    const id = ++probeSeq;
    pending.set(id, performance.now());
    if (!sendRaw(JSON.stringify({ type: "ping", id, time: Date.now() }))) {
        pending.delete(id);
    }
}

function matchProbe(text) {
    let id = null;
    try { id = JSON.parse(text).id; } catch {}
    /* Echo servers return our payload, so the id comes back.
       For other servers, fall back to the oldest pending probe. */
    if (id === null || !pending.has(id)) {
        if (!pending.size) return;
        id = pending.keys().next().value;
    }
    const ms = performance.now() - pending.get(id);
    pending.delete(id);
    latencies.push(ms);
    if (latencies.length > 100) latencies.shift();

    $("latency").textContent = ms.toFixed(0) + " ms";
    $("latency-avg").textContent =
        (latencies.reduce((a, b) => a + b, 0) / latencies.length).toFixed(0) + " ms";
    $("latency-range").textContent =
        `${Math.min(...latencies).toFixed(0)} / ${Math.max(...latencies).toFixed(0)} ms`;
}

/* ---------- Payload helpers ---------- */

function checkPayload() {
    const value = $("payload").value.trim();
    const pill = $("payload-info");
    if (!value) { pill.textContent = "Empty"; pill.className = "pill"; return; }
    if (/^[[{]/.test(value)) {
        try {
            JSON.parse(value);
            pill.textContent = `Valid JSON · ${fmtBytes(byteLength(value))}`;
            pill.className = "pill json";
        } catch (e) {
            pill.textContent = "Invalid JSON";
            pill.className = "pill invalid";
        }
    } else {
        pill.textContent = `Plain text · ${fmtBytes(byteLength(value))}`;
        pill.className = "pill";
    }
}

/* ---------- Controls ---------- */

$("connect").onclick = connect;
$("disconnect").onclick = disconnect;
$("send").onclick = () => sendRaw($("payload").value);
$("ping").onclick = measureRoundTrip;
$("burst").onclick = () => { for (let i = 0; i < 10; i++) sendRaw($("payload").value); };
$("payload").oninput = checkPayload;
$("payload").onkeydown = e => {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") $("send").click();
};
$("url").onkeydown = e => { if (e.key === "Enter") connect(); };

$("preset").onchange = e => { if (e.target.value) $("url").value = e.target.value; };
$("template").onchange = e => {
    if (TEMPLATES[e.target.value]) {
        $("payload").value = TEMPLATES[e.target.value];
        checkPayload();
    }
    e.target.value = "";
};
$("format").onclick = () => {
    try {
        $("payload").value = JSON.stringify(JSON.parse($("payload").value), null, 2);
        checkPayload();
    } catch {
        log("ERROR", "Payload is not valid JSON, nothing to format.");
    }
};
$("heartbeat").onchange = () => { if (ws?.readyState === WebSocket.OPEN) startHeartbeat(); };

$("filter").onchange = renderLog;
$("clear").onclick = () => { lines = []; renderLog(); };
$("copy").onclick = async () => {
    const text = lines.map(x => `${x.time} ${x.type} ${x.msg}`).join("\n");
    try {
        await navigator.clipboard.writeText(text);
        log("SYSTEM", "Traffic log copied to clipboard.");
    } catch {
        log("ERROR", "Clipboard access was blocked by the browser.");
    }
};
$("export").onclick = () => {
    const text = lines.map(x => `${x.time}\t${x.type}\t${x.msg}`).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
    a.download = "websocket-traffic.txt";
    a.click();
    URL.revokeObjectURL(a.href);
};
$("log").onclick = e => {
    const btn = e.target.closest("[data-resend]");
    if (btn) sendRaw(btn.dataset.resend);
};

window.addEventListener("beforeunload", () => { manualClose = true; ws?.close(); });

renderUrlHistory();
checkPayload();
setUi("Closed", "Disconnected", "");