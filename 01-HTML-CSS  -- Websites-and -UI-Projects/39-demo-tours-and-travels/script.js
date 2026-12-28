const PROJECT_ID = "39";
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

const PACKAGES = [
  { id: 0,  name: "Goa Beach Escape",        place: "Goa",        category: "Beach",     price: 12999, oldPrice: 16999, days: 4, rating: 4.8, icon: "🏖️", includes: ["Hotel", "Breakfast", "Sightseeing"] },
  { id: 1,  name: "Kerala Backwaters",       place: "Alleppey",   category: "Nature",    price: 15999, oldPrice: 18999, days: 5, rating: 4.9, icon: "🚣", includes: ["Houseboat", "Meals", "Transfers"] },
  { id: 2,  name: "Manali Snow Trip",        place: "Manali",     category: "Hill Station", price: 13999, oldPrice: 13999, days: 5, rating: 4.7, icon: "🏔️", includes: ["Hotel", "Breakfast", "Solang Valley"] },
  { id: 3,  name: "Jaipur Royal Tour",       place: "Jaipur",     category: "Heritage",  price: 9999,  oldPrice: 12999, days: 3, rating: 4.6, icon: "🏰", includes: ["Hotel", "Fort Tour", "Guide"] },
  { id: 4,  name: "Ooty & Coonoor",          place: "Ooty",       category: "Hill Station", price: 8999, oldPrice: 10999, days: 3, rating: 4.5, icon: "🚂", includes: ["Hotel", "Toy Train", "Sightseeing"] },
  { id: 5,  name: "Andaman Island Hopping",  place: "Andaman",    category: "Beach",     price: 28999, oldPrice: 34999, days: 6, rating: 4.9, icon: "🏝️", includes: ["Flights*", "Hotel", "Ferry", "Snorkelling"] },
  { id: 6,  name: "Varanasi Spiritual Tour", place: "Varanasi",   category: "Pilgrimage", price: 7999, oldPrice: 7999,  days: 3, rating: 4.6, icon: "🛕", includes: ["Hotel", "Boat Ride", "Ganga Aarti"] },
  { id: 7,  name: "Coorg Coffee Trail",      place: "Coorg",      category: "Nature",    price: 10999, oldPrice: 13499, days: 4, rating: 4.7, icon: "☕", includes: ["Resort", "Breakfast", "Waterfalls"] },
  { id: 8,  name: "Rishikesh Adventure",     place: "Rishikesh",  category: "Adventure", price: 9499,  oldPrice: 11999, days: 3, rating: 4.8, icon: "🌊", includes: ["Camp Stay", "Rafting", "Meals"] },
  { id: 9,  name: "Ladakh Bike Expedition",  place: "Leh Ladakh", category: "Adventure", price: 32999, oldPrice: 32999, days: 7, rating: 4.9, icon: "🏍️", includes: ["Bike", "Fuel", "Stay", "Guide"] },
  { id: 10, name: "Mysuru Palace Weekend",   place: "Mysuru",     category: "Heritage",  price: 6999,  oldPrice: 8499,  days: 2, rating: 4.4, icon: "👑", includes: ["Hotel", "Palace Tour", "Breakfast"] },
  { id: 11, name: "Pondicherry French Town", place: "Pondicherry", category: "Beach",    price: 8499,  oldPrice: 9999,  days: 3, rating: 4.5, icon: "🇫🇷", includes: ["Hotel", "Cycle Tour", "Breakfast"] },
  { id: 12, name: "Kodaikanal Misty Hills",  place: "Kodaikanal", category: "Hill Station", price: 9499, oldPrice: 9499, days: 3, rating: 4.6, icon: "🌫️", includes: ["Hotel", "Lake Boating", "Sightseeing"] },
  { id: 13, name: "Hampi Heritage Walk",     place: "Hampi",      category: "Heritage",  price: 7499,  oldPrice: 8999,  days: 3, rating: 4.7, icon: "🗿", includes: ["Stay", "Guide", "Cycle Tour"] },
  { id: 14, name: "Chikmagalur Trek & Stay", place: "Chikmagalur", category: "Adventure", price: 11999, oldPrice: 14999, days: 4, rating: 4.8, icon: "🥾", includes: ["Homestay", "Trek", "Meals"] },
];

const REVIEWS = [
  { name: "Divya N.", trip: "Kerala Backwaters", rating: 5, text: "Houseboat stay was magical. Food, crew and sunset views were perfect." },
  { name: "Karthik R.", trip: "Goa Beach Escape", rating: 5, text: "Hotel was 2 minutes from the beach. Zero planning stress for us." },
  { name: "Meera J.", trip: "Manali Snow Trip", rating: 4, text: "Beautiful trip and helpful driver. Carry extra warm clothes in winter!" },
  { name: "Suresh P.", trip: "Jaipur Royal Tour", rating: 5, text: "Guide knew every story behind the forts. Kids loved it too." },
  { name: "Anitha V.", trip: "Coorg Coffee Trail", rating: 4, text: "Peaceful resort and amazing coffee. Road journey is long but worth it." },
  { name: "Rohan D.", trip: "Rishikesh Adventure", rating: 5, text: "Rafting was thrilling and camp food was surprisingly tasty." },
];

