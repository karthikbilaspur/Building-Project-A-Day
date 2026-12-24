// Mock catalog - swap fetchProducts() internals for a real API later
const CATALOG = [
    { id: 1, name: "Wireless Headphones", category: "electronics", price: 59.99, mrp: 99.99, rating: 4.5, reviews: 2314, emoji: "🎧" },
    { id: 2, name: "Smart Watch Series 5", category: "electronics", price: 199.99, mrp: 249.99, rating: 4.7, reviews: 1892, emoji: "⌚" },
    { id: 3, name: "Mechanical Keyboard", category: "electronics", price: 74.50, mrp: 74.50, rating: 4.6, reviews: 940, emoji: "⌨️" },
    { id: 4, name: "4K Action Camera", category: "electronics", price: 129.99, mrp: 179.99, rating: 4.3, reviews: 621, emoji: "📷" },
    { id: 5, name: "Bluetooth Speaker", category: "electronics", price: 39.99, mrp: 59.99, rating: 4.4, reviews: 3120, emoji: "🔊" },
    { id: 6, name: "Gaming Mouse", category: "electronics", price: 49.99, mrp: 49.99, rating: 4.8, reviews: 1507, emoji: "🖱️" },
    { id: 7, name: "USB-C Fast Charger", category: "electronics", price: 19.99, mrp: 29.99, rating: 4.2, reviews: 5210, emoji: "🔌" },
    { id: 8, name: "Noise-Cancel Earbuds", category: "electronics", price: 89.99, mrp: 129.99, rating: 4.6, reviews: 2780, emoji: "🎵" },
    { id: 9, name: "Atomic Habits", category: "books", price: 13.99, mrp: 18.99, rating: 4.8, reviews: 9820, emoji: "📘" },
    { id: 10, name: "【entity-The Alchemist¦canonical_name=The Alchemist】", category: "books", price: 9.99, mrp: 9.99, rating: 4.7, reviews: 7640, emoji: "📙" },
    { id: 11, name: "Clean Code", category: "books", price: 34.99, mrp: 44.99, rating: 4.6, reviews: 2130, emoji: "💻" },
    { id: 12, name: "Sapiens", category: "books", price: 15.49, mrp: 21.00, rating: 4.7, reviews: 5430, emoji: "📗" },
    { id: 13, name: "Rich Dad Poor Dad", category: "books", price: 11.99, mrp: 11.99, rating: 4.5, reviews: 8910, emoji: "💰" },
    { id: 14, name: "Ikigai", category: "books", price: 10.99, mrp: 14.99, rating: 4.4, reviews: 4320, emoji: "🌸" },
    { id: 15, name: "Deep Work", category: "books", price: 14.99, mrp: 19.99, rating: 4.6, reviews: 1980, emoji: "🎯" },
    { id: 16, name: "The Psychology of Money", category: "books", price: 12.99, mrp: 12.99, rating: 4.8, reviews: 6750, emoji: "🧠" },
    { id: 17, name: "Air Fryer 5L", category: "home", price: 89.99, mrp: 139.99, rating: 4.6, reviews: 3410, emoji: "🍟" },
    { id: 18, name: "Electric Kettle", category: "home", price: 27.99, mrp: 39.99, rating: 4.4, reviews: 2870, emoji: "🫖" },
    { id: 19, name: "LED Desk Lamp", category: "home", price: 24.99, mrp: 24.99, rating: 4.3, reviews: 1120, emoji: "💡" },
    { id: 20, name: "Non-Stick Cookware Set", category: "home", price: 119.99, mrp: 189.99, rating: 4.7, reviews: 980, emoji: "🍳" },
    { id: 21, name: "Memory Foam Pillow", category: "home", price: 34.99, mrp: 49.99, rating: 4.5, reviews: 2210, emoji: "🛏️" },
    { id: 22, name: "Robot Vacuum", category: "home", price: 249.99, mrp: 399.99, rating: 4.4, reviews: 760, emoji: "🤖" },
    { id: 23, name: "Coffee Maker", category: "home", price: 69.99, mrp: 99.99, rating: 4.6, reviews: 1540, emoji: "☕" },
    { id: 24, name: "Water Bottle 1L Steel", category: "home", price: 16.99, mrp: 16.99, rating: 4.7, reviews: 6120, emoji: "🍶" }
];

const PAGE_SIZE = 8;
let currentCategory = "all";
let currentSearch = "";
let displayedCount = 0;
let isLoading = false;   // the guard the original was missing
let cartCount = 0;

