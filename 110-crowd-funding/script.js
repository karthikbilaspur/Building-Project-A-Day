
const GOAL = 100_00_00_000;        // ₹100 crore
const COST_PER_TREE = 100;         // ₹100 = 1 tree
const CO2_PER_TREE_YEAR = 21;      // kg CO₂ absorbed per tree per year

// Campaign seed + your saved donations (persist across refresh)
const SEED_AMOUNT = 12_40_00_000;  // ₹12.40 Cr already raised
const SEED_DONORS = 48213;
let myDonations = JSON.parse(localStorage.getItem('greentarget-donations') || '[]');

const $ = id => document.getElementById(id);
const escapeHtml = s => { const d = document.createElement('div'); d.textContent = s; return d.innerHTML; };

// Indian formatting: ₹12.40 Cr / ₹5.20 L / ₹1,000
function formatINR(n) {
    if (n >= 1e7) return `₹${(n / 1e7).toFixed(2)} Cr`;
    if (n >= 1e5) return `₹${(n / 1e5).toFixed(2)} L`;
    return '₹' + n.toLocaleString('en-IN');
}
const totalAmount = () => SEED_AMOUNT + myDonations.reduce((s, d) => s + d.amount, 0);

function renderStats(animate = false) {
    const amount = totalAmount();
    const trees = Math.floor(amount / COST_PER_TREE);
    const target = $('current-amount');

    if (animate) {
        const start = amount - (myDonations.at(-1)?.amount || 0);
        const t0 = performance.now();
        const tick = now => {
            const p = Math.min(1, (now - t0) / 900);
            target.textContent = formatINR(Math.round(start + (amount - start) * p));
            if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
    } else {
        target.textContent = formatINR(amount);
    }

    $('progress-fill').style.width = `${Math.min(100, (amount / GOAL) * 100)}%`;
    $('progress-pct').textContent = `${((amount / GOAL) * 100).toFixed(1)}%`;
    $('donor-count').textContent = (SEED_DONORS + myDonations.length).toLocaleString('en-IN');
    $('trees-planted').textContent = trees.toLocaleString('en-IN');
    $('carbon-sequestered').textContent = (trees * CO2_PER_TREE_YEAR).toLocaleString('en-IN');
    $('oxygen').textContent = (trees * 2).toLocaleString('en-IN');
}

// --- Live updates feed ---
const FEED_SEED = [
    '🌳 500 neem saplings planted near Mysuru, Karnataka',
    '💚 Priya from Pune donated ₹2,000 — 20 trees!',
    '🌱 Monsoon plantation drive started in Wayanad, Kerala',
    '💚 Anonymous donor contributed ₹10,000 — 100 trees!',
    '🏫 Students of DPS Bengaluru planted 300 saplings',
    '🌿 Survival audit: 91% of last year\'s saplings thriving'
];
function addUpdate(text, mine = false) {
    const li = document.createElement('li');
    li.textContent = text;
    if (mine) li.className = 'mine';
    $('update-list').prepend(li);
}
FEED_SEED.forEach(u => addUpdate(u));
myDonations.forEach(d =>
    addUpdate(`💚 ${d.name} donated ${formatINR(d.amount)} — ${Math.floor(d.amount / COST_PER_TREE)} tree(s) planted!`, true));

// Simulated live donations from others
const NAMES = ['Ananya', 'Rohan', 'Sneha', 'Arjun', 'Divya', 'Vikram', 'Meera', 'Kiran'];
const CITIES = ['Mumbai', 'Delhi', 'Chennai', 'Hyderabad', 'Kolkata', 'Jaipur', 'Kochi'];
setInterval(() => {
    const amount = [100, 200, 500, 1000, 2000][Math.floor(Math.random() * 5)];
    addUpdate(`💚 ${NAMES[Math.floor(Math.random() * NAMES.length)]} from ${CITIES[Math.floor(Math.random() * CITIES.length)]} donated ${formatINR(amount)} — ${amount / COST_PER_TREE} tree(s)!`);
}, 14000);

// --- Donation form ---
$('donate-btn').addEventListener('click', () => {
    document.getElementById('donate').scrollIntoView({ behavior: 'smooth' });
    setTimeout(() => $('amount').focus(), 600);
});

document.querySelectorAll('.preset').forEach(btn =>
    btn.addEventListener('click', () => {
        document.querySelectorAll('.preset').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        $('amount').value = btn.dataset.amount;
        updateImpact();
    }));

function updateImpact() {
    const amount = Number($('amount').value);
    $('impact-preview').textContent = amount >= COST_PER_TREE
        ? `🌳 Your ${formatINR(amount)} plants ${Math.floor(amount / COST_PER_TREE)} tree(s) — absorbing ${(Math.floor(amount / COST_PER_TREE) * CO2_PER_TREE_YEAR).toLocaleString('en-IN')} kg CO₂/year`
        : amount > 0 ? '🌱 Every rupee helps — ₹100 plants a full tree' : '';
}
$('amount').addEventListener('input', updateImpact);

$('anonymous').addEventListener('change', e => {
    $('name').disabled = e.target.checked;
    $('email').disabled = e.target.checked;
    if (e.target.checked) { $('name').value = ''; $('email').value = ''; }
});

$('donation-form').addEventListener('submit', e => {
    e.preventDefault();
    const amount = Math.floor(Number($('amount').value));
    const anonymous = $('anonymous').checked;
    const name = anonymous ? 'Anonymous' : $('name').value.trim();
    const email = $('email').value.trim();
    const msg = $('donation-success-message');

    if (!amount || amount < 10) {
        msg.textContent = '❌ Minimum donation is ₹10.';
        msg.style.color = '#c62828';
        return;
    }
    if (!anonymous && (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) {
        msg.textContent = '❌ Please enter your name and a valid email, or tick "Donate anonymously".';
        msg.style.color = '#c62828';
        return;
    }

    myDonations.push({ amount, name, date: Date.now() });
    localStorage.setItem('greentarget-donations', JSON.stringify(myDonations));

    const trees = Math.floor(amount / COST_PER_TREE);
    msg.innerHTML = `🎉 Thank you${anonymous ? '' : ', ' + escapeHtml(name)}! Your ${formatINR(amount)} plants <strong>${trees} tree(s)</strong> 🌳<br><small>(Demo — no real payment was taken)</small>`;
    msg.style.color = '#2e7d32';

    addUpdate(`💚 ${name} donated ${formatINR(amount)} — ${trees} tree(s) planted!`, true);
    renderStats(true);
    e.target.reset();
    document.querySelectorAll('.preset').forEach(b => b.classList.remove('selected'));
    $('impact-preview').textContent = '';
    $('name').disabled = $('email').disabled = false;
    document.getElementById('home').scrollIntoView({ behavior: 'smooth' });
});

// --- Map (Leaflet CSS is now loaded in <head>) ---
const SITES = [
    { name: 'Bengaluru, Karnataka', lat: 12.97, lng: 77.59, trees: 184000 },
    { name: 'Mysuru, Karnataka', lat: 12.30, lng: 76.64, trees: 96000 },
    { name: 'Wayanad, Kerala', lat: 11.68, lng: 76.13, trees: 142000 },
    { name: 'Pune, Maharashtra', lat: 18.52, lng: 73.86, trees: 121000 },
    { name: 'Jaipur, Rajasthan', lat: 26.91, lng: 75.79, trees: 88000 },
    { name: 'Dehradun, Uttarakhand', lat: 30.32, lng: 78.03, trees: 156000 },
    { name: 'Guwahati, Assam', lat: 26.14, lng: 91.73, trees: 104000 },
    { name: 'Madurai, Tamil Nadu', lat: 9.93, lng: 78.12, trees: 79000 }
];
if (window.L) {
    const map = L.map('tree-planting-map').setView([21.5, 78.9], 5);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a>'
    }).addTo(map);
    SITES.forEach(site => {
        L.circleMarker([site.lat, site.lng], {
            radius: 8 + site.trees / 30000, color: '#1b5e20',
            fillColor: '#43a047', fillOpacity: 0.65
        }).addTo(map)
            .bindPopup(`🌳 <strong>${site.name}</strong><br>${site.trees.toLocaleString('en-IN')} trees planted`);
    });
} else {
    $('tree-planting-map').innerHTML =
        '<p style="text-align:center;padding:40px;color:#78909c;">🗺️ Map needs an internet connection to load.</p>';
}

