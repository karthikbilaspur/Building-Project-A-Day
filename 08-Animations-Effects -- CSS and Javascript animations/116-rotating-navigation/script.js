const PROJECT_ID = "116";
const $ = id => document.getElementById(id);
const money = n => "$" + n.toFixed(2);
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

const MENU = [
    { id: "margherita", name: "Margherita Pizza", price: 9.99, category: "pizza", veg: true, rating: 4.8, time: 20,
      desc: "Classic pizza with fresh tomato sauce, mozzarella and basil.",
      ingredients: "Tomato, Cheese, Basil, Olive Oil" },
    { id: "pepperoni", name: "Pepperoni Pizza", price: 13.99, category: "pizza", veg: false, rating: 4.9, time: 22,
      desc: "Loaded pepperoni, mozzarella and oregano on a crisp base.",
      ingredients: "Pepperoni, Cheese, Tomato, Oregano" },
    { id: "creamy-pasta", name: "Creamy Pasta", price: 12.99, category: "pasta", veg: true, rating: 4.7, time: 18,
      desc: "Rich creamy pasta tossed with garlic and parmesan cheese.",
      ingredients: "Pasta, Cream, Garlic, Parmesan" },
    { id: "arrabbiata", name: "Arrabbiata Pasta", price: 11.49, category: "pasta", veg: true, rating: 4.5, time: 16,
      desc: "Spicy tomato pasta with chilli, garlic and fresh basil.",
      ingredients: "Pasta, Tomato, Chilli, Garlic, Basil" },
    { id: "classic-burger", name: "Classic Burger", price: 8.99, category: "burger", veg: false, rating: 4.6, time: 15,
      desc: "Juicy grilled burger with cheese, lettuce and tomato.",
      ingredients: "Beef, Lettuce, Tomato, Cheese, Bun" },
    { id: "veggie-burger", name: "Veggie Burger", price: 7.99, category: "burger", veg: true, rating: 4.4, time: 14,
      desc: "Crisp vegetable patty with mint mayo and crunchy slaw.",
      ingredients: "Potato, Peas, Carrot, Mint Mayo, Bun" },
    { id: "tiramisu", name: "Tiramisu", price: 6.49, category: "dessert", veg: true, rating: 4.9, time: 5,
      desc: "Coffee-soaked layers with mascarpone and cocoa dust.",
      ingredients: "Mascarpone, Coffee, Cocoa, Ladyfingers" },
    { id: "brownie", name: "Chocolate Brownie", price: 5.49, category: "dessert", veg: true, rating: 4.7, time: 8,
      desc: "Warm fudge brownie with a crackly top.",
      ingredients: "Chocolate, Butter, Egg, Flour, Sugar" },
    { id: "cheesecake", name: "Basque Cheesecake", price: 7.49, category: "dessert", veg: true, rating: 4.8, time: 6,
      desc: "Caramelised top, creamy centre, baked until just set.",
      ingredients: "Cream Cheese, Egg, Sugar, Cream" }
];
const byId = id => MENU.find(item => item.id === id);

const STEPS = [
    ["Step 1: Choose Your Meal", "Select from our variety of dishes"],
    ["Step 2: Add to Cart", "Add your chosen meal to the cart"],
    ["Step 3: Checkout", "Proceed to checkout and payment"],
    ["Step 4: Order Confirmation", "Receive confirmation of your order"]
];

const store = {
    get(k, fallback) {
        try { return JSON.parse(localStorage.getItem(PROJECT_ID + ":" + k)) ?? fallback; }
        catch { return fallback; }
    },
    set(k, v) { try { localStorage.setItem(PROJECT_ID + ":" + k, JSON.stringify(v)); } catch {} }
};

let cart = store.get("cart", {});            // { itemId: qty }
let favourites = new Set(store.get("favourites", []));
let filter = "all";
let confirmed = false;

Object.keys(cart).forEach(id => { if (!byId(id)) delete cart[id]; });

let toastTimer;
function toast(message) {
    const el = $("toast");
    el.textContent = message;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2400);
}

const save = () => {
    store.set("cart", cart);
    store.set("favourites", [...favourites]);
};

/* ---------- Steps ---------- */

$("steps").innerHTML = STEPS.map(([title, text]) =>
    `<div class="progress-step"><h3>${title}</h3><p>${text}</p></div>`).join("");

