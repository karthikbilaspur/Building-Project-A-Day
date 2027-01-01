const PROJECT_ID = "108";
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

const BASES = [
    ["btc", "Bitcoin"], ["eth", "Ethereum"], ["sol", "Solana"], ["doge", "Dogecoin"],
    ["xrp", "XRP"], ["ada", "Cardano"], ["bnb", "BNB"], ["ltc", "Litecoin"]
];
const MAX_POINTS = 120;

let socket = null;
let quote = store.get("quote", "usdt");
let selected = store.get("asset", "btc");
let paused = false;
let manualClose = false;
let reconnectTimer = null;
let reconnectDelay = 1000;
let messageCount = 0;
let prices = {};    // symbol -> { price, change, high, low, volume, prev }
let history = {};   // symbol -> [price, ...]

$("quote").value = quote;

/* BTC quoted in BTC does not exist, so it drops out of the list */
const symbols = () => BASES
    .filter(([base]) => base !== quote)
    .map(([base, name]) => ({ base, name, symbol: base + quote }));

function decimals(price) {
    if (price >= 100) return 2;
    if (price >= 1) return 4;
    if (price >= 0.01) return 6;
    return 8;
}
function fmtPrice(price) {
    const text = price.toLocaleString(undefined, {
        minimumFractionDigits: decimals(price),
        maximumFractionDigits: decimals(price)
    });
    return quote === "usdt" ? "$" + text : text + " BTC";
}
const fmtChange = change => (change >= 0 ? "+" : "") + change.toFixed(2) + "%";
const fmtVolume = v => v >= 1e9 ? (v / 1e9).toFixed(2) + "B"
    : v >= 1e6 ? (v / 1e6).toFixed(2) + "M"
    : v >= 1e3 ? (v / 1e3).toFixed(1) + "K"
    : v.toFixed(0);

function setStatus(text, cls = "") {
    $("status").textContent = text;
    $("status").className = "pill " + cls;
}

/* ---------- Connection ---------- */

function connect() {
    clearTimeout(reconnectTimer);
    manualClose = false;
    if (socket) { socket.onclose = null; socket.close(); }

    const list = symbols();
    if (!list.some(s => s.base === selected)) selected = list[0].base;
    prices = {};
    history = {};
    messageCount = 0;
    buildAssetSelect();
    renderCoins();
    drawChart();
    $("assets").textContent = list.length;

    const streams = list.map(s => s.symbol + "@miniTicker").join("/");
    setStatus("Connecting…");
    socket = new WebSocket("wss://stream.binance.com:9443/stream?streams=" + streams);

    socket.onopen = () => {
        reconnectDelay = 1000;
        setStatus(paused ? "Paused" : "Live", paused ? "paused" : "live");
    };
    socket.onerror = () => setStatus("Feed error", "error");
    socket.onclose = () => {
        if (manualClose) return;
        setStatus("Disconnected, retrying…", "error");
        reconnectTimer = setTimeout(connect, reconnectDelay);
        reconnectDelay = Math.min(reconnectDelay * 2, 30000);
    };
    socket.onmessage = e => {
        if (paused) return;
        let payload;
        try { payload = JSON.parse(e.data).data; } catch { return; }
        if (!payload?.s) return;

        const symbol = payload.s.toLowerCase();
        const price = +payload.c;
        const open = +payload.o;
        const prev = prices[symbol]?.price;

        prices[symbol] = {
            price,
            prev,
            change: open ? (price - open) / open * 100 : 0,
            high: +payload.h,
            low: +payload.l,
            volume: +payload.q   // quote-asset volume
        };
        (history[symbol] ??= []).push(price);
        if (history[symbol].length > MAX_POINTS) history[symbol].shift();

        messageCount++;
        $("messages").textContent = messageCount.toLocaleString();
        $("updated").textContent = new Date().toLocaleTimeString();
        updateCoin(symbol);
        updateBest();
        if (symbol === selected + quote) drawChart();
    };
}

