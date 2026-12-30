const PROJECT_ID = "52";
const $ = (s) => document.querySelector(s);
const store = {
  get(k, f) { try { return JSON.parse(localStorage.getItem(PROJECT_ID + ":" + k)) ?? f; } catch { return f; } },
  set(k, v) { try { localStorage.setItem(PROJECT_ID + ":" + k, JSON.stringify(v)); } catch {} },
};
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const setStatus = (t) => { const el = $("#status"); if (el) el.textContent = t; };

const PRESETS = [
  { name: "Purple Dream", c1: "#7c5cff", c2: "#22d3ee" },
  { name: "Sunset", c1: "#f97316", c2: "#db2777" },
  { name: "Mint", c1: "#34d399", c2: "#22d3ee" },
  { name: "Royal Night", c1: "#1e1b4b", c2: "#7c3aed" },
  { name: "Peach", c1: "#fdba74", c2: "#fda4af" },
  { name: "Ocean", c1: "#0284c7", c2: "#164e63" },
  { name: "Candy", c1: "#ec4899", c2: "#a78bfa" },
  { name: "Gold", c1: "#f59e0b", c2: "#ef4444" },
];
const DEFAULT = { type: "linear", c1: "#7c5cff", c2: "#22d3ee", angle: 135 };
let state = store.get("current", DEFAULT);
if (!state || !["linear", "radial", "conic"].includes(state.type) ||
    !/^#[0-9a-f]{6}$/i.test(state.c1 || "") || !/^#[0-9a-f]{6}$/i.test(state.c2 || "")) state = { ...DEFAULT };

const gradient = () =>
  state.type === "linear" ? `linear-gradient(${state.angle}deg, ${state.c1}, ${state.c2})`
  : state.type === "radial" ? `radial-gradient(circle, ${state.c1}, ${state.c2})`
  : `conic-gradient(from ${state.angle}deg, ${state.c1}, ${state.c2}, ${state.c1})`;

function render() {
  $("#preview").style.background = gradient();
  document.body.style.background = gradient();
  $("#type").value = state.type;
  $("#c1").value = state.c1; $("#c2").value = state.c2;
  $("#angle").value = state.angle;
  $("#angle-v").textContent = state.angle + "°";
  $("#css-out").textContent = `background: ${gradient()};`;
  $("#presets").innerHTML = PRESETS.map((p, i) =>
    `<button class="preset ${p.c1 === state.c1 && p.c2 === state.c2 ? "selected" : ""}" data-preset="${i}"
       style="background:linear-gradient(135deg, ${p.c1}, ${p.c2})">${esc(p.name)}</button>`).join("");
  store.set("current", state);
}

$("#type").addEventListener("change", (e) => { state.type = e.target.value; render(); });
["c1", "c2"].forEach((id) => $("#" + id).addEventListener("input", (e) => { state[id] = e.target.value; render(); }));
$("#angle").addEventListener("input", (e) => { state.angle = Number(e.target.value); render(); });

const randomHex = () => "#" + Math.floor(Math.random() * 0xffffff).toString(16).padStart(6, "0");
function randomize() {
  state.c1 = randomHex(); state.c2 = randomHex();
  state.angle = Math.floor(Math.random() * 361);
  render();
  setStatus(`🎲 ${state.c1} → ${state.c2} at ${state.angle}°`);
}
$("#random-btn").addEventListener("click", randomize);
$("#swap-btn").addEventListener("click", () => { [state.c1, state.c2] = [state.c2, state.c1]; render(); });
$("#copy-btn").addEventListener("click", async () => {
  try { await navigator.clipboard.writeText(`background: ${gradient()};`); setStatus("📋 CSS copied."); }
  catch { setStatus("Copy failed — select the CSS manually."); }
});
$("#presets").addEventListener("click", (e) => {
  const btn = e.target.closest("[data-preset]");
  if (!btn) return;
  const p = PRESETS[Number(btn.dataset.preset)];
  state.c1 = p.c1; state.c2 = p.c2;
  render(); setStatus("🌈 Preset: " + p.name);
});
$("#download-btn").addEventListener("click", () => {
  const canvas = document.createElement("canvas");
  canvas.width = 1920; canvas.height = 1080;
  const ctx = canvas.getContext("2d");
  let g;
  if (state.type === "radial") g = ctx.createRadialGradient(960, 540, 0, 960, 540, 1100);
  else {
    const rad = (state.angle - 90) * Math.PI / 180;
    g = ctx.createLinearGradient(960 - Math.cos(rad) * 960, 540 - Math.sin(rad) * 540,
                                 960 + Math.cos(rad) * 960, 540 + Math.sin(rad) * 540);
  }
  g.addColorStop(0, state.c1); g.addColorStop(1, state.c2);
  ctx.fillStyle = g; ctx.fillRect(0, 0, 1920, 1080);
  const link = document.createElement("a");
  link.download = "52-gradient.png"; link.href = canvas.toDataURL("image/png"); link.click();
  setStatus("⬇️ PNG downloaded (1920×1080).");
});
document.addEventListener("keydown", (e) => {
  if (e.target.matches("input, select, textarea, button")) return;
  if (e.key.toLowerCase() === "r") randomize();
});
render();
