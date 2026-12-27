const PROJECT_ID = "129";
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

const money = (n) => "₹" + Number(n).toLocaleString("en-IN");

const PLACES = [
    { id: 0, name: "Mysuru Palace", region: "India", location: "Mysuru, Karnataka", icon: "🏰", type: "Culture", days: 2, price: 6500, rating: 4.7, season: "Oct to Feb" },
    { id: 1, name: "Hampi", region: "India", location: "Vijayanagara, Karnataka", icon: "🛕", type: "Heritage", days: 3, price: 9000, rating: 4.8, season: "Nov to Feb" },
    { id: 2, name: "Goa Beaches", region: "India", location: "Goa, India", icon: "🏖️", type: "Beach", days: 4, price: 16000, rating: 4.6, season: "Nov to Feb" },
    { id: 3, name: "Jaipur", region: "India", location: "Jaipur, Rajasthan", icon: "🕌", type: "Culture", days: 3, price: 12500, rating: 4.6, season: "Oct to Mar" },
    { id: 4, name: "Kerala Backwaters", region: "India", location: "Alappuzha, Kerala", icon: "🛶", type: "Nature", days: 3, price: 14500, rating: 4.8, season: "Sep to Mar" },
    { id: 5, name: "Manali", region: "India", location: "Manali, Himachal Pradesh", icon: "🏔️", type: "Nature", days: 5, price: 21000, rating: 4.7, season: "Oct to Jun" },
    { id: 6, name: "Kyoto", region: "Asia", location: "Kyoto, Japan", icon: "⛩️", type: "Culture", days: 5, price: 95000, rating: 4.9, season: "Mar to May" },
    { id: 7, name: "Bali", region: "Asia", location: "Bali, Indonesia", icon: "🌴", type: "Island", days: 6, price: 68000, rating: 4.7, season: "Apr to Oct" },
    { id: 8, name: "Bangkok", region: "Asia", location: "Bangkok, Thailand", icon: "🛺", type: "City", days: 4, price: 42000, rating: 4.5, season: "Nov to Feb" },
    { id: 9, name: "Swiss Alps", region: "Europe", location: "Interlaken, Switzerland", icon: "🏔️", type: "Nature", days: 6, price: 185000, rating: 4.9, season: "Jun to Sep" },
    { id: 10, name: "Paris", region: "Europe", location: "Paris, France", icon: "🗼", type: "City", days: 5, price: 165000, rating: 4.8, season: "Apr to Jun" },
    { id: 11, name: "Santorini", region: "Europe", location: "Santorini, Greece", icon: "🌅", type: "Island", days: 4, price: 145000, rating: 4.8, season: "May to Oct" },
];

let favourites = store.get("favourites", []).filter((id) =>
    PLACES.some((place) => place.id === id)
);
let favouritesOnly = false;

/* [STRIPPED 66 bytes] */
/* Filters                                                             */
/* [STRIPPED 66 bytes] */

function fillSelect(selector, label, values) {
    $(selector).innerHTML =
        `<option value="all">${label}</option>` +
        values.map((value) => `<option>${esc(value)}</option>`).join("");
}

fillSelect("#region", "All regions", [...new Set(PLACES.map((p) => p.region))]);
fillSelect("#type", "All trip types", [...new Set(PLACES.map((p) => p.type))]);

const SORTERS = {
    featured: null,
    "price-low": (a, b) => a.price - b.price,
    "price-high": (a, b) => b.price - a.price,
    days: (a, b) => a.days - b.days,
    rating: (a, b) => b.rating - a.rating,
};

function visiblePlaces() {
    const query = $("#search").value.trim().toLowerCase();
    const region = $("#region").value;
    const type = $("#type").value;

    const list = PLACES.filter(
        (place) =>
            (place.name + " " + place.location + " " + place.type)
                .toLowerCase()
                .includes(query) &&
            (region === "all" || place.region === region) &&
            (type === "all" || place.type === type) &&
            (!favouritesOnly || favourites.includes(place.id))
    );

    const sorter = SORTERS[$("#sort").value];
    return sorter ? [...list].sort(sorter) : list;
}

