const products = [
    { id: 1, name: "Nova X1", category: "Phone", emoji: "📱", price: 14999, rating: 4.3, battery: 5000, storage: 128, ram: 6, warranty: 1 },
    { id: 2, name: "Nova X2 Pro", category: "Phone", emoji: "📱", price: 24999, rating: 4.6, battery: 5400, storage: 256, ram: 8, warranty: 2 },
    { id: 3, name: "Pixelon A5", category: "Phone", emoji: "📱", price: 18999, rating: 4.4, battery: 4800, storage: 128, ram: 8, warranty: 1 },
    { id: 4, name: "Galaxyon S10", category: "Phone", emoji: "📱", price: 32999, rating: 4.7, battery: 5000, storage: 256, ram: 12, warranty: 2 },
    { id: 5, name: "Redmion Note 9", category: "Phone", emoji: "📱", price: 12999, rating: 4.2, battery: 6000, storage: 128, ram: 6, warranty: 1 },
    { id: 6, name: "iPhonix 15", category: "Phone", emoji: "📱", price: 69999, rating: 4.8, battery: 4300, storage: 256, ram: 8, warranty: 1 },
    { id: 7, name: "OnePluson 12", category: "Phone", emoji: "📱", price: 39999, rating: 4.6, battery: 5500, storage: 512, ram: 16, warranty: 2 },
    { id: 8, name: "AirBook 13", category: "Laptop", emoji: "💻", price: 54999, rating: 4.5, battery: 7000, storage: 512, ram: 16, warranty: 1 },
    { id: 9, name: "ProBook X", category: "Laptop", emoji: "💻", price: 78999, rating: 4.7, battery: 8000, storage: 1024, ram: 32, warranty: 3 },
    { id: 10, name: "GameStorm G7", category: "Laptop", emoji: "💻", price: 89999, rating: 4.6, battery: 9000, storage: 1024, ram: 32, warranty: 2 },
    { id: 11, name: "StudyMate 14", category: "Laptop", emoji: "💻", price: 34999, rating: 4.1, battery: 6000, storage: 256, ram: 8, warranty: 1 },
    { id: 12, name: "UltraSlim Z", category: "Laptop", emoji: "💻", price: 64999, rating: 4.4, battery: 6500, storage: 512, ram: 16, warranty: 2 },
    { id: 13, name: "WorkStation W9", category: "Laptop", emoji: "💻", price: 119999, rating: 4.9, battery: 10000, storage: 2048, ram: 64, warranty: 3 },
    { id: 14, name: "BudgetBook B1", category: "Laptop", emoji: "💻", price: 27999, rating: 3.9, battery: 5000, storage: 256, ram: 8, warranty: 1 },
    { id: 15, name: "SoundMax Pro", category: "Headphone", emoji: "🎧", price: 4999, rating: 4.5, battery: 60, storage: 0, ram: 0, warranty: 1 },
    { id: 16, name: "BassBoom X", category: "Headphone", emoji: "🎧", price: 2999, rating: 4.2, battery: 45, storage: 0, ram: 0, warranty: 1 },
    { id: 17, name: "AirPodsion Neo", category: "Headphone", emoji: "🎧", price: 8999, rating: 4.6, battery: 36, storage: 0, ram: 0, warranty: 1 },
    { id: 18, name: "StudioSound H9", category: "Headphone", emoji: "🎧", price: 12999, rating: 4.8, battery: 80, storage: 0, ram: 0, warranty: 2 },
    { id: 19, name: "SportFit Buds", category: "Headphone", emoji: "🎧", price: 1999, rating: 4.0, battery: 30, storage: 0, ram: 0, warranty: 1 },
    { id: 20, name: "NoiseKill Elite", category: "Headphone", emoji: "🎧", price: 15999, rating: 4.7, battery: 70, storage: 0, ram: 0, warranty: 2 },
    { id: 21, name: "RetroWave Classic", category: "Headphone", emoji: "🎧", price: 3499, rating: 4.1, battery: 40, storage: 0, ram: 0, warranty: 1 },
    { id: 22, name: "FitWatch S", category: "Watch", emoji: "⌚", price: 3999, rating: 4.3, battery: 14, storage: 4, ram: 1, warranty: 1 },
    { id: 23, name: "FitWatch Ultra", category: "Watch", emoji: "⌚", price: 9999, rating: 4.6, battery: 21, storage: 16, ram: 2, warranty: 2 },
    { id: 24, name: "SmartTime X1", category: "Watch", emoji: "⌚", price: 2499, rating: 4.0, battery: 10, storage: 2, ram: 1, warranty: 1 },
    { id: 25, name: "HealthPro Watch", category: "Watch", emoji: "⌚", price: 12999, rating: 4.7, battery: 18, storage: 32, ram: 2, warranty: 2 },
    { id: 26, name: "SportWatch Active", category: "Watch", emoji: "⌚", price: 5999, rating: 4.4, battery: 25, storage: 8, ram: 1, warranty: 1 },
    { id: 27, name: "LuxuryTime Gold", category: "Watch", emoji: "⌚", price: 24999, rating: 4.8, battery: 7, storage: 16, ram: 2, warranty: 3 },
    { id: 28, name: "KidsWatch Fun", category: "Watch", emoji: "⌚", price: 1799, rating: 3.8, battery: 5, storage: 1, ram: 1, warranty: 1 },
    { id: 29, name: "TabPro 11", category: "Tablet", emoji: "📲", price: 27999, rating: 4.5, battery: 8000, storage: 256, ram: 8, warranty: 1 },
    { id: 30, name: "TabAir Mini", category: "Tablet", emoji: "📲", price: 18999, rating: 4.3, battery: 6000, storage: 128, ram: 6, warranty: 1 },
    { id: 31, name: "DrawTab Artist", category: "Tablet", emoji: "📲", price: 42999, rating: 4.7, battery: 9000, storage: 512, ram: 12, warranty: 2 },
    { id: 32, name: "StudyTab 10", category: "Tablet", emoji: "📲", price: 12999, rating: 4.1, battery: 7000, storage: 64, ram: 4, warranty: 1 },
    { id: 33, name: "GameTab Turbo", category: "Tablet", emoji: "📲", price: 35999, rating: 4.6, battery: 10000, storage: 512, ram: 16, warranty: 2 },
    { id: 34, name: "iTabon Pro Max", category: "Tablet", emoji: "📲", price: 79999, rating: 4.9, battery: 11000, storage: 1024, ram: 16, warranty: 2 },
    { id: 35, name: "BudgetTab B2", category: "Tablet", emoji: "📲", price: 8999, rating: 3.9, battery: 5500, storage: 64, ram: 4, warranty: 1 }
];

