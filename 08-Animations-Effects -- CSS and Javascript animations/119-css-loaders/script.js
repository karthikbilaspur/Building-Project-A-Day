const PROJECT_ID = "119";
const $ = id => document.getElementById(id);
const root = document.documentElement;

const store = {
    get(k, fallback) {
        try { return JSON.parse(localStorage.getItem(PROJECT_ID + ":" + k)) ?? fallback; }
        catch { return fallback; }
    },
    set(k, v) { try { localStorage.setItem(PROJECT_ID + ":" + k, JSON.stringify(v)); } catch {} }
};

/* One entry per loader: name, child spans needed, copyable CSS.
   The grid is built from this, so adding loader 9 is one object. */
const LOADERS = [
    { id: 1, name: "Spinner", spans: 0, css:
`.spinner {
  width: 56px; height: 56px;
  border: 6px solid #e5e5e5;
  border-top-color: COLOR;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }` },
    { id: 2, name: "Bouncing Dots", spans: 3, css:
`.dots { display: flex; gap: 6px; }
.dots span {
  width: 14px; height: 14px; background: COLOR; border-radius: 50%;
  animation: bounce .6s ease-in-out infinite alternate;
}
.dots span:nth-child(2) { animation-delay: .2s; }
.dots span:nth-child(3) { animation-delay: .4s; }
@keyframes bounce { to { transform: translateY(-18px); } }` },
    { id: 3, name: "Dual Ring", spans: 0, css:
`.dual-ring {
  width: 56px; height: 56px;
  border: 6px solid COLOR;
  border-top-color: transparent;
  border-bottom-color: transparent;
  border-radius: 50%;
  animation: spin 1.2s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }` },
    { id: 4, name: "Pulsing Dots", spans: 3, css:
`.pulse-dots { display: flex; gap: 6px; }
.pulse-dots span {
  width: 14px; height: 14px; background: COLOR; border-radius: 50%;
  animation: pulse .8s ease-in-out infinite;
}
.pulse-dots span:nth-child(2) { animation-delay: .2s; }
.pulse-dots span:nth-child(3) { animation-delay: .4s; }
@keyframes pulse {
  0%, 100% { transform: scale(.6); opacity: .4; }
  50% { transform: scale(1.2); opacity: 1; }
}` },
    { id: 5, name: "Bars", spans: 4, css:
`.bars { display: flex; gap: 6px; align-items: center; height: 56px; }
.bars span {
  width: 8px; height: 40px; background: COLOR;
  animation: bars .8s ease-in-out infinite;
}
.bars span:nth-child(2) { animation-delay: .15s; }
.bars span:nth-child(3) { animation-delay: .3s; }
.bars span:nth-child(4) { animation-delay: .45s; }
@keyframes bars {
  0%, 100% { transform: scaleY(.4); }
  50% { transform: scaleY(1); }
}` },
    { id: 6, name: "Wave Bars", spans: 4, css:
`.wave { display: flex; gap: 6px; align-items: center; height: 56px; }
.wave span {
  width: 8px; height: 40px; background: COLOR; border-radius: 4px;
  animation: wave 1s ease-in-out infinite;
}
.wave span:nth-child(2) { animation-delay: .1s; }
.wave span:nth-child(3) { animation-delay: .2s; }
.wave span:nth-child(4) { animation-delay: .3s; }
@keyframes wave {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-14px); }
}` },
    { id: 7, name: "Pulse Ring", spans: 0, css:
`.pulse-ring {
  width: 56px; height: 56px;
  border: 6px solid COLOR; border-radius: 50%;
  animation: ring 1s ease-out infinite;
}
@keyframes ring {
  0% { transform: scale(.5); opacity: 1; }
  100% { transform: scale(1.15); opacity: 0; }
}` },
    { id: 8, name: "Square Flip", spans: 0, css:
`.square-flip {
  width: 42px; height: 42px; background: COLOR;
  animation: flip 1.2s ease-in-out infinite;
}
@keyframes flip {
  0% { transform: perspective(120px) rotateX(0) rotateY(0); }
  50% { transform: perspective(120px) rotateX(-180deg) rotateY(0); }
  100% { transform: perspective(120px) rotateX(-180deg) rotateY(-180deg); }
}` }
];

$("grid").innerHTML = LOADERS.map(l => `
    <button type="button" class="col" data-loader="${l.id}"
            aria-label="Copy CSS for ${l.name}">
      <span class="loader" id="loader-${l.id}" aria-hidden="true">${"<span></span>".repeat(l.spans)}</span>
      <p>${l.name}</p>
      <small>Click to copy CSS</small>
    </button>`).join("");

/* ---------- Controls ---------- */

const saved = store.get("settings", { color: "#333333", speed: 1, size: 100, dark: false });

function apply(save = true) {
    const color = $("color-input").value;
    const speed = Number($("speed-input").value);
    const size = Number($("size-input").value);
    root.style.setProperty("--loader-color", color);
    root.style.setProperty("--speed", speed);
    root.style.setProperty("--loader-scale", size / 100);
    $("speed-value").textContent = speed + "×";
    $("size-value").textContent = size + "%";
    if (save) store.set("settings", {
        color, speed, size,
        dark: $("loaders-panel").classList.contains("dark")
    });
}

$("color-input").addEventListener("input", () => apply());
$("speed-input").addEventListener("input", () => apply());
$("size-input").addEventListener("input", () => apply());

document.querySelectorAll("[data-color]").forEach(btn =>
    btn.addEventListener("click", () => {
        $("color-input").value = btn.dataset.color;
        apply();
    }));

$("theme-button").addEventListener("click", () => {
    const dark = $("loaders-panel").classList.toggle("dark");
    $("theme-button").setAttribute("aria-pressed", String(dark));
    $("theme-button").textContent = dark ? "☀️ Light Preview" : "🌙 Dark Preview";
    apply();
});

$("toggle-button").addEventListener("click", () => {
    const paused = document.body.classList.toggle("paused");
    $("toggle-button").setAttribute("aria-pressed", String(paused));
    $("toggle-button").textContent = paused ? "▶ Play All" : "⏸ Pause All";
    $("loader-message").textContent =
        paused ? "All loaders paused." : "All loaders playing.";
});

/* ---------- Copy CSS, in the colour currently picked ---------- */

$("grid").addEventListener("click", async e => {
    const card = e.target.closest("[data-loader]");
    if (!card) return;
    const loader = LOADERS.find(l => l.id === Number(card.dataset.loader));
    const css = loader.css.replaceAll("COLOR", $("color-input").value);
    try {
        await navigator.clipboard.writeText(css);
        $("loader-message").textContent = `✅ ${loader.name} CSS copied.`;
    } catch {
        prompt(`Copy the ${loader.name} CSS:`, css);
    }
});

/* ---------- Init ---------- */

$("color-input").value = saved.color;
$("speed-input").value = saved.speed;
$("size-input").value = saved.size;
if (saved.dark) {
    $("loaders-panel").classList.add("dark");
    $("theme-button").setAttribute("aria-pressed", "true");
    $("theme-button").textContent = "☀️ Light Preview";
}
apply(false);

if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    $("loader-message").textContent =
        "Reduced motion is on, so loaders run slowly. Click a card to copy its CSS.";
}