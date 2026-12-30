const PROJECT_ID = "45";
const $ = (selector) => document.querySelector(selector);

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

/* ---------------- Color helpers ---------------- */

const randomHex = () =>
  "#" + Math.floor(Math.random() * 0xffffff).toString(16).padStart(6, "0");

function hexToRgb(hex) {
  const value = parseInt(hex.slice(1), 16);
  return { r: value >> 16, g: (value >> 8) & 255, b: value & 255 };
}

function hslToHex(h, s, l) {
  s /= 100; l /= 100;
  const k = (n) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  const toHex = (x) => Math.round(x * 255).toString(16).padStart(2, "0");
  return `#${toHex(f(0))}${toHex(f(8))}${toHex(f(4))}`;
}

function hexToHsl(hex) {
  let { r, g, b } = hexToRgb(hex);
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0;
  const l = (max + min) / 2;
  const d = max - min;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  if (d !== 0) {
    if (max === r) h = 60 * (((g - b) / d) % 6);
    else if (max === g) h = 60 * ((b - r) / d + 2);
    else h = 60 * ((r - g) / d + 4);
  }
  return {
    h: Math.round((h + 360) % 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

/* ---------------- Presets ---------------- */

const PRESETS = [
  { name: "Purple Dream", mode: "solid",    colors: ["#7c5cff"] },
  { name: "Ocean Blue",   mode: "solid",    colors: ["#0284c7"] },
  { name: "Sunset Glow",  mode: "gradient", colors: ["#f97316", "#db2777"] },
  { name: "Mint Fresh",   mode: "gradient", colors: ["#34d399", "#22d3ee"] },
  { name: "Royal Night",  mode: "gradient", colors: ["#1e1b4b", "#7c3aed"] },
  { name: "Peach Sorbet", mode: "gradient", colors: ["#fdba74", "#fda4af"] },
  { name: "Forest Walk",  mode: "solid",    colors: ["#166534"] },
  { name: "Rose Pink",    mode: "solid",    colors: ["#ec4899"] },
  { name: "Golden Hour",  mode: "animated", colors: ["#f59e0b", "#ef4444", "#8b5cf6"] },
  { name: "Aurora",       mode: "animated", colors: ["#22c55e", "#06b6d4", "#6366f1"] },
  { name: "Candy Mesh",   mode: "mesh",     colors: ["#f472b6", "#a78bfa", "#38bdf8"] },
  { name: "Midnight",     mode: "solid",    colors: ["#0f172a"] },
];

/* ---------------- State ---------------- */

let current = store.get("current", {
  name: "Purple Dream", mode: "solid", colors: ["#7c5cff"], angle: 135,
});
let history = store.get("history", []);
let autoTimer = null;

function backgroundCss({ mode, colors, angle }) {
  if (mode === "solid") return colors[0];
  if (mode === "gradient") return `linear-gradient(${angle}deg, ${colors[0]}, ${colors[1]})`;
  if (mode === "animated") return `linear-gradient(${angle}deg, ${colors.join(", ")})`;
  /* mesh */
  return [
    `radial-gradient(circle at 15% 20%, ${colors[0]} 0, transparent 45%)`,
    `radial-gradient(circle at 85% 15%, ${colors[1] || colors[0]} 0, transparent 45%)`,
    `radial-gradient(circle at 50% 90%, ${colors[2] || colors[0]} 0, transparent 50%)`,
    colors[0],
  ].join(", ");
}

function cssCode() {
  return `background: ${backgroundCss(current)};`;
}

function setStatus(text) {
  $("#status").textContent = text;
}

/* ---------------- Apply background ---------------- */

function applyBackground(next, { saveHistory = true } = {}) {
  current = { angle: 135, ...next };
  document.body.style.background = backgroundCss(current);
  document.body.classList.toggle("animated", current.mode === "animated");

  $("#current-name").textContent = current.name;
  $("#current-code").textContent =
    current.mode === "solid" ? current.colors[0] : cssCode();

  $("#mode-select").value = current.mode;
  $("#color-one").value = current.colors[0];
  $("#color-two").value = current.colors[1] || current.colors[0];
  $("#color-one-code").textContent = current.colors[0];
  $("#color-two-code").textContent = current.colors[1] || current.colors[0];
  $("#angle").value = current.angle;
  $("#angle-value").textContent = current.angle + "°";

  syncSliders(current.colors[0]);
  renderPresets();

  if (saveHistory) {
    const key = JSON.stringify(current);
    history = [current, ...history.filter((item) => JSON.stringify(item) !== key)].slice(0, 14);
    store.set("history", history);
    renderHistory();
  }
  store.set("current", current);
}

/* ---------------- Presets & history ---------------- */

function renderPresets() {
  $("#preset-list").innerHTML = PRESETS.map((preset, index) => `
    <button class="preset ${preset.name === current.name ? "selected" : ""}"
            data-preset="${index}"
            style="background:${backgroundCss({ angle: 135, ...preset })}">
      ${esc(preset.name)}
      <span>${esc(preset.mode)} · ${preset.colors.join(" → ")}</span>
    </button>`).join("");
}

function renderHistory() {
  $("#history").innerHTML = history.length
    ? history.map((item, index) => `
        <button class="history-item" data-history="${index}"
                title="${esc(item.name)}"
                aria-label="Apply ${esc(item.name)}"
                style="background:${backgroundCss(item)}"></button>`).join("")
    : `<span class="empty">No recent colors yet.</span>`;
}

/* ---------------- HSL sliders ---------------- */

function syncSliders(hex) {
  const { h, s, l } = hexToHsl(hex);
  $("#hue").value = h;
  $("#saturation").value = s;
  $("#lightness").value = l;
  $("#hue-value").textContent = h;
  $("#sat-value").textContent = s + "%";
  $("#light-value").textContent = l + "%";

  const { r, g, b } = hexToRgb(hex);
  $("#hsl-info").textContent =
    `${hex} · RGB(${r}, ${g}, ${b}) · HSL(${h}, ${s}%, ${l}%)`;
}

function applyFromSliders() {
  const h = Number($("#hue").value);
  const s = Number($("#saturation").value);
  const l = Number($("#lightness").value);
  const hex = hslToHex(h, s, l);

  $("#hue-value").textContent = h;
  $("#sat-value").textContent = s + "%";
  $("#light-value").textContent = l + "%";

  applyBackground(
    { name: "Custom HSL Color", mode: "solid", colors: [hex], angle: current.angle },
    { saveHistory: false }
  );
}

["hue", "saturation", "lightness"].forEach((id) =>
  $("#" + id).addEventListener("input", applyFromSliders)
);
["hue", "saturation", "lightness"].forEach((id) =>
  $("#" + id).addEventListener("change", () => applyBackground(current))
);

/* ---------------- Palette ---------------- */

function generatePalette() {
  const baseHue = Math.floor(Math.random() * 360);
  const offsets = [0, 40, 90, 180, 270];
  const colors = offsets.map((offset, index) =>
    hslToHex((baseHue + offset) % 360, 75, 42 + index * 9)
  );

  $("#palette").innerHTML = colors.map((hex) => `
    <button class="swatch" data-swatch="${hex}" style="background:${hex}">
      ${hex}
      <small>Click to apply</small>
    </button>`).join("");
}

/* ---------------- Actions ---------------- */

function applyRandom() {
  const hex = randomHex();
  applyBackground({ name: "Random Color", mode: "solid", colors: [hex], angle: current.angle });
  setStatus(`🎲 Random color applied: ${hex}`);
}

function applyRandomGradient() {
  const mode = $("#mode-select").value === "solid" ? "gradient" : $("#mode-select").value;
  const colors = mode === "gradient"
    ? [randomHex(), randomHex()]
    : [randomHex(), randomHex(), randomHex()];
  applyBackground({
    name: "Random " + mode[0].toUpperCase() + mode.slice(1),
    mode,
    colors,
    angle: Number($("#angle").value),
  });
  setStatus(`🔀 Random ${mode} applied: ${colors.join(" → ")}`);
}

function stopAuto() {
  clearInterval(autoTimer);
  autoTimer = null;
  $("#auto-btn").textContent = "▶️ Auto Change";
  $("#auto-btn").classList.remove("active");
}

$("#random-btn").addEventListener("click", applyRandom);
$("#random-gradient").addEventListener("click", applyRandomGradient);

$("#apply-custom").addEventListener("click", () => {
  const mode = $("#mode-select").value;
  const one = $("#color-one").value;
  const two = $("#color-two").value;
  const colors = mode === "solid" ? [one]
    : mode === "gradient" ? [one, two]
    : [one, two, hslToHex((hexToHsl(one).h + 120) % 360, 85, 60)];

  applyBackground({
    name: "Custom " + mode[0].toUpperCase() + mode.slice(1),
    mode,
    colors,
    angle: Number($("#angle").value),
  });
  setStatus(`🎨 Custom ${mode} background applied.`);
});

$("#mode-select").addEventListener("change", () => $("#apply-custom").click());

["color-one", "color-two"].forEach((id) =>
  $("#" + id).addEventListener("input", (event) => {
    $("#" + id + "-code").textContent = event.target.value;
    $("#apply-custom").click();
  })
);

$("#angle").addEventListener("input", (event) => {
  $("#angle-value").textContent = event.target.value + "°";
  if (current.mode !== "solid") {
    applyBackground({ ...current, angle: Number(event.target.value) }, { saveHistory: false });
  }
});

$("#swap-btn").addEventListener("click", () => {
  const one = $("#color-one").value;
  $("#color-one").value = $("#color-two").value;
  $("#color-two").value = one;
  $("#apply-custom").click();
  setStatus("⇄ Colors swapped.");
});

$("#copy-btn").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(cssCode());
    setStatus("📋 Copied: " + cssCode());
  } catch {
    setStatus("Copy failed. CSS code: " + cssCode());
  }
});

