const PROJECT_ID = "41";
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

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

/* ---------------- Demo data ---------------- */

const FEATURES = [
  { icon: "☰", title: "Animated Hamburger", text: "Three lines morph into an X when the mobile menu opens." },
  { icon: "📱", title: "Slide-In Panel", text: "Below 900px the menu slides in from the right with a dark overlay." },
  { icon: "▾", title: "Dropdown Menu", text: "Projects dropdown works on desktop click and inside the mobile panel." },
  { icon: "📌", title: "Sticky Header", text: "Navbar sticks to the top while scrolling. Switch it off in Styles." },
  { icon: "👀", title: "Scrollspy", text: "The active nav link highlights automatically as you scroll sections." },
  { icon: "🌙", title: "Theme Toggle", text: "Dark and light themes, saved in localStorage for your next visit." },
];

const PLANS = [
  { name: "Starter", price: 0, icon: "🌱", popular: false, features: ["1 website", "Responsive navbar", "Community support"] },
  { name: "Pro", price: 499, icon: "🚀", popular: true, features: ["10 websites", "All navbar styles", "Dropdown + mega menu", "Priority support"] },
  { name: "Team", price: 999, icon: "👥", popular: false, features: ["Unlimited websites", "Team access", "Custom branding", "24×7 support"] },
];

/* ---------------- State ---------------- */

let theme = store.get("theme", "dark");
let navStyle = store.get("navStyle", "glass");
let navPosition = store.get("navPosition", "sticky");
let navShadow = store.get("navShadow", true);
let menuOpen = false;
let dropdownOpen = false;

/* ---------------- Render demo sections ---------------- */

function renderSections() {
  $("#stats").innerHTML = `
    <div class="stat"><b>900px</b><span>Mobile Breakpoint</span></div>
    <div class="stat"><b>5</b><span>Navbar Styles</span></div>
    <div class="stat"><b>6</b><span>Nav Links</span></div>
    <div class="stat"><b>0</b><span>Libraries Used</span></div>`;

  $("#feature-list").innerHTML = FEATURES.map((feature) => `
    <article class="card">
      <div class="product-art">${feature.icon}</div>
      <h3>${esc(feature.title)}</h3>
      <p class="muted small">${esc(feature.text)}</p>
    </article>`).join("");

  $("#pricing-list").innerHTML = PLANS.map((plan) => `
    <article class="card ${plan.popular ? "popular" : ""}">
      <div class="product-art">${plan.icon}</div>
      ${plan.popular ? `<span class="badge">Most Popular</span>` : ""}
      <h3>${esc(plan.name)}</h3>
      <p class="price">₹${plan.price}<span class="muted small">/month</span></p>
      ${plan.features.map((item) => `<p class="muted small">✅ ${esc(item)}</p>`).join("")}
      <button class="btn" data-plan="${esc(plan.name)}">Choose ${esc(plan.name)}</button>
    </article>`).join("");
}

/* ---------------- Navbar behaviour ---------------- */

function setMenu(open) {
  menuOpen = open;
  $("#nav-menu").classList.toggle("open", open);
  $("#hamburger").classList.toggle("open", open);
  $("#overlay").classList.toggle("show", open);
  $("#hamburger").setAttribute("aria-expanded", open);
  document.body.style.overflow = open && window.innerWidth <= 900 ? "hidden" : "";
}

function setDropdown(open) {
  dropdownOpen = open;
  $("#dropdown").classList.toggle("open", open);
  $("#dropdown-btn").setAttribute("aria-expanded", open);
}

$("#hamburger").addEventListener("click", () => setMenu(!menuOpen));
$("#overlay").addEventListener("click", () => setMenu(false));
$("#demo-menu-btn").addEventListener("click", () => {
  if (window.innerWidth > 900) {
    $("#viewport-info").textContent =
      "💡 You are on a wide screen. Shrink the browser below 900px, then tap the hamburger.";
    window.scrollTo({ top: 0, behavior: "smooth" });
  } else {
    setMenu(true);
  }
});

$("#dropdown-btn").addEventListener("click", (event) => {
  event.stopPropagation();
  setDropdown(!dropdownOpen);
});

document.addEventListener("click", (event) => {
  if (!event.target.closest("#dropdown")) setDropdown(false);
});

