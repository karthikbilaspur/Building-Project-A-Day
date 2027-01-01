const PROJECT_ID = "109";
const $ = id => document.getElementById(id);
const stage = $("stage"), canvas = $("board");
const ctx = canvas.getContext("2d");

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
const myId = crypto.randomUUID?.() || Math.random().toString(36).slice(2);

let bus = null;
let room = store.get("room", "general");
let tool = "pen";
let peers = new Map();       // id -> { name, color, seen }
let strokes = [];            // every stroke on the board, in order
let active = null;           // stroke currently being drawn by me
let cursorQueued = null;
let cursorFrame = null;

$("name").value = store.get("name", "Guest");
$("color").value = store.get("color", "#6c7cff");
$("room").value = room;

/* Coordinates are normalised to 0..1, so tabs with different window
   sizes still draw in the same place. */
const toNorm = e => {
    const r = canvas.getBoundingClientRect();
    return {
        x: Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)),
        y: Math.min(1, Math.max(0, (e.clientY - r.top) / r.height))
    };
};
const px = p => ({ x: p.x * stage.clientWidth, y: p.y * stage.clientHeight });

/* ---------- Drawing ---------- */

function drawStroke(s) {
    if (!s.points.length) return;
    ctx.save();
    ctx.strokeStyle = s.color;
    ctx.lineWidth = s.size;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.globalCompositeOperation = s.tool === "eraser" ? "destination-out" : "source-over";

    const a = px(s.points[0]);
    const b = px(s.points.at(-1));
    ctx.beginPath();
    if (s.tool === "line" || s.tool === "rect" || s.tool === "circle") {
        if (s.tool === "line") { ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); }
        if (s.tool === "rect") ctx.rect(a.x, a.y, b.x - a.x, b.y - a.y);
        if (s.tool === "circle") {
            ctx.ellipse((a.x + b.x) / 2, (a.y + b.y) / 2,
                Math.abs(b.x - a.x) / 2, Math.abs(b.y - a.y) / 2, 0, 0, Math.PI * 2);
        }
    } else if (s.points.length === 1) {
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(a.x + 0.01, a.y);   // a dot
    } else {
        ctx.moveTo(a.x, a.y);
        for (const point of s.points.slice(1)) {
            const p = px(point);
            ctx.lineTo(p.x, p.y);
        }
    }
    ctx.stroke();
    ctx.restore();
}

/* The board is a list of strokes, not pixels, so resize, undo and
   late-joiner sync are all just redraws. */
function redraw() {
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.restore();
    strokes.forEach(drawStroke);
    if (active) drawStroke(active);
}

function resize() {
    const r = stage.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(r.width * dpr);
    canvas.height = Math.round(r.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    redraw();
}
let resizeTimer;
window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resize, 120);
});

/* ---------- Presence and cursors ---------- */

function send(type, data = {}) {
    bus?.postMessage({
        id: myId, type, room,
        name: $("name").value.trim() || "Guest",
        color: $("color").value,
        ...data
    });
}

function renderPresence() {
    const count = peers.size + 1;
    $("peers").textContent = `${count} participant${count === 1 ? "" : "s"}` +
        (peers.size ? ": " + [...peers.values()].map(p => p.name).join(", ") : "");
    $("presence").textContent = SUPPORTED ? `Room active · #${room}` : "BroadcastChannel unavailable";
    $("presence").className = "pill" + (SUPPORTED ? " live" : "");
}

function showCursor(p) {
    let el = document.getElementById("cursor-" + p.id);
    if (!el) {
        el = document.createElement("div");
        el.id = "cursor-" + p.id;
        el.className = "remote-cursor";
        el.innerHTML = "<i></i><b></b>";
        $("cursors").append(el);
    }
    const pos = px(p);
    el.style.transform = `translate(${pos.x - 2}px, ${pos.y - 2}px)`;
    el.querySelector("i").style.background = p.color;
    el.querySelector("b").textContent = p.name;
    el.querySelector("b").style.background = p.color;
}

function removeCursor(id) {
    document.getElementById("cursor-" + id)?.remove();
}

/* Tabs that stop heartbeating are pruned, so closed tabs do not
   leave ghost cursors and fake participants behind. */
function prunePeers() {
    const cutoff = Date.now() - 7000;
    let changed = false;
    for (const [id, peer] of peers) {
        if (peer.seen < cutoff) {
            peers.delete(id);
            removeCursor(id);
            changed = true;
        }
    }
    if (changed) renderPresence();
}

/* ---------- Room ---------- */

function joinRoom(nextRoom) {
    room = nextRoom;
    store.set("room", room);
    bus?.close();
    peers.clear();
    strokes = [];
    active = null;
    $("cursors").innerHTML = "";
    redraw();

    if (!SUPPORTED) { renderPresence(); return; }
    bus = new BroadcastChannel(`live-cursor-whiteboard-${room}`);
    bus.onmessage = onMessage;
    send("hello");
    send("state-request");
    renderPresence();
}

