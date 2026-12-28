const PROJECT_ID = "37";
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

const DISHES = [
  { id: 0,  name: "Masala Dosa",        category: "South Indian", price: 149, rating: 4.8, icon: "🥞", veg: true,  time: 15, desc: "Crispy dosa, spiced potato, sambar & chutney" },
  { id: 1,  name: "Idli Sambar",        category: "South Indian", price: 99,  rating: 4.6, icon: "🍥", veg: true,  time: 10, desc: "Soft idlis with hot sambar and coconut chutney" },
  { id: 2,  name: "Chicken Biryani",    category: "Biryani",      price: 299, rating: 4.9, icon: "🍗", veg: false, time: 30, desc: "Dum biryani with raita and mirchi ka salan" },
  { id: 3,  name: "Veg Biryani",        category: "Biryani",      price: 219, rating: 4.5, icon: "🍚", veg: true,  time: 25, desc: "Fragrant basmati, mixed vegetables and spices" },
  { id: 4,  name: "Mutton Biryani",     category: "Biryani",      price: 399, rating: 4.9, icon: "🍖", veg: false, time: 35, desc: "Slow-cooked mutton layered with saffron rice" },
  { id: 5,  name: "Paneer Butter Masala", category: "North Indian", price: 269, rating: 4.8, icon: "🧀", veg: true, time: 20, desc: "Creamy tomato gravy with soft paneer cubes" },
  { id: 6,  name: "Butter Chicken",     category: "North Indian", price: 329, rating: 4.9, icon: "🍛", veg: false, time: 25, desc: "Tandoori chicken in rich butter tomato sauce" },
  { id: 7,  name: "Dal Tadka + Naan",   category: "North Indian", price: 199, rating: 4.4, icon: "🫓", veg: true,  time: 18, desc: "Ghee tadka dal served with butter naan" },
  { id: 8,  name: "Margherita Pizza",   category: "Fast Food",    price: 249, rating: 4.6, icon: "🍕", veg: true,  time: 20, desc: "Fresh mozzarella, basil and tomato sauce" },
  { id: 9,  name: "Chicken Burger",     category: "Fast Food",    price: 179, rating: 4.5, icon: "🍔", veg: false, time: 15, desc: "Crispy chicken, cheese and house sauce" },
  { id: 10, name: "Hakka Noodles",      category: "Chinese",      price: 189, rating: 4.4, icon: "🍜", veg: true,  time: 16, desc: "Wok-tossed noodles with crunchy vegetables" },
  { id: 11, name: "Chilli Chicken",     category: "Chinese",      price: 279, rating: 4.7, icon: "🌶️", veg: false, time: 22, desc: "Spicy, saucy and perfect with fried rice" },
  { id: 12, name: "Veg Fried Rice",     category: "Chinese",      price: 169, rating: 4.3, icon: "🍚", veg: true,  time: 15, desc: "Smoky wok rice with spring onions" },
  { id: 13, name: "Gulab Jamun (4 pc)", category: "Desserts",     price: 119, rating: 4.8, icon: "🍮", veg: true,  time: 5,  desc: "Warm, soft and soaked in rose syrup" },
  { id: 14, name: "Choco Lava Cake",    category: "Desserts",     price: 149, rating: 4.9, icon: "🍫", veg: true,  time: 10, desc: "Molten chocolate centre, served warm" },
  { id: 15, name: "Cold Coffee",        category: "Beverages",    price: 129, rating: 4.6, icon: "🧋", veg: true,  time: 8,  desc: "Blended cold coffee with ice cream" },
  { id: 16, name: "Fresh Lime Soda",    category: "Beverages",    price: 79,  rating: 4.2, icon: "🍋", veg: true,  time: 5,  desc: "Sweet, salted or mixed — your choice" },
  { id: 17, name: "Grilled Fish",       category: "Starters",     price: 349, rating: 4.7, icon: "🐟", veg: false, time: 25, desc: "Char-grilled fish with lemon butter" },
  { id: 18, name: "Paneer Tikka",       category: "Starters",     price: 239, rating: 4.7, icon: "🍢", veg: true,  time: 20, desc: "Smoky tandoor paneer with mint chutney" },
  { id: 19, name: "Chicken 65",         category: "Starters",     price: 259, rating: 4.8, icon: "🍗", veg: false, time: 20, desc: "Fiery South Indian style fried chicken" },
];

const PROMOS = { FOOD10: 0.10, FIRST20: 0.20 };
const FREE_DELIVERY_ABOVE = 499;
const DELIVERY_FEE = 49;
const GST_RATE = 0.05;

