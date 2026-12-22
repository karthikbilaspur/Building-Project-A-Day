// E-commerce Website - upgraded
// Images live in: product-images/product1.jpeg, product2.jpeg, product3.jpeg

const products = [
  {
    id: 1,
    name: "Cozy Knit Sweater",
    description: "A super soft and warm sweater, perfect for chilly evenings. Made from 100% organic cotton.",
    price: 49.99,
    image: "product-images/product1.jpeg",
    details: "Available in sizes S, M, L, XL. Colors: Beige, Grey, Navy. Care: Machine wash cold, tumble dry low.",
    material: "Organic Cotton"
  },
  {
    id: 2,
    name: "Adventure Backpack",
    description: "Durable and spacious backpack for all your outdoor adventures. Water-resistant with multiple compartments.",
    price: 79.95,
    image: "product-images/product2.jpeg",
    details: "Capacity: 30L. Padded laptop sleeve, side mesh pockets, adjustable straps. Color: Forest Green.",
    material: "Polyester"
  },
  {
    id: 3,
    name: "Ergonomic Office Chair",
    description: "Ultimate comfort and support, designed for long hours of work.",
    price: 199.00,
    image: "product-images/product3.jpeg",
    details: "Adjustable lumbar support, breathable mesh back, 360-degree swivel, smooth-rolling casters. Max weight: 250 lbs.",
    material: "Mesh & Steel"
  }
];

const $ = (selector) => document.querySelector(selector);
const money = (value) => "$" + value.toFixed(2);
const byId = (id) => products.find((product) => product.id === id);

let toastTimer;
function toast(message) {
  const element = $("#toast");
  element.textContent = message;
  element.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => element.classList.remove("show"), 2200);
}

/* Theme: saved + respects system preference */
const savedTheme = localStorage.getItem("theme");
if (savedTheme === "dark" || (!savedTheme && matchMedia("(prefers-color-scheme: dark)").matches)) {
  document.body.classList.add("dark-theme");
}
$("#toggle-button").addEventListener("click", () => {
  const isDark = document.body.classList.toggle("dark-theme");
  localStorage.setItem("theme", isDark ? "dark" : "light");
});

/* Routing: #home, #products, #cart ... back button works */
const pages = ["home", "products", "cart", "contact", "about", "faq", "checkout"];
function showPage(page) {
  if (!pages.includes(page)) page = "home";
  document.querySelectorAll(".page").forEach((section) => {
    section.hidden = section.id !== page;
  });
  document.querySelectorAll("header nav a").forEach((link) => {
    link.classList.toggle("active", link.dataset.page === page);
  });
  closeProductDetails();
  if (page === "cart") displayCart();
  if (page === "checkout") displayCheckoutSummary();
}
window.addEventListener("hashchange", () => showPage(location.hash.slice(1)));

/* Products */
function productCard(product) {
  const article = document.createElement("article");
  article.className = "product";

  const image = document.createElement("img");
  image.src = product.image;
  image.alt = product.name;
  image.loading = "lazy";
  image.addEventListener("click", () => showProductDetails(product.id));
  image.addEventListener("error", () => {
    image.alt = product.name + " (image missing: " + product.image + ")";
  }, { once: true });

  const title = document.createElement("h3");
  title.textContent = product.name;
  title.addEventListener("click", () => showProductDetails(product.id));

  const description = document.createElement("p");
  description.textContent = product.description;

  const price = document.createElement("p");
  price.innerHTML = "<strong>Price: " + money(product.price) + "</strong>";

  const button = document.createElement("button");
  button.className = "add-to-cart";
  button.textContent = "Add to Cart";
  button.addEventListener("click", () => addToCart(product.id));

  article.append(image, title, description, price, button);
  return article;
}

function displayProducts(containerId, list = products) {
  const container = document.getElementById(containerId);
  container.replaceChildren(...list.map(productCard));
}

function refreshProductPage() {
  const query = $("#search").value.trim().toLowerCase();
  const sort = $("#sort").value;
  let list = products.filter((product) =>
    (product.name + " " + product.description + " " + product.material).toLowerCase().includes(query)
  );
  if (sort === "low") list = [...list].sort((a, b) => a.price - b.price);
  if (sort === "high") list = [...list].sort((a, b) => b.price - a.price);
  if (sort === "name") list = [...list].sort((a, b) => a.name.localeCompare(b.name));
  displayProducts("products-product-list", list);
  $("#noResults").hidden = list.length !== 0;
}
$("#search").addEventListener("input", refreshProductPage);
$("#sort").addEventListener("change", refreshProductPage);

