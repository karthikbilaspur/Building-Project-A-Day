const PROJECT_ID = "121";
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const loveMe = $("#loveMe");

const store = {
    get(k, fallback) {
        try { return JSON.parse(localStorage.getItem(PROJECT_ID + ":" + k)) ?? fallback; }
        catch { return fallback; }
    },
    set(k, v) { try { localStorage.setItem(PROJECT_ID + ":" + k, JSON.stringify(v)); } catch {} }
};

const PHOTOS = [
    { src: "https://images.unsplash.com/photo-1504215680853-026ed2a45def?auto=format&fit=crop&w=900&q=80",
      alt: "Mountain sunset", base: 1248,
      caption: "Soaking in this breathtaking sunset ✨ #Nature #Sunset #Mountains" },
    { src: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=900&q=80",
      alt: "Beach with turquoise water", base: 2031,
      caption: "Salt in the air, sand in my hair 🏖 #Beach #Ocean" },
    { src: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=900&q=80",
      alt: "Sunlight through forest trees", base: 864,
      caption: "Lost in the right direction 🌲 #Forest #Hiking" },
    { src: "https://images.unsplash.com/photo-1449824913935-59a10b8d2000?auto=format&fit=crop&w=900&q=80",
      alt: "City skyline at dusk", base: 1577,
      caption: "City lights never sleep 🏙 #City #Dusk" }
];

let state = store.get("state", {
    times: 0, liked: false, saved: false, photo: 0,
    heart: "#ffffff", comments: [], dark: false, large: false
});
let lastTap = { time: 0, x: 0, y: 0 };
let toastTimer = null;

function toast(message) {
    const t = $("#toast");
    t.textContent = message;
    t.style.opacity = 1;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { t.style.opacity = 0; }, 1800);
}

function render(save = true) {
    const photo = PHOTOS[state.photo];
    const total = photo.base + (state.liked ? 1 : 0);
    const commentTotal = 86 + state.comments.length;

    $("#times").textContent = state.times;
    $("#sTimes").textContent = state.times;
    $("#sLiked").textContent = state.liked ? "Yes" : "No";
    $("#sLikes").textContent = total.toLocaleString();
    $("#likeCount").textContent = total.toLocaleString() + " likes";
    $("#sComments").textContent = commentTotal;
    $("#commentText").textContent = `View all ${commentTotal} comments`;
    $("#caption").textContent = photo.caption;
    $("#feedback").classList.toggle("show", state.liked);

    $("#actionHeart").className =
        (state.liked ? "fa-solid" : "fa-regular") + " fa-heart";
    $("#likeBtn").classList.toggle("liked", state.liked);
    $("#likeBtn").setAttribute("aria-pressed", String(state.liked));

    $("#saveIcon").className =
        (state.saved ? "fa-solid" : "fa-regular") + " fa-bookmark";
    $("#saveBtn").classList.toggle("saved", state.saved);
    $("#saveBtn").setAttribute("aria-pressed", String(state.saved));

    $$("[data-photo]").forEach(btn =>
        btn.setAttribute("aria-pressed",
            String(Number(btn.dataset.photo) === state.photo)));

    document.documentElement.style.setProperty("--heart", state.heart);
    document.body.classList.toggle("dark", state.dark);
    document.body.classList.toggle("large", state.large);
    $("#themeBtn").textContent = state.dark ? "☀" : "🌙";
    $("#themeBtn").setAttribute("aria-pressed", String(state.dark));
    $("#fontBtn").setAttribute("aria-pressed", String(state.large));

    $("#commentList").innerHTML = state.comments
        .map(c => `<li><b>you</b> ${c.replace(/[<>&"]/g,
            ch => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;" }[ch]))}</li>`)
        .join("");

    if (save) store.set("state", state);
}

