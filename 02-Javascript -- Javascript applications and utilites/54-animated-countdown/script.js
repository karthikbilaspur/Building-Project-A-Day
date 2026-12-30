const PROJECT_ID = "54";
const $ = (s) => document.querySelector(s);
const store = {
  get(k, f) { try { return JSON.parse(localStorage.getItem(PROJECT_ID + ":" + k)) ?? f; } catch { return f; } },
  set(k, v) { try { localStorage.setItem(PROJECT_ID + ":" + k, JSON.stringify(v)); } catch {} },
};
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const setStatus = (t) => { const el = $("#status"); if (el) el.textContent = t; };

const CIRCUMFERENCE = 2 * Math.PI * 88;
let timer = null;
let remaining = 3;
let total = 3;
let paused = false;

function show(value) {
  const el = $("#count");
  el.textContent = value;
  el.classList.remove("pop");
  void el.offsetWidth; // restart animation
  el.classList.add("pop");
  $("#ring").style.strokeDashoffset =
    CIRCUMFERENCE * (1 - Math.max(0, remaining) / total);
}

function finish() {
  clearInterval(timer);
  timer = null;
  remaining = 0;
  show($("#message").value.trim() || "GO!");
  $("#start-btn").disabled = false;
  $("#pause-btn").disabled = true;
  setStatus("🎉 Countdown finished!");
}

function tick() {
  remaining--;
  if (remaining <= 0) return finish();
  show(remaining);
}

function start() {
  total = Math.min(60, Math.max(1, Number($("#seconds").value) || 3));
  remaining = total;
  paused = false;
  clearInterval(timer);
  show(remaining);
  timer = setInterval(tick, Number($("#speed").value));
  $("#start-btn").disabled = true;
  $("#pause-btn").disabled = false;
  $("#pause-btn").textContent = "⏸ Pause";
  setStatus(`⏳ Counting down from ${total}…`);
}

function togglePause() {
  if (!timer && !paused) return;
  if (paused) {
    timer = setInterval(tick, Number($("#speed").value));
    paused = false;
    $("#pause-btn").textContent = "⏸ Pause";
    setStatus("▶ Resumed.");
  } else {
    clearInterval(timer);
    timer = null;
    paused = true;
    $("#pause-btn").textContent = "▶ Resume";
    setStatus("⏸ Paused at " + remaining + ".");
  }
}

function reset() {
  clearInterval(timer);
  timer = null;
  paused = false;
  total = remaining = Math.min(60, Math.max(1, Number($("#seconds").value) || 3));
  show(remaining);
  $("#start-btn").disabled = false;
  $("#pause-btn").disabled = true;
  setStatus("↺ Reset.");
}

$("#start-btn").addEventListener("click", start);
$("#pause-btn").addEventListener("click", togglePause);
$("#reset-btn").addEventListener("click", reset);
$("#seconds").addEventListener("change", reset);

document.addEventListener("keydown", (event) => {
  if (event.target.matches("input, select, textarea, button")) return;
  if (event.key === " ") {
    event.preventDefault();
    (timer || paused) ? togglePause() : start();
  }
});

reset();