$("#auto-btn").addEventListener("click", () => {
  if (autoTimer) {
    stopAuto();
    setStatus("Auto change stopped.");
    return;
  }
  $("#auto-btn").textContent = "⏹️ Stop Auto";
  $("#auto-btn").classList.add("active");
  setStatus("▶️ Auto change on — new random gradient every 3 seconds.");
  applyRandomGradient();
  autoTimer = setInterval(applyRandomGradient, 3000);
});

$("#preset-list").addEventListener("click", (event) => {
  const button = event.target.closest("[data-preset]");
  if (!button) return;
  const preset = PRESETS[Number(button.dataset.preset)];
  applyBackground({ ...preset, angle: 135 });
  setStatus(`🌈 Preset applied: ${preset.name}`);
});

$("#palette-btn").addEventListener("click", generatePalette);

$("#palette").addEventListener("click", (event) => {
  const swatch = event.target.closest("[data-swatch]");
  if (!swatch) return;
  applyBackground({
    name: "Palette Color", mode: "solid",
    colors: [swatch.dataset.swatch], angle: current.angle,
  });
  setStatus(`🧩 Palette color applied: ${swatch.dataset.swatch}`);
});

$("#history").addEventListener("click", (event) => {
  const item = event.target.closest("[data-history]");
  if (!item) return;
  applyBackground(history[Number(item.dataset.history)]);
  setStatus("🕘 Recent background re-applied.");
});

$("#clear-history").addEventListener("click", () => {
  history = [];
  store.set("history", []);
  renderHistory();
  setStatus("Recent colors cleared.");
});

document.addEventListener("keydown", (event) => {
  if (event.target.matches("input, select, textarea")) return;
  if (event.key === " ") {
    event.preventDefault();
    applyRandom();
  } else if (event.key.toLowerCase() === "g") {
    applyRandomGradient();
  }
});

/* ---------------- Init ---------------- */

generatePalette();
applyBackground(current, { saveHistory: false });
renderHistory();