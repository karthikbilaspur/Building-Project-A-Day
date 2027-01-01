const PROJECT_ID = "106";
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

const SUPPORTED = "BroadcastChannel" in window;
const myId = crypto.randomUUID?.() || String(Math.random());
const EMOJIS = ["😀", "😂", "👍", "❤️", "🔥", "🎉", "🤔", "👀", "🙌", "💯"];
const COLORS = ["#8b9cff", "#50d6bd", "#f5c76b", "#ff9db0", "#a5e07f", "#c9a7ff", "#7dd3fc", "#ffb86b"];

let bus = null;
let myName = "";
let room = "general";
let joined = false;
let peers = new Map();        // id -> { name, seen }
let typingPeers = new Map();  // id -> { name, until }
let history = [];             // { name, message, time, mine, system }
let typingTimer = null;
let heartbeatTimer = null;
let unread = 0;

const baseTitle = document.title;

/* Stable colour per person, derived from their id */
function colorFor(id) {
    let hash = 0;
    for (const ch of String(id)) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
    return COLORS[hash % COLORS.length];
}
const initial = name => (name || "?").trim().charAt(0).toUpperCase() || "?";

function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, c =>
        ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function announce(type, data = {}) {
    bus?.postMessage({ type, id: myId, name: myName, room, ...data });
}

/* ---------- Presence ---------- */

function renderMembers() {
    const people = [
        ...(joined ? [{ id: myId, name: myName + " (you)" }] : []),
        ...[...peers.entries()].map(([id, p]) => ({ id, name: p.name }))
    ];
    $("members").textContent =
        `${people.length} member${people.length === 1 ? "" : "s"}`;
    $("presence").textContent = !SUPPORTED ? "BroadcastChannel unavailable"
        : joined ? `Online · ${people.length} here` : "Not joined";
    $("presence").className = "pill" + (joined ? " online" : "");
    $("member-list").innerHTML = people.map(p => `
        <span class="member">
            <span class="avatar" style="background:${colorFor(p.id)}">${escapeHtml(initial(p.name))}</span>
            ${escapeHtml(p.name)}<span class="dot"></span>
        </span>`).join("");
}

/* Peers that stop heartbeating are removed, so a crashed or
   force-closed tab does not stay "online" forever. */
function prunePeers() {
    const cutoff = Date.now() - 7000;
    let changed = false;
    for (const [id, peer] of peers) {
        if (peer.seen < cutoff) {
            peers.delete(id);
            typingPeers.delete(id);
            addMessage("Room", `${peer.name} disconnected`, { system: true });
            changed = true;
        }
    }
    if (changed) { renderMembers(); renderTyping(); }
}

/* ---------- Messages ---------- */

function addMessage(name, message, { mine = false, system = false, time = Date.now(), id = "" } = {}) {
    history.push({ name, message, mine, system, time });
    if (history.length > 200) history.shift();

    const el = document.createElement("div");
    el.className = "bubble" + (mine ? " mine" : "") + (system ? " system" : "");
    el.innerHTML = `
        <span class="meta">
            <span class="avatar" style="background:${colorFor(id || name)}">${escapeHtml(initial(name))}</span>
            <b>${escapeHtml(name)}</b>
            <span>${new Date(time).toLocaleTimeString()}</span>
        </span>
        <p>${escapeHtml(message)}</p>`;
    $("messages").append(el);
    $("messages").scrollTop = $("messages").scrollHeight;

    if (!mine && !system && document.hidden) {
        unread++;
        document.title = `(${unread}) ${baseTitle}`;
    }
}

function renderTyping() {
    const names = [...typingPeers.values()]
        .filter(t => t.until > Date.now())
        .map(t => t.name);
    $("typing").textContent = !names.length ? ""
        : names.length === 1 ? `${names[0]} is typing…`
        : names.length === 2 ? `${names[0]} and ${names[1]} are typing…`
        : `${names.length} people are typing…`;
}

/* ---------- Join / leave ---------- */

function join() {
    if (joined || !SUPPORTED) return;
    myName = $("name").value.trim() || "Guest-" + Math.floor(Math.random() * 900 + 100);
    $("name").value = myName;
    room = $("room").value;
    store.set("name", myName);
    store.set("room", room);

    bus = new BroadcastChannel(`advanced-browser-chat-${room}`);
    bus.onmessage = onBusMessage;
    joined = true;

    $("name").disabled = $("room").disabled = $("join").disabled = true;
    $("leave").disabled = false;
    $("message").disabled = $("send").disabled = false;
    $("room-title").textContent = "# " + room;
    $("messages").innerHTML = "";
    history = [];

    addMessage("Room", `You joined #${room} as ${myName}`, { system: true });
    announce("join");
    announce("history-request");
    renderMembers();
    $("message").focus();

    clearInterval(heartbeatTimer);
    heartbeatTimer = setInterval(() => { announce("heartbeat"); prunePeers(); renderTyping(); }, 3000);
}