const byId = (id) => PACKAGES.find((pkg) => pkg.id === id);

let wishlist = store.get("wishlist", []);   // [packageId]
let bookings = store.get("bookings", []);   // [{ packageId, bookingId, name, date, people, total }]
let showWishlistOnly = false;

wishlist = wishlist.filter((id) => byId(id));
bookings = bookings.filter((item) => byId(item.packageId));

/* ---------------- Stats ---------------- */

function renderStats() {
  const avgRating = (REVIEWS.reduce((sum, r) => sum + r.rating, 0) / REVIEWS.length).toFixed(1);
  const destinations = new Set(PACKAGES.map((pkg) => pkg.place)).size;

  $("#stats").innerHTML = `
    <div class="stat"><b>${PACKAGES.length}</b><span>Tour Packages</span></div>
    <div class="stat"><b>${destinations}</b><span>Destinations</span></div>
    <div class="stat"><b>⭐ ${avgRating}</b><span>Traveller Rating</span></div>
    <div class="stat"><b>${money(Math.min(...PACKAGES.map((p) => p.price)))}</b><span>Starting Price</span></div>`;

  $("#wishlist-count").textContent = wishlist.length;
}

/* ---------------- Packages ---------------- */

const categories = [...new Set(PACKAGES.map((pkg) => pkg.category))];
$("#category").innerHTML =
  `<option value="all">All trip types</option>` +
  categories.map((category) => `<option>${esc(category)}</option>`).join("");

$("#book-package").innerHTML = PACKAGES.map(
  (pkg) => `<option value="${pkg.id}">${esc(pkg.name)} — ${money(pkg.price)}/person</option>`
).join("");

function visiblePackages() {
  const query = $("#search").value.trim().toLowerCase();
  const category = $("#category").value;
  const sort = $("#sort").value;
  const offerOnly = $("#offer-only").checked;

  const list = PACKAGES.filter(
    (pkg) =>
      (pkg.name + " " + pkg.place + " " + pkg.category).toLowerCase().includes(query) &&
      (category === "all" || pkg.category === category) &&
      (!offerOnly || pkg.oldPrice > pkg.price) &&
      (!showWishlistOnly || wishlist.includes(pkg.id))
  );

  const sorters = {
    "price-low": (a, b) => a.price - b.price,
    "price-high": (a, b) => b.price - a.price,
    rating: (a, b) => b.rating - a.rating,
    days: (a, b) => a.days - b.days,
    name: (a, b) => a.name.localeCompare(b.name),
  };
  return sorters[sort] ? list.sort(sorters[sort]) : list;
}

function renderPackages() {
  const list = visiblePackages();
  $("#result-count").textContent =
    `${list.length} of ${PACKAGES.length} packages` +
    (showWishlistOnly ? " · showing wishlist only" : "");

  $("#package-list").innerHTML = list.length
    ? list.map((pkg) => {
        const isWished = wishlist.includes(pkg.id);
        const discount = pkg.oldPrice > pkg.price
          ? Math.round((1 - pkg.price / pkg.oldPrice) * 100)
          : 0;
        return `
        <article class="card">
          <div class="product-art">${pkg.icon}</div>
          <div class="row between">
            <span class="badge">${esc(pkg.category)}</span>
            ${discount ? `<span class="badge offer">${discount}% OFF</span>` : ""}
            <button class="fav-btn" data-wish="${pkg.id}" aria-label="Toggle wishlist">${isWished ? "❤️" : "🤍"}</button>
          </div>
          <h3>${esc(pkg.name)}</h3>
          <p class="muted small">📍 ${esc(pkg.place)} · 🗓️ ${pkg.days} Days / ${pkg.days - 1} Nights · ★ ${pkg.rating}</p>
          <div class="includes">${pkg.includes.map((item) => `<span class="include">${esc(item)}</span>`).join("")}</div>
          <div class="row between">
            <span>
              <strong class="price">${money(pkg.price)}</strong>
              ${discount ? `<span class="old-price">${money(pkg.oldPrice)}</span>` : ""}
              <span class="muted small">/person</span>
            </span>
          </div>
          <button class="btn" data-book="${pkg.id}">Book This Trip</button>
        </article>`;
      }).join("")
    : `<div class="empty">No matching packages. Try a different search or turn off filters.</div>`;
}

/* ---------------- Bookings ---------------- */

