const PROJECT_ID = "127";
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
  { id: 0, name: "Masala Dosa",       category: "Starters",    price: 120, icon: "🥞", veg: true,  spice: 1, desc: "Crisp dosa, spiced potato, chutney and sambar" },
  { id: 1, name: "Paneer Tikka",      category: "Starters",    price: 220, icon: "🥘", veg: true,  spice: 2, desc: "Char-grilled cottage cheese, mint chutney" },
  { id: 2, name: "Chicken 65",        category: "Starters",    price: 260, icon: "🍗", veg: false, spice: 3, desc: "Curry leaves, red chillies, lemon" },
  { id: 3, name: "Veg Biryani",       category: "Main course", price: 190, icon: "🍚", veg: true,  spice: 2, desc: "Seeraga samba rice, raita, salna" },
  { id: 4, name: "Butter Paneer",     category: "Main course", price: 240, icon: "🍛", veg: true,  spice: 1, desc: "Tomato makhani, kasuri methi, cream" },
  { id: 5, name: "Chicken Biryani",   category: "Main course", price: 290, icon: "🍛", veg: false, spice: 3, desc: "Dum-cooked, mirchi ka salan, raita" },
  { id: 6, name: "Gulab Jamun",       category: "Desserts",    price: 90,  icon: "🍮", veg: true,  spice: 0, desc: "Two pieces, rose-cardamom syrup" },
  { id: 7, name: "Chocolate Brownie", category: "Desserts",    price: 130, icon: "🍫", veg: true,  spice: 0, desc: "Warm brownie, vanilla ice cream" },
  { id: 8, name: "Masala Chai",       category: "Drinks",      price: 40,  icon: "☕", veg: true,  spice: 1, desc: "Ginger, cardamom, lemongrass" },
  { id: 9, name: "Fresh Lime Soda",   category: "Drinks",      price: 70,  icon: "🍹", veg: true,  spice: 0, desc: "Sweet, salted or mixed" },
  { id: 10, name: "Cold Coffee",      category: "Drinks",      price: 110, icon: "🧋", veg: true,  spice: 0, desc: "Blended, cocoa dusting" },
];

const GST_RATE = 0.05;
const byId = (id) => DISHES.find((dish) => dish.id === id);

let order = store.get("order", {});       // { dishId: quantity }
let history = store.get("history", []);   // [{ id, items, total, at }]

for (const id of Object.keys(order)) {
  if (!byId(Number(id)) || order[id] < 1) delete order[id];
}

/* [STRIPPED 66 bytes] */
/* Menu                                                                */
/* [STRIPPED 66 bytes] */

const categories = [...new Set(DISHES.map((dish) => dish.category))];
$("#category").innerHTML =
  `<option value="all">All dishes</option>` +
  categories.map((category) => `<option>${esc(category)}</option>`).join("");

function qtyControls(dish) {
  const qty = order[dish.id] || 0;
  if (!qty) {
    return `<button class="btn secondary" data-add="${dish.id}">Add</button>`;
  }
  return `
    <span class="row">
      <button class="btn secondary qty" data-dec="${dish.id}" aria-label="Remove one ${esc(dish.name)}">−</button>
      <strong>${qty}</strong>
      <button class="btn secondary qty" data-inc="${dish.id}" aria-label="Add one ${esc(dish.name)}">+</button>
    </span>`;
}

function renderMenu() {
  const query = $("#search").value.trim().toLowerCase();
  const category = $("#category").value;
  const vegOnly = $("#veg-only").checked;

  const list = DISHES.filter(
    (dish) =>
      (dish.name + " " + dish.category + " " + dish.desc)
        .toLowerCase()
        .includes(query) &&
      (category === "all" || dish.category === category) &&
      (!vegOnly || dish.veg)
  );

  $("#result-count").textContent = `${list.length} of ${DISHES.length} dishes`;

  $("#menu").innerHTML = list.length
    ? list
        .map(
          (dish) => `
            <article class="card">
              <div>
                <h3>${dish.icon} ${esc(dish.name)}</h3>
                <p>
                  <span class="badge ${dish.veg ? "veg" : "nonveg"}">${dish.veg ? "Veg" : "Non-veg"}</span>
                  <span class="badge">${esc(dish.category)}</span>
                  ${dish.spice ? `<span class="badge">${"🌶️".repeat(dish.spice)}</span>` : ""}
                </p>
                <p class="muted small">${esc(dish.desc)}</p>
                <p><strong>${money(dish.price)}</strong></p>
              </div>
              ${qtyControls(dish)}
            </article>`
        )
        .join("")
    : `<div class="empty">No dishes match. Try a different search or category.</div>`;
}