function leave(reason = "left") {
    if (!joined) return;
    announce("leave");
    clearInterval(heartbeatTimer);
    bus?.close();
    bus = null;
    joined = false;
    peers.clear();
    typingPeers.clear();

    $("name").disabled = $("room").disabled = $("join").disabled = false;
    $("leave").disabled = true;
    $("message").disabled = $("send").disabled = true;
    addMessage("Room", `You ${reason} #${room}`, { system: true });
    renderMembers();
    renderTyping();
}

/* ---------- Incoming ---------- */

function onBusMessage(e) {
    const d = e.data;
    if (!d || d.id === myId || d.room !== room) return;

    const known = peers.has(d.id);
    if (d.type !== "leave") peers.set(d.id, { name: d.name, seen: Date.now() });

    switch (d.type) {
        case "join":
            announce("hello");
            addMessage("Room", `${d.name} joined`, { system: true });
            break;
        case "hello":
            if (!known) renderMembers();
            break;
        case "heartbeat":
            if (!known) { announce("hello"); }
            break;
        case "leave":
            peers.delete(d.id);
            typingPeers.delete(d.id);
            addMessage("Room", `${d.name} left`, { system: true });
            break;
        case "message":
            typingPeers.delete(d.id);
            addMessage(d.name, d.message, { id: d.id, time: d.time });
            break;
        case "typing":
            if (d.active) typingPeers.set(d.id, { name: d.name, until: Date.now() + 2500 });
            else typingPeers.delete(d.id);
            renderTyping();
            break;
        case "history-request":
            /* Only the longest-present tab answers, to avoid duplicates.
               Simplest reliable rule: the tab with the most history replies,
               and the requester ignores history if it already has messages. */
            if (history.some(h => !h.system)) {
                announce("history", {
                    to: d.id,
                    items: history.filter(h => !h.system).slice(-30)
                        .map(h => ({ name: h.name, message: h.message, time: h.time }))
                });
            }
            break;
        case "history":
            if (d.to === myId && !history.some(h => !h.system)) {
                d.items.forEach(item =>
                    addMessage(item.name, item.message, { time: item.time, id: item.name }));
                if (d.items.length) {
                    addMessage("Room", `Loaded ${d.items.length} earlier messages`, { system: true });
                }
            }
            break;
    }
    renderMembers();
}

/* ---------- Controls ---------- */

$("join").onclick = join;
$("leave").onclick = () => leave();
$("name").onkeydown = e => { if (e.key === "Enter") join(); };

$("form").onsubmit = e => {
    e.preventDefault();
    const message = $("message").value.trim();
    if (!message || !joined) return;
    const time = Date.now();
    addMessage(myName, message, { mine: true, id: myId, time });
    announce("message", { message, time });
    $("message").value = "";
    $("char-count").textContent = "0 / 500";
    announce("typing", { active: false });
};

$("message").oninput = () => {
    $("char-count").textContent = `${$("message").value.length} / 500`;
    if (!joined) return;
    announce("typing", { active: true });
    clearTimeout(typingTimer);
    typingTimer = setTimeout(() => announce("typing", { active: false }), 1200);
};

$("emoji-row").innerHTML = EMOJIS
    .map(e => `<button type="button" data-emoji="${e}" aria-label="Insert ${e}">${e}</button>`)
    .join("");
$("emoji-row").onclick = e => {
    const btn = e.target.closest("[data-emoji]");
    if (!btn || $("message").disabled) return;
    $("message").value = ($("message").value + btn.dataset.emoji).slice(0, 500);
    $("message").dispatchEvent(new Event("input"));
    $("message").focus();
};

$("clear").onclick = () => {
    history = [];
    $("messages").innerHTML = '<p class="muted">Chat cleared locally. Other tabs still see their copy.</p>';
};

$("export").onclick = () => {
    const text = history
        .map(h => `[${new Date(h.time).toLocaleTimeString()}] ${h.system ? "* " : h.name + ": "}${h.message}`)
        .join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
    a.download = `chat-${room}.txt`;
    a.click();
    URL.revokeObjectURL(a.href);
};

document.addEventListener("visibilitychange", () => {
    if (!document.hidden) { unread = 0; document.title = baseTitle; }
});
window.addEventListener("beforeunload", () => { if (joined) announce("leave"); bus?.close(); });

/* Restore last name and room */
$("name").value = store.get("name", "");
$("room").value = store.get("room", "general");
$("room-title").textContent = "# " + $("room").value;
if (!SUPPORTED) {
    $("join").disabled = true;
    $("messages").innerHTML =
        '<p class="muted">BroadcastChannel is not supported in this browser. Try a recent Chrome, Edge, Firefox, or Safari.</p>';
}
renderMembers();