// --- FAQ + Blog accordions ---
const FAQS = [
    ["What is the campaign's goal?", "To raise ₹100 crores and plant 1 crore native trees across India. At ₹100 per tree — sapling, planting, and 3 years of care included — every donation converts directly into trees."],
    ["How will the funds be used?", "Roughly 70% goes to saplings, planting and guardian wages, 20% to watering and protection for 3 years, and 10% to audits, geo-tagging and administration. Annual reports are published on this site."],
    ["Can I donate anonymously?", "Yes — tick 'Donate anonymously' in the form and we won't ask for your name or email."],
    ["Will I know where my tree is planted?", "Donors who share an email receive the plantation site, species and a photo after the planting drive. Sites are also marked on the map above."],
    ["Is my donation tax-deductible?", "GreenTarget is 80G registered, so Indian donors can claim deduction. Email receipts are sent for non-anonymous donations. (Demo site — no real payments.)"]
];
const POSTS = [
    ["Update 1: Campaign Launch", "We are excited to launch GreenTarget — ₹100 crores, 1 crore trees, one greener India. Our first drives begin in Karnataka and Kerala this monsoon, with native species chosen for each soil type."],
    ["Update 2: First Donation", "We are thrilled to receive our first donation of ₹10,000 — that's 100 trees before our first week ended. Thank you to every early supporter who believed before there was anything to see."],
    ["Update 3: 12 Lakh Trees and Counting", "Crossing ₹12 crore means over 12 lakh saplings funded. Our survival audit shows 91% thriving after year one, thanks to the village guardians who water and protect them. Planting is the easy part — this is the real work."]
];

function renderAccordion(containerId, items) {
    $(containerId).innerHTML = items.map(([title, body]) => `
    <div class="accordion-item">
      <button class="accordion-head">${title}<span class="chev">▾</span></button>
      <div class="accordion-body">${body}</div>
    </div>`).join('');
}
renderAccordion('faq-list', FAQS);
renderAccordion('blog-list', POSTS);

document.querySelectorAll('.accordion').forEach(acc =>
    acc.addEventListener('click', e => {
        const head = e.target.closest('.accordion-head');
        if (!head) return;
        const item = head.parentElement;
        const wasOpen = item.classList.contains('open');
        acc.querySelectorAll('.accordion-item').forEach(i => i.classList.remove('open'));
        if (!wasOpen) item.classList.add('open');
    }));

renderStats();
