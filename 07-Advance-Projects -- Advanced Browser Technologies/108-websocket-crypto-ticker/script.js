// Live Crypto Ticker — one combined Binance stream, 4 symbols
const SYMBOLS = [
    { stream: 'btcusdt', label: '₿ BTC / USDT', decimals: 2 },
    { stream: 'ethusdt', label: 'Ξ ETH / USDT', decimals: 2 },
    { stream: 'solusdt', label: '◎ SOL / USDT', decimals: 2 },
    { stream: 'dogeusdt', label: 'Ð DOGE / USDT', decimals: 4 },
];
const $ = (id) => document.getElementById(id);
const state = {}; // stream -> { first, last, el, priceEl, changeEl }
const btcHistory = [];

// Build cards
SYMBOLS.forEach(({ stream, label }) => {
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `<div class="symbol">${label}</div>
    <div class="price">—</div><div class="change">waiting…</div>`;
    $('grid').appendChild(card);
    state[stream] = {
        first: null, last: null, card,
        priceEl: card.querySelector('.price'),
        changeEl: card.querySelector('.change'),
    };
});

function connect() {
    const streams = SYMBOLS.map((s) => `${s.stream}@trade`).join('/');
    const socket = new WebSocket(`wss://stream.binance.com:9443/stream?streams=${streams}`);

    socket.addEventListener('open', () => {
        $('status').classList.add('live');
        $('status-text').textContent = 'Live';
    });

    socket.addEventListener('message', (event) => {
        const { stream, data } = JSON.parse(event.data);
        const symbol = stream.split('@')[0];
        const config = SYMBOLS.find((s) => s.stream === symbol);
        const entry = state[symbol];
        const price = parseFloat(data.p);
        if (!config || !entry || Number.isNaN(price)) return;

        if (entry.first === null) entry.first = price;
        const direction = entry.last === null || price === entry.last
            ? null : price > entry.last ? 'up' : 'down';
        entry.last = price;

        entry.priceEl.textContent =
            '$' + price.toLocaleString('en-US', {
                minimumFractionDigits: config.decimals,
                maximumFractionDigits: config.decimals,
            });

        const change = ((price - entry.first) / entry.first) * 100;
        entry.changeEl.textContent =
            `${change >= 0 ? '▲' : '▼'} ${Math.abs(change).toFixed(3)}% this session`;
        entry.changeEl.className = `change ${change >= 0 ? 'up' : 'down'}`;

        if (direction) {
            entry.card.classList.remove('up', 'down');
            void entry.card.offsetWidth;
            entry.card.classList.add(direction);
        }

        if (symbol === 'btcusdt') {
            btcHistory.push(price);
            if (btcHistory.length > 60) btcHistory.shift();
            drawChart();
        }
    });

    socket.addEventListener('close', () => {
        $('status').classList.remove('live');
        $('status-text').textContent = 'Reconnecting…';
        setTimeout(connect, 3000);
    });
    socket.addEventListener('error', () => socket.close());
}

function drawChart() {
    const canvas = $('chart');
    const dpr = window.devicePixelRatio || 1;
    const width = canvas.clientWidth;
    const height = 180;
    if (canvas.width !== width * dpr) {
        canvas.width = width * dpr;
        canvas.height = height * dpr;
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    if (btcHistory.length < 2) return;

    const min = Math.min(...btcHistory);
    const max = Math.max(...btcHistory);
    const range = max - min || 1;
    const rising = btcHistory.at(-1) >= btcHistory[0];
    const color = rising ? '#48bb78' : '#f56565';

    ctx.beginPath();
    btcHistory.forEach((price, i) => {
        const x = (i / (btcHistory.length - 1)) * (width - 16) + 8;
        const y = height - 14 - ((price - min) / range) * (height - 28);
        i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    });
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.5;
    ctx.lineJoin = 'round';
    ctx.stroke();

    // Fill under the line
    ctx.lineTo(width - 8, height);
    ctx.lineTo(8, height);
    ctx.closePath();
    ctx.fillStyle = rising ? 'rgba(72,187,120,.15)' : 'rgba(245,101,101,.15)';
    ctx.fill();

    $('chart-hint').textContent =
        `Range $${min.toLocaleString()} – $${max.toLocaleString()} · ${btcHistory.length} trades`;
}

window.addEventListener('resize', drawChart);
connect();
$('year').textContent = new Date().getFullYear();