const PROJECT_ID = "46";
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

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/* ---------------- Themes & presets ---------------- */

const THEMES = {
  purple: ["#7c5cff", "#2a2f4a"],
  ocean:  ["#0284c7", "#164e63"],
  sunset: ["#f97316", "#7f1d1d"],
  mint:   ["#10b981", "#134e4a"],
  mono:   ["#f8fafc", "#334155"],
};

const PRESETS = Object.entries(THEMES)
  .map(([name, [fill, track]]) => ({ name, fill, track }))
  .concat([
    { name: "candy", fill: "#ec4899", track: "#500724" },
    { name: "gold",  fill: "#f59e0b", track: "#451a03" },
    { name: "lime",  fill: "#84cc16", track: "#1a2e05" },
  ]);

const DEFAULT = {
  value: 50, min: 0, max: 100, step: 1, unit: "%",
  fill: "#7c5cff", track: "#2a2f4a", theme: "purple",
  shape: "50%", trackH: 10, thumbS: 28,
  bubble: true, ticks: true,
};

/* ---------------- State (validated) ---------------- */

function valid(s) {
  return (
    s && typeof s === "object" &&
    isFinite(s.value) && isFinite(s.min) && isFinite(s.max) &&
    s.max > s.min &&
    /^#[0-9a-f]{6}$/i.test(s.fill || "") &&
    /^#[0-9a-f]{6}$/i.test(s.track || "")
  );
}

let state = store.get("current", DEFAULT);
if (!valid(state)) state = { ...DEFAULT };

let history = store.get("history", []);
if (!Array.isArray(history)) history = [];
history = history.filter(valid);

const pct = () =>
  ((state.value - state.min) / (state.max - state.min)) * 100;

/* ---------------- Contrast check ---------------- */

function luminance(hex) {
  const c = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}

function contrast(a, b) {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return ((x + 0.05) / (y + 0.05)).toFixed(2);
}

/* ---------------- CSS generator ---------------- */

function cssText() {
  return `input[type="range"] {
  -webkit-appearance: none;
  appearance: none;
  width: 100%;
  height: ${state.trackH}px;
  border-radius: 999px;
  background: linear-gradient(to right, ${state.fill} ${pct().toFixed(1)}%, ${state.track} ${pct().toFixed(1)}%);
}
input[type="range"]::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: ${state.thumbS}px;
  height: ${state.thumbS}px;
  border-radius: ${state.shape};
  background: #fff;
  border: 4px solid ${state.fill};
  cursor: grab;
}
input[type="range"]::-moz-range-thumb {
  width: ${state.thumbS}px;
  height: ${state.thumbS}px;
  border-radius: ${state.shape};
  background: #fff;
  border: 4px solid ${state.fill};
}`;
}

function setStatus(text) {
  $("#status").textContent = text;
}

/* ---------------- Render ---------------- */

function render(save = false) {
  state.value = clamp(state.value, state.min, state.max);

  const root = document.documentElement.style;
  root.setProperty("--fill", state.fill);
  root.setProperty("--track", state.track);
  root.setProperty("--th", state.trackH + "px");
  root.setProperty("--ts", state.thumbS + "px");
  root.setProperty("--shape", state.shape);
  root.setProperty("--pct", pct() + "%");

  Object.assign($("#main"), {
    min: state.min, max: state.max, step: state.step, value: state.value,
  });

  $("#big-value").textContent = state.value + state.unit;
  $("#big-code").textContent = `--value: ${pct().toFixed(1)}%`;

  $("#bubble").textContent = state.value + state.unit;
  $("#bubble").style.display = state.bubble ? "block" : "none";

  $("#ticks").style.display = state.ticks ? "flex" : "none";
  $("#ticks").innerHTML = Array.from({ length: 6 }, (_, i) =>
    `<span>${Math.round(state.min + (state.max - state.min) * i / 5)}${esc(state.unit)}</span>`
  ).join("");

  $("#min").value = state.min;
  $("#max").value = state.max;
  $("#step").value = state.step;
  $("#unit").value = state.unit;

  $("#theme").value = state.theme;
  $("#fill").value = state.fill;
  $("#track").value = state.track;
  $("#fill-code").textContent = state.fill;
  $("#track-code").textContent = state.track;
  $("#shape").value = state.shape;

  $("#track-h").value = state.trackH;
  $("#thumb-s").value = state.thumbS;
  $("#th-v").textContent = state.trackH + "px";
  $("#ts-v").textContent = state.thumbS + "px";

  $("#show-bubble").checked = state.bubble;
  $("#show-ticks").checked = state.ticks;

  $("#css-out").textContent = cssText();

  const cr = contrast(state.fill, "#ffffff");
  $("#contrast").textContent =
    `Contrast fill vs white text: ${cr}:1 ` +
    (cr >= 4.5 ? "✅ readable"
      : cr >= 3 ? "⚠️ large text only"
      : "⚠️ low — bubble text may be hard to read");

  renderPresets();
  store.set("current", state);

  if (save) {
    const key = JSON.stringify(state);
    history = [{ ...state }, ...history.filter((h) => JSON.stringify(h) !== key)].slice(0, 14);
    store.set("history", history);
    renderHistory();
  }
}