function renderBookings() {
  $("#booking-list").innerHTML = bookings.length
    ? bookings.map((item) => {
        const pkg = byId(item.packageId);
        return `
        <div class="booking-line">
          <span>${pkg.icon} <strong>${esc(pkg.name)}</strong>
            <span class="muted small">${esc(item.name)} · ${item.people} traveller(s) · ${esc(item.date)}</span></span>
          <span class="row">
            <strong>${money(item.total)}</strong>
            <span class="muted small">${esc(item.bookingId)}</span>
            <span class="badge">Confirmed (Demo)</span>
            <button class="btn ghost" data-cancel="${esc(item.bookingId)}">Cancel</button>
          </span>
        </div>`;
      }).join("")
    : "You have not booked any trip yet.";

  store.set("wishlist", wishlist);
  store.set("bookings", bookings);
}

function updateEstimate() {
  const pkg = byId(Number($("#book-package").value));
  const people = Number($("#book-people").value);
  if (!pkg) return;
  $("#booking-estimate").textContent =
    `💰 Estimated total: ${money(pkg.price * people)} ` +
    `(${money(pkg.price)} × ${people} traveller${people > 1 ? "s" : ""}, ${pkg.days} days)`;
}

function renderReviews() {
  $("#reviews").innerHTML = REVIEWS.map((review) => `
    <article class="card">
      <p class="stars">${"★".repeat(review.rating)}${"☆".repeat(5 - review.rating)}</p>
      <p>“${esc(review.text)}”</p>
      <p class="muted small"><strong>${esc(review.name)}</strong> · ${esc(review.trip)}</p>
    </article>`).join("");
}

function render() {
  renderStats();
  renderPackages();
  renderBookings();
  renderReviews();
  updateEstimate();
}

function setStatus(text) {
  $("#package-status").textContent = text;
}

/* ---------------- Events ---------------- */

$("#search").addEventListener("input", renderPackages);
$("#category").addEventListener("change", renderPackages);
$("#sort").addEventListener("change", renderPackages);
$("#offer-only").addEventListener("change", renderPackages);
$("#book-package").addEventListener("change", updateEstimate);
$("#book-people").addEventListener("change", updateEstimate);

$("#wishlist-toggle").addEventListener("click", () => {
  showWishlistOnly = !showWishlistOnly;
  $("#wishlist-toggle").classList.toggle("active", showWishlistOnly);
  renderPackages();
  $("#packages").scrollIntoView({ behavior: "smooth" });
});

$("#package-list").addEventListener("click", (event) => {
  const bookButton = event.target.closest("[data-book]");
  const wishButton = event.target.closest("[data-wish]");

  if (bookButton) {
    const pkg = byId(Number(bookButton.dataset.book));
    $("#book-package").value = pkg.id;
    updateEstimate();
    setStatus(`🧳 ${pkg.name} selected. Complete the booking form below.`);
    $("#book").scrollIntoView({ behavior: "smooth" });
  } else if (wishButton) {
    const id = Number(wishButton.dataset.wish);
    wishlist = wishlist.includes(id)
      ? wishlist.filter((wishId) => wishId !== id)
      : [...wishlist, id];
    render();
  }
});

const today = new Date().toISOString().split("T")[0];
$("#book-date").min = today;
$("#book-date").value = today;

$("#booking-form").addEventListener("submit", (event) => {
  event.preventDefault();

  const name = $("#book-name").value.trim();
  const phone = $("#book-phone").value.trim();
  const pkg = byId(Number($("#book-package").value));
  const date = $("#book-date").value;
  const people = Number($("#book-people").value);

  if (phone.replace(/\D/g, "").length < 10) {
    $("#booking-status").textContent = "⚠️ Please enter a valid 10-digit phone number.";
    return;
  }

  const booking = {
    packageId: pkg.id,
    bookingId: "TRIP-" + Date.now().toString(36).toUpperCase(),
    name,
    date,
    people,
    total: pkg.price * people,
  };

  bookings.push(booking);
  $("#booking-status").textContent =
    `✅ Demo trip booked, ${name}! ${pkg.name} for ${people} traveller(s) on ${date}. ` +
    `Total: ${money(booking.total)}. Booking ID: ${booking.bookingId}`;

  event.target.reset();
  $("#book-date").value = today;
  $("#book-package").value = pkg.id;
  render();
});

$("#booking-list").addEventListener("click", (event) => {
  const cancelButton = event.target.closest("[data-cancel]");
  if (!cancelButton) return;
  bookings = bookings.filter((item) => item.bookingId !== cancelButton.dataset.cancel);
  setStatus("Booking cancelled (demo).");
  render();
});

$("#clear-bookings").addEventListener("click", () => {
  bookings = [];
  setStatus("All bookings cleared.");
  render();
});

render();