function setStep(step) {
    document.querySelectorAll(".progress-step").forEach((el, i) => {
        el.classList.toggle("done", i + 1 < step);
        el.classList.toggle("active", i + 1 === step);
    });
}

/* ---------- Menu ---------- */

function visibleMenu() {
    const query = $("search").value.trim().toLowerCase();
    let items = MENU.filter(item => {
        const inCategory = filter === "all" ||
            (filter === "favourites" ? favourites.has(item.id) : item.category === filter);
        const inSearch = !query ||
            (item.name + " " + item.desc + " " + item.ingredients).toLowerCase().includes(query);
        return inCategory && inSearch;
    });
    const sort = $("sort").value;
    if (sort === "price-asc") items.sort((a, b) => a.price - b.price);
    if (sort === "price-desc") items.sort((a, b) => b.price - a.price);
    if (sort === "name") items.sort((a, b) => a.name.localeCompare(b.name));
    if (sort === "rating") items.sort((a, b) => b.rating - a.rating);
    return items;
}

function renderMenu() {
    const items = visibleMenu();
    $("menu-count").textContent = `Showing ${items.length} of ${MENU.length} dishes`;
    $("menu-empty").hidden = items.length > 0;
    $("menu-items").innerHTML = items.map(item => `
        <article class="card">
          <div class="card-header">
            <h3><span class="${item.veg ? "veg" : "nonveg"}" title="${item.veg ? "Vegetarian" : "Non-vegetarian"}"></span>${item.name}</h3>
            <span class="price">${money(item.price)}</span>
            <button class="favorite ${favourites.has(item.id) ? "favorited" : ""}"
                    data-fav="${item.id}" type="button"
                    aria-pressed="${favourites.has(item.id)}"
                    aria-label="Favourite ${item.name}"><i class="fa fa-heart"></i></button>
          </div>
          <div class="card-content">
            <p>${item.desc}</p>
            <p class="meta">⭐ ${item.rating} · ⏱ ${item.time} min · ${item.category}</p>
            <div>
              <button class="add-to-cart" data-add="${item.id}" type="button">Add to Cart</button>
              <button class="view-more" data-view="${item.id}" type="button">View More</button>
            </div>
          </div>
        </article>`).join("");
}

$("search").addEventListener("input", renderMenu);
$("sort").addEventListener("change", renderMenu);
document.querySelectorAll("[data-filter]").forEach(btn =>
    btn.addEventListener("click", () => {
        filter = btn.dataset.filter;
        document.querySelectorAll("[data-filter]").forEach(b =>
            b.classList.toggle("active", b === btn));
        renderMenu();
    }));

/* ---------- Cart ---------- */

const cartCount = () => Object.values(cart).reduce((a, b) => a + b, 0);
const subtotal = () => Object.entries(cart)
    .reduce((sum, [id, qty]) => sum + byId(id).price * qty, 0);

function renderCart() {
    const entries = Object.entries(cart);
    $("cart-count").textContent = `(${cartCount()})`;
    $("bill").hidden = entries.length === 0;
    $("checkout").disabled = entries.length === 0;
    $("clear-cart").disabled = entries.length === 0;

    $("cart-items").innerHTML = entries.length === 0
        ? `<p class="empty">Your cart is empty.</p>`
        : entries.map(([id, qty]) => {
            const item = byId(id);
            return `<div class="cart-item">
              <h3>${item.name}<br><span class="hint">${money(item.price)} each</span></h3>
              <span class="qty-row">
                <button type="button" data-dec="${id}" aria-label="Decrease ${item.name}">−</button>
                <strong>${qty}</strong>
                <button type="button" data-inc="${id}" aria-label="Increase ${item.name}">+</button>
              </span>
              <span class="price">${money(item.price * qty)}</span>
              <button class="remove-from-cart" data-remove="${id}" type="button">Remove</button>
            </div>`;
        }).join("");

    const sub = subtotal();
    const tax = sub * 0.05;
    const delivery = sub === 0 || sub >= 30 ? 0 : 2.99;
    $("subtotal").textContent = money(sub);
    $("tax").textContent = money(tax);
    $("delivery").textContent = delivery === 0 ? "FREE" : money(delivery);
    $("delivery-hint").textContent = sub > 0 && sub < 30
        ? `Add ${money(30 - sub)} more for free delivery.` : "";
    $("total").textContent = money(sub + tax + delivery);

    if (!confirmed) setStep(entries.length === 0 ? 1 : 2);
    save();
}

