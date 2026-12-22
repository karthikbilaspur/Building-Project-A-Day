// 30-expanding-cards - upgraded, fixed
// Images are local: project-images/nature-1.jpg ... city-4.jpg, hero.jpg
const cards = [
  { id: "nature-1", category: "nature", title: "Mountain Serenity", image: "project-images/nature-1.jpg", alt: "Mountain lake surrounded by pine forest", excerpt: "Discover the tranquility of majestic mountains and crystal clear lakes.", details: "Explore breathtaking trails, enjoy serene picnics by the water, and capture stunning panoramic views. Perfect for nature lovers and photographers.", features: ["Difficulty: Moderate", "Best Season: Summer, Autumn", "Activities: Hiking, Photography, Wildlife Spotting"], buttonText: "Learn More" },
  { id: "nature-2", category: "nature", title: "Enchanted Forest", image: "project-images/nature-2.jpg", alt: "Sunlight filtering through a lush green forest stream", excerpt: "Lose yourself in ancient, mystical woods where every tree tells a story.", details: "Wander through dense canopies, spot rare wildlife, and listen to the symphony of nature. Ideal for peaceful retreats and nature walks.", features: ["Difficulty: Easy", "Best Season: Spring, Summer", "Activities: Bird Watching, Meditation, Foraging"], buttonText: "Explore Trails" },
  { id: "nature-3", category: "nature", title: "Desert Dunes", image: "project-images/nature-3.jpg", alt: "Rolling golden desert sand dunes", excerpt: "Witness the raw beauty and silence of an endless desert landscape.", details: "Experience mesmerizing sunsets over rolling sand dunes, stargaze under unpolluted skies, and embark on thrilling desert safaris.", features: ["Difficulty: Challenging", "Best Season: Winter", "Activities: Dune Bashing, Stargazing, Camel Rides"], buttonText: "Plan Expedition" },
  { id: "nature-4", category: "nature", title: "Coastal Wonders", image: "project-images/nature-4.jpg", alt: "Waves crashing on a rugged rocky coastline", excerpt: "Feel the spray and power of the ocean along dramatic coastlines.", details: "Discover hidden coves, explore tidal pools, and enjoy the refreshing sea breeze. Perfect for coastal hikes and marine life observation.", features: ["Difficulty: Varied", "Best Season: All Year", "Activities: Surfing, Beachcombing, Cliff Walks"], buttonText: "Discover Bays" },
  { id: "city-1", category: "city", title: "Urban Pulse", image: "project-images/city-1.jpg", alt: "City skyline at night with neon lights", excerpt: "Experience the exhilarating energy of a bustling metropolis after dark.", details: "From towering skyscrapers to lively street markets, discover endless entertainment, diverse cuisine, and vibrant nightlife.", features: ["Attractions: Rooftop Bars, Museums, Shopping", "Cuisine: International, Street Food", "Transport: Efficient Metro System"], buttonText: "Discover Nightlife" },
  { id: "city-2", category: "city", title: "Old Town Charm", image: "project-images/city-2.jpg", alt: "Historic European street with old buildings and cafes", excerpt: "Stroll through cobblestone streets and soak in rich history.", details: "Visit grand cathedrals, explore quaint boutiques, and savor traditional pastries in charming cafes. Perfect for cultural immersion.", features: ["Era: Medieval, Renaissance", "Atmosphere: Romantic, Quaint", "Activities: Walking Tours, Cafe Hopping, Art Galleries"], buttonText: "Book Walking Tour" },
  { id: "city-3", category: "city", title: "Metropolitan Horizon", image: "project-images/city-3.jpg", alt: "Modern city skyline at sunset over water", excerpt: "Witness breathtaking views from the highest points of a thriving city.", details: "Ascend observation decks, dine in sky-high restaurants, and capture stunning panoramic photos of the city at sunset.", features: ["Viewpoints: Skyscrapers, Ferris Wheels", "Dining: Fine Dining, Rooftop Bars", "Photography: Sunset, Nightscapes"], buttonText: "Find Best Views" },
  { id: "city-4", category: "city", title: "Market Bustle", image: "project-images/city-4.jpg", alt: "Busy Asian street market with colourful umbrellas", excerpt: "Dive into the vibrant chaos of a bustling street market.", details: "Sample exotic street food, haggle for unique souvenirs, and experience the lively atmosphere of local commerce and culture.", features: ["Products: Crafts, Spices, Apparel", "Food: Local Delicacies, Street Eats", "Experience: Cultural Immersion, Shopping"], buttonText: "Shop Local" }
];

const container = document.getElementById("carousel-container");
const categoryFilter = document.getElementById("category-filter");
const searchInput = document.getElementById("search-input");
const resultCount = document.getElementById("result-count");
const themeBtn = document.getElementById("themeBtn");
let expandedId = null;