let activeCategory = "All", selectedIds = JSON.parse(localStorage.getItem("compare35") || "[]"), currentProduct = null;
const $ = id => document.getElementById(id);
const money = n => "₹" + n.toLocaleString("en-IN");

function toast(msg) { const t = $("toast"); t.textContent = msg; t.classList.add("show"); setTimeout(() => t.classList.remove("show"), 2200) }
function save() { localStorage.setItem("compare35", JSON.stringify(selectedIds)) }

function renderStats() {
    const avg = (products.reduce((s, p) => s + p.rating, 0) / products.length).toFixed(1);
    $("stats-row").innerHTML = `
    <div class="stat"><b>35</b><span>Demo Products</span></div>
    <div class="stat"><b>5</b><span>Categories</span></div>
    <div class="stat"><b>⭐ ${avg}</b><span>Average Rating</span></div>
    <div class="stat"><b>${money(Math.min(...products.map(p => p.price)))}</b><span>Starting Price</span></div>`;
}

function renderFilters() {
    const cats = ["All", "Phone", "Laptop", "Headphone", "Watch", "Tablet"];
    $("filter-row").innerHTML = cats.map(c => `<button class="filter-btn ${c === activeCategory ? 'active' : ''}" data-cat="${c}">${c}</button>`).join("");
    document.querySelectorAll(".filter-btn").forEach(b => b.onclick = () => { activeCategory = b.dataset.cat; render() });
}

