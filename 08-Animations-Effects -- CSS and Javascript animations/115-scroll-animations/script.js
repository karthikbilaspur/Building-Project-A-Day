const PROJECT_ID = "115";
const sections = [...document.querySelectorAll(".section")];
const progressBar = document.querySelector(".scroll-indicator-bar");
const progressWrap = document.querySelector(".scroll-indicator");
const thumb = document.querySelector(".custom-scrollbar-thumb");
const announcer = document.getElementById("aria-live-announcer");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

const store = {
    get(k, fallback) {
        try { return JSON.parse(localStorage.getItem(PROJECT_ID + ":" + k)) ?? fallback; }
        catch { return fallback; }
    },
    set(k, v) { try { localStorage.setItem(PROJECT_ID + ":" + k, JSON.stringify(v)); } catch { } }
};

let activeIndex = -1;
let ticking = false;

function announce(message) {
    announcer.textContent = "";
    setTimeout(() => { announcer.textContent = message; }, 50);
}

/* ---------- Progress bar + custom scrollbar ---------- */

function updateScrollUI() {
    const max = document.documentElement.scrollHeight - innerHeight;
    const progress = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
    progressBar.style.width = progress * 100 + "%";
    progressWrap.setAttribute("aria-valuenow", Math.round(progress * 100));

    const thumbHeight = Math.max(48,
        innerHeight / document.documentElement.scrollHeight * innerHeight);
    thumb.style.height = thumbHeight + "px";
    thumb.style.transform = `translateY(${progress * (innerHeight - thumbHeight)}px)`;
    ticking = false;
}

addEventListener("scroll", () => {
    if (!ticking) { ticking = true; requestAnimationFrame(updateScrollUI); }
}, { passive: true });
addEventListener("resize", updateScrollUI);

thumb.addEventListener("pointerdown", e => {
    e.preventDefault();
    thumb.classList.add("dragging");
    thumb.setPointerCapture(e.pointerId);
    const startY = e.clientY;
    const startScroll = scrollY;
    const max = document.documentElement.scrollHeight - innerHeight;
    const track = innerHeight - thumb.offsetHeight;

    const onMove = ev => {
        if (track > 0) scrollTo(0, startScroll + (ev.clientY - startY) / track * max);
    };
    const onUp = () => {
        thumb.classList.remove("dragging");
        thumb.removeEventListener("pointermove", onMove);
        thumb.removeEventListener("pointerup", onUp);
        thumb.removeEventListener("pointercancel", onUp);
    };
    thumb.addEventListener("pointermove", onMove);
    thumb.addEventListener("pointerup", onUp);
    thumb.addEventListener("pointercancel", onUp);
});

/* Clicking the track jumps there */
document.querySelector(".custom-scrollbar").addEventListener("pointerdown", e => {
    if (e.target === thumb) return;
    const max = document.documentElement.scrollHeight - innerHeight;
    scrollTo({ top: e.clientY / innerHeight * max, behavior: reducedMotion ? "auto" : "smooth" });
});

/* ---------- Active section ---------- */

const dotNav = document.getElementById("dot-nav");
sections.forEach((section, index) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.dataset.title = section.dataset.title;
    dot.setAttribute("aria-label", `Go to ${section.dataset.title} section`);
    dot.addEventListener("click", () => goToSection(index));
    dotNav.appendChild(dot);
});
const dots = [...dotNav.children];

function setActive(index) {
    if (index === activeIndex) return;
    activeIndex = index;
    sections.forEach((section, i) => {
        section.classList.toggle("active", i === index);
        if (i === index) section.classList.add("seen");
    });
    dots.forEach((dot, i) => {
        dot.classList.toggle("active", i === index);
        if (i === index) dot.setAttribute("aria-current", "true");
        else dot.removeAttribute("aria-current");
    });
    document.getElementById("section-pill").textContent =
        `${String(index + 1).padStart(2, "0")} / ${String(sections.length).padStart(2, "0")} · ${sections[index].dataset.title}`;
    announce(`${sections[index].dataset.title} section, ${index + 1} of ${sections.length}`);
    history.replaceState(null, "", `#${sections[index].id}`);
    runCounters(sections[index]);
}

