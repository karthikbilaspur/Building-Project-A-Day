const LAPTOPS = [
    {
        id: 1, name: "【entity-Dell¦canonical_name=Dell】 XPS 13", emoji: "💻", tagline: "Premium ultrabook", price: 999.99,
        cpu: "【entity-Intel¦canonical_name=Intel】 Core i7", cpuScore: 88, ram: 16, storage: 512, display: 13.4, resolution: "1920×1200",
        battery: 12, weight: 1.19, gpu: "【entity-Intel¦canonical_name=Intel】 Iris Xe", os: "Windows 11", rating: 4.7
    },
    {
        id: 2, name: "MacBook Air M1", emoji: "🍎", tagline: "Silent, fanless, all-day battery", price: 899.99,
        cpu: "【entity-Apple¦canonical_name=Apple】 M1", cpuScore: 92, ram: 8, storage: 256, display: 13.3, resolution: "2560×1600",
        battery: 15, weight: 1.29, gpu: "【entity-Apple¦canonical_name=Apple】 7-core GPU", os: "macOS", rating: 4.8
    },
    {
        id: 3, name: "【entity-Dell¦canonical_name=Dell】 Inspiron 15", emoji: "🖥️", tagline: "Budget everyday laptop", price: 599.99,
        cpu: "【entity-Intel¦canonical_name=Intel】 Core i5", cpuScore: 72, ram: 8, storage: 512, display: 15.6, resolution: "1920×1080",
        battery: 7, weight: 1.85, gpu: "【entity-Intel¦canonical_name=Intel】 UHD", os: "Windows 11", rating: 4.3
    },
    {
        id: 4, name: "HP Envy x360", emoji: "🔄", tagline: "2-in-1 convertible touchscreen", price: 699.99,
        cpu: "AMD Ryzen 5", cpuScore: 80, ram: 16, storage: 512, display: 15.6, resolution: "1920×1080",
        battery: 10, weight: 1.82, gpu: "AMD Radeon", os: "Windows 11", rating: 4.5
    },
    {
        id: 5, name: "Lenovo ThinkPad X1", emoji: "⌨️", tagline: "Business flagship, best keyboard", price: 1299.99,
        cpu: "Intel Core i7", cpuScore: 90, ram: 16, storage: 1024, display: 14, resolution: "1920×1200",
        battery: 13, weight: 1.12, gpu: "Intel Iris Xe", os: "Windows 11 Pro", rating: 4.8
    },
    {
        id: 6, name: "ASUS ROG Strix", emoji: "🎮", tagline: "Gaming beast", price: 1499.99,
        cpu: "AMD Ryzen 9", cpuScore: 98, ram: 32, storage: 1024, display: 17.3, resolution: "2560×1440",
        battery: 6, weight: 2.8, gpu: "RTX 4070", os: "Windows 11", rating: 4.6
    }
];

// Spec rows: label, display formatter, numeric value, higher-is-better?
const SPECS = [
    { label: "Price", format: l => `$${l.price.toFixed(2)}`, value: l => l.price, higherBetter: false },
    { label: "Processor", format: l => l.cpu, value: l => l.cpuScore, higherBetter: true },
    { label: "RAM", format: l => `${l.ram}GB`, value: l => l.ram, higherBetter: true },
    { label: "Storage", format: l => l.storage >= 1024 ? "1TB SSD" : `${l.storage}GB SSD`, value: l => l.storage, higherBetter: true },
    { label: "Display", format: l => `${l.display}"`, value: l => l.display, higherBetter: true },
    { label: "Resolution", format: l => l.resolution, value: null },
    { label: "Battery Life", format: l => `${l.battery} hours`, value: l => l.battery, higherBetter: true },
    { label: "Weight", format: l => `${l.weight} kg`, value: l => l.weight, higherBetter: false },
    { label: "Graphics", format: l => l.gpu, value: null },
    { label: "Operating System", format: l => l.os, value: null },
    { label: "Rating", format: l => `⭐ ${l.rating}/5`, value: l => l.rating, higherBetter: true }
];

const selectA = document.getElementById('select-a');
const selectB = document.getElementById('select-b');

function fillSelect(select, selectedId) {
    select.innerHTML = LAPTOPS.map(l =>
        `<option value="${l.id}" ${l.id === selectedId ? 'selected' : ''}>${l.emoji} ${l.name}</option>`
    ).join('');
}

function cardHtml(l, wins) {
    return `
        <div class="emoji">${l.emoji}</div>
        <h2>${l.name}</h2>
        <p class="tagline">${l.tagline}</p>
        <div class="price">$${l.price.toFixed(2)}</div>
        <span class="score-badge">🏆 Wins ${wins} categories</span>`;
}

function compare() {
    const a = LAPTOPS.find(l => l.id === Number(selectA.value));
    const b = LAPTOPS.find(l => l.id === Number(selectB.value));

    let winsA = 0, winsB = 0;
    const rows = SPECS.map(spec => {
        let classA = '', classB = '';
        if (spec.value) {
            const va = spec.value(a), vb = spec.value(b);
            if (va !== vb) {
                const aWins = spec.higherBetter ? va > vb : va < vb;
                if (aWins) { classA = 'winner'; winsA++; }
                else { classB = 'winner'; winsB++; }
            }
        }
        return `<tr>
            <td>${spec.label}</td>
            <td class="${classA}">${spec.format(a)}</td>
            <td class="${classB}">${spec.format(b)}</td>
        </tr>`;
    }).join('');

    document.getElementById('card-a').innerHTML = cardHtml(a, winsA);
    document.getElementById('card-b').innerHTML = cardHtml(b, winsB);
    document.getElementById('spec-table').innerHTML = `
        <tr><th>Specification</th><th>${a.name}</th><th>${b.name}</th></tr>${rows}`;

    document.getElementById('verdict').textContent =
        a.id === b.id ? "⚠️ Pick two different laptops to compare." :
            winsA === winsB ? `🤝 It's a tie, ${winsA}–${winsB}! Choose by price or OS preference.` :
                `🏆 Verdict: ${winsA > winsB ? a.name : b.name} wins ${Math.max(winsA, winsB)}–${Math.min(winsA, winsB)} on specs.`;
}

selectA.addEventListener('change', compare);
selectB.addEventListener('change', compare);

// Recommended laptops grid
function displayProducts() {
    document.querySelector('.product-grid').innerHTML = LAPTOPS.map(l => `
        <div class="product">
            <div class="emoji">${l.emoji}</div>
            <div class="product-info">
                <h3>${l.name}</h3>
                <p>${l.cpu}, ${l.ram}GB RAM, ${l.storage >= 1024 ? '1TB' : l.storage + 'GB'} SSD</p>
                <p>⭐ ${l.rating}/5 • 🔋 ${l.battery}h • ⚖️ ${l.weight}kg</p>
                <p class="price">$${l.price.toFixed(2)}</p>
                <button class="compare-btn" data-id="${l.id}">Compare This</button>
            </div>
        </div>`).join('');
}

// "Compare This" loads the laptop into slot B and scrolls up
document.querySelector('.product-grid').addEventListener('click', (e) => {
    const btn = e.target.closest('.compare-btn');
    if (!btn) return;
    selectB.value = btn.dataset.id;
    compare();
    document.getElementById('compare').scrollIntoView({ behavior: 'smooth' });
});

// Init: Dell XPS 13 vs MacBook Air, like the original
fillSelect(selectA, 1);
fillSelect(selectB, 2);
displayProducts();
compare();