function onMessage(e) {
    const p = e.data;
    if (!p || p.id === myId || p.room !== room) return;

    if (p.type !== "leave") {
        const isNew = !peers.has(p.id);
        peers.set(p.id, { name: p.name, color: p.color, seen: Date.now() });
        if (isNew) renderPresence();
    }

    switch (p.type) {
        case "hello":
            send("hello-ack");
            renderPresence();
            break;
        case "hello-ack":
        case "heartbeat":
            renderPresence();
            break;
        case "leave":
            peers.delete(p.id);
            removeCursor(p.id);
            renderPresence();
            break;
        case "move":
            showCursor(p);
            break;
        case "stroke":
            /* Replace by id so live updates and the final stroke agree */
            strokes = strokes.filter(s => s.id !== p.stroke.id);
            strokes.push(p.stroke);
            redraw();
            break;
        case "undo":
            strokes = strokes.filter(s => s.id !== p.strokeId);
            redraw();
            break;
        case "clear":
            strokes = [];
            redraw();
            $("status").textContent = `${p.name} cleared the board.`;
            break;
        case "state-request":
            if (strokes.length) send("state", { to: p.id, strokes });
            break;
        case "state":
            if (p.to === myId && !strokes.length) {
                strokes = p.strokes;
                redraw();
                $("status").textContent = `Synced ${strokes.length} strokes from another tab.`;
            }
            break;
    }
}

/* ---------- Pointer ---------- */

canvas.addEventListener("pointerdown", e => {
    canvas.setPointerCapture(e.pointerId);
    active = {
        id: myId + ":" + Date.now() + ":" + Math.random().toString(36).slice(2, 7),
        author: myId,
        tool,
        color: $("color").value,
        size: tool === "eraser" ? +$("size").value * 4 : +$("size").value,
        points: [toNorm(e)]
    };
    redraw();
});

canvas.addEventListener("pointermove", e => {
    const point = toNorm(e);

    /* Throttle cursor broadcasts to one per animation frame */
    cursorQueued = point;
    if (!cursorFrame) {
        cursorFrame = requestAnimationFrame(() => {
            if (cursorQueued) send("move", cursorQueued);
            cursorQueued = null;
            cursorFrame = null;
        });
    }

    if (!active) return;
    if (active.tool === "pen" || active.tool === "eraser") {
        const last = active.points.at(-1);
        if (Math.hypot(point.x - last.x, point.y - last.y) < 0.0015) return;
        active.points.push(point);
    } else {
        active.points = [active.points[0], point];
    }
    redraw();
    send("stroke", { stroke: active });
});

function finishStroke() {
    if (!active) return;
    strokes.push(active);
    send("stroke", { stroke: active });
    active = null;
    redraw();
}
canvas.addEventListener("pointerup", finishStroke);
canvas.addEventListener("pointercancel", finishStroke);

/* ---------- Controls ---------- */

document.querySelectorAll("[data-tool]").forEach(btn => {
    btn.onclick = () => {
        tool = btn.dataset.tool;
        document.querySelectorAll("[data-tool]").forEach(b =>
            b.classList.toggle("active", b === btn));
    };
});
$("size").oninput = e => { $("size-value").textContent = e.target.value; };
$("name").oninput = e => { store.set("name", e.target.value); send("heartbeat"); };
$("color").oninput = e => { store.set("color", e.target.value); send("heartbeat"); };
$("room").onchange = e => joinRoom(e.target.value);

$("undo").onclick = () => {
    const mine = [...strokes].reverse().find(s => s.author === myId);
    if (!mine) {
        $("status").textContent = "Nothing of yours to undo.";
        return;
    }
    strokes = strokes.filter(s => s.id !== mine.id);
    redraw();
    send("undo", { strokeId: mine.id });
};

$("clear").onclick = () => {
    if (!strokes.length) return;
    if (!confirm("Clear the board for everyone in this room?")) return;
    strokes = [];
    redraw();
    send("clear");
    $("status").textContent = "Board cleared for everyone.";
};

$("download").onclick = () => {
    /* Flatten onto the board background, since the canvas is transparent */
    const flat = document.createElement("canvas");
    flat.width = canvas.width;
    flat.height = canvas.height;
    const fctx = flat.getContext("2d");
    fctx.fillStyle = "#101a31";
    fctx.fillRect(0, 0, flat.width, flat.height);
    fctx.drawImage(canvas, 0, 0);
    const a = document.createElement("a");
    a.href = flat.toDataURL("image/jpeg", 0.92);
    a.download = `whiteboard-${room}.jpg`;
    a.click();
};

setInterval(() => { send("heartbeat"); prunePeers(); }, 3000);
window.addEventListener("beforeunload", () => { send("leave"); bus?.close(); });

resize();
joinRoom(room);
if (!SUPPORTED) {
    $("status").textContent =
        "BroadcastChannel is not supported in this browser. Drawing still works locally.";
}