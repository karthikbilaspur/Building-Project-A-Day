const PROJECT_ID = "126";
const $ = (selector) => document.querySelector(selector);

const store = {
    get(key, fallback) {
        try {
            return JSON.parse(localStorage.getItem(PROJECT_ID + ":" + key)) ?? fallback;
        } catch {
            return fallback;
        }
    },
    set(key, value) {
        localStorage.setItem(PROJECT_ID + ":" + key, JSON.stringify(value));
    },
};

const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    }[c]));

const money = (n) => "₹" + Math.round(n).toLocaleString("en-IN");

const PRODUCTS = [
    { id: 0, name: "Nova X Phone", category: "Electronics", price: 32999, rating: 8.8, icon: "📱", spec: "6.5-inch OLED · 128 GB", stock: 12 },
    { id: 1, name: "Pulse Headphones", category: "Electronics", price: 5999, rating: 9.1, icon: "🎧", spec: "Noise cancelling · 30 h", stock: 25 },
    { id: 2, name: "Orbit Watch", category: "Electronics", price: 8999, rating: 8.4, icon: "⌚", spec: "GPS · Heart tracking", stock: 8 },
    { id: 3, name: "Brew Coffee Maker", category: "Home", price: 4499, rating: 8.2, icon: "☕", spec: "1.2 L · Auto shutoff", stock: 15 },
    { id: 4, name: "Air Purifier", category: "Home", price: 10999, rating: 9.0, icon: "🌬️", spec: "HEPA · 450 sq ft", stock: 6 },
    { id: 5, name: "Desk Lamp", category: "Home", price: 1899, rating: 8.5, icon: "💡", spec: "Dimmable · USB-C", stock: 30 },
    { id: 6, name: "Flex Yoga Mat", category: "Fitness", price: 1299, rating: 8.6, icon: "🧘", spec: "6 mm · Non-slip", stock: 40 },
    { id: 7, name: "Trail Bottle", category: "Fitness", price: 799, rating: 8.1, icon: "🥤", spec: "750 ml · Steel", stock: 3 },
    { id: 8, name: "Voyager Backpack", category: "Accessories", price: 2499, rating: 8.9, icon: "🎒", spec: "25 L · Laptop sleeve", stock: 18 },
    { id: 9, name: "Aurora Sunglasses", category: "Accessories", price: 1499, rating: 8.3, icon: "🕶️", spec: "UV400 · Polarised", stock: 22 },
    { id: 10, name: "Nomad Wallet", category: "Accessories", price: 999, rating: 8.7, icon: "👛", spec: "RFID shield · Leather", stock: 35 },
];

const PROMOS = { DEMO10: 0.10, STUDENT15: 0.15 };
const FREE_DELIVERY_ABOVE = 999;
const DELIVERY_FEE = 79;

const byId = (id) => PRODUCTS.find((product) => product.id === id);

let cart = store.get("cart", {});   // { productId: quantity }
let promo = store.get("promo", null);

// Drop stale ids / clamp quantities if product data changed
for (const [id, qty] of Object.entries(cart)) {
    const product = byId(Number(id));
    if (!product || qty < 1) delete cart[id];
    else cart[id] = Math.min(qty, product.stock);
}
if (promo && !(promo in PROMOS)) promo = null;

/* [STRIPPED 66 bytes] */
/* Product grid                                                        */
/* [STRIPPED 66 bytes] */

const categories = [...new Set(PRODUCTS.map((product) => product.category))];
$("#category").innerHTML =
    `<option value="all">All products</option>` +
    categories.map((category) => `<option>${esc(category)}</option>`).join("");

function visibleProducts() {
    const query = $("#search").value.trim().toLowerCase();
    const category = $("#category").value;
    const sort = $("#sort").value;

    const list = PRODUCTS.filter(
        (product) =>
            (product.name + " " + product.category + " " + product.spec)
                .toLowerCase()
                .includes(query) &&
            (category === "all" || product.category === category)
    );

    const sorters = {
        "price-low": (a, b) => a.price - b.price,
        "price-high": (a, b) => b.price - a.price,
        rating: (a, b) => b.rating - a.rating,
        name: (a, b) => a.name.localeCompare(b.name),
    };
    return sorters[sort] ? list.sort(sorters[sort]) : list;
}

function renderShop() {
    const list = visibleProducts();
    $("#result-count").textContent =
        `${list.length} of ${PRODUCTS.length} products`;

    $("#shop").innerHTML = list.length
        ? list
            .map((product) => {
                const inCart = cart[product.id] || 0;
                const soldOut = inCart >= product.stock;
                return `
            <article class="card">
              <div class="product-art">${product.icon}</div>
              <span class="badge">${esc(product.category)}</span>
              <h3>${esc(product.name)}</h3>
              <p class="muted small">${esc(product.spec)}</p>
              <div class="row between">
                <strong class="price">${money(product.price)}</strong>
                <span>★ ${product.rating}</span>
              </div>
              <p class="small ${product.stock <= 5 ? "stock-low" : "muted"}">
                ${product.stock <= 5 ? `Only ${product.stock} left` : "In stock"}
                ${inCart ? ` · ${inCart} in cart` : ""}
              </p>
              <button class="btn" data-add="${product.id}" ${soldOut ? "disabled" : ""}>
                ${soldOut ? "Max in cart" : "Add to cart"}
              </button>
            </article>`;
            })
            .join("")
        : `<div class="empty">No matching products. Try a different search or category.</div>`;
}

