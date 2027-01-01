const PROJECT_ID = "118";
const $ = id => document.getElementById(id);
const box = $("animation-box");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

const store = {
    get(k, fallback) {
        try { return JSON.parse(localStorage.getItem(PROJECT_ID + ":" + k)) ?? fallback; }
        catch { return fallback; }
    },
    set(k, v) { try { localStorage.setItem(PROJECT_ID + ":" + k, JSON.stringify(v)); } catch {} }
};

const saved = store.get("settings", {});
let looping = false;
let loopTimer = null;
let progressFrame = null;

const props = () =>
    [...document.querySelectorAll("[data-prop]:checked")].map(el => el.dataset.prop);

function targetStyles() {
    const on = props();
    const transforms = [];
    if (on.includes("move")) transforms.push("translateX(70px)");
    if (on.includes("rotate")) transforms.push("rotate(360deg)");
    if (on.includes("scale")) transforms.push("scale(2)");
    return {
        transform: transforms.length ? transforms.join(" ") : "none",
        backgroundColor: on.includes("color") ? "#e91e63" : "#333333",
        borderRadius: on.includes("radius") ? "50%" : "8px"
    };
}

function settings() {
    return {
        duration: Number($("duration").value),
        delay: Number($("delay").value),
        easing: $("easing").value,
        props: props()
    };
}

function applySettings(save = true) {
    const s = settings();
    $("duration-value").textContent = s.duration.toFixed(1) + "s";
    $("delay-value").textContent = s.delay.toFixed(1) + "s";
    box.style.transitionDuration = s.duration + "s";
    box.style.transitionDelay = s.delay + "s";
    box.style.transitionTimingFunction = s.easing;
    if (box.classList.contains("animate")) Object.assign(box.style, targetStyles());
    renderCss(s);
    if (save) store.set("settings", s);
}

function renderCss(s) {
    const t = targetStyles();
    $("css-output").textContent =
`.box {
  width: 50px;
  height: 50px;
  background: #333;
  border-radius: 8px;
  transition: transform ${s.duration.toFixed(1)}s ${s.easing} ${s.delay.toFixed(1)}s,
              background-color ${s.duration.toFixed(1)}s ${s.easing} ${s.delay.toFixed(1)}s,
              border-radius ${s.duration.toFixed(1)}s ${s.easing} ${s.delay.toFixed(1)}s;
}

.box.animate {
  transform: ${t.transform};
  background: ${t.backgroundColor};
  border-radius: ${t.borderRadius};
}`;
}

/* ---------- Animate ---------- */

function setAnimated(on) {
    box.classList.toggle("animate", on);
    if (on) Object.assign(box.style, targetStyles());
    else {
        box.style.transform = "";
        box.style.backgroundColor = "";
        box.style.borderRadius = "";
    }
    $("animate-button").textContent = on ? "⏪ Reverse" : "▶ Animate";
    $("animation-message").textContent =
        on ? "Animation started." : "Animation reversed.";
    runProgress();
}

/* Progress bar mirrors delay + duration, so the wait is visible */
function runProgress() {
    cancelAnimationFrame(progressFrame);
    const s = settings();
    const total = (s.delay + s.duration) * 1000;
    const start = performance.now();
    const fill = $("progress-fill");
    (function tick(now) {
        const p = Math.min((now - start) / total, 1);
        fill.style.width = p * 100 + "%";
        if (p < 1) progressFrame = requestAnimationFrame(tick);
    })(start);
}

box.addEventListener("transitionend", e => {
    if (e.propertyName !== "transform") return;
    $("animation-message").textContent = box.classList.contains("animate")
        ? "✅ Animation complete." : "✅ Back to start.";
    if (looping) {
        clearTimeout(loopTimer);
        loopTimer = setTimeout(() =>
            setAnimated(!box.classList.contains("animate")), 350);
    }
});

$("animate-button").addEventListener("click", () =>
    setAnimated(!box.classList.contains("animate")));

$("loop-button").addEventListener("click", () => {
    looping = !looping;
    $("loop-button").setAttribute("aria-pressed", String(looping));
    $("loop-button").textContent = looping ? "🔁 Loop: On" : "🔁 Loop: Off";
    clearTimeout(loopTimer);
    if (looping && !box.classList.contains("animate")) setAnimated(true);
    else if (looping) setAnimated(false);
});

$("reset-button").addEventListener("click", () => {
    looping = false;
    clearTimeout(loopTimer);
    $("loop-button").setAttribute("aria-pressed", "false");
    $("loop-button").textContent = "🔁 Loop: Off";
    $("duration").value = 1;
    $("delay").value = 0;
    $("easing").value = "ease-in-out";
    document.querySelectorAll("[data-prop]").forEach(el =>
        el.checked = ["rotate", "scale"].includes(el.dataset.prop));
    applySettings();
    setAnimated(false);
    $("animation-message").textContent = "Reset to defaults.";
});

/* ---------- Controls ---------- */

["duration", "delay", "easing"].forEach(id =>
    $(id).addEventListener("input", () => applySettings()));
document.querySelectorAll("[data-prop]").forEach(el =>
    el.addEventListener("change", () => applySettings()));

const PRESETS = {
    snappy: { duration: 0.3, delay: 0, easing: "ease-out", props: ["scale", "color"] },
    smooth: { duration: 1.6, delay: 0.2, easing: "ease-in-out", props: ["rotate", "scale", "radius"] },
    bouncy: { duration: 1, delay: 0, easing: "cubic-bezier(.68,-0.55,.27,1.55)", props: ["move", "scale"] },
    slowmo: { duration: 4, delay: 0.5, easing: "linear", props: ["rotate", "move", "color"] }
};

document.querySelectorAll("[data-preset]").forEach(btn =>
    btn.addEventListener("click", () => {
        const p = PRESETS[btn.dataset.preset];
        $("duration").value = p.duration;
        $("delay").value = p.delay;
        $("easing").value = p.easing;
        document.querySelectorAll("[data-prop]").forEach(el =>
            el.checked = p.props.includes(el.dataset.prop));
        applySettings();
        setAnimated(false);
        requestAnimationFrame(() => requestAnimationFrame(() => setAnimated(true)));
    }));

$("copy-css").addEventListener("click", async () => {
    try {
        await navigator.clipboard.writeText($("css-output").textContent);
        $("copy-css").textContent = "✅ Copied!";
    } catch {
        prompt("Copy the CSS:", $("css-output").textContent);
    }
    setTimeout(() => { $("copy-css").textContent = "📋 Copy CSS"; }, 2000);
});


/* ---------- Init: restore saved settings ---------- */

if (saved.duration) $("duration").value = saved.duration;
if (saved.delay !== undefined) $("delay").value = saved.delay;
if (saved.easing) $("easing").value = saved.easing;
if (Array.isArray(saved.props)) {
    document.querySelectorAll("[data-prop]").forEach(el =>
        el.checked = saved.props.includes(el.dataset.prop));
}
applySettings(false);
if (reducedMotion) {
    $("animation-message").textContent =
        "Reduced motion is on, so transitions play instantly.";
}