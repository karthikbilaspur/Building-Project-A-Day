const products = [
    { id: 1, name: 'Wireless Mouse', emoji: '🖱️', price: 10.99, mrp: 15.99, rating: 4.5, desc: '2.4GHz wireless, silent clicks, USB receiver.' },
    { id: 2, name: 'USB-C Cable 1.5m', emoji: '🔌', price: 9.99, mrp: 9.99, rating: 4.7, desc: 'Braided fast-charging cable, 100W support.' },
    { id: 3, name: 'Laptop Stand', emoji: '💻', price: 12.99, mrp: 19.99, rating: 4.6, desc: 'Aluminium, foldable, 6 height levels.' },
    { id: 4, name: 'Bluetooth Earbuds', emoji: '🎧', price: 24.99, mrp: 39.99, rating: 4.4, desc: '30h case battery, IPX5 sweat resistant.' },
    { id: 5, name: 'Mechanical Keyboard', emoji: '⌨️', price: 49.99, mrp: 49.99, rating: 4.8, desc: 'Hot-swappable switches, RGB backlight.' },
    { id: 6, name: 'Water Bottle 1L', emoji: '🍶', price: 14.49, mrp: 21.99, rating: 4.7, desc: 'Steel, keeps cold 24h / hot 12h.' },
    { id: 7, name: 'Desk Lamp', emoji: '💡', price: 18.99, mrp: 18.99, rating: 4.3, desc: '3 color modes, USB rechargeable.' },
    { id: 8, name: 'Backpack 20L', emoji: '🎒', price: 34.99, mrp: 54.99, rating: 4.6, desc: 'Padded 15.6" laptop sleeve, water resistant.' }
];

// Cart persists across refreshes: [{ id, quantity }]
let cart = JSON.parse(localStorage.getItem('shopkart-cart') || '[]');
let promoApplied = false;

const grid = document.querySelector('.product-grid');
const cartItemsEl = document.querySelector('.cart-items');
const money = n => `$${n.toFixed(2)}`;
const stars = r => '★'.repeat(Math.round(r)) + '☆'.repeat(5 - Math.round(r));

function saveCart() { localStorage.setItem('shopkart-cart', JSON.stringify(cart)); }

function renderProducts() {
    const query = document.getElementById('search-input').value.trim().toLowerCase();
    const sort = document.getElementById('sort-select').value;

    let list = products.filter(p => p.name.toLowerCase().includes(query));
    if (sort === 'low') list = [...list].sort((a, b) => a.price - b.price);
    if (sort === 'high') list = [...list].sort((a, b) => b.price - a.price);
    if (sort === 'rating') list = [...list].sort((a, b) => b.rating - a.rating);

    document.querySelector('.no-results').style.display = list.length ? 'none' : 'block';

    grid.innerHTML = list.map(p => `
        <div class="product">
            <div class="product-emoji">${p.emoji}</div>
            <h3>${p.name}</h3>
            <div class="stars">${stars(p.rating)} <span style="color:#777">${p.rating}</span></div>
            <p class="desc">${p.desc}</p>
            <p class="price">${money(p.price)} ${p.mrp > p.price ? `<span class="mrp">${money(p.mrp)}</span>` : ''}</p>
            <button class="add-to-cart" aria-label="Add ${p.name} to cart" data-product-id="${p.id}">Add to Cart</button>
        </div>`).join('');
}

function addProductToCart(productId) {
    const existing = cart.find(item => item.id === productId);
    if (existing) existing.quantity++;
    else cart.push({ id: productId, quantity: 1 });
    saveCart();
    updateCartDisplay();
    showToast(`🛒 ${products.find(p => p.id === productId).name} added to cart`);
}

function changeQuantity(productId, delta) {
    const item = cart.find(i => i.id === productId);
    if (!item) return;
    item.quantity += delta;
    if (item.quantity <= 0) cart = cart.filter(i => i.id !== productId);
    saveCart();
    updateCartDisplay();
}

function removeProductFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    saveCart();
    updateCartDisplay();
}

