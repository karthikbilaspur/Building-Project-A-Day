const PROJECT_ID = "42";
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

/* Demo photos from Picsum — fixed seeds, so the same photo loads every time */
const PHOTOS = [
  { id: 0,  title: "Mountain Sunrise",   category: "Nature",   seed: "mountain42",  likes: 482, date: "2026-12-20", height: 520 },
  { id: 1,  title: "City Lights",        category: "City",     seed: "city42",      likes: 391, date: "2026-12-18", height: 420 },
  { id: 2,  title: "Ocean Waves",        category: "Nature",   seed: "ocean42",     likes: 517, date: "2026-12-15", height: 640 },
  { id: 3,  title: "Forest Path",        category: "Nature",   seed: "forest42",    likes: 268, date: "2026-12-12", height: 460 },
  { id: 4,  title: "Desert Dunes",       category: "Travel",   seed: "desert42",    likes: 344, date: "2026-12-10", height: 400 },
  { id: 5,  title: "Old Town Street",    category: "City",     seed: "oldtown42",   likes: 229, date: "2026-12-08", height: 580 },
  { id: 6,  title: "Lake Reflection",    category: "Nature",   seed: "lake42",      likes: 603, date: "2026-12-05", height: 440 },
  { id: 7,  title: "Bridge at Dusk",     category: "City",     seed: "bridge42",    likes: 415, date: "2026-12-02", height: 500 },
  { id: 8,  title: "Coffee & Code",      category: "Lifestyle",seed: "coffee42",    likes: 728, date: "2026-11-29", height: 420 },
  { id: 9,  title: "Workspace Setup",    category: "Lifestyle",seed: "desk42",      likes: 654, date: "2026-11-26", height: 560 },
  { id: 10, title: "Road Trip Highway",  category: "Travel",   seed: "road42",      likes: 312, date: "2026-11-23", height: 400 },
  { id: 11, title: "Snowy Peaks",        category: "Travel",   seed: "snow42",      likes: 559, date: "2026-11-20", height: 620 },
  { id: 12, title: "Golden Fields",      category: "Nature",   seed: "fields42",    likes: 287, date: "2026-11-17", height: 430 },
  { id: 13, title: "Night Sky Stars",    category: "Travel",   seed: "stars42",     likes: 812, date: "2026-11-14", height: 540 },
  { id: 14, title: "Market Colours",     category: "Lifestyle",seed: "market42",    likes: 198, date: "2026-11-11", height: 470 },
  { id: 15, title: "Harbour Boats",      category: "City",     seed: "harbour42",   likes: 356, date: "2026-11-08", height: 410 },
  { id: 16, title: "Waterfall Trail",    category: "Nature",   seed: "falls42",     likes: 491, date: "2026-11-05", height: 600 },
  { id: 17, title: "Sunset Rooftop",     category: "City",     seed: "rooftop42",   likes: 623, date: "2026-11-02", height: 450 },
];

const photoUrl = (photo, width = 800) =>
  `https://picsum.photos/seed/${photo.seed}/${width}/${Math.round(photo.height * width / 800)}`;

let favourites = store.get("favourites", []);
let layout = store.get("layout", "grid");
let showFavouritesOnly = false;
let shuffledOrder = null;
let lightboxIndex = 0;
let slideshowTimer = null;

favourites = favourites.filter((id) => PHOTOS.some((photo) => photo.id === id));

/* ---------------- Filters ---------------- */

const categories = ["all", ...new Set(PHOTOS.map((photo) => photo.category))];

$("#category").innerHTML = categories.map((category) =>
  `<option value="${category}">${category === "all" ? "All Categories" : esc(category)}</option>`
).join("");

function renderChips() {
  const selected = $("#category").value;
  $("#chips").innerHTML = categories.map((category) => `
    <button class="chip ${category === selected ? "active" : ""}" data-chip="${category}">
      ${category === "all" ? "🖼️ All" : esc(category)}
    </button>`).join("");
}

function visiblePhotos() {
  const query = $("#search").value.trim().toLowerCase();
  const category = $("#category").value;
  const sort = $("#sort").value;

  let list = PHOTOS.filter(
    (photo) =>
      (photo.title + " " + photo.category).toLowerCase().includes(query) &&
      (category === "all" || photo.category === category) &&
      (!showFavouritesOnly || favourites.includes(photo.id))
  );

  if (shuffledOrder) {
    list = [...list].sort(
      (a, b) => shuffledOrder.indexOf(a.id) - shuffledOrder.indexOf(b.id)
    );
    return list;
  }

  const sorters = {
    likes: (a, b) => b.likes - a.likes,
    name: (a, b) => a.title.localeCompare(b.title),
    newest: (a, b) => b.date.localeCompare(a.date),
  };
  return sorters[sort] ? list.sort(sorters[sort]) : list;
}

/* ---------------- Render ---------------- */

function renderStats() {
  const totalLikes = PHOTOS.reduce((sum, photo) => sum + photo.likes, 0);
  $("#stats").innerHTML = `
    <div class="stat"><b>${PHOTOS.length}</b><span>Photos</span></div>
    <div class="stat"><b>${categories.length - 1}</b><span>Categories</span></div>
    <div class="stat"><b>${totalLikes.toLocaleString("en-IN")}</b><span>Total Likes</span></div>
    <div class="stat"><b>${favourites.length}</b><span>My Favourites</span></div>`;
  $("#fav-count").textContent = favourites.length;
}