function getList() {
    let list = [...products];
    const q = $("search-input").value.trim().toLowerCase();
    if (q) list = list.filter(p => (p.name + " " + p.category).toLowerCase().includes(q));
    if (activeCategory !== "All") list = list.filter(p => p.category === activeCategory);
    const s = $("sort-select").value;
    if (s === "price-low") list.sort((a, b) => a.price - b.price);
    if (s === "price-high") list.sort((a, b) => b.price - a.price);
    if (s === "rating" || s === "trending") list.sort((a, b) => b.rating - a.rating);
    if (s === "battery") list.sort((a, b) => b.battery - a.battery);
    return list;
}

function renderFeatured() {
    const p = [...products].sort((a, b) => b.rating - a.rating)[0];
    $("featured-product").innerHTML = `<div class="emoji">${p.emoji}</div><div><p>🏆 Featured · Highest Rated</p><h2>${p.name}</h2><p>${p.category} · ⭐ ${p.rating} · ${money(p.price)} · ${p.storage}GB Storage · ${p.ram}GB RAM</p></div>`;
    $("featured-product").onclick = () => openReader(p.id);
}

function render() {
    renderFilters(); renderStats(); renderFeatured();
    const list = getList();
    $("result-count").textContent = `Showing ${list.length} of 35 products · Selected for compare: ${selectedIds.length} / 4`;
    $("compare-count").textContent = selectedIds.length;
    $("empty-state").hidden = list.length !== 0;
    $("products-grid").innerHTML = list.map(p => `
    <article class="card ${selectedIds.includes(p.id) ? 'selected' : ''}" onclick="openReader(${p.id})">
      <div class="emoji">${p.emoji}</div><h3>${p.name}</h3><span class="category">${p.category}</span>
      <p class="price">${money(p.price)}</p>
      <p>⭐ Rating: <b>${p.rating}</b></p><p>🔋 Battery: <b>${p.battery}</b></p>
      <p>💾 Storage: <b>${p.storage ? p.storage + " GB" : "N/A"}</b></p>
      <p>🧠 RAM: <b>${p.ram ? p.ram + " GB" : "N/A"}</b></p>
      <button class="compare-btn ${selectedIds.includes(p.id) ? 'added' : ''}" onclick="event.stopPropagation();toggleCompare(${p.id})">
        ${selectedIds.includes(p.id) ? "✅ Added to Compare" : "⚖️ Add to Compare"}
      </button>
    </article>`).join("");
    renderCompare();
}

function toggleCompare(id) {
    if (selectedIds.includes(id)) { selectedIds = selectedIds.filter(x => x !== id); toast("Removed from comparison") }
    else {
        if (selectedIds.length >= 4) return toast("⚠️ Maximum 4 products only");
        selectedIds.push(id); toast("✅ Added to comparison");
    }
    save(); render();
    if (currentProduct) updateReaderButton();
}

function renderCompare() {
    const sel = products.filter(p => selectedIds.includes(p.id));
    if (sel.length < 2) { $("compare-wrap").innerHTML = `<p class="empty-state">⚖️ Select at least 2 products using the Compare button.</p>`; return }
    const rows = [
        ["Product", sel.map(p => p.emoji + " " + p.name), null],
        ["Category", sel.map(p => p.category), null],
        ["Price", sel.map(p => money(p.price)), sel.map(p => p.price), "min"],
        ["Rating", sel.map(p => "⭐ " + p.rating), sel.map(p => p.rating), "max"],
        ["Battery", sel.map(p => p.battery), sel.map(p => p.battery), "max"],
        ["Storage", sel.map(p => p.storage ? p.storage + " GB" : "N/A"), sel.map(p => p.storage), "max"],
        ["RAM", sel.map(p => p.ram ? p.ram + " GB" : "N/A"), sel.map(p => p.ram), "max"],
        ["Warranty", sel.map(p => p.warranty + " Year"), sel.map(p => p.warranty), "max"]
    ];
    $("compare-wrap").innerHTML = `<table><tr><th>Feature</th>${sel.map(p => `<th>${p.name}</th>`).join("")}</tr>
  ${rows.map(r => `<tr><td>${r[0]}</td>${r[1].map((v, i) => {
        const best = r[2] ? (r[3] === "min" ? Math.min(...r[2]) : Math.max(...r[2])) : null;
        return `<td class="${r[2] && r[2][i] === best ? 'best' : ''}">${v}</td>`
    }).join("")}</tr>`).join("")}
  </table><p style="margin-top:12px">✅ Green cell = Best value in that row</p>`;
}