function addToCart(id, qty = 1) {
    confirmed = false;
    $("order-status").textContent = "";
    cart[id] = (cart[id] || 0) + qty;
    renderCart();
    toast(`🛒 ${byId(id).name} added to cart`);
}

/* One delegated handler for menu and cart buttons */
document.addEventListener("click", e => {
    const btn = e.target.closest("[data-add],[data-view],[data-fav],[data-inc],[data-dec],[data-remove]");
    if (!btn) return;
    if (btn.dataset.add) addToCart(btn.dataset.add);
    if (btn.dataset.view) openModal(btn.dataset.view);
    if (btn.dataset.fav) {
        const id = btn.dataset.fav;
        favourites.has(id) ? favourites.delete(id) : favourites.add(id);
        save();
        renderMenu();
    }
    if (btn.dataset.inc) { cart[btn.dataset.inc]++; renderCart(); }
    if (btn.dataset.dec) {
        const id = btn.dataset.dec;
        cart[id]--;
        if (cart[id] <= 0) delete cart[id];
        renderCart();
    }
    if (btn.dataset.remove) { delete cart[btn.dataset.remove]; renderCart(); }
});

$("clear-cart").addEventListener("click", () => {
    cart = {};
    confirmed = false;
    $("order-status").textContent = "";
    renderCart();
    toast("Cart cleared.");
});

/* ---------- Modal ---------- */

let modalItem = null;
let modalQty = 1;
let lastFocused = null;

function openModal(id) {
    modalItem = byId(id);
    modalQty = 1;
    lastFocused = document.activeElement;
    $("modal-title").textContent = modalItem.name;
    $("modal-meta").textContent =
        `${modalItem.veg ? "🟢 Vegetarian" : "🔴 Non-vegetarian"} · ⭐ ${modalItem.rating} · ⏱ ${modalItem.time} min`;
    $("modal-description").textContent = modalItem.desc;
    $("modal-ingredients").textContent = "Ingredients: " + modalItem.ingredients;
    updateModalQty();
    $("menu-item-modal").hidden = false;
    $("modal-close").focus();
}
function updateModalQty() {
    $("modal-qty").textContent = modalQty;
    $("modal-price").textContent =
        `Price: ${money(modalItem.price)} × ${modalQty} = ${money(modalItem.price * modalQty)}`;
}
function closeModal() {
    $("menu-item-modal").hidden = true;
    lastFocused?.focus();
}
$("modal-plus").addEventListener("click", () => { modalQty++; updateModalQty(); });
$("modal-minus").addEventListener("click", () => {
    modalQty = Math.max(1, modalQty - 1);
    updateModalQty();
});
$("modal-add").addEventListener("click", () => {
    addToCart(modalItem.id, modalQty);
    closeModal();
});
$("modal-close").addEventListener("click", closeModal);
$("menu-item-modal").addEventListener("click", e => {
    if (e.target === e.currentTarget) closeModal();
});
document.addEventListener("keydown", e => {
    if (e.key === "Escape" && !$("menu-item-modal").hidden) closeModal();
});

/* ---------- Checkout ---------- */

$("checkout").addEventListener("click", () => {
    if (cartCount() === 0) return;
    const total = $("total").textContent;
    const count = cartCount();
    setStep(3);
    $("checkout").disabled = true;
    $("checkout").textContent = "Processing…";
    document.querySelector("#progress-steps")
        .scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });

    setTimeout(() => {
        confirmed = true;
        cart = {};
        renderCart();               // confirmed flag stops it resetting to step 1
        setStep(4);
        $("checkout").textContent = "Checkout";
        $("order-status").textContent =
            `🎉 Order confirmed! ${count} item${count === 1 ? "" : "s"}, total ${total}. Thank you!`;
        toast("✅ Checkout successful! Order confirmed.");
    }, 900);
});

document.querySelector(".explore-menu-btn").addEventListener("click", () =>
    document.querySelector("#menu")
        .scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" }));

renderMenu();
renderCart();