function renderPresets() {
  $("#presets").innerHTML = PRESETS.map((preset, index) => `
    <button class="preset ${preset.fill === state.fill && preset.track === state.track ? "selected" : ""}"
            data-preset="${index}"
            style="background:linear-gradient(90deg, ${preset.fill} 60%, ${preset.track} 60%)">
      ${esc(preset.name)}
      <span>${preset.fill} → ${preset.track}</span>
    </button>`).join("");
}

function renderHistory() {
  $("#history").innerHTML = history.length
    ? history.map((item, index) => `
        <button class="history-item" data-history="${index}"
                title="${item.fill}"
                aria-label="Apply style ${item.fill}"
                style="background:linear-gradient(90deg, ${item.fill} 60%, ${item.track} 60%)"></button>`).join("")
    : `<span class="empty">No recent styles yet.</span>`;
}

/* ---------------- Palette ---------------- */

function hslToHex(h, s, l) {
  s /= 100; l /= 100;
  const k = (n) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  const toHex = (x) => Math.round(x * 255).toString(16).padStart(2, "0");
  return `#${toHex(f(0))}${toHex(f(8))}${toHex(f(4))}`;
}

function generatePalette() {
  const baseHue = Math.floor(Math.random() * 360);
  $("#palette").innerHTML = [0, 40, 90, 180, 270].map((offset, index) => {
    const hex = hslToHex((baseHue + offset) % 360, 75, 42 + index * 9);
    return `
      <div class="swatch" data-swatch="${hex}" style="background:${hex}">
        <span>${hex}</span>
        <button class="copy" data-copy="${hex}" aria-label="Copy ${hex}">📋 copy</button>
      </div>`;
  }).join("");
}

/* ---------------- Main slider & designer ---------------- */
/* Live "input" only renders. History saves on "change" — no spam. */

$("#main").addEventListener("input", (event) => {
  state.value = Number(event.target.value);
  render();
});
$("#main").addEventListener("change", () => render(true));

["fill", "track"].forEach((id) => {
  $("#" + id).addEventListener("input", (event) => {
    state[id] = event.target.value;
    render();
  });
  $("#" + id).addEventListener("change", () => render(true));
});

[["track-h", "trackH"], ["thumb-s", "thumbS"]].forEach(([id, key]) => {
  $("#" + id).addEventListener("input", (event) => {
    state[key] = Number(event.target.value);
    render();
  });
  $("#" + id).addEventListener("change", () => render(true));
});

$("#theme").addEventListener("change", (event) => {
  state.theme = event.target.value;
  [state.fill, state.track] = THEMES[state.theme];
  render(true);
  setStatus("🎨 Theme applied: " + state.theme);
});

$("#shape").addEventListener("change", (event) => {
  state.shape = event.target.value;
  render(true);
});

$("#show-bubble").addEventListener("change", (event) => {
  state.bubble = event.target.checked;
  render();
});

$("#show-ticks").addEventListener("change", (event) => {
  state.ticks = event.target.checked;
  render();
});