/* Safe storage: localStorage can throw (blocked cookies, some file:// setups).
   One throw at the top would kill the whole script and render no cards. */
const store = {
  get(key) { try { return localStorage.getItem(key); } catch { return null; } },
  set(key, value) { try { localStorage.setItem(key, value); } catch { /* ignore */ } },
  remove(key) { try { localStorage.removeItem(key); } catch { /* ignore */ } }
};

let toastTimer;
function toast(message) {
  const element = document.getElementById("toast");
  element.textContent = message;
  element.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => element.classList.remove("show"), 2200);
}

/* Theme */
function applyTheme(isDark) {
  document.body.classList.toggle("dark-theme", isDark);
  themeBtn.textContent = isDark ? "☀️ Theme" : "🌙 Theme";
  themeBtn.setAttribute("aria-pressed", String(isDark));
}
const savedTheme = store.get("30-expanding-cards-theme");
applyTheme(savedTheme === "dark" ||
  (!savedTheme && matchMedia("(prefers-color-scheme: dark)").matches));

themeBtn.addEventListener("click", () => {
  const isDark = !document.body.classList.contains("dark-theme");
  applyTheme(isDark);
  store.set("30-expanding-cards-theme", isDark ? "dark" : "light");
});

/* Keep the URL honest: only claim a card is open when one actually is.
   Section hashes (#home, #features-section) are left alone. */
function syncHash() {
  if (expandedId) {
    history.replaceState(null, "", "#card=" + expandedId);
  } else if (/^#card=/.test(location.hash)) {
    history.replaceState(null, "", location.pathname + location.search);
  }
}

function createCard(card) {
  const isExpanded = card.id === expandedId;
  const article = document.createElement("article");
  article.className = "expanding-card" + (isExpanded ? " is-expanded" : "");
  article.dataset.id = card.id;
  // Lets the browser morph this card across re-renders (expand/collapse)
  article.style.viewTransitionName = "card-" + card.id;

  const image = document.createElement("img");
  image.src = card.image;
  image.alt = card.alt;
  image.loading = "lazy";
  // No click handler on the image: it is not focusable, so it was a
  // mouse-only control duplicating the title button.

  const content = document.createElement("div");
  content.className = "card-content";

  const badge = document.createElement("span");
  badge.className = "card-badge";
  badge.textContent = card.category;

  const heading = document.createElement("h3");
  heading.className = "card-title";
  const toggleButton = document.createElement("button");
  toggleButton.type = "button";
  toggleButton.dataset.action = "toggle";
  toggleButton.setAttribute("aria-expanded", String(isExpanded));
  toggleButton.setAttribute("aria-controls", "details-" + card.id);
  toggleButton.textContent = card.title + (isExpanded ? " ▾" : " ▸");
  heading.append(toggleButton);

  const excerpt = document.createElement("p");
  excerpt.className = "card-excerpt";
  excerpt.textContent = card.excerpt;

  content.append(badge, heading, excerpt);

  if (isExpanded) {
    const details = document.createElement("div");
    details.className = "card-details";
    details.id = "details-" + card.id;
    const paragraph = document.createElement("p");
    paragraph.textContent = card.details;
    const list = document.createElement("ul");
    card.features.forEach((feature) => {
      const item = document.createElement("li");
      item.textContent = feature;
      list.append(item);
    });
    const action = document.createElement("button");
    action.type = "button";
    action.className = "action-button";
    action.dataset.action = "action";
    action.textContent = card.buttonText;
    details.append(paragraph, list, action);
    content.append(details);
  }

  article.append(image, content);
  return article;
}

function visibleCards() {
  const category = categoryFilter.value;
  const query = searchInput.value.trim().toLowerCase();
  return cards.filter((card) => {
    const categoryMatch = category === "all" || card.category === category;
    const searchMatch = !query ||
      [card.title, card.category, card.excerpt, card.details, ...card.features]
        .join(" ").toLowerCase().includes(query);
    return categoryMatch && searchMatch;
  });
}

function focusCardButton(id) {
  container
    .querySelector('[data-id="' + id + '"] .card-title button')
    ?.focus({ preventScroll: true });
}

function render(restoreFocusId = null) {
  const list = visibleCards();
  if (expandedId && !list.some((card) => card.id === expandedId)) {
    expandedId = null;
  }
  syncHash();

  container.replaceChildren();
  if (list.length === 0) {
    const empty = document.createElement("p");
    empty.className = "no-results";
    empty.textContent = "No cards found matching your criteria.";
    container.append(empty);
  } else {
    list.forEach((card) => container.append(createCard(card)));
  }
  resultCount.textContent = list.length + " of " + cards.length + " cards";

  // Rebuilding the DOM destroys the button that was just pressed,
  // so put focus back on its replacement.
  if (restoreFocusId) focusCardButton(restoreFocusId);
}