/* [STRIPPED 66 bytes] */
/* Rendering                                                           */
/* [STRIPPED 66 bytes] */

function renderDestinations() {
    const list = visiblePlaces();

    $("#result-count").textContent =
        `${list.length} of ${PLACES.length} destinations` +
        (favouritesOnly ? " in your favourites" : "");

    $("#favourites").textContent = favouritesOnly
        ? "Show all"
        : `Show favourites (${favourites.length})`;
    $("#favourites").setAttribute("aria-pressed", String(favouritesOnly));

    $("#destinations").innerHTML = list.length
        ? list
            .map((place) => {
                const saved = favourites.includes(place.id);
                return `
            <article class="card">
              <div class="destination-art" aria-hidden="true">${place.icon}</div>
              <div class="row">
                <span class="badge">${esc(place.region)}</span>
                <span class="badge">${esc(place.type)}</span>
              </div>
              <h3>${esc(place.name)}</h3>
              <p class="muted small">📍 ${esc(place.location)}</p>
              <div class="meta">
                <span>Duration <strong>${place.days} days</strong></span>
                <span>Rating <strong>★ ${place.rating}</strong></span>
                <span>Best time <strong>${esc(place.season)}</strong></span>
                <span>Per person <strong>${money(place.price)}</strong></span>
              </div>
              <p class="price">${money(place.price)} <span class="muted small">estimated</span></p>
              <div class="row">
                <button class="btn secondary" data-fav="${place.id}" aria-pressed="${saved}">
                  ${saved ? "♥ Saved" : "♡ Save"}
                </button>
                <a class="btn ghost" target="_blank" rel="noopener"
                   href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place.location)}">
                  Open map
                </a>
              </div>
            </article>`;
            })
            .join("")
        : `<div class="empty">${favouritesOnly && !favourites.length
            ? "No favourites yet. Tap ♡ Save on a destination to add it here."
            : "No destinations match your search and filters."
        }</div>`;
}

function renderShortlist() {
    const saved = PLACES.filter((place) => favourites.includes(place.id));
    const totalCost = saved.reduce((sum, place) => sum + place.price, 0);
    const totalDays = saved.reduce((sum, place) => sum + place.days, 0);

    $("#clear-favourites").disabled = saved.length === 0;

    $("#shortlist").innerHTML = saved.length
        ? saved
            .map(
                (place) => `
            <div class="shortlist-line">
              <span>${place.icon} <strong>${esc(place.name)}</strong>
                <span class="muted small">${esc(place.location)} · ${place.days} days</span></span>
              <span class="row">
                <strong>${money(place.price)}</strong>
                <button class="btn ghost" data-fav="${place.id}">Remove</button>
              </span>
            </div>`
            )
            .join("") +
        `<div class="shortlist-total">
         <span>${saved.length} trip(s) · ${totalDays} days total</span>
         <span>Estimated ${money(totalCost)}</span>
       </div>`
        : `<p class="muted">Nothing saved yet. Your shortlist and its estimated total will appear here.</p>`;
}

function render() {
    renderDestinations();
    renderShortlist();
    store.set("favourites", favourites);
}

/* [STRIPPED 66 bytes] */
/* Events                                                              */
/* [STRIPPED 66 bytes] */

$("#search").addEventListener("input", renderDestinations);
$("#region").addEventListener("change", renderDestinations);
$("#type").addEventListener("change", renderDestinations);
$("#sort").addEventListener("change", renderDestinations);

$("#favourites").addEventListener("click", () => {
    favouritesOnly = !favouritesOnly;
    renderDestinations();
});

$("#clear-favourites").addEventListener("click", () => {
    favourites = [];
    render();
});

document.addEventListener("click", (event) => {
    const button = event.target.closest("[data-fav]");
    if (!button) return;

    const id = Number(button.dataset.fav);
    favourites = favourites.includes(id)
        ? favourites.filter((fav) => fav !== id)
        : [...favourites, id];
    render();
});

render();