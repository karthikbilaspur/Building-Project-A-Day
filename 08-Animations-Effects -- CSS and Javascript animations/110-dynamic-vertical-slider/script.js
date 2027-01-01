const PROJECT_ID = "110";
const $ = id => document.getElementById(id);

const store = {
    get(k, fallback) {
        try { return JSON.parse(localStorage.getItem(PROJECT_ID + ":" + k)) ?? fallback; }
        catch { return fallback; }
    },
    set(k, v) {
        try { localStorage.setItem(PROJECT_ID + ":" + k, JSON.stringify(v)); } catch {}
    }
};

/* Slides are data now, so adding one is a single line and the two
   panels can never fall out of sync in count or order. */
const SLIDES = [
    { title: "Nature Flower",  text: "All in pink, a beautiful sight",
      color: "#FD3555", img: "https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=1000&q=80" },
    { title: "Azure Sky",      text: "Majestic mountains touching the clouds",
      color: "#2A86BA", img: "https://images.unsplash.com/photo-1519981593452-666cf05569a9?auto=format&fit=crop&w=1000&q=80" },
    { title: "Ancient Castle", text: "A solitary fortress in the wild",
      color: "#252E33", img: "https://images.unsplash.com/photo-1486899430790-61dbf6f6d98b?auto=format&fit=crop&w=1000&q=80" },
    { title: "Flying Eagle",   text: "Soaring high as the sun sets",
      color: "#FFB866", img: "https://images.unsplash.com/photo-1510942201312-84e7962f6dbb?auto=format&fit=crop&w=1000&q=80" },
    { title: "Mystic Forest",  text: "Deep greens and ancient trees",
      color: "#14532d", img: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1000&q=80" }
];

const n = SLIDES.length;
const slider = $("slider");
let idx = Math.min(store.get("index", 0), n - 1);
let playing = store.get("autoplay", true) &&
    !matchMedia("(prefers-reduced-motion: reduce)").matches;
let speed = store.get("speed", 4000);
let hovered = false;
let timer = null;

/* ---------- Build ---------- */

$("left").innerHTML = SLIDES.map((s, i) => `
    <div class="lslide" style="background:${s.color}">
        <span class="count">${String(i + 1).padStart(2, "0")} / ${String(n).padStart(2, "0")}</span>
        <h2>${s.title}</h2>
        <p>${s.text}</p>
    </div>`).join("");

$("right").innerHTML = SLIDES.map(s => `
    <div class="rslide" role="img" aria-label="${s.title}"
         style="background-color:${s.color};background-image:url(${s.img})"></div>`).join("");

$("dots").innerHTML = SLIDES.map((s, i) =>
    `<button class="dot" role="tab" aria-label="Go to slide ${i + 1}: ${s.title}"></button>`
).join("");

const L = [...document.querySelectorAll(".lslide")];
const R = [...document.querySelectorAll(".rslide")];
const dots = [...document.querySelectorAll(".dot")];

/* ---------- Core ---------- */

function render(announce = false) {
    /* Opposite directions, percentage based, so resize and the mobile
       stacked layout never break alignment. */
    R.forEach((el, i) => { el.style.transform = `translateY(${(i - idx) * 100}%)`; });
    L.forEach((el, i) => { el.style.transform = `translateY(${(idx - i) * 100}%)`; });

    dots.forEach((d, i) => {
        d.classList.toggle("active", i === idx);
        d.setAttribute("aria-selected", String(i === idx));
    });

    $("bar").style.width = ((idx + 1) / n) * 100 + "%";
    $("status").textContent =
        `${idx + 1} / ${n} · ${SLIDES[idx].title} · Autoplay ${playing ? "on" : "off"}`;
    $("playBtn").textContent = playing ? "⏸ Pause autoplay" : "▶ Play autoplay";
    if (announce) $("announcer").textContent = `Slide ${idx + 1} of ${n}: ${SLIDES[idx].title}`;
    store.set("index", idx);
}

function go(i, announce = true) {
    idx = ((i % n) + n) % n;
    render(announce);
    restart();
}

function restart() {
    clearInterval(timer);
    timer = null;
    /* Manual pause, hover, and hidden tab are three separate reasons
       to stop, and all three must clear before autoplay resumes. */
    if (playing && !hovered && !document.hidden) {
        timer = setInterval(() => { idx = (idx + 1) % n; render(); }, speed);
    }
}

/* ---------- Controls ---------- */

$("upBtn").onclick = () => go(idx + 1);
$("downBtn").onclick = () => go(idx - 1);
dots.forEach((d, i) => { d.onclick = () => go(i); });

/* Keyboard only while the slider is focused, so arrow keys still
   scroll the page and operate other controls normally. */
slider.addEventListener("keydown", e => {
    const keys = {
        ArrowUp: idx + 1, ArrowRight: idx + 1,
        ArrowDown: idx - 1, ArrowLeft: idx - 1,
        Home: 0, End: n - 1
    };
    if (!(e.key in keys)) return;
    e.preventDefault();
    go(keys[e.key]);
});

/* Wheel only with Shift held, otherwise the slider traps page scroll */
let wheelLock = 0;
slider.addEventListener("wheel", e => {
    if (!e.shiftKey) return;
    e.preventDefault();
    const now = Date.now();
    if (now - wheelLock < 700) return;
    wheelLock = now;
    go(idx + (e.deltaY > 0 ? 1 : -1));
}, { passive: false });

/* Swipe: vertical on desktop layout, horizontal feels natural when
   stacked on mobile, so accept whichever axis moved further. */
let startX = 0, startY = 0;
slider.addEventListener("touchstart", e => {
    startX = e.touches[0].clientX;
    startY = e.touches[0].clientY;
}, { passive: true });
slider.addEventListener("touchend", e => {
    const dx = startX - e.changedTouches[0].clientX;
    const dy = startY - e.changedTouches[0].clientY;
    const delta = Math.abs(dy) >= Math.abs(dx) ? dy : dx;
    if (Math.abs(delta) > 40) go(idx + (delta > 0 ? 1 : -1));
}, { passive: true });

slider.addEventListener("mouseenter", () => { hovered = true; restart(); });
slider.addEventListener("mouseleave", () => { hovered = false; restart(); });
slider.addEventListener("focusin", () => { hovered = true; restart(); });
slider.addEventListener("focusout", () => { hovered = false; restart(); });
document.addEventListener("visibilitychange", restart);

$("playBtn").onclick = () => {
    playing = !playing;
    store.set("autoplay", playing);
    render(true);
    restart();
};

$("speed").value = String(speed);
$("speed").onchange = e => {
    speed = +e.target.value;
    store.set("speed", speed);
    restart();
};

$("fullBtn").onclick = async () => {
    try {
        if (document.fullscreenElement) await document.exitFullscreen();
        else await slider.requestFullscreen();
    } catch {
        $("status").textContent = "Fullscreen is not available in this browser.";
    }
};

/* ---------- Theme ---------- */

let dark = store.get("theme", "light") === "dark";
function applyTheme() {
    document.body.classList.toggle("dark", dark);
    $("themeBtn").textContent = dark ? "☀ Light" : "🌙 Dark";
    store.set("theme", dark ? "dark" : "light");
}
$("themeBtn").onclick = () => { dark = !dark; applyTheme(); };

applyTheme();
render();
restart();