function updateCartDisplay() {
    const detailed = cart.map(item => ({
        ...products.find(p => p.id === item.id),
        quantity: item.quantity
    }));

    cartItemsEl.innerHTML = detailed.map(p => `
        <div class="cart-item">
            <span class="emoji">${p.emoji}</span>
            <div class="info">
                <h3>${p.name}</h3>
                <p class="unit">${money(p.price)} each</p>
            </div>
            <div class="qty-controls">
                <button data-action="minus" data-id="${p.id}" aria-label="Decrease quantity">−</button>
                <span class="qty">${p.quantity}</span>
                <button data-action="plus" data-id="${p.id}" aria-label="Increase quantity">+</button>
            </div>
            <span class="line-total">${money(p.price * p.quantity)}</span>
            <button class="remove-from-cart" data-action="remove" data-id="${p.id}"
                    aria-label="Remove ${p.name} from cart">Remove</button>
        </div>`).join('');

    const subtotal = detailed.reduce((sum, p) => sum + p.price * p.quantity, 0);
    const discount = promoApplied ? subtotal * 0.10 : 0;
    const delivery = subtotal === 0 || subtotal - discount >= 50 ? 0 : 4.99;
    const total = subtotal - discount + delivery;

    document.getElementById('subtotal').textContent = money(subtotal);
    document.getElementById('discount-row').style.display = discount ? 'flex' : 'none';
    document.getElementById('discount').textContent = '-' + money(discount);
    document.getElementById('delivery').textContent = delivery === 0 ? 'FREE' : money(delivery);
    document.getElementById('total-price').textContent = money(total);

    document.querySelector('.cart-empty').style.display = cart.length ? 'none' : 'block';
    document.querySelector('.checkout').disabled = cart.length === 0;
    document.getElementById('cart-badge').textContent =
        cart.reduce((sum, i) => sum + i.quantity, 0);
}

// Toast notification
let toastTimer;
function showToast(msg) {
    const toast = document.getElementById('toast');
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
}

// Events (delegation, survives re-renders)
grid.addEventListener('click', (e) => {
    const btn = e.target.closest('.add-to-cart');
    if (btn) addProductToCart(Number(btn.dataset.productId));
});

cartItemsEl.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;
    const id = Number(btn.dataset.id);
    if (btn.dataset.action === 'plus') changeQuantity(id, 1);
    if (btn.dataset.action === 'minus') changeQuantity(id, -1);
    if (btn.dataset.action === 'remove') removeProductFromCart(id);
});

document.getElementById('search-input').addEventListener('input', renderProducts);
document.getElementById('sort-select').addEventListener('change', renderProducts);

// Promo code
document.getElementById('promo-btn').addEventListener('click', () => {
    const code = document.getElementById('promo-input').value.trim().toUpperCase();
    const msg = document.getElementById('promo-msg');
    if (code === 'WELCOME10') {
        promoApplied = true;
        msg.textContent = '✅ WELCOME10 applied — 10% off!';
        msg.className = 'ok';
    } else {
        promoApplied = false;
        msg.textContent = '❌ Invalid promo code.';
        msg.className = 'err';
    }
    updateCartDisplay();
});

// Checkout
document.querySelector('.checkout').addEventListener('click', () => {
    if (!cart.length) return;
    const itemCount = cart.reduce((sum, i) => sum + i.quantity, 0);
    const total = document.getElementById('total-price').textContent;
    const orderId = 'SK' + Math.floor(100000 + Math.random() * 900000);
    document.getElementById('order-summary').innerHTML =
        `Order <strong>#${orderId}</strong> confirmed.<br>${itemCount} item(s) • Total paid <strong>${total}</strong><br>Delivery in 3–5 business days.`;
    document.getElementById('order-modal').style.display = 'block';

    cart = [];
    promoApplied = false;
    document.getElementById('promo-input').value = '';
    document.getElementById('promo-msg').textContent = '';
    saveCart();
    updateCartDisplay();
});

document.getElementById('order-close').addEventListener('click', () => {
    document.getElementById('order-modal').style.display = 'none';
});

renderProducts();
updateCartDisplay();