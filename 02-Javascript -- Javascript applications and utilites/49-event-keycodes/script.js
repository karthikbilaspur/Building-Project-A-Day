const PROJECT_ID = "49";
const $ = (s) => document.querySelector(s);
const store = {
  get(k, f) { try { return JSON.parse(localStorage.getItem(PROJECT_ID + ":" + k)) ?? f; } catch { return f; } },
  set(k, v) { try { localStorage.setItem(PROJECT_ID + ":" + k, JSON.stringify(v)); } catch {} },
};
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const setStatus = (t) => { const el = $("#status"); if (el) el.textContent = t; };

let history = store.get("history", []);
if (!Array.isArray(history)) history = [];
let last = null;

function renderHistory() {
  $("#history").innerHTML = history.length
    ? history.map((h) => `<span class="chip">${esc(h.key)} · ${esc(h.code)}</span>`).join("")
    : `<span class="muted">No keys yet.</span>`;
}

document.addEventListener("keydown", (event) => {
  if (event.key === "Tab") return; // keep navigation usable
  event.preventDefault();
  const location = ["Standard", "Left", "Right", "Numpad"][event.location] || event.location;
  const modifiers = [event.ctrlKey && "Ctrl", event.altKey && "Alt", event.shiftKey && "Shift", event.metaKey && "Meta"]
    .filter(Boolean).join(" + ") || "None";

  last = {
    key: event.key === " " ? "Space" : event.key,
    code: event.code,
    keyCode: event.keyCode,
    which: event.which,
    location,
    modifiers,
    repeat: event.repeat,
  };

  $("#big-key").textContent = last.key;
  $("#cards").innerHTML = Object.entries(last).map(([name, value]) =>
    `<div class="card"><span>${esc(name)}</span><strong>${esc(value)}</strong></div>`).join("");

  if (!event.repeat) {
    history = [last, ...history].slice(0, 20);
    store.set("history", history);
    renderHistory();
  }
  setStatus(`⌨️ ${last.key} · ${last.code} · keyCode ${last.keyCode}`);
});

$("#copy-btn").addEventListener("click", async () => {
  if (!last) return setStatus("Press a key first.");
  try { await navigator.clipboard.writeText(JSON.stringify(last, null, 2)); setStatus("📋 Copied JSON."); }
  catch { setStatus(JSON.stringify(last)); }
});
$("#clear-btn").addEventListener("click", () => { history = []; store.set("history", []); renderHistory(); setStatus("History cleared."); });
renderHistory();