/* ---------- Rendering ---------- */

function buildAssetSelect() {
    $("asset").innerHTML = symbols()
        .map(s => `<option value="${s.base}">${s.base.toUpperCase()}</option>`)
        .join("");
    $("asset").value = selected;
}

function sortedSymbols() {
    const list = symbols();
    const mode = $("sort").value;
    if (mode === "default") return list;
    const value = s => {
        const p = prices[s.symbol];
        if (!p) return -Infinity;
        return mode.startsWith("change") ? p.change
            : mode.startsWith("price") ? p.price
            : p.volume;
    };
    return list.sort((a, b) =>
        mode.endsWith("asc") ? value(a) - value(b) : value(b) - value(a));
}

function renderCoins() {
    $("coins").innerHTML = sortedSymbols().map(s => `
        <article class="coin panel ${s.base === selected ? "selected" : ""}" data-coin="${s.symbol}">
            <div class="head">
                <b>${s.name}</b>
                <span class="symbol">${s.base.toUpperCase()} / ${quote.toUpperCase()}</span>
            </div>
            <strong data-price>Waiting…</strong>
            <em data-change>—</em>
            <canvas data-spark width="260" height="44"></canvas>
            <span class="range" data-range>24h range —</span>
            <button class="btn secondary small" data-watch="${s.base}">View chart</button>
        </article>`).join("");

    document.querySelectorAll("[data-watch]").forEach(btn => {
        btn.onclick = () => selectAsset(btn.dataset.watch);
    });
    symbols().forEach(s => updateCoin(s.symbol));
}

function updateCoin(symbol) {
    const card = document.querySelector(`[data-coin="${symbol}"]`);
    const p = prices[symbol];
    if (!card || !p) return;

    card.querySelector("[data-price]").textContent = fmtPrice(p.price);
    const changeEl = card.querySelector("[data-change]");
    changeEl.textContent = fmtChange(p.change) + " · 24h";
    changeEl.className = p.change >= 0 ? "up" : "down";
    card.querySelector("[data-range]").textContent =
        `24h ${fmtPrice(p.low)} – ${fmtPrice(p.high)} · vol ${fmtVolume(p.volume)}`;

    if (p.prev !== undefined && p.price !== p.prev) {
        card.classList.remove("flash-up", "flash-down");
        void card.offsetWidth;   // restart the transition
        card.classList.add(p.price > p.prev ? "flash-up" : "flash-down");
        setTimeout(() => card.classList.remove("flash-up", "flash-down"), 350);
    }
    drawSparkline(card.querySelector("[data-spark]"), history[symbol] || [], p.change >= 0);
}

function updateBest() {
    const entries = symbols()
        .filter(s => prices[s.symbol])
        .sort((a, b) => prices[b.symbol].change - prices[a.symbol].change);
    if (!entries.length) return;
    const top = entries[0];
    $("best").textContent =
        `${top.base.toUpperCase()} ${fmtChange(prices[top.symbol].change)}`;
    $("best").className = prices[top.symbol].change >= 0 ? "up" : "down";
}

function selectAsset(base) {
    selected = base;
    store.set("asset", base);
    $("asset").value = base;
    document.querySelectorAll(".coin").forEach(card =>
        card.classList.toggle("selected", card.dataset.coin === base + quote));
    drawChart();
}

/* ---------- Charts ---------- */

function drawSparkline(canvas, points, positive) {
    if (!canvas || points.length < 2) return;
    const x = canvas.getContext("2d");
    const w = canvas.width, h = canvas.height;
    const min = Math.min(...points), max = Math.max(...points);
    const range = max - min || 1;
    x.clearRect(0, 0, w, h);
    x.beginPath();
    points.forEach((v, i) => {
        const px = i / (points.length - 1) * w;
        const py = h - 4 - (v - min) / range * (h - 8);
        i ? x.lineTo(px, py) : x.moveTo(px, py);
    });
    x.lineWidth = 2;
    x.strokeStyle = positive ? "#5de0a5" : "#ff8996";
    x.stroke();
}

