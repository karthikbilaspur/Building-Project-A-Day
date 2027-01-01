const PROJECT_ID = "117";
const $ = id => document.getElementById(id);
const boxesContainer = $("boxes-container");
const toggleButton = $("toggle-button");

const IMAGES = [
    "https://media.giphy.com/media/EZqwsBSPlvSda/giphy.gif",
    "https://picsum.photos/seed/boxes-mountain/1000/1000",
    "https://picsum.photos/seed/boxes-city/1000/1000",
    "https://picsum.photos/seed/boxes-ocean/1000/1000",
    "https://picsum.photos/seed/boxes-forest/1000/1000",
    "https://picsum.photos/seed/boxes-desert/1000/1000"
];

const store = {
    get(k, fallback) {
        try { return JSON.parse(localStorage.getItem(PROJECT_ID + ":" + k)) ?? fallback; }
        catch { return fallback; }
    },
    set(k, v) { try { localStorage.setItem(PROJECT_ID + ":" + k, JSON.stringify(v)); } catch {} }
};

let grid = store.get("grid", 4);
let gap = store.get("gap", 18);
let imageIndex = store.get("image", 0) % IMAGES.length;
let paused = store.get("paused", false);

function createBoxes() {
    document.documentElement.style.setProperty("--grid", grid);
    boxesContainer.innerHTML = "";
    const fragment = document.createDocumentFragment();
    for (let i = 0; i < grid; i++) {
        for (let j = 0; j < grid; j++) {
            const box = document.createElement("div");
            box.className = "box";
            /* CSS variables do the maths, so resizing the container
               or changing the grid never breaks the slicing */
            box.style.backgroundPosition =
                `calc(var(--box-size) * ${-j}) calc(var(--box-size) * ${-i})`;
            box.style.animationDelay = `${(i * grid + j) * 0.05}s`;
            fragment.appendChild(box);
        }
    }
    boxesContainer.appendChild(fragment);
}

function setImage(index, save = true) {
    imageIndex = ((index % IMAGES.length) + IMAGES.length) % IMAGES.length;
    const url = IMAGES[imageIndex];
    const img = new Image();
    img.onload = () =>
        document.documentElement.style.setProperty("--image", `url('${url}')`);
    img.onerror = () => { if (imageIndex !== 0) setImage(0, save); };
    img.src = url;
    if (save) store.set("image", imageIndex);
}

function setBig(big) {
    boxesContainer.classList.toggle("big", big);
    toggleButton.setAttribute("aria-pressed", String(big));
    toggleButton.textContent = big ? "🧩 Assemble" : "✨ Magic";
}

toggleButton.addEventListener("click", () =>
    setBig(!boxesContainer.classList.contains("big")));

$("shuffle-button").addEventListener("click", () => setImage(imageIndex + 1));

$("grid-select").addEventListener("change", e => {
    grid = Number(e.target.value);
    store.set("grid", grid);
    createBoxes();
});

$("gap-slider").addEventListener("input", e => {
    gap = Number(e.target.value);
    $("gap-value").textContent = gap + "px";
    document.documentElement.style.setProperty("--gap", gap + "px");
    store.set("gap", gap);
});

function setPaused(value, save = true) {
    paused = value;
    boxesContainer.classList.toggle("paused", paused);
    $("pause-button").setAttribute("aria-pressed", String(paused));
    $("pause-button").textContent = paused ? "▶ Resume Float" : "⏸ Pause Float";
    if (save) store.set("paused", paused);
}
$("pause-button").addEventListener("click", () => setPaused(!paused));

/* Click a single box to spin it, without rebuilding the grid */
boxesContainer.addEventListener("click", e => {
    const box = e.target.closest(".box");
    if (!box) return;
    box.classList.remove("spin");
    void box.offsetWidth;              // restart the transition
    box.classList.add("spin");
    setTimeout(() => box.classList.remove("spin"), 650);
});

document.addEventListener("keydown", e => {
    if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    if (e.key.toLowerCase() === "m")
        setBig(!boxesContainer.classList.contains("big"));
});

/* ---------- Init ---------- */

$("grid-select").value = String(grid);
$("gap-slider").value = gap;
$("gap-value").textContent = gap + "px";
document.documentElement.style.setProperty("--gap", gap + "px");
createBoxes();
setImage(imageIndex, false);
setPaused(paused, false);