/* [STRIPPED 66 bytes] */
/* Order                                                               */
/* [STRIPPED 66 bytes] */

function totals() {
  const items = Object.entries(order).map(([id, qty]) => ({
    dish: byId(Number(id)),
    qty,
  }));
  const count = items.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = items.reduce(
    (sum, item) => sum + item.dish.price * item.qty, 0
  );
  const tax = subtotal * GST_RATE;
  return { items, count, subtotal, tax, total: subtotal + tax };
}

function renderOrder() {
  const { items, count, subtotal, tax, total } = totals();

  $("#subtotal").textContent = money(subtotal);
  $("#tax").textContent = money(tax);
  $("#total").textContent = money(total);
  $("#place").disabled = count === 0;
  $("#clear-order").disabled = count === 0;

  $("#order").innerHTML = items.length
    ? items
        .map(
          ({ dish, qty }) => `
            <div class="order-line">
              <span>${dish.icon} <strong>${esc(dish.name)}</strong>
                <span class="muted small">${money(dish.price)} each</span></span>
              <span class="row">
                <button class="btn secondary qty" data-dec="${dish.id}" aria-label="Remove one">−</button>
                <strong>${qty}</strong>
                <button class="btn secondary qty" data-inc="${dish.id}" aria-label="Add one">+</button>
                <strong>${money(dish.price * qty)}</strong>
              </span>
            </div>`
        )
        .join("")
    : "No dishes selected.";

  store.set("order", order);
}

function renderHistory() {
  $("#history").innerHTML = history.length
    ? history
        .map(
          (entry) =>
            `<li><strong>${esc(entry.id)}</strong> · ${entry.items} item(s) · ` +
            `${money(entry.total)} · ${esc(entry.at)}</li>`
        )
        .join("")
    : "<li>No orders yet.</li>";
}

function render() {
  renderMenu();
  renderOrder();
}

function setStatus(text) {
  $("#status").textContent = text;
}

/* [STRIPPED 66 bytes] */
/* Events                                                              */
/* [STRIPPED 66 bytes] */

$("#search").addEventListener("input", renderMenu);
$("#category").addEventListener("change", renderMenu);
$("#veg-only").addEventListener("change", renderMenu);

document.addEventListener("click", (event) => {
  const add = event.target.closest("[data-add]");
  const inc = event.target.closest("[data-inc]");
  const dec = event.target.closest("[data-dec]");

  if (add) {
    const dish = byId(Number(add.dataset.add));
    order[dish.id] = 1;
    setStatus(`${dish.name} added to your order.`);
  } else if (inc) {
    const id = inc.dataset.inc;
    order[id] = (order[id] || 0) + 1;
  } else if (dec) {
    const id = dec.dataset.dec;
    order[id]--;
    if (order[id] <= 0) delete order[id];
  } else {
    return;
  }
  render();
});

$("#clear-order").addEventListener("click", () => {
  order = {};
  setStatus("Order cleared.");
  render();
});

$("#place").addEventListener("click", () => {
  const { count, total } = totals();
  if (!count) return setStatus("Add a dish before placing an order.");

  const entry = {
    id: "ORD-" + Date.now().toString(36).toUpperCase(),
    items: count,
    total: Math.round(total),
    at: new Date().toLocaleString(),
  };
  history = [entry, ...history].slice(0, 5);
  store.set("history", history);

  order = {};
  render();
  renderHistory();
  setStatus(
    `Demo order ${entry.id} placed: ${count} item(s), ${money(total)} including GST. ` +
    `No payment was taken and no restaurant was notified.`
  );
});

render();
renderHistory();