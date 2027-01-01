const PROJECT_ID = "122";
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

const store = {
    get(k, fallback) {
        try { return JSON.parse(localStorage.getItem(PROJECT_ID + ":" + k)) ?? fallback; }
        catch { return fallback; }
    },
    set(k, v) { try { localStorage.setItem(PROJECT_ID + ":" + k, JSON.stringify(v)); } catch {} }
};

let toastTimer = null;
function toast(message) {
    const t = $("#toast");
    t.textContent = message;
    t.style.opacity = 1;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { t.style.opacity = 0; }, 2200);
}

/* ---------- Services, rendered from data ---------- */

const SERVICES = [
    { icon: "💻", name: "Web Development", price: "from ₹14,999",
      text: "High-performance, responsive web applications." },
    { icon: "🎨", name: "UI/UX Design", price: "from ₹9,999",
      text: "Intuitive interfaces grounded in user needs." },
    { icon: "🧭", name: "Consulting", price: "from ₹2,499/hr",
      text: "Architecture and technology guidance." },
    { icon: "🔌", name: "API Integration", price: "from ₹7,999",
      text: "Connect products and services seamlessly." }
];

$("#serviceGrid").innerHTML = SERVICES.map(s => `
    <article>
      <div class="icon" aria-hidden="true">${s.icon}</div>
      <h3>${s.name}</h3>
      <p>${s.text}</p>
      <p class="price">${s.price}</p>
      <button type="button" data-service="${s.name}">Enquire →</button>
    </article>`).join("");

$("#serviceSelect").innerHTML =
    SERVICES.map(s => `<option>${s.name}</option>`).join("") +
    `<option>Something else</option>`;

$$("[data-service]").forEach(btn =>
    btn.addEventListener("click", () => {
        $("#serviceSelect").value = btn.dataset.service;
        $("#contact").scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
        toast(btn.dataset.service + " selected");
    }));

/* ---------- Mobile menu ---------- */

$("#menu").addEventListener("click", () => {
    const open = $("#links").classList.toggle("open");
    $("#menu").setAttribute("aria-expanded", String(open));
});
$$("#links a").forEach(a =>
    a.addEventListener("click", () => {
        $("#links").classList.remove("open");
        $("#menu").setAttribute("aria-expanded", "false");
    }));

/* ---------- Theme ---------- */

let dark = store.get("dark", false);
function applyTheme() {
    document.body.classList.toggle("dark", dark);
    $("#themeBtn").textContent = dark ? "☀" : "🌙";
    $("#themeBtn").setAttribute("aria-pressed", String(dark));
    store.set("dark", dark);
}
$("#themeBtn").addEventListener("click", () => { dark = !dark; applyTheme(); });
applyTheme();

/* ---------- Testimonials: manual, dots, auto-advance ---------- */

const QUOTES = [
    ["“A thoughtful approach to every detail.”", "— Client feedback", 5],
    ["“Responsive, clear and easy to work with.”", "— Project partner", 5],
    ["“The result exceeded our expectations.”", "— Happy customer", 5],
    ["“Fast delivery, clean code, zero drama.”", "— Startup founder", 4]
];
let current = 0;
let autoTimer = null;

$("#dots").innerHTML = QUOTES.map((_, i) =>
    `<button type="button" data-dot="${i}" aria-label="Testimonial ${i + 1}"></button>`).join("");

function show(index) {
    current = ((index % QUOTES.length) + QUOTES.length) % QUOTES.length;
    const quote = $("#quote");
    quote.classList.add("fading");
    setTimeout(() => {
        quote.textContent = QUOTES[current][0];
        $("#author").textContent = QUOTES[current][1];
        const stars = QUOTES[current][2];
        $("#stars").textContent = "★".repeat(stars) + "☆".repeat(5 - stars);
        $("#stars").setAttribute("aria-label", stars + " out of 5 stars");
        quote.classList.remove("fading");
    }, reducedMotion ? 0 : 280);
    $$("#dots button").forEach((d, i) =>
        d.classList.toggle("active", i === current));
}

function restartAuto() {
    clearInterval(autoTimer);
    if (!reducedMotion)
        autoTimer = setInterval(() => show(current + 1), 5000);
}
$("#prev").addEventListener("click", () => { show(current - 1); restartAuto(); });
$("#next").addEventListener("click", () => { show(current + 1); restartAuto(); });
$$("#dots button").forEach(d =>
    d.addEventListener("click", () => { show(Number(d.dataset.dot)); restartAuto(); }));
$("#testimonials").addEventListener("mouseenter", () => clearInterval(autoTimer));
$("#testimonials").addEventListener("mouseleave", restartAuto);
show(0);
restartAuto();

/* ---------- Split panels ---------- */

$$("[data-message]").forEach(b =>
    b.addEventListener("click", () => toast(b.dataset.message)));

/* ---------- Contact form ---------- */

$("#contactForm").addEventListener("submit", e => {
    e.preventDefault();
    const form = e.target;
    const name = form.name.value.trim();
    const email = form.email.value.trim();
    const message = form.message.value.trim();
    const msg = $("#formMessage");

    form.name.classList.toggle("invalid", !name);
    form.email.classList.toggle("invalid", !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email));
    form.message.classList.toggle("invalid", message.length < 10);

    if (!name || form.email.classList.contains("invalid") || message.length < 10) {
        msg.textContent = "Please add your name, a valid email, and a message of 10+ characters.";
        msg.className = "error";
        return;
    }
    msg.textContent = `Thanks ${name}! Your ${form.service.value} enquiry is noted. We'll reply to ${email}.`;
    msg.className = "ok";
    toast("Message sent ✅");
    form.reset();
});

/* ---------- Reveal on scroll + animated counters ---------- */

const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
    });
}, { threshold: 0.12 });
$$(".reveal").forEach(el => observer.observe(el));

function countUp(el) {
    const target = Number(el.dataset.count);
    if (reducedMotion) { el.textContent = target + "+"; return; }
    const start = performance.now();
    (function tick(now) {
        const t = Math.min((now - start) / 1400, 1);
        el.textContent = Math.round(target * (1 - Math.pow(1 - t, 3))) +
            (t === 1 ? "+" : "");
        if (t < 1) requestAnimationFrame(tick);
    })(start);
}
const counterObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        countUp(entry.target);
        counterObserver.unobserve(entry.target);
    });
}, { threshold: 0.5 });
$$("[data-count]").forEach(el => counterObserver.observe(el));

/* ---------- Scroll progress + active link ---------- */

const sections = $$("main section[id]");
let ticking = false;
addEventListener("scroll", () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
        const max = document.documentElement.scrollHeight - innerHeight;
        $("#progress").style.width = (max ? (scrollY / max) * 100 : 0) + "%";
        const currentId =
            sections.filter(s => s.getBoundingClientRect().top < 150).at(-1)?.id || "home";
        $$("#links a").forEach(a =>
            a.classList.toggle("active", a.hash === "#" + currentId));
        ticking = false;
    });
}, { passive: true });