function burst(x, y) {
    const rect = loveMe.getBoundingClientRect();
    const cx = x - rect.left;
    const cy = y - rect.top;

    const heart = document.createElement("i");
    heart.className = "fa-solid fa-heart burst";
    heart.style.left = cx + "px";
    heart.style.top = cy + "px";
    loveMe.append(heart);
    setTimeout(() => heart.remove(), 750);

    for (let i = 0; i < 8; i++) {
        const mini = document.createElement("i");
        mini.className = "fa-solid fa-heart mini";
        mini.style.left = cx + "px";
        mini.style.top = cy + "px";
        mini.style.setProperty("--x", Math.random() * 140 - 70 + "px");
        loveMe.append(mini);
        setTimeout(() => mini.remove(), 850);
    }
}

const MILESTONES = { 10: "10 double clicks! 🔥", 25: "25! Certified liker ❤",
                     50: "50 double clicks 🎉", 100: "100!! 🏆" };

function doubleLike(x, y) {
    state.times++;
    state.liked = true;
    burst(x, y);
    render();
    if (MILESTONES[state.times]) toast(MILESTONES[state.times]);
}

/* Manual double-tap: fast AND near the first tap,
   so two quick taps on opposite corners don't count */
loveMe.addEventListener("click", e => {
    const now = Date.now();
    const near = Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y) < 60;
    if (now - lastTap.time < 300 && near) {
        doubleLike(e.clientX, e.clientY);
        lastTap.time = 0;
    } else {
        lastTap = { time: now, x: e.clientX, y: e.clientY };
    }
});

loveMe.addEventListener("keydown", e => {
    if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        const rect = loveMe.getBoundingClientRect();
        doubleLike(rect.left + rect.width / 2, rect.top + rect.height / 2);
    }
});

$("#likeBtn").addEventListener("click", () => {
    state.liked = !state.liked;
    render();
    toast(state.liked ? "Liked ❤" : "Unliked");
});

$("#saveBtn").addEventListener("click", () => {
    state.saved = !state.saved;
    render();
    toast(state.saved ? "Saved to collection" : "Removed from saved");
});

$("#commentBtn").addEventListener("click", () => $("#commentInput").focus());

$("#commentForm").addEventListener("submit", e => {
    e.preventDefault();
    const text = $("#commentInput").value.trim();
    if (!text) return;
    state.comments.push(text);
    $("#commentInput").value = "";
    render();
    toast("Comment posted");
});

$$("[data-photo]").forEach(btn =>
    btn.addEventListener("click", () => {
        const index = Number(btn.dataset.photo);
        if (index === state.photo) return;
        state.photo = index;
        const img = $("#postImg");
        img.classList.add("fading");
        const preload = new Image();
        preload.onload = preload.onerror = () => {
            img.src = PHOTOS[index].src;
            img.alt = PHOTOS[index].alt;
            img.classList.remove("fading");
        };
        preload.src = PHOTOS[index].src;
        render();
    }));

$$("[data-heart]").forEach(btn =>
    btn.addEventListener("click", () => {
        state.heart = btn.dataset.heart;
        render();
        const rect = loveMe.getBoundingClientRect();
        burst(rect.left + rect.width / 2, rect.top + rect.height / 2);
    }));

$("#resetBtn").addEventListener("click", () => {
    state = { ...state, times: 0, liked: false, saved: false, comments: [] };
    render();
    toast("Reset");
});

$("#themeBtn").addEventListener("click", () => {
    state.dark = !state.dark;
    render();
});
$("#fontBtn").addEventListener("click", () => {
    state.large = !state.large;
    render();
});
$("#menuBtn").addEventListener("click", () => {
    const open = $("#sidebar").classList.toggle("open");
    $("#menuBtn").setAttribute("aria-expanded", String(open));
});

$$(".acc").forEach(acc =>
    acc.addEventListener("click", () => {
        const panel = acc.nextElementSibling;
        panel.hidden = !panel.hidden;
        acc.setAttribute("aria-expanded", String(!panel.hidden));
        acc.textContent = panel.hidden ? "How it works ▾" : "How it works ▴";
    }));

addEventListener("scroll", () => {
    $("#topBtn").style.display = scrollY > 300 ? "block" : "none";
}, { passive: true });
$("#topBtn").addEventListener("click", () =>
    scrollTo({ top: 0, behavior: "smooth" }));

/* ---------- Init ---------- */

$("#postImg").src = PHOTOS[state.photo].src;
$("#postImg").alt = PHOTOS[state.photo].alt;
render(false);