/* Render with a smooth morph when supported, instant otherwise */
function renderAnimated(focusId = null) {
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (document.startViewTransition && !reduceMotion) {
    const transition = document.startViewTransition(() => render());
    if (focusId) {
      // Focus after the morph, otherwise the snapshot captures the focus ring
      transition.finished.then(() => focusCardButton(focusId));
    }
  } else {
    render(focusId);
  }
}

/* One delegated listener: no re-binding, no nested-interactive double-fire */
container.addEventListener("click", (event) => {
  const trigger = event.target.closest("[data-action]");
  if (!trigger) return;
  const cardElement = event.target.closest(".expanding-card");
  if (!cardElement) return;
  const card = cards.find((item) => item.id === cardElement.dataset.id);
  if (!card) return;

  if (trigger.dataset.action === "action") {
    toast(card.buttonText + ": " + card.title);
    return;
  }
  expandedId = expandedId === card.id ? null : card.id;
  renderAnimated(card.id);
});

let searchTimer;
searchInput.addEventListener("input", () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => render(), 150);
});

categoryFilter.addEventListener("change", () => {
  store.set("30-expanding-cards-category", categoryFilter.value);
  render();
});

document.getElementById("resetBtn").addEventListener("click", () => {
  categoryFilter.value = "all";
  searchInput.value = "";
  expandedId = null;
  store.remove("30-expanding-cards-category");
  render();
  searchInput.focus();
});

function setViewMode(mode) {
  container.classList.toggle("grid-view", mode === "grid");
  container.classList.toggle("list-view", mode === "list");
  const gridButton = document.getElementById("grid-view-btn");
  const listButton = document.getElementById("list-view-btn");
  gridButton.classList.toggle("active", mode === "grid");
  listButton.classList.toggle("active", mode === "list");
  gridButton.setAttribute("aria-pressed", String(mode === "grid"));
  listButton.setAttribute("aria-pressed", String(mode === "list"));
  store.set("30-expanding-cards-view", mode);
}
document.getElementById("grid-view-btn").addEventListener("click", () => setViewMode("grid"));
document.getElementById("list-view-btn").addEventListener("click", () => setViewMode("list"));

document.getElementById("contact-form").addEventListener("submit", (event) => {
  event.preventDefault();
  toast("Thank you! Message sent.");
  event.target.reset();
});

/* Active sidebar link: ONE observer watching all sections */
const sections = document.querySelectorAll("main section[id]");
const navLinks = document.querySelectorAll(".sidebar nav a");
const navObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    navLinks.forEach((link) =>
      link.classList.toggle("active", link.getAttribute("href") === "#" + entry.target.id));
  });
}, { rootMargin: "-40% 0px -55% 0px" });
sections.forEach((section) => navObserver.observe(section));

/* React to #card=id changes (pasted link, back/forward).
   Section hashes are ignored here so sidebar navigation still works. */
window.addEventListener("hashchange", () => {
  const match = location.hash.match(/^#card=([\w-]+)$/);
  if (!match) return;
  const card = cards.find((item) => item.id === match[1]);
  if (!card || card.id === expandedId) return;
  expandedId = card.id;
  categoryFilter.value = card.category;
  searchInput.value = "";
  renderAnimated();
  document.querySelector('[data-id="' + expandedId + '"]')
    ?.scrollIntoView({ block: "center" });
});

/* Init: ?category= wins, then saved category.
   #card=id opens a card, unless an explicit ?category= excludes it. */
const params = new URLSearchParams(location.search);
const urlCategory = params.get("category");
const initialCategory = urlCategory || store.get("30-expanding-cards-category");
if (["nature", "city", "all"].includes(initialCategory)) {
  categoryFilter.value = initialCategory;
}

const hashCard = location.hash.match(/^#card=([\w-]+)$/);
if (hashCard) {
  const card = cards.find((item) => item.id === hashCard[1]);
  if (card) {
    if (urlCategory && urlCategory !== "all" && urlCategory !== card.category) {
      // Explicit category in the URL wins, so do not open a hidden card.
      expandedId = null;
    } else {
      expandedId = card.id;
      if (!urlCategory) categoryFilter.value = card.category;
    }
  }
}

setViewMode(store.get("30-expanding-cards-view") === "list" ? "list" : "grid");
document.getElementById("year").textContent = new Date().getFullYear();
render();
if (expandedId) {
  document.querySelector('[data-id="' + expandedId + '"]')
    ?.scrollIntoView({ block: "center" });
}