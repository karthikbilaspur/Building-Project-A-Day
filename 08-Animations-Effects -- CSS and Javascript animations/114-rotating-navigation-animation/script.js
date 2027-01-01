const PROJECT_ID = "114";
const $ = id => document.getElementById(id);
const container = $("container");
const PAGES = ["home", "about", "projects", "contact"];

const store = {
    get(k, fallback) {
        try { return JSON.parse(localStorage.getItem(PROJECT_ID + ":" + k)) ?? fallback; }
        catch { return fallback; }
    },
    set(k, v) { try { localStorage.setItem(PROJECT_ID + ":" + k, JSON.stringify(v)); } catch {} },
    remove(k) { try { localStorage.removeItem(PROJECT_ID + ":" + k); } catch {} }
};

let toastTimer;
function toast(message) {
    const el = $("toast");
    el.textContent = message;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2400);
}

/* ---------- Open / close ---------- */

const navLinks = [...document.querySelectorAll("#main-nav a")];
const isOpen = () => container.classList.contains("show-nav");

function setNav(open, focus = true) {
    container.classList.toggle("show-nav", open);
    $("open").setAttribute("aria-expanded", String(open));
    $("open").tabIndex = open ? -1 : 0;
    $("close").tabIndex = open ? 0 : -1;
    $("main-nav").setAttribute("aria-hidden", String(!open));
    navLinks.forEach(link => { link.tabIndex = open ? 0 : -1; });
    if (open && focus) navLinks[0]?.focus();
    if (!open && focus) $("open").focus();
}

$("open").addEventListener("click", () => setNav(true, false));
$("close").addEventListener("click", () => setNav(false, false));

document.addEventListener("keydown", e => {
    if (e.key === "Escape" && isOpen()) setNav(false);
    if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    if (e.key.toLowerCase() === "m") setNav(!isOpen());
});

/* Clicking the rotated page closes, without swallowing real controls */
$("content").addEventListener("click", e => {
    if (!isOpen()) return;
    if (e.target.closest("button,input,textarea,select,a,label")) return;
    setNav(false, false);
});

/* ---------- Page switching ---------- */

function showPage(page, push = false) {
    if (!PAGES.includes(page)) page = "home";
    document.querySelectorAll(".page").forEach(section =>
        section.classList.toggle("active", section.id === `page-${page}`));
    navLinks.forEach(link => {
        const active = link.dataset.page === page;
        link.classList.toggle("active", active);
        if (active) link.setAttribute("aria-current", "page");
        else link.removeAttribute("aria-current");
    });
    document.title = `${page[0].toUpperCase() + page.slice(1)} · Rotating Navigation | Project 114`;
    if (push) history.pushState(null, "", `#${page}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
}

navLinks.forEach(link => link.addEventListener("click", e => {
    e.preventDefault();
    showPage(link.dataset.page, true);
    setNav(false, false);
}));

/* Back / forward buttons and manual hash edits */
addEventListener("hashchange", () => showPage(location.hash.slice(1)));
showPage(location.hash.slice(1));

/* ---------- Angle, colour, dark mode ---------- */

function setAngle(angle, save = true) {
    angle = Math.min(35, Math.max(8, Number(angle) || 20));
    $("angle-slider").value = angle;
    $("angle-value").textContent = angle + "°";
    document.documentElement.style.setProperty("--angle", `-${angle}deg`);
    if (save) store.set("angle", angle);
}
$("angle-slider").addEventListener("input", e => setAngle(e.target.value));
setAngle(store.get("angle", 20), false);

function setThemeColor(color, save = true) {
    document.documentElement.style.setProperty("--theme", color);
    document.querySelectorAll(".swatch").forEach(swatch => {
        const selected = swatch.dataset.color === color;
        swatch.classList.toggle("selected", selected);
        swatch.setAttribute("aria-pressed", String(selected));
    });
    if (save) store.set("themeColor", color);
}
document.querySelectorAll(".swatch").forEach(swatch =>
    swatch.addEventListener("click", () => setThemeColor(swatch.dataset.color)));
setThemeColor(store.get("themeColor", "#333333"), false);

let dark = store.get("theme", null) === "dark" ||
    (store.get("theme", null) === null &&
     matchMedia("(prefers-color-scheme: dark)").matches);

function applyDark(save = true) {
    document.body.classList.toggle("dark-mode", dark);
    $("theme-toggle").textContent = dark ? "☀ Light Mode" : "🌙 Dark Mode";
    if (save) store.set("theme", dark ? "dark" : "light");
}
$("theme-toggle").addEventListener("click", () => { dark = !dark; applyDark(); });
applyDark(false);

$("reset-prefs").addEventListener("click", () => {
    ["angle", "themeColor", "theme"].forEach(k => store.remove(k));
    setAngle(20, false);
    setThemeColor("#333333", false);
    dark = matchMedia("(prefers-color-scheme: dark)").matches;
    applyDark(false);
    toast("Preferences reset.");
});

/* ---------- Contact form ---------- */

$("contact-form").addEventListener("submit", e => {
    e.preventDefault();
    const fields = { name: $("name"), email: $("email"), message: $("message") };
    const status = $("form-status");
    Object.values(fields).forEach(f => f.classList.remove("invalid"));

    const fail = (field, text) => {
        status.textContent = `⚠ ${text}`;
        field.classList.add("invalid");
        field.focus();
    };

    if (fields.name.value.trim().length < 2) return fail(fields.name, "Please enter your name.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email.value.trim()))
        return fail(fields.email, "Please enter a valid email address.");
    if (!fields.message.value.trim()) return fail(fields.message, "Please write a message.");

    status.textContent = "";
    toast(`✅ Thanks ${fields.name.value.trim()}! Message sent.`);
    e.target.reset();
});