["min", "max", "step"].forEach((id) =>
  $("#" + id).addEventListener("change", (event) => {
    const value = Number(event.target.value);
    if (!isFinite(value)) return render();
    state[id] = id === "step" ? Math.max(0.1, value) : value;
    if (state.max <= state.min) state.max = state.min + 10;
    render(true);
  })
);

$("#unit").addEventListener("change", (event) => {
  state.unit = event.target.value.slice(0, 4);
  render();
});

/* ---------------- Presets & palette actions ---------------- */

$("#presets").addEventListener("click", (event) => {
  const button = event.target.closest("[data-preset]");
  if (!button) return;
  const preset = PRESETS[Number(button.dataset.preset)];
  state.fill = preset.fill;
  state.track = preset.track;
  render(true);
  setStatus("🌈 Preset applied: " + preset.name);
});

$("#palette-btn").addEventListener("click", generatePalette);

$("#palette").addEventListener("click", async (event) => {
  const copyBtn = event.target.closest("[data-copy]");
  if (copyBtn) {
    try {
      await navigator.clipboard.writeText(copyBtn.dataset.copy);
      setStatus("📋 Copied " + copyBtn.dataset.copy);
    } catch {
      setStatus(copyBtn.dataset.copy);
    }
    return;
  }
  const swatch = event.target.closest("[data-swatch]");
  if (swatch) {
    state.fill = swatch.dataset.swatch;
    render(true);
    setStatus("🧩 Fill color: " + state.fill);
  }
});

/* ---------------- Actions ---------------- */

function randomize() {
  state.value = Math.round(state.min + Math.random() * (state.max - state.min));
  state.fill = hslToHex(Math.floor(Math.random() * 360), 85, 60);
  render(true);
  setStatus(`🎲 Random: ${state.value}${state.unit} · ${state.fill}`);
}

$("#random-btn").addEventListener("click", randomize);

$("#reset-btn").addEventListener("click", () => {
  state = { ...DEFAULT };
  render(true);
  setStatus("↺ Reset to defaults.");
});

$("#copy-css").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(cssText());
    setStatus("📋 CSS copied.");
  } catch {
    setStatus("Copy failed — select the CSS block manually.");
  }
});

$("#history").addEventListener("click", (event) => {
  const item = event.target.closest("[data-history]");
  if (!item) return;
  state = { ...history[Number(item.dataset.history)] };
  render();
  setStatus("🕘 Style re-applied.");
});

$("#clear-history").addEventListener("click", () => {
  history = [];
  store.set("history", []);
  renderHistory();
  setStatus("History cleared.");
});

/* ---------------- Dual range ---------------- */

function updateDual() {
  let min = Number($("#dual-min").value);
  let max = Number($("#dual-max").value);

  if (min > max - 50) {
    if (document.activeElement.id === "dual-min") min = max - 50;
    else max = min + 50;
    $("#dual-min").value = min;
    $("#dual-max").value = max;
  }

  $("#dual-min-v").textContent = min;
  $("#dual-max-v").textContent = max;

  const fill = $("#dual-fill");
  fill.style.left = min / 10 + "%";
  fill.style.width = (max - min) / 10 + "%";
}

["dual-min", "dual-max"].forEach((id) =>
  $("#" + id).addEventListener("input", updateDual)
);

/* ---------------- Real uses: volume / brightness / zoom ---------------- */

function miniSlider(id, outputId, onChange) {
  const el = $("#" + id);
  const update = () => {
    el.style.setProperty(
      "--pct",
      ((el.value - el.min) / (el.max - el.min)) * 100 + "%"
    );
    $("#" + outputId).textContent = el.value + "%";
    onChange(Number(el.value));
  };
  el.addEventListener("input", update);
  update();
}

miniSlider("vol", "vol-v", () => {});
miniSlider("bri", "bri-v", (v) => {
  $("#demo").style.filter = `brightness(${v}%)`;
});
miniSlider("zoom", "zoom-v", (v) => {
  $("#demo").style.fontSize = (1.6 * v / 100) + "rem";
});

/* ---------------- Keyboard ---------------- */

document.addEventListener("keydown", (event) => {
  if (event.target.matches("input, select, textarea, button")) return;
  if (event.key.toLowerCase() === "r") randomize();
});

/* ---------------- Init ---------------- */

generatePalette();
updateDual();
render();
renderHistory();