function drawChart() {
    const symbol = selected + quote;
    const points = history[symbol] || [];
    const name = BASES.find(([b]) => b === selected)?.[1] || selected.toUpperCase();
    $("chart-title").textContent =
        `${name} · ${selected.toUpperCase()} / ${quote.toUpperCase()} · recent price`;

    const canvas = $("chart");
    const dpr = window.devicePixelRatio || 1;
    const w = canvas.width = canvas.clientWidth * dpr;
    const h = canvas.height = 220 * dpr;
    const x = canvas.getContext("2d");
    x.clearRect(0, 0, w, h);

    if (points.length < 2) {
        $("chart-meta").textContent = "Waiting for data…";
        return;
    }

    const min = Math.min(...points), max = Math.max(...points);
    const range = max - min || 1;
    const padL = 8 * dpr, padR = 92 * dpr, padT = 14 * dpr, padB = 14 * dpr;
    const px = i => padL + i / (points.length - 1) * (w - padL - padR);
    const py = v => h - padB - (v - min) / range * (h - padT - padB);
    const positive = points.at(-1) >= points[0];
    const colour = positive ? "#5de0a5" : "#ff8996";

    /* Gridlines with price labels */
    x.font = `${11 * dpr}px Arial`;
    x.textBaseline = "middle";
    for (let i = 0; i <= 3; i++) {
        const value = min + range * i / 3;
        const y = py(value);
        x.strokeStyle = "#293650";
        x.lineWidth = 1;
        x.beginPath();
        x.moveTo(padL, y);
        x.lineTo(w - padR, y);
        x.stroke();
        x.fillStyle = "#9aa8c2";
        x.fillText(fmtPrice(value), w - padR + 8 * dpr, y);
    }

    /* Area fill, then the line */
    x.beginPath();
    points.forEach((v, i) => i ? x.lineTo(px(i), py(v)) : x.moveTo(px(i), py(v)));
    x.lineTo(px(points.length - 1), h - padB);
    x.lineTo(px(0), h - padB);
    x.closePath();
    x.fillStyle = positive ? "#5de0a522" : "#ff899622";
    x.fill();

    x.beginPath();
    points.forEach((v, i) => i ? x.lineTo(px(i), py(v)) : x.moveTo(px(i), py(v)));
    x.lineWidth = 2 * dpr;
    x.strokeStyle = colour;
    x.stroke();

    /* Last point marker */
    x.beginPath();
    x.arc(px(points.length - 1), py(points.at(-1)), 3.5 * dpr, 0, Math.PI * 2);
    x.fillStyle = colour;
    x.fill();

    const sessionChange = (points.at(-1) - points[0]) / points[0] * 100;
    $("chart-meta").textContent =
        `${points.length} updates · session ${fmtChange(sessionChange)} · ` +
        `low ${fmtPrice(min)} · high ${fmtPrice(max)} · now ${fmtPrice(points.at(-1))}`;
}

/* ---------- Controls ---------- */

$("quote").onchange = e => {
    quote = e.target.value;
    store.set("quote", quote);
    connect();
};
$("sort").onchange = renderCoins;
$("asset").onchange = e => selectAsset(e.target.value);
$("reconnect").onclick = connect;
$("pause").onclick = () => {
    paused = !paused;
    $("pause").textContent = paused ? "Resume feed" : "Pause feed";
    $("pause").setAttribute("aria-pressed", String(paused));
    setStatus(paused ? "Paused" : "Live", paused ? "paused" : "live");
};

let resizeTimer;
window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(drawChart, 150);
});
window.addEventListener("beforeunload", () => {
    manualClose = true;
    clearTimeout(reconnectTimer);
    socket?.close();
});

connect();