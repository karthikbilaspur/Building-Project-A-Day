const PROJECT_ID = "113";

const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];

const store = {
    get(k, fallback) {
        try {
            return JSON.parse(localStorage.getItem(PROJECT_ID + ":" + k)) ?? fallback;
        } catch {
            return fallback;
        }
    },
    set(k, v) {
        try {
            localStorage.setItem(PROJECT_ID + ":" + k, JSON.stringify(v));
        } catch {
            // private mode / quota full — selection just won't persist
        }
    }
};

const esc = s => String(s).replace(/[&<>"']/g, c =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const say = (selector, text) => {
    const el = $(selector);
    if (el) el.textContent = text;
};

const money = n => '₹' + Number(n).toLocaleString('en-IN');

const MAX_COMPARE = 3;

const products = [
    ['Nova X Phone', 'Electronics', 32999, 8.8, '📱', '6.5-inch OLED · 128 GB'],
    ['Pulse Headphones', 'Electronics', 5999, 9.1, '🎧', 'Noise cancelling · 30 h'],
    ['Orbit Watch', 'Electronics', 8999, 8.4, '⌚', 'GPS · Heart tracking'],
    ['Brew Coffee Maker', 'Home', 4499, 8.2, '☕', '1.2 L · Auto shutoff'],
    ['Air Purifier', 'Home', 10999, 9.0, '🌬️', 'HEPA · 450 sq ft'],
    ['Flex Yoga Mat', 'Fitness', 1299, 8.6, '🧘', '6 mm · Non-slip'],
    ['Trail Bottle', 'Fitness', 799, 8.1, '🥤', '750 ml · Steel'],
    ['Desk Lamp', 'Home', 1899, 8.5, '💡', 'Dimmable · USB-C']
].map((p, i) => ({
    id: i, name: p[0], category: p[1], price: p[2],
    rating: p[3], icon: p[4], spec: p[5]
}));

let selected = store.get('selected', [])
    .filter(id => products.some(p => p.id === id))
    .slice(0, MAX_COMPARE);

const root = $('#products');

function visibleProducts() {
    const q = $('#search').value.trim().toLowerCase();
    const cat = $('#category').value;
    const sort = $('#sort').value;

    const list = products.filter(p =>
        (p.name + ' ' + p.category + ' ' + p.spec).toLowerCase().includes(q) &&
        (cat === 'all' || p.category === cat)
    );

    if (sort === 'price-asc') list.sort((a, b) => a.price - b.price);
    if (sort === 'price-desc') list.sort((a, b) => b.price - a.price);
    if (sort === 'rating') list.sort((a, b) => b.rating - a.rating);

    return list;
}

function render() {
    const full = selected.length >= MAX_COMPARE;

    root.innerHTML = visibleProducts().map(p => {
        const checked = selected.includes(p.id);
        return `
        <article class="card ${checked ? 'selected' : ''}">
            <div class="product-art">${p.icon}</div>
            <span class="badge">${esc(p.category)}</span>
            <h3>${esc(p.name)}</h3>
            <p class="muted small">${esc(p.spec)}</p>
            <div class="row between">
                <strong>${money(p.price)}</strong>
                <span>★ ${p.rating.toFixed(1)}</span>
            </div>
            <label class="compare-label small">
                <input type="checkbox" class="compare-check" data-id="${p.id}"
                    ${checked ? 'checked' : ''}
                    ${full && !checked ? 'disabled' : ''}>
                ${full && !checked ? 'Compare full (3 max)' : 'Compare'}
            </label>
        </article>`;
    }).join('') || '<div class="empty">No matching products.</div>';

    say('#compare-count', selected.length
        ? `${selected.length} of ${MAX_COMPARE} products selected.`
        : 'Select up to 3 products to compare.');
    say('#compare-badge', `⚖️ ${selected.length} of ${MAX_COMPARE} selected`);
    $('#compare').disabled = selected.length < 2;
}

function renderComparison() {
    const chosen = selected
        .map(id => products.find(p => p.id === id))
        .filter(Boolean);

    if (chosen.length < 2) {
        $('#comparison').innerHTML =
            '<h2 class="section-title">Comparison</h2>' +
            '<p class="muted">Select at least 2 products to compare.</p>';
        return;
    }

    const cheapest = Math.min(...chosen.map(p => p.price));
    const bestRated = Math.max(...chosen.map(p => p.rating));

    const rows = [
        ['Price', p => money(p.price), p => p.price === cheapest],
        ['Rating', p => p.rating.toFixed(1) + '/10', p => p.rating === bestRated],
        ['Category', p => esc(p.category), () => false],
        ['Details', p => esc(p.spec), () => false]
    ];

    $('#comparison').innerHTML = `
        <h2 class="section-title">Comparison</h2>
        <div class="table-wrap">
            <table>
                <tr>
                    <th>Specification</th>
                    ${chosen.map(p => `<th>${p.icon} ${esc(p.name)}</th>`).join('')}
                </tr>
                ${rows.map(([label, fn, isBest]) => `
                <tr>
                    <th>${label}</th>
                    ${chosen.map(p =>
        `<td class="${isBest(p) ? 'best' : ''}">${fn(p)}${isBest(p) ? ' ✓' : ''}</td>`
    ).join('')}
                </tr>`).join('')}
            </table>
        </div>
        <p class="muted small">✓ marks the cheapest price and the highest rating.</p>`;

    $('#comparison').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

root.addEventListener('change', e => {
    if (!e.target.matches('.compare-check')) return;

    const id = +e.target.dataset.id;
    selected = e.target.checked
        ? [...selected, id].slice(0, MAX_COMPARE)
        : selected.filter(x => x !== id);

    store.set('selected', selected);
    render();
});

$('#search').oninput = render;
$('#category').onchange = render;
$('#sort').onchange = render;
$('#compare').onclick = renderComparison;

$('#clear-compare').onclick = () => {
    selected = [];
    store.set('selected', selected);
    render();
    $('#comparison').innerHTML =
        '<h2 class="section-title">Comparison</h2>' +
        '<p class="muted">Choose products above, then compare their specifications here.</p>';
};

render();
if (selected.length >= 2) renderComparison();