/* rootMargin picks the section crossing the middle of the screen.
   A 0.55 threshold never fires when a section is taller than the
   viewport, which left the dots stuck on mobile. */
const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
        if (entry.isIntersecting) setActive(sections.indexOf(entry.target));
    });
}, { rootMargin: "-45% 0px -45% 0px", threshold: 0 });
sections.forEach(section => observer.observe(section));

/* ---------- Counters ---------- */

function runCounters(section) {
    section.querySelectorAll(".counter:not(.done)").forEach(counter => {
        counter.classList.add("done");
        const target = Number(counter.dataset.target);
        if (reducedMotion) {
            counter.textContent = target.toLocaleString();
            return;
        }
        const duration = 1400;
        const start = performance.now();
        (function tick(now) {
            const p = Math.min((now - start) / duration, 1);
            counter.textContent =
                Math.round(target * (1 - Math.pow(1 - p, 3))).toLocaleString();
            if (p < 1) requestAnimationFrame(tick);
        })(start);
    });
}

/* ---------- Lazy backgrounds ---------- */

const shuffleCount = new Map();

function loadBackground(section, button) {
    const shuffles = shuffleCount.get(section) || 0;
    button.disabled = true;
    button.textContent = "Loading…";
    const url = `https://picsum.photos/seed/${section.id}${shuffles ? "-" + shuffles : ""}/1920/1080`;
    const img = new Image();
    img.onload = () => {
        section.style.backgroundImage = `url(${url})`;
        section.classList.add("image-loaded");
        shuffleCount.set(section, shuffles + 1);
        button.disabled = false;
        button.textContent = "🔀 Shuffle Background";
        announce(`Background image loaded for ${section.dataset.title} section`);
        updateLoadAll();
    };
    img.onerror = () => {
        button.disabled = false;
        button.textContent = "Failed, try again";
    };
    img.src = url;
}

sections.forEach(section => {
    const button = section.querySelector(".lazy-load-button");
    button.addEventListener("click", () => loadBackground(section, button));
});

function updateLoadAll() {
    const all = sections.every(s => s.classList.contains("image-loaded"));
    const btn = document.getElementById("load-all");
    btn.textContent = all ? "🖼 Backgrounds Loaded" : "🖼 Load All Backgrounds";
    btn.disabled = all;
}

document.getElementById("load-all").addEventListener("click", () => {
    sections.forEach(section => {
        if (!section.classList.contains("image-loaded")) {
            loadBackground(section, section.querySelector(".lazy-load-button"));
        }
    });
});

/* ---------- Navigation ---------- */

function goToSection(index) {
    const target = sections[Math.max(0, Math.min(index, sections.length - 1))];
    target.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
}

document.addEventListener("keydown", e => {
    if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    const keys = {
        ArrowDown: activeIndex + 1, PageDown: activeIndex + 1,
        ArrowUp: activeIndex - 1, PageUp: activeIndex - 1,
        Home: 0, End: sections.length - 1
    };
    if (!(e.key in keys)) return;
    e.preventDefault();
    goToSection(keys[e.key]);
});

const snapToggle = document.getElementById("snap-toggle");
function setSnap(on, save = true) {
    document.documentElement.classList.toggle("snap", on);
    snapToggle.textContent = on ? "🧲 Snap: On" : "🧲 Snap: Off";
    snapToggle.setAttribute("aria-pressed", String(on));
    if (save) store.set("snap", on);
}
snapToggle.addEventListener("click", () =>
    setSnap(!document.documentElement.classList.contains("snap")));
setSnap(store.get("snap", false), false);

document.getElementById("back-to-top").addEventListener("click", () => goToSection(0));

/* Deep link: #section-3 opens there */
const startIndex = sections.findIndex(s => s.id === location.hash.slice(1));
if (startIndex > 0) {
    requestAnimationFrame(() => sections[startIndex].scrollIntoView());
}
setActive(Math.max(0, startIndex));
updateScrollUI();