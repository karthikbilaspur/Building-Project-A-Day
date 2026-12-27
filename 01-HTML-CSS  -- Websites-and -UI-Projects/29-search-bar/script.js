// Local data - swap this array for a real API fetch() later
const restaurants = [
    { id: 1, name: "Bella Italia", cuisine: "Italian", location: "Mumbai", rating: 4.8, emoji: "🍝", description: "Authentic Italian pasta, wood-fired pizza and tiramisu.", address: "Bandra West, Mumbai", phone: "+91 98XXX XXXXX" },
    { id: 2, name: "Dragon Wok", cuisine: "Chinese", location: "Mumbai", rating: 4.2, emoji: "🥡", description: "Hakka noodles, dimsums and spicy Sichuan specials.", address: "Andheri West, Mumbai", phone: "+91 98XXX XXXXX" },
    { id: 3, name: "Spice Route", cuisine: "Indian", location: "Mumbai", rating: 3.9, emoji: "🍛", description: "North Indian curries, tandoor and biryani.", address: "Powai, Mumbai", phone: "+91 98XXX XXXXX" },
    { id: 4, name: "Pasta La Vista", cuisine: "Italian", location: "Delhi", rating: 4.5, emoji: "🍕", description: "Handmade pasta and Neapolitan pizza in the capital.", address: "Hauz Khas, Delhi", phone: "+91 98XXX XXXXX" },
    { id: 5, name: "Ming's Kitchen", cuisine: "Chinese", location: "Delhi", rating: 3.6, emoji: "🥟", description: "Momos, manchurian and Chinese street-food favourites.", address: "Connaught Place, Delhi", phone: "+91 98XXX XXXXX" },
    { id: 6, name: "Punjabi Tadka", cuisine: "Indian", location: "Delhi", rating: 4.7, emoji: "🫓", description: "Butter chicken, dal makhani and hot butter naan.", address: "Karol Bagh, Delhi", phone: "+91 98XXX XXXXX" },
    { id: 7, name: "Olive Grove", cuisine: "Italian", location: "Bangalore", rating: 4.4, emoji: "🫒", description: "Italian cafe with risotto, lasagna and gelato.", address: "Indiranagar, Bangalore", phone: "+91 98XXX XXXXX" },
    { id: 8, name: "Wok & Roll", cuisine: "Chinese", location: "Bangalore", rating: 4.1, emoji: "🍜", description: "Pan-Asian bowls, ramen and bubble tea.", address: "Koramangala, Bangalore", phone: "+91 98XXX XXXXX" },
    { id: 9, name: "Dosa Plaza", cuisine: "Indian", location: "Bangalore", rating: 4.6, emoji: "🥞", description: "Crispy dosas, idli-vada and filter coffee.", address: "Jayanagar, Bangalore", phone: "+91 98XXX XXXXX" },
    { id: 10, name: "Mysuru Masala", cuisine: "Indian", location: "Mysuru", rating: 4.9, emoji: "🍽️", description: "Mysore masala dosa, bisibelebath and local thali.", address: "Devaraja Market Road, Mysuru", phone: "+91 98XXX XXXXX" },
    { id: 11, name: "Little Italy Mysuru", cuisine: "Italian", location: "Mysuru", rating: 3.8, emoji: "🧀", description: "Pizzas, garlic bread and creamy white-sauce pasta.", address: "Gokulam, Mysuru", phone: "+91 98XXX XXXXX" },
    { id: 12, name: "Chopstick House", cuisine: "Chinese", location: "Mysuru", rating: 4.3, emoji: "🥢", description: "Fried rice, noodles and hot garlic chicken.", address: "VV Mohalla, Mysuru", phone: "+91 98XXX XXXXX" }
];

const resultsEl = document.getElementById('search-results');
const countEl = document.getElementById('result-count');
const modal = document.getElementById('restaurant-modal');

function stars(rating) {
    const full = Math.round(rating);
    return '★'.repeat(full) + '☆'.repeat(5 - full);
}

function displayResults(list) {
    countEl.textContent = `(${list.length} found)`;
    if (list.length === 0) {
        resultsEl.innerHTML = '<p class="no-results">No restaurants match your search. Try resetting the filters.</p>';
        return;
    }
    resultsEl.innerHTML = list.map(r => `
        <div class="col-md-4 col-sm-6">
            <div class="card">
                <div class="card-emoji">${r.emoji}</div>
                <div class="card-body">
                    <h5 class="card-title">${r.name}</h5>
                    <p>
                        <span class="badge badge-cuisine">${r.cuisine}</span>
                        <span class="badge badge-secondary">📍 ${r.location}</span>
                    </p>
                    <p class="card-text">${r.description}</p>
                    <p class="card-text"><span class="stars">${stars(r.rating)}</span> ${r.rating}/5</p>
                    <button class="btn btn-primary view-details" data-id="${r.id}">View Details</button>
                </div>
            </div>
        </div>
    `).join('');
}

function search() {
    const query = document.getElementById('search-input').value.trim().toLowerCase();
    const cuisine = document.getElementById('cuisine-select').value;
    const location = document.getElementById('location-select').value;
    const rating = document.querySelector('input[name="rating"]:checked').value;

    const filtered = restaurants.filter(r => {
        const matchesQuery = !query ||
            r.name.toLowerCase().includes(query) ||
            r.cuisine.toLowerCase().includes(query) ||
            r.location.toLowerCase().includes(query);
        const matchesCuisine = !cuisine || r.cuisine === cuisine;
        const matchesLocation = !location || r.location === location;
        const matchesRating = rating === 'all' || r.rating >= parseFloat(rating);
        return matchesQuery && matchesCuisine && matchesLocation && matchesRating;
    });

    displayResults(filtered);
}

// Search on submit + live as you type/change filters
document.getElementById('search-form').addEventListener('submit', (e) => {
    e.preventDefault();
    search();
});
document.getElementById('search-input').addEventListener('input', search);
document.getElementById('cuisine-select').addEventListener('change', search);
document.getElementById('location-select').addEventListener('change', search);
document.querySelectorAll('input[name="rating"]').forEach(r => r.addEventListener('change', search));

// Reset clears filters AND shows all again
document.getElementById('reset-btn').addEventListener('click', () => {
    setTimeout(() => displayResults(restaurants), 0);
});

// View Details via delegation (no inline onclick)
resultsEl.addEventListener('click', (e) => {
    const btn = e.target.closest('.view-details');
    if (!btn) return;
    const r = restaurants.find(item => item.id === Number(btn.dataset.id));
    if (!r) return;
    document.getElementById('modal-emoji').textContent = r.emoji;
    document.getElementById('modal-name').textContent = r.name;
    document.getElementById('modal-meta').textContent = `${r.cuisine} • ${r.location}`;
    document.getElementById('modal-description').textContent = r.description;
    document.getElementById('modal-rating').innerHTML = `<span class="stars">${stars(r.rating)}</span> ${r.rating}/5`;
    document.getElementById('modal-address').textContent = `📍 ${r.address}`;
    document.getElementById('modal-phone').textContent = `📞 ${r.phone}`;
    modal.style.display = 'block';
});

function closeModal() { modal.style.display = 'none'; }
document.querySelector('.close').addEventListener('click', closeModal);
document.getElementById('modal-close-btn').addEventListener('click', closeModal);
window.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });

// Mobile nav toggle without Bootstrap JS
document.getElementById('nav-toggler').addEventListener('click', () => {
    document.getElementById('navbarSupportedContent').classList.toggle('show');
});

// Show all restaurants on page load
displayResults(restaurants);