function openReader(id) {
    currentProduct = products.find(p => p.id === id);
    const p = currentProduct;
    $("reader-cover").textContent = p.emoji;
    $("reader-meta").textContent = `${p.category} · ⭐ ${p.rating} Rating`;
    $("reader-title").textContent = p.name;
    $("reader-story").textContent = `${p.name} is a demo ${p.category.toLowerCase()} created for this comparison project. All specifications and prices are invented.`;
    $("reader-progress").style.width = (p.rating / 5 * 100) + "%";
    $("reader-stats").innerHTML = `<span>⭐ ${p.rating} / 5</span><span>${money(p.price)}</span><span>${p.warranty} Year Warranty</span>`;
    $("specs-list").innerHTML = `
    <li><span>Price</span><b>${money(p.price)}</b></li>
    <li><span>Rating</span><b>⭐ ${p.rating}</b></li>
    <li><span>Battery</span><b>${p.battery}</b></li>
    <li><span>Storage</span><b>${p.storage ? p.storage + " GB" : "N/A"}</b></li>
    <li><span>RAM</span><b>${p.ram ? p.ram + " GB" : "N/A"}</b></li>
    <li><span>Warranty</span><b>${p.warranty} Year</b></li>`;
    $("reader-msg").textContent = "";
    updateReaderButton();
    $("reader").hidden = false;
    document.body.style.overflow = "hidden";
}
function updateReaderButton() {
    $("reader-compare-btn").textContent = selectedIds.includes(currentProduct.id) ? "✅ Added — Click to Remove" : "⚖️ Add to Compare";
}
function closeReader() { $("reader").hidden = true; document.body.style.overflow = "" }

$("reader-close").onclick = closeReader;
$("reader").addEventListener("click", e => { if (e.target.id === "reader") closeReader() });
document.addEventListener("keydown", e => { if (e.key === "Escape") closeReader() });
$("reader-compare-btn").onclick = () => toggleCompare(currentProduct.id);
$("reader-share-btn").onclick = async () => {
    const text = `${currentProduct.name} - ${money(currentProduct.price)} | ⭐ ${currentProduct.rating}`;
    try { await navigator.clipboard.writeText(text + " " + location.href); toast("🔗 Link copied!") }
    catch { toast(text) }
};
$("search-input").addEventListener("input", e => { $("clear-search").hidden = !e.target.value; render() });
$("clear-search").onclick = () => { $("search-input").value = ""; $("clear-search").hidden = true; render() };
$("sort-select").addEventListener("change", render);
$("clear-compare-btn").onclick = () => { selectedIds = []; save(); render(); toast("Comparison cleared") };
$("my-compare-btn").onclick = () => document.getElementById("compare-section").scrollIntoView({ behavior: "smooth" });
$("theme-toggle").onclick = () => {
    document.body.classList.toggle("dark");
    const dark = document.body.classList.contains("dark");
    $("theme-toggle").textContent = dark ? "☀️" : "🌙";
    localStorage.setItem("compare35-theme", dark ? "dark" : "light");
};
if (localStorage.getItem("compare35-theme") === "dark") { document.body.classList.add("dark"); $("theme-toggle").textContent = "☀️" }

render();