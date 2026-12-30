const PROJECT_ID = "48";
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
    try {
      localStorage.setItem(PROJECT_ID + ":" + key, JSON.stringify(value));
    } catch { /* canvas too large for localStorage — drawing still works */ }
  },
};

/* ---------------- State (validated) ---------------- */

const DEFAULT = { tool: "brush", color: "#7c5cff", size: 6, opacity: 100, bg: "#ffffff" };
const TOOLS = ["brush", "eraser", "line", "rect", "circle", "fill"];

let state = store.get("settings", DEFAULT);
if (!state || !TOOLS.includes(state.tool) ||
    !/^#[0-9a-f]{6}$/i.test(state.color || "") ||
    !/^#[0-9a-f]{6}$/i.test(state.bg || "")) {
  state = { ...DEFAULT };
}

const canvas = $("#canvas");
const ctx = canvas.getContext("2d");
let drawing = false;
let start = null;
let snapshot = null;
let undoStack = [];
let redoStack = [];

const setStatus = (t) => { $("#status").textContent = t; };

/* ---------------- Canvas helpers ---------------- */

function fillBackground() {
  ctx.save();
  ctx.globalAlpha = 1;
  ctx.fillStyle = state.bg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.restore();
}

function pushHistory() {
  undoStack.push(canvas.toDataURL());
  if (undoStack.length > 30) undoStack.shift();
  redoStack = [];
  updateButtons();
}

function restore(dataUrl) {
  const img = new Image();
  img.onload = () => {
    ctx.globalAlpha = 1;
    ctx.drawImage(img, 0, 0);
    store.set("drawing", dataUrl);
  };
  img.src = dataUrl;
}

function updateButtons() {
  $("#undo-btn").disabled = !undoStack.length;
  $("#redo-btn").disabled = !redoStack.length;
}

function position(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * canvas.width / rect.width,
    y: (event.clientY - rect.top) * canvas.height / rect.height,
  };
}

function applyStyle() {
  ctx.strokeStyle = state.tool === "eraser" ? state.bg : state.color;
  ctx.fillStyle = state.color;
  ctx.lineWidth = state.size;
  ctx.globalAlpha = state.opacity / 100;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
}

/* ---------------- Drawing ---------------- */

canvas.addEventListener("pointerdown", (event) => {
  event.preventDefault();
  canvas.setPointerCapture(event.pointerId);
  pushHistory();
  drawing = true;
  start = position(event);
  snapshot = ctx.getImageData(0, 0, canvas.width, canvas.height);
  applyStyle();

  if (state.tool === "fill") {
    ctx.globalAlpha = state.opacity / 100;
    ctx.fillStyle = state.color;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    drawing = false;
    store.set("drawing", canvas.toDataURL());
    setStatus("🪣 Canvas filled with " + state.color);
    return;
  }

  ctx.beginPath();
  ctx.moveTo(start.x, start.y);
  ctx.lineTo(start.x + 0.1, start.y + 0.1);   // single dot on click
  ctx.stroke();
});

canvas.addEventListener("pointermove", (event) => {
  if (!drawing) return;
  const pos = position(event);
  applyStyle();

  if (state.tool === "brush" || state.tool === "eraser") {
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
    return;
  }

  /* Shapes preview from snapshot, so they don't smear */
  ctx.putImageData(snapshot, 0, 0);
  ctx.beginPath();
  if (state.tool === "line") {
    ctx.moveTo(start.x, start.y);
    ctx.lineTo(pos.x, pos.y);
  } else if (state.tool === "rect") {
    ctx.rect(start.x, start.y, pos.x - start.x, pos.y - start.y);
  } else if (state.tool === "circle") {
    const radius = Math.hypot(pos.x - start.x, pos.y - start.y);
    ctx.arc(start.x, start.y, radius, 0, Math.PI * 2);
  }
  ctx.stroke();
});

function stopDrawing() {
  if (!drawing) return;
  drawing = false;
  ctx.globalAlpha = 1;
  store.set("drawing", canvas.toDataURL());
}
canvas.addEventListener("pointerup", stopDrawing);
canvas.addEventListener("pointercancel", stopDrawing);