const byId = (id) => DISHES.find((dish) => dish.id === id);

let cart = store.get("cart", {});            // { dishId: quantity }
let favourites = store.get("favourites", []); // [dishId]
let promo = store.get("promo", null);
let showFavouritesOnly = false;

for (const id of Object.keys(cart)) {
  if (!byId(Number(id))) delete cart[id];
}
favourites = favourites.filter((id) => byId(id));
if (promo && !(promo in PROMOS)) promo = null;

/* ---------------- Stats ---------------- */

function renderStats() {
  const avg = (DISHES.reduce((sum, d) => sum + d.rating, 0) / DISHES.length).toFixed(1);
  const vegCount = DISHES.filter((d) => d.veg).length;
  $("#stats").innerHTML = `
    <div class="stat"><b>${DISHES.length}</b><span>Dishes</span></div>
    <div class="stat"><b>⭐ ${avg}</b><span>Average Rating</span></div>
    <div class="stat"><b>${vegCount}</b><span>Veg Options</span></div>
    <div class="stat"><b>${money(Math.min(...DISHES.map((d) => d.price)))}</b><span>Starting Price</span></div>`;
}

/* ---------------- Menu ---------------- */

const categories = [...new Set(DISHES.map((dish) => dish.category))];
$("#category").innerHTML =
  `<option value="all">All categories</option>` +
  categories.map((category) => `<option>${esc(category)}</option>`).join("");

function visibleDishes() {
  const query = $("#search").value.trim().toLowerCase();
  const category = $("#category").value;
  const sort = $("#sort").value;
  const vegOnly = $("#veg-only").checked;

  const list = DISHES.filter(
    (dish) =>
      (dish.name + " " + dish.category + " " + dish.desc).toLowerCase().includes(query) &&
      (category === "all" || dish.category === category) &&
      (!vegOnly || dish.veg) &&
      (!showFavouritesOnly || favourites.includes(dish.id))
  );

  const sorters = {
    "price-low": (a, b) => a.price - b.price,
    "price-high": (a, b) => b.price - a.price,
    rating: (a, b) => b.rating - a.rating,
    time: (a, b) => a.time - b.time,
    name: (a, b) => a.name.localeCompare(b.name),
  };
  return sorters[sort] ? list.sort(sorters[sort]) : list;
}

function renderMenu() {
  const list = visibleDishes();
  $("#result-count").textContent =
    `${list.length} of ${DISHES.length} dishes` +
    (showFavouritesOnly ? " · showing favourites only" : "");

  $("#dishes").innerHTML = list.length
    ? list.map((dish) => {
        const inCart = cart[dish.id] || 0;
        const isFav = favourites.includes(dish.id);
        return `
        <article class="card">
          <div class="product-art">${dish.icon}</div>
          <div class="row between">
            <span class="badge">${esc(dish.category)}</span>
            <button class="fav-btn" data-fav="${dish.id}" aria-label="Toggle favourite">${isFav ? "❤️" : "🤍"}</button>
          </div>
          <h3>${esc(dish.name)}</h3>
          <p class="muted small">${esc(dish.desc)}</p>
          <p class="small">
            <span class="${dish.veg ? "veg" : "nonveg"}">${dish.veg ? "🟢 Veg" : "🔴 Non-Veg"}</span>
            · ⏱️ ${dish.time} min
            ${inCart ? ` · ${inCart} in order` : ""}
          </p>
          <div class="row between">
            <strong class="price">${money(dish.price)}</strong>
            <span>★ ${dish.rating}</span>
          </div>
          <button class="btn" data-add="${dish.id}">Add to order</button>
        </article>`;
      }).join("")
    : `<div class="empty">No matching dishes. Try a different search, category or turn off filters.</div>`;
}

/* ---------------- Order cart ---------------- */

function totals() {
  const items = Object.entries(cart).map(([id, qty]) => ({ dish: byId(Number(id)), qty }));
  const count = items.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = items.reduce((sum, item) => sum + item.dish.price * item.qty, 0);
  const discount = promo ? subtotal * PROMOS[promo] : 0;
  const gst = (subtotal - discount) * GST_RATE;
  const delivery = subtotal === 0 || subtotal - discount > FREE_DELIVERY_ABOVE ? 0 : DELIVERY_FEE;
  return { items, count, subtotal, discount, gst, delivery, total: subtotal - discount + gst + delivery };
}