function renderGallery() {
  const list = visiblePhotos();
  $("#result-count").textContent =
    `${list.length} of ${PHOTOS.length} photos` +
    (showFavouritesOnly ? " · showing favourites only" : "");

  const gallery = $("#gallery");
  gallery.className = "gallery " + layout;

  gallery.innerHTML = list.length
    ? list.map((photo, index) => `
        <article class="photo" data-open="${index}">
          <span class="badge">${esc(photo.category)}</span>
          <button class="fav-btn" data-fav="${photo.id}" aria-label="Toggle favourite">
            ${favourites.includes(photo.id) ? "❤️" : "🤍"}
          </button>
          <img src="${photoUrl(photo)}" alt="${esc(photo.title)}" loading="lazy">
          <div class="photo-info">
            <div>
              <h3>${esc(photo.title)}</h3>
              <p>${esc(photo.date)}</p>
            </div>
            <span>❤️ ${photo.likes}</span>
          </div>
        </article>`).join("")
    : `<div class="empty">No photos found. Try a different search or category.</div>`;

  renderChips();
  renderStats();
  store.set("favourites", favourites);
  store.set("layout", layout);
}

function setStatus(text) {
  $("#gallery-status").textContent = text;
}

function toggleFavourite(id) {
  favourites = favourites.includes(id)
    ? favourites.filter((favId) => favId !== id)
    : [...favourites, id];
  renderGallery();
  if ($("#lightbox").classList.contains("open")) updateLightbox();
}

/* ---------------- Lightbox ---------------- */

function openLightbox(index) {
  lightboxIndex = index;
  $("#lightbox").classList.add("open");
  $("#lightbox").setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  updateLightbox();
}

function closeLightbox() {
  stopSlideshow();
  $("#lightbox").classList.remove("open");
  $("#lightbox").setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

function updateLightbox() {
  const list = visiblePhotos();
  if (!list.length) return;
  lightboxIndex = (lightboxIndex + list.length) % list.length;
  const photo = list[lightboxIndex];

  $("#lightbox-img").src = photoUrl(photo, 1200);
  $("#lightbox-img").alt = photo.title;
  $("#lightbox-title").textContent = photo.title;
  $("#lightbox-meta").textContent =
    `${photo.category} · ${photo.date} · ❤️ ${photo.likes} likes`;
  $("#lightbox-counter").textContent =
    `Photo ${lightboxIndex + 1} of ${list.length}`;
  $("#lightbox-fav").textContent =
    favourites.includes(photo.id) ? "❤️ Favourited" : "🤍 Favourite";
  $("#lightbox-fav").dataset.fav = photo.id;
  $("#lightbox-open").href = photoUrl(photo, 1600);
}

function stepLightbox(step) {
  lightboxIndex += step;
  updateLightbox();
}

/* ---------------- Slideshow ---------------- */

function stopSlideshow() {
  if (slideshowTimer) clearInterval(slideshowTimer);
  slideshowTimer = null;
  $("#slideshow-btn").textContent = "▶️ Start Slideshow";
}

$("#slideshow-btn").addEventListener("click", () => {
  if (slideshowTimer) {
    stopSlideshow();
    closeLightbox();
    return;
  }
  if (!visiblePhotos().length) return;
  openLightbox(0);
  $("#slideshow-btn").textContent = "⏹️ Stop Slideshow";
  slideshowTimer = setInterval(() => stepLightbox(1), 2500);
});

/* ---------------- Events ---------------- */

$("#search").addEventListener("input", () => { shuffledOrder = null; renderGallery(); });
$("#category").addEventListener("change", () => { shuffledOrder = null; renderGallery(); });
$("#sort").addEventListener("change", () => { shuffledOrder = null; renderGallery(); });

$("#layout").addEventListener("change", (event) => {
  layout = event.target.value;
  renderGallery();
  setStatus(`Layout changed to ${event.target.selectedOptions[0].textContent}.`);
});

$("#chips").addEventListener("click", (event) => {
  const chip = event.target.closest("[data-chip]");
  if (!chip) return;
  $("#category").value = chip.dataset.chip;
  shuffledOrder = null;
  renderGallery();
});

$("#shuffle-btn").addEventListener("click", () => {
  shuffledOrder = PHOTOS.map((photo) => photo.id)
    .sort(() => Math.random() - 0.5);
  renderGallery();
  setStatus("🔀 Photos shuffled. Change search, category or sort to reset the order.");
});

$("#fav-toggle").addEventListener("click", () => {
  showFavouritesOnly = !showFavouritesOnly;
  $("#fav-toggle").classList.toggle("active", showFavouritesOnly);
  renderGallery();
});

$("#gallery").addEventListener("click", (event) => {
  const favButton = event.target.closest("[data-fav]");
  if (favButton) {
    event.stopPropagation();
    toggleFavourite(Number(favButton.dataset.fav));
    return;
  }
  const card = event.target.closest("[data-open]");
  if (card) openLightbox(Number(card.dataset.open));
});

$("#lightbox-close").addEventListener("click", closeLightbox);
$("#lightbox-prev").addEventListener("click", () => stepLightbox(-1));
$("#lightbox-next").addEventListener("click", () => stepLightbox(1));
$("#lightbox-fav").addEventListener("click", (event) =>
  toggleFavourite(Number(event.currentTarget.dataset.fav))
);

$("#lightbox").addEventListener("click", (event) => {
  if (event.target === event.currentTarget) closeLightbox();
});

document.addEventListener("keydown", (event) => {
  if (!$("#lightbox").classList.contains("open")) return;
  if (event.key === "Escape") closeLightbox();
  if (event.key === "ArrowLeft") stepLightbox(-1);
  if (event.key === "ArrowRight") stepLightbox(1);
});

/* ---------------- Init ---------------- */

$("#layout").value = layout;
renderGallery();