/* ---------------- Tools & controls ---------------- */

function setTool(tool) {
  state.tool = tool;
  document.querySelectorAll(".tool").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.tool === tool);
    btn.classList.toggle("secondary", btn.dataset.tool !== tool);
  });
  store.set("settings", state);
  setStatus("Tool: " + tool);
}

document.querySelectorAll(".tool").forEach((btn) =>
  btn.addEventListener("click", () => setTool(btn.dataset.tool))
);

$("#color").addEventListener("input", (e) => { state.color = e.target.value; });
$("#color").addEventListener("change", () => store.set("settings", state));

$("#size").addEventListener("input", (e) => {
  state.size = Number(e.target.value);
  $("#size-v").textContent = state.size + "px";
});
$("#size").addEventListener("change", () => store.set("settings", state));

$("#opacity").addEventListener("input", (e) => {
  state.opacity = Number(e.target.value);
  $("#opacity-v").textContent = state.opacity + "%";
});
$("#opacity").addEventListener("change", () => store.set("settings", state));

$("#bg").addEventListener("change", (e) => {
  pushHistory();
  state.bg = e.target.value;
  fillBackground();
  store.set("settings", state);
  store.set("drawing", canvas.toDataURL());
  setStatus("Background changed — canvas cleared to " + state.bg);
});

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
  const base = Math.floor(Math.random() * 360);
  $("#palette").innerHTML = [0, 40, 90, 140, 180, 230, 270, 320].map((offset, i) => {
    const hex = hslToHex((base + offset) % 360, 80, 45 + (i % 3) * 10);
    return `<button class="swatch" data-swatch="${hex}" title="${hex}"
              aria-label="Use color ${hex}" style="background:${hex}"></button>`;
  }).join("");
}

$("#palette-btn").addEventListener("click", generatePalette);
$("#palette").addEventListener("click", (event) => {
  const swatch = event.target.closest("[data-swatch]");
  if (!swatch) return;
  state.color = swatch.dataset.swatch;
  $("#color").value = state.color;
  if (state.tool === "eraser") setTool("brush");
  store.set("settings", state);
  setStatus("🧩 Color: " + state.color);
});

/* ---------------- Actions ---------------- */

function undo() {
  if (!undoStack.length) return;
  redoStack.push(canvas.toDataURL());
  restore(undoStack.pop());
  updateButtons();
  setStatus("↩️ Undo");
}

function redo() {
  if (!redoStack.length) return;
  undoStack.push(canvas.toDataURL());
  restore(redoStack.pop());
  updateButtons();
  setStatus("↪️ Redo");
}

$("#undo-btn").addEventListener("click", undo);
$("#redo-btn").addEventListener("click", redo);

$("#clear-btn").addEventListener("click", () => {
  pushHistory();
  fillBackground();
  store.set("drawing", canvas.toDataURL());
  setStatus("🗑️ Canvas cleared. Undo brings it back.");
});

$("#download-btn").addEventListener("click", () => {
  const link = document.createElement("a");
  link.download = "48-drawing-app.png";
  link.href = canvas.toDataURL("image/png");
  link.click();
  setStatus("⬇️ PNG downloaded.");
});

document.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  if ((event.ctrlKey || event.metaKey) && key === "z") {
    event.preventDefault();
    event.shiftKey ? redo() : undo();
    return;
  }
  if (event.target.matches("input, select, textarea, button")) return;
  if (key === "b") setTool("brush");
  if (key === "e") setTool("eraser");
});

/* ---------------- Init ---------------- */

$("#color").value = state.color;
$("#bg").value = state.bg;
$("#size").value = state.size;
$("#size-v").textContent = state.size + "px";
$("#opacity").value = state.opacity;
$("#opacity-v").textContent = state.opacity + "%";

fillBackground();
const saved = store.get("drawing", null);
if (typeof saved === "string" && saved.startsWith("data:image")) restore(saved);

setTool(state.tool);
generatePalette();
updateButtons();