const productsSection = document.querySelector('.products');
const loadingEl = document.querySelector('.loading-indicator');
const loadMoreBtn = document.querySelector('.load-more-btn');
const endMsg = document.querySelector('.end-msg');
const noResults = document.querySelector('.no-results');

function getFiltered() {
    return CATALOG.filter(p => {
        const inCategory =
            currentCategory === "all" ? true :
                currentCategory === "deals" ? p.price < p.mrp :
                    p.category === currentCategory;
        const inSearch = !currentSearch || p.name.toLowerCase().includes(currentSearch);
        return inCategory && inSearch;
    });
}

// Simulated API call with pagination
function fetchProducts(page) {
    return new Promise(resolve => {
        setTimeout(() => {
            const all = getFiltered();
            const start = page * PAGE_SIZE;
            resolve({
                items: all.slice(start, start + PAGE_SIZE),
                total: all.length,
                hasMore: start + PAGE_SIZE < all.length
            });
        }, 600); // fake network delay
    });
}

function stars(rating) {
    const full = Math.round(rating);
    return '★'.repeat(full) + '☆'.repeat(5 - full);
}

function displayProducts(products) {
    productsSection.insertAdjacentHTML('beforeend', products.map(p => {
        const off = p.mrp > p.price ? Math.round((1 - p.price / p.mrp) * 100) : 0;
        return `
            <div class="product">
                <div class="product-img">
                    ${off ? `<span class="deal-badge">-${off}%</span>` : ''}
                    ${p.emoji}
                </div>
                <div class="product-info">
                    <h2>${p.name}</h2>
                    <div><span class="stars">${stars(p.rating)}</span>
                    <span class="rating-count">${p.rating} (${p.reviews.toLocaleString()})</span></div>
                    <p class="price">$${p.price.toFixed(2)}
                        ${off ? `<span class="mrp">$${p.mrp.toFixed(2)}</span>` : ''}</p>
                    <div class="prime">✓prime FREE delivery</div>
                    <button class="add-cart-btn" data-id="${p.id}">Add to Cart</button>
                </div>
            </div>`;
    }).join(''));
}

async function loadNextPage() {
    if (isLoading) return;               // prevent duplicate fetches
    isLoading = true;
    loadingEl.style.display = 'block';
    loadMoreBtn.disabled = true;

    const page = Math.floor(displayedCount / PAGE_SIZE);
    const { items, total, hasMore } = await fetchProducts(page);

    displayProducts(items);
    displayedCount += items.length;

    document.getElementById('result-info').textContent =
        total ? `Showing ${displayedCount} of ${total} products` : '';
    noResults.style.display = total === 0 ? 'block' : 'none';
    loadMoreBtn.style.display = hasMore ? 'block' : 'none';
    endMsg.style.display = (!hasMore && total > PAGE_SIZE) ? 'block' : 'none';

    loadingEl.style.display = 'none';    // hidden when data actually arrives
    loadMoreBtn.disabled = false;
    isLoading = false;
}

function resetAndLoad(title) {
    displayedCount = 0;
    productsSection.innerHTML = '';
    endMsg.style.display = 'none';
    document.getElementById('page-title').textContent = title;
    loadNextPage();
}

// Category nav
document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
        link.classList.add('active');
        currentCategory = link.dataset.category;
        resetAndLoad(link.textContent.trim() === 'Home' ? 'All Products' : link.textContent.trim());
    });
});

// Search
function doSearch() {
    currentSearch = document.getElementById('search-input').value.trim().toLowerCase();
    resetAndLoad(currentSearch ? `Results for "${currentSearch}"` : 'All Products');
}
document.getElementById('search-btn').addEventListener('click', doSearch);
document.getElementById('search-input').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') doSearch();
});

// Add to Cart (delegation)
productsSection.addEventListener('click', (e) => {
    const btn = e.target.closest('.add-cart-btn');
    if (!btn || btn.classList.contains('added')) return;
    cartCount++;
    document.getElementById('cart-count').textContent = cartCount;
    btn.textContent = '✓ Added to Cart';
    btn.classList.add('added');
});

// Load More button
loadMoreBtn.addEventListener('click', loadNextPage);

// Infinite scroll - only when near bottom AND more pages exist
window.addEventListener('scroll', () => {
    const nearBottom = window.innerHeight + window.scrollY >= document.body.offsetHeight - 300;
    if (nearBottom && loadMoreBtn.style.display === 'block') {
        loadNextPage();
    }
});

// Initial load
loadNextPage();