/* Modal */
const modal = $("#product-details-modal");
function showProductDetails(productId) {
  const product = byId(productId);
  if (!product) return;
  const content = $("#modal-product-content");
  content.replaceChildren();

  const title = document.createElement("h2");
  title.id = "modal-title";
  title.textContent = product.name;

  const image = document.createElement("img");
  image.src = product.image;
  image.alt = product.name;
  image.className = "modal-product-image";

  const info = document.createElement("div");
  info.innerHTML =
    "<p><strong>Price:</strong> " + money(product.price) + "</p>" +
    "<p></p><p><strong>Details:</strong> </p><p><strong>Material:</strong> </p>";
  info.children[1].textContent = product.description;
  info.children[2].append(product.details);
  info.children[3].append(product.material);

  const button = document.createElement("button");
  button.className = "add-to-cart";
  button.textContent = "Add to Cart";
  button.addEventListener("click", () => {
    addToCart(product.id);
    closeProductDetails();
  });

  content.append(title, image, info, button);
  modal.hidden = false;
  $("#closeModal").focus();
}
function closeProductDetails() {
  modal.hidden = true;
}
$("#closeModal").addEventListener("click", closeProductDetails);
modal.addEventListener("click", (event) => {
  if (event.target === modal) closeProductDetails();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeProductDetails();
});

/* Cart: [{ id, qty }] with migration from old [id, id] format */
function getCart() {
  try {
    const raw = JSON.parse(localStorage.getItem("cart") || "[]");
    const items = Array.isArray(raw) ? raw : raw.products || [];
    const cart = [];
    items.forEach((item) => {
      const id = typeof item === "number" ? item : item.id;
      const qty = typeof item === "number" ? 1 : item.qty || 1;
      if (!byId(id)) return;
      const existing = cart.find((entry) => entry.id === id);
      if (existing) existing.qty += qty;
      else cart.push({ id, qty });
    });
    return cart;
  } catch {
    return [];
  }
}
function saveCart(cart) {
  localStorage.setItem("cart", JSON.stringify(cart));
  $("#cartCount").textContent = cart.reduce((sum, item) => sum + item.qty, 0);
}
function addToCart(productId) {
  const cart = getCart();
  const existing = cart.find((item) => item.id === productId);
  if (existing) existing.qty += 1;
  else cart.push({ id: productId, qty: 1 });
  saveCart(cart);
  displayCart();
  toast(byId(productId).name + " added to cart");
}
function changeQty(productId, delta) {
  let cart = getCart();
  cart.forEach((item) => {
    if (item.id === productId) item.qty += delta;
  });
  cart = cart.filter((item) => item.qty > 0);
  saveCart(cart);
  displayCart();
}
function cartTotal(cart) {
  return cart.reduce((sum, item) => sum + byId(item.id).price * item.qty, 0);
}

function displayCart() {
  const container = $("#cart-list");
  const cart = getCart();
  saveCart(cart);
  container.replaceChildren();

  if (cart.length === 0) {
    container.innerHTML = "<p>Your cart is empty. Start shopping!</p>";
    return;
  }

  cart.forEach((item) => {
    const product = byId(item.id);
    const row = document.createElement("div");
    row.className = "cart-item";
    row.innerHTML =
      '<img class="cart-item-image" alt="">' +
      '<span class="grow"></span>' +
      '<span class="qty"><button aria-label="Decrease">-</button> <b></b> ' +
      '<button aria-label="Increase">+</button></span>' +
      "<strong></strong>" +
      '<button class="remove">Remove</button>';
    row.querySelector("img").src = product.image;
    row.querySelector("img").alt = product.name;
    row.querySelector(".grow").textContent = product.name + " - " + money(product.price);
    row.querySelector(".qty b").textContent = item.qty;
    row.querySelector("strong").textContent = money(product.price * item.qty);
    const [minus, plus] = row.querySelectorAll(".qty button");
    minus.addEventListener("click", () => changeQty(item.id, -1));
    plus.addEventListener("click", () => changeQty(item.id, 1));
    row.querySelector(".remove").addEventListener("click", () => changeQty(item.id, -item.qty));
    container.append(row);
  });

  const total = document.createElement("div");
  total.className = "cart-total";
  total.textContent = "Total: " + money(cartTotal(cart));

  const actions = document.createElement("div");
  actions.className = "cart-actions";
  actions.innerHTML = '<button id="clearCart">Clear Cart</button><button id="goCheckout">Proceed to Checkout</button>';
  actions.querySelector("#clearCart").addEventListener("click", () => {
    saveCart([]);
    displayCart();
  });
  actions.querySelector("#goCheckout").addEventListener("click", () => {
    location.hash = "checkout";
  });

  container.append(total, actions);
}

function displayCheckoutSummary() {
  const cart = getCart();
  $("#checkout-summary").innerHTML = cart.length
    ? cart.map((item) => "<p>" + byId(item.id).name + " x " + item.qty +
        " - " + money(byId(item.id).price * item.qty) + "</p>").join("") +
      '<div class="cart-total">Total: ' + money(cartTotal(cart)) + "</div>"
    : "<p>Your cart is empty.</p>";
}

/* Forms */
$("#contact-form").addEventListener("submit", (event) => {
  event.preventDefault();
  toast("Thank you! We will get back to you soon.");
  event.target.reset();
});

$("#checkout-form").addEventListener("submit", (event) => {
  event.preventDefault();
  if (getCart().length === 0) {
    toast("Your cart is empty");
    return;
  }
  toast("Order placed successfully! Thank you for your purchase.");
  saveCart([]);
  event.target.reset();
  location.hash = "home";
});

/* Init */
$("#year").textContent = new Date().getFullYear();
displayProducts("home-product-list");
refreshProductPage();
displayCart();
showPage(location.hash.slice(1) || "home");