/* [STRIPPED 66 bytes] */
/* Cart                                                                */
/* [STRIPPED 66 bytes] */

function totals() {
    const items = Object.entries(cart).map(([id, qty]) => ({
        product: byId(Number(id)),
        qty,
    }));
    const count = items.reduce((sum, item) => sum + item.qty, 0);
    const subtotal = items.reduce(
        (sum, item) => sum + item.product.price * item.qty, 0
    );
    const discount = promo ? subtotal * PROMOS[promo] : 0;
    const delivery =
        subtotal === 0 || subtotal - discount > FREE_DELIVERY_ABOVE
            ? 0
            : DELIVERY_FEE;
    return {
        items, count, subtotal, discount, delivery,
        total: subtotal - discount + delivery
    };
}

function renderCart() {
    const { items, count, subtotal, discount, delivery, total } = totals();

    $("#cart-count").textContent = count;
    $("#subtotal").textContent = money(subtotal);
    $("#discount").textContent = "−" + money(discount) + (promo ? ` (${promo})` : "");
    $("#delivery").textContent = delivery === 0 && subtotal > 0 ? "Free" : money(delivery);
    $("#total").textContent = money(total);
    $("#checkout").disabled = count === 0;
    $("#clear-cart").disabled = count === 0;

    $("#cart-items").innerHTML = items.length
        ? items
            .map(
                ({ product, qty }) => `
            <div class="cart-line">
              <span>${product.icon} <strong>${esc(product.name)}</strong>
                <span class="muted small">${money(product.price)} each</span></span>
              <span class="row">
                <button class="btn secondary qty" data-dec="${product.id}" aria-label="Decrease quantity">−</button>
                <strong>${qty}</strong>
                <button class="btn secondary qty" data-inc="${product.id}"
                  ${qty >= product.stock ? "disabled" : ""} aria-label="Increase quantity">+</button>
                <strong>${money(product.price * qty)}</strong>
                <button class="btn ghost" data-remove="${product.id}">Remove</button>
              </span>
            </div>`
            )
            .join("")
        : "Your cart is empty.";

    store.set("cart", cart);
    store.set("promo", promo);
}

function render() {
    renderShop();
    renderCart();
}

function setStatus(text) {
    $("#checkout-status").textContent = text;
}

/* [STRIPPED 66 bytes] */
/* Events                                                              */
/* [STRIPPED 66 bytes] */

$("#search").addEventListener("input", renderShop);
$("#category").addEventListener("change", renderShop);
$("#sort").addEventListener("change", renderShop);

$("#shop").addEventListener("click", (event) => {
    const button = event.target.closest("[data-add]");
    if (!button) return;
    const product = byId(Number(button.dataset.add));
    cart[product.id] = Math.min((cart[product.id] || 0) + 1, product.stock);
    setStatus(`${product.name} added to cart.`);
    render();
});

$("#cart-items").addEventListener("click", (event) => {
    const inc = event.target.closest("[data-inc]");
    const dec = event.target.closest("[data-dec]");
    const remove = event.target.closest("[data-remove]");

    if (inc) {
        const product = byId(Number(inc.dataset.inc));
        cart[product.id] = Math.min(cart[product.id] + 1, product.stock);
    } else if (dec) {
        const id = dec.dataset.dec;
        cart[id]--;
        if (cart[id] <= 0) delete cart[id];
    } else if (remove) {
        delete cart[remove.dataset.remove];
    } else {
        return;
    }
    render();
});

$("#clear-cart").addEventListener("click", () => {
    cart = {};
    promo = null;
    $("#promo").value = "";
    setStatus("Cart cleared.");
    render();
});

$("#apply-promo").addEventListener("click", () => {
    const code = $("#promo").value.trim().toUpperCase();
    if (!code) return setStatus("Enter a promo code first.");
    if (!(code in PROMOS)) {
        promo = null;
        setStatus(`“${code}” is not a valid promo code.`);
    } else {
        promo = code;
        setStatus(`${code} applied: ${PROMOS[code] * 100}% off.`);
    }
    renderCart();
});

$("#cart-toggle").addEventListener("click", () => {
    $("#cart").scrollIntoView({ behavior: "smooth" });
});

$("#checkout").addEventListener("click", () => {
    const { count, total } = totals();
    if (!count) return setStatus("Add items before checkout.");

    const orderId = "DEMO-" + Date.now().toString(36).toUpperCase();
    cart = {};
    promo = null;
    $("#promo").value = "";
    render();
    setStatus(
        `Demo order ${orderId} placed: ${count} item(s), ${money(total)}. ` +
        `No payment was taken and nothing will be shipped.`
    );
});

if (promo) $("#promo").value = promo;
render();