/* Close mobile menu after tapping any link */
$$("#nav-menu a").forEach((link) =>
  link.addEventListener("click", () => {
    setMenu(false);
    setDropdown(false);
  })
);

/* Close menu if window grows back to desktop size */
window.addEventListener("resize", () => {
  updateViewportInfo();
  if (window.innerWidth > 900 && menuOpen) setMenu(false);
});

function updateViewportInfo() {
  $("#viewport-info").textContent =
    `📐 Current viewport: ${window.innerWidth}px — ` +
    (window.innerWidth <= 900 ? "mobile navbar mode ☰" : "desktop navbar mode 🖥️");
}

/* ---------------- Theme ---------------- */

function applyTheme() {
  document.body.classList.toggle("light", theme === "light");
  $("#theme-btn").textContent = theme === "light" ? "☀️" : "🌙";
  store.set("theme", theme);
}

$("#theme-btn").addEventListener("click", () => {
  theme = theme === "dark" ? "light" : "dark";
  applyTheme();
});

/* ---------------- Style switcher ---------------- */

function applyNavStyle() {
  const navbar = $("#navbar");
  navbar.classList.remove("solid", "gradient", "light-style", "transparent", "static", "has-shadow", "no-shadow");

  if (navStyle !== "glass") {
    navbar.classList.add(navStyle === "light" ? "light-style" : navStyle);
  }
  if (navPosition === "static") navbar.classList.add("static");
  navbar.classList.add(navShadow ? "has-shadow" : "no-shadow");

  $("#style-select").value = navStyle;
  $("#position-select").value = navPosition;
  $("#shadow-toggle").checked = navShadow;

  $("#style-status").textContent =
    `🎨 Current navbar: ${$("#style-select").selectedOptions[0].textContent} · ` +
    `${navPosition === "sticky" ? "Sticky" : "Static"} · Shadow ${navShadow ? "on" : "off"}`;

  store.set("navStyle", navStyle);
  store.set("navPosition", navPosition);
  store.set("navShadow", navShadow);
}

$("#style-select").addEventListener("change", (event) => {
  navStyle = event.target.value;
  applyNavStyle();
});
$("#position-select").addEventListener("change", (event) => {
  navPosition = event.target.value;
  applyNavStyle();
});
$("#shadow-toggle").addEventListener("change", (event) => {
  navShadow = event.target.checked;
  applyNavStyle();
});

/* ---------------- Scrollspy + back to top ---------------- */

const sections = ["home", "features", "styles", "pricing", "contact"];

function onScroll() {
  let current = "home";
  sections.forEach((id) => {
    const section = document.getElementById(id);
    if (section && section.getBoundingClientRect().top <= 140) current = id;
  });

  $$(".nav-link[href^='#']").forEach((link) =>
    link.classList.toggle("active", link.getAttribute("href") === "#" + current)
  );

  $("#back-top").classList.toggle("show", window.scrollY > 500);
}

window.addEventListener("scroll", onScroll, { passive: true });
$("#back-top").addEventListener("click", () =>
  window.scrollTo({ top: 0, behavior: "smooth" })
);

/* ---------------- Demo actions ---------------- */

$("#login-btn").addEventListener("click", () => alert("Demo login — no real account needed."));
$("#signup-btn").addEventListener("click", () => alert("Demo sign up — thanks for trying Project 41!"));

$("#pricing-list").addEventListener("click", (event) => {
  const button = event.target.closest("[data-plan]");
  if (button) alert(`You selected the ${button.dataset.plan} plan (demo only).`);
});

$("#contact-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const name = $("#contact-name").value.trim();
  $("#contact-status").textContent = `✅ Thanks, ${name}! Your demo message was received.`;
  event.target.reset();
});

/* ---------------- Keyboard shortcuts ---------------- */

document.addEventListener("keydown", (event) => {
  if (event.target.matches("input, select, textarea")) return;

  if (event.key === "Escape") {
    setMenu(false);
    setDropdown(false);
  } else if (event.key.toLowerCase() === "m") {
    setMenu(!menuOpen);
  } else if (event.key.toLowerCase() === "t") {
    theme = theme === "dark" ? "light" : "dark";
    applyTheme();
  }
});

/* ---------------- Init ---------------- */

renderSections();
applyTheme();
applyNavStyle();
updateViewportInfo();
onScroll();