function renderCart() {
  const { items, count, subtotal, discount, gst, delivery, total } = totals();

  $("#cart-count").textContent = count;
  $("#subtotal").textContent = money(subtotal);
  $("#discount").textContent = "−" + money(discount) + (promo ? ` (${promo})` : "");
  $("#gst").textContent = money(gst);
  $("#delivery").textContent = delivery === 0 && subtotal > 0 ? "Free" : money(delivery);
  $("#total").textContent = money(total);
  $("#checkout").disabled = count === 0;
  $("#clear-cart").disabled = count === 0;

  $("#cart-items").innerHTML = items.length
    ? items.map(({ dish, qty }) => `
        <div class="cart-line">
          <span>${dish.icon} <strong>${esc(dish.name)}</strong>
            <span class="muted small">${money(dish.price)} each</span></span>
          <span class="row">
            <button class="btn secondary qty" data-dec="${dish.id}" aria-label="Decrease quantity">−</button>
            <strong>${qty}</strong>
            <button class="btn secondary qty" data-inc="${dish.id}" aria-label="Increase quantity">+</button>
            <strong>${money(dish.price * qty)}</strong>
            <button class="btn ghost" data-remove="${dish.id}">Remove</button>
          </span>
        </div>`).join("")
    : "Your order is empty. Add something tasty from the menu.";

  store.set("cart", cart);
  store.set("promo", promo);
  store.set("favourites", favourites);
}

function render() {
  renderStats();
  renderMenu();
  renderCart();
}

function setStatus(text) {
  $("#checkout-status").textContent = text;
}

/* ---------------- Events ---------------- */

$("#search").addEventListener("input", renderMenu);
$("#category").addEventListener("change", renderMenu);
$("#sort").addEventListener("change", renderMenu);
$("#veg-only").addEventListener("change", renderMenu);

$("#fav-toggle").addEventListener("click", () => {
  showFavouritesOnly = !showFavouritesOnly;
  $("#fav-toggle").classList.toggle("active", showFavouritesOnly);
  renderMenu();
});

$("#dishes").addEventListener("click", (event) => {
  const addButton = event.target.closest("[data-add]");
  const favButton = event.target.closest("[data-fav]");

  if (addButton) {
    const dish = byId(Number(addButton.dataset.add));
    cart[dish.id] = (cart[dish.id] || 0) + 1;
    setStatus(`${dish.name} added to your order.`);
    render();
  } else if (favButton) {
    const id = Number(favButton.dataset.fav);
    favourites = favourites.includes(id)
      ? favourites.filter((favId) => favId !== id)
      : [...favourites, id];
    render();
  }
});

$("#cart-items").addEventListener("click", (event) => {
  const inc = event.target.closest("[data-inc]");
  const dec = event.target.closest("[data-dec]");
  const remove = event.target.closest("[data-remove]");

  if (inc) {
    cart[inc.dataset.inc]++;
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
  setStatus("Order cleared.");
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
  if (!count) return setStatus("Add dishes before placing your order.");

  const orderId = "FOOD-" + Date.now().toString(36).toUpperCase();
  cart = {};
  promo = null;
  $("#promo").value = "";
  render();
  setStatus(
    `Demo order ${orderId} placed: ${count} item(s), ${money(total)}. ` +
    `Estimated time: 30–40 minutes. No payment was taken and no food will be delivered.`
  );
});

/* ---------------- Table reservation ---------------- */

const today = new Date().toISOString().split("T")[0];
$("#res-date").min = today;
$("#res-date").value = today;

const savedReservation = store.get("reservation", null);
if (savedReservation) {
  $("#reserve-status").textContent =
    `📌 Last reservation: ${savedReservation.name} · ${savedReservation.guests} guest(s) · ` +
    `${savedReservation.date} at ${savedReservation.time} (${savedReservation.id})`;
}

$("#reserve-form").addEventListener("submit", (event) => {
  event.preventDefault();

  const reservation = {
    id: "TABLE-" + Date.now().toString(36).toUpperCase(),
    name: $("#res-name").value.trim(),
    phone: $("#res-phone").value.trim(),
    date: $("#res-date").value,
    time: $("#res-time").value,
    guests: $("#res-guests").value,
  };

  if (reservation.phone.replace(/\D/g, "").length < 10) {
    $("#reserve-status").textContent = "⚠️ Please enter a valid 10-digit phone number.";
    return;
  }

  store.set("reservation", reservation);
  $("#reserve-status").textContent =
    `✅ Table reserved, ${reservation.name}! ${reservation.guests} guest(s) on ` +
    `${reservation.date} at ${reservation.time}. Booking ID: ${reservation.id}`;
  event.target.reset();
  $("#res-date").value = today;
});

if (promo) $("#promo").value = promo;
render();