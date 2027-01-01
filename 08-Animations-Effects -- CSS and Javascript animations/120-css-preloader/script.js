const PROJECT_ID = "120";
const $ = id => document.getElementById(id);
const preloader = $("preloader");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

const store = {
    get(k, fallback) {
        try { return JSON.parse(localStorage.getItem(PROJECT_ID + ":" + k)) ?? fallback; }
        catch { return fallback; }
    },
    set(k, v) { try { localStorage.setItem(PROJECT_ID + ":" + k, JSON.stringify(v)); } catch {} }
};

let rafId = null;
let hideTimer = null;
let startedAt = 0;

function settings() {
    return {
        duration: Number($("duration-input").value),
        start: $("color-start").value,
        end: $("color-end").value,
        exit: $("exit-select").value,
        percent: $("show-percent").checked,
        bar: $("show-bar").checked
    };
}

function applySettings(save = true) {
    const s = settings();
    $("duration-value").textContent = s.duration.toFixed(1) + "s";
    $("stop-start").setAttribute("stop-color", s.start);
    $("stop-end").setAttribute("stop-color", s.end);
    document.documentElement.style.setProperty("--primary-color", s.start);
    document.documentElement.style.setProperty("--secondary-color", s.end);
    $("percent").style.display = s.percent ? "" : "none";
    document.querySelector(".bar-track").style.display = s.bar ? "" : "none";
    if (save) store.set("settings", s);
}

/* Progress eases out, so it races to ~80% then crawls,
   the way real loading feels. Never shows 100% early. */
function runProgress(durationMs) {
    cancelAnimationFrame(rafId);
    const start = performance.now();
    (function tick(now) {
        const t = Math.min((now - start) / durationMs, 1);
        const eased = 1 - Math.pow(1 - t, 3);
        const pct = Math.floor(eased * 100);
        $("percent").textContent = pct + "%";
        $("bar-fill").style.width = pct + "%";
        if (t < 1) rafId = requestAnimationFrame(tick);
    })(start);
}

function finish(skipped = false) {
    clearTimeout(hideTimer);
    cancelAnimationFrame(rafId);
    $("percent").textContent = "100%";
    $("bar-fill").style.width = "100%";
    const s = settings();
    preloader.className = "preloader hide exit-" + s.exit;
    document.body.classList.remove("loading");
    const shown = ((performance.now() - startedAt) / 1000).toFixed(1);
    $("load-stat").textContent =
        `Preloader shown for ${shown}s${skipped ? " (skipped)" : ""}.`;
    $("preloader-message").textContent = "Preloader hidden. Page is ready.";
}

function showPreloader() {
    const s = settings();
    const durationMs = reducedMotion ? 400 : s.duration * 1000;
    startedAt = performance.now();
    document.body.classList.add("loading");
    preloader.className = "preloader exit-" + s.exit;
    $("percent").textContent = "0%";
    $("bar-fill").style.width = "0";
    $("preloader-message").textContent = "";
    /* Force reflow so removing .hide actually replays the exit */
    void preloader.offsetWidth;
    runProgress(durationMs);
    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => finish(false), durationMs);
}

$("replay-button").addEventListener("click", showPreloader);
$("skip-button").addEventListener("click", () => finish(true));
document.addEventListener("keydown", e => {
    if (e.key === "Escape" && document.body.classList.contains("loading"))
        finish(true);
});

["duration-input", "color-start", "color-end", "exit-select",
 "show-percent", "show-bar"].forEach(id =>
    $(id).addEventListener("input", () => applySettings()));

document.querySelectorAll("[data-gradient]").forEach(btn =>
    btn.addEventListener("click", () => {
        const [start, end] = btn.dataset.gradient.split(",");
        $("color-start").value = start;
        $("color-end").value = end;
        applySettings();
    }));

/* ---------- Init: restore, then run once ---------- */

const saved = store.get("settings", null);
if (saved) {
    $("duration-input").value = saved.duration;
    $("color-start").value = saved.start;
    $("color-end").value = saved.end;
    $("exit-select").value = saved.exit;
    $("show-percent").checked = saved.percent;
    $("show-bar").checked = saved.bar;
}
applySettings(false);
showPreloader();