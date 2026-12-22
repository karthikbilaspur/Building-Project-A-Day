const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];

const canvas = $("#canvas");
const ctx = canvas.getContext("2d");

const W = 800;
const H = 600;
const BG = "#ffffff";

let size = 10;
let color = $("#color").value;
let tool = "brush";
let drawing = false;
let last = null;

let strokes = JSON.parse(localStorage.drawStrokes || "[]");
let redoStack = [];
let current = null;

/* ---------- Canvas setup (retina + responsive) ---------- */
function setupCanvas() {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  redraw();
}

function redraw() {
  ctx.fillStyle = BG;
  ctx.fillRect(0, 0, W, H);
  strokes.forEach(drawStroke);
}

function drawStroke(stroke) {
  ctx.strokeStyle = stroke.tool === "eraser" ? BG : stroke.color;
  ctx.fillStyle = ctx.strokeStyle;
  ctx.lineWidth = stroke.size * 2;

  if (stroke.points.length === 1) {
    const [x, y] = stroke.points[0];
    ctx.beginPath();
    ctx.arc(x, y, stroke.size, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  ctx.beginPath();
  stroke.points.forEach(([x, y], i) =>
    i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)
  );
  ctx.stroke();
}

function save() {
  try {
    localStorage.drawStrokes = JSON.stringify(strokes);
  } catch {
    toast("Drawing too large to auto-save");
  }
}

function render() {
  $("#size").textContent = size;
  $("#sizeRange").value = size;
  $("#sSize").textContent = size;
  $("#sStrokes").textContent = strokes.length;
  $("#sTool").textContent = tool === "brush" ? "Brush" : "Eraser";
  $("#brushBtn").classList.toggle("active", tool === "brush");
  $("#eraserBtn").classList.toggle("active", tool === "eraser");
  $("#undoBtn").disabled = !strokes.length;
  $("#redoBtn").disabled = !redoStack.length;
}

function toast(message) {
  const t = $("#toast");
  t.textContent = message;
  t.style.opacity = 1;
  setTimeout(() => (t.style.opacity = 0), 1800);
}

/* ---------- Drawing: one Pointer Events path ---------- */
function pos(e) {
  const rect = canvas.getBoundingClientRect();
  return [
    ((e.clientX - rect.left) / rect.width) * W,
    ((e.clientY - rect.top) / rect.height) * H,
  ];
}

canvas.addEventListener("pointerdown", (e) => {
  canvas.setPointerCapture(e.pointerId);
  drawing = true;
  last = pos(e);
  current = { tool, color, size, points: [last] };
  strokes.push(current);
  redoStack = [];
  drawStroke(current);
  render();
});

canvas.addEventListener("pointermove", (e) => {
  if (!drawing) return;
  const point = pos(e);
  current.points.push(point);

  ctx.strokeStyle = tool === "eraser" ? BG : color;
  ctx.lineWidth = size * 2;
  ctx.beginPath();
  ctx.moveTo(last[0], last[1]);
  ctx.lineTo(point[0], point[1]);
  ctx.stroke();

  last = point;
});

function endStroke() {
  if (!drawing) return;
  drawing = false;
  current = null;
  save();
  render();
}

canvas.addEventListener("pointerup", endStroke);
canvas.addEventListener("pointercancel", endStroke);

/* ---------- Tools ---------- */
function setSize(value) {
  size = Math.max(1, Math.min(50, value));
  render();
}

$("#increase").onclick = () => setSize(size + 5);
$("#decrease").onclick = () => setSize(size - 5);
$("#sizeRange").oninput = (e) => setSize(+e.target.value);
$("#color").oninput = (e) => {
  color = e.target.value;
  tool = "brush";
  render();
};

$("#brushBtn").onclick = () => { tool = "brush"; render(); };
$("#eraserBtn").onclick = () => { tool = "eraser"; render(); };

$("#undoBtn").onclick = () => {
  if (!strokes.length) return;
  redoStack.push(strokes.pop());
  redraw();
  save();
  render();
};

$("#redoBtn").onclick = () => {
  if (!redoStack.length) return;
  strokes.push(redoStack.pop());
  redraw();
  save();
  render();
};

$("#clear").onclick = () => {
  if (!strokes.length) return;
  redoStack = [...strokes].reverse();
  strokes = [];
  redraw();
  save();
  render();
  toast("Cleared, undo to restore");
};

// Download with white background baked in
$("#save").onclick = () => {
  const link = document.createElement("a");
  link.href = canvas.toDataURL("image/png");
  link.download = "drawing.png";
  link.click();
  toast("Saved drawing.png");
};

// Color swatches
const palette = ["#000000", "#ed4956", "#f59e0b", "#22c55e", "#2A86BA", "#8b5cf6", "#ec4899"];

$("#swatches").innerHTML = palette
  .map((c) => `<button class="swatch" data-color="${c}" style="background:${c}" aria-label="Color ${c}"></button>`)
  .join("");

$$(".swatch").forEach((swatch) => {
  swatch.onclick = () => {
    color = swatch.dataset.color;
    $("#color").value = color;
    tool = "brush";
    render();
  };
});

// Keyboard shortcuts
addEventListener("keydown", (e) => {
  if (e.target.matches("input")) return;
  const key = e.key.toLowerCase();

  if ((e.ctrlKey || e.metaKey) && key === "z") {
    e.preventDefault();
    e.shiftKey ? $("#redoBtn").click() : $("#undoBtn").click();
  } else if (key === "b") { tool = "brush"; render(); }
  else if (key === "e") { tool = "eraser"; render(); }
  else if (key === "[") setSize(size - 1);
  else if (key === "]") setSize(size + 1);
});

/* ---------- Theme / layout (same as previous projects) ---------- */
let dark = localStorage.theme === "dark";
document.body.classList.toggle("dark", dark);
$("#themeBtn").textContent = dark ? "☀" : "🌙";

$("#themeBtn").onclick = () => {
  dark = !dark;
  document.body.classList.toggle("dark", dark);
  localStorage.theme = dark ? "dark" : "light";
  $("#themeBtn").textContent = dark ? "☀" : "🌙";
};

$("#fontBtn").onclick = () => document.body.classList.toggle("large");
$("#menuBtn").onclick = () => $("#sidebar").classList.toggle("open");

$$(".acc").forEach((accordion) => {
  accordion.onclick = () => {
    const panel = accordion.nextElementSibling;
    const open = panel.hidden;
    panel.hidden = !open;
    accordion.setAttribute("aria-expanded", open);
  };
});

// Share links
const url = encodeURIComponent(location.href);
const title = encodeURIComponent(document.title);

$("#shareRow").innerHTML = [
  ["Facebook", "https://facebook.com/sharer/sharer.php?u=" + url],
  ["X", "https://twitter.com/intent/tweet?url=" + url + "&text=" + title],
  ["LinkedIn", "https://linkedin.com/sharing/share-offsite/?url=" + url],
  ["WhatsApp", "https://wa.me/?text=" + title + "%20" + url],
]
  .map(
    ([name, href]) =>
      `<a href="${href}" target="_blank" rel="noopener"><button>${name}</button></a>`
  )
  .join("");

// Back to top
onscroll = () => {
  $("#topBtn").style.display = scrollY > 300 ? "block" : "none";
};

$("#topBtn").onclick = () => scrollTo({ top: 0, behavior: "smooth" });

$("#year").textContent = new Date().getFullYear();

setupCanvas();
render();
if (strokes.length) toast("Restored your last drawing");