const PROJECT_ID = "51";
const $ = (s) => document.querySelector(s);
const store = {
  get(k, f) { try { return JSON.parse(localStorage.getItem(PROJECT_ID + ":" + k)) ?? f; } catch { return f; } },
  set(k, v) { try { localStorage.setItem(PROJECT_ID + ":" + k, JSON.stringify(v)); } catch {} },
};
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const setStatus = (t) => { const el = $("#status"); if (el) el.textContent = t; };

const KEYS = ["C", "⌫", "%", "÷", "7", "8", "9", "×", "4", "5", "6", "-", "1", "2", "3", "+", "±", "0", ".", "="];
let expression = "";
let history = store.get("history", []);
if (!Array.isArray(history)) history = [];

$("#keys").innerHTML = KEYS.map((k) =>
  `<button class="key ${"÷×-+%".includes(k) ? "op" : ""} ${k === "=" ? "equals" : ""}" data-key="${k}">${k}</button>`).join("");

function render() {
  $("#display").textContent = expression || "0";
}
function renderHistory() {
  $("#history").innerHTML = history.length
    ? history.map((h, i) => `<div class="hist" data-hist="${i}">${esc(h.expr)} = <strong>${esc(h.result)}</strong></div>`).join("")
    : `<p class="muted">No calculations yet.</p>`;
}

/* Safe evaluation: only digits and operators reach Function */
function evaluate(expr) {
  const clean = expr.replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-");
  if (!/^[0-9+\-*/.()% ]+$/.test(clean)) throw new Error("Invalid");
  const value = Function('"use strict"; return (' + clean + ")")();
  if (!isFinite(value)) throw new Error("Invalid");
  return Math.round(value * 1e10) / 1e10;
}

function press(key) {
  if (key === "C") { expression = ""; $("#expr").innerHTML = "&nbsp;"; }
  else if (key === "⌫") expression = expression.slice(0, -1);
  else if (key === "±") expression = expression.startsWith("-") ? expression.slice(1) : "-" + expression;
  else if (key === "=") {
    if (!expression) return;
    try {
      const result = String(evaluate(expression));
      $("#expr").textContent = expression + " =";
      history = [{ expr: expression, result }, ...history].slice(0, 12);
      store.set("history", history);
      renderHistory();
      expression = result;
      setStatus("🧮 " + $("#expr").textContent + " " + result);
    } catch {
      setStatus("⚠️ Invalid expression.");
      $("#expr").textContent = expression;
      expression = "";
      $("#display").textContent = "Error";
      return;
    }
  }
  else {
    if (expression.length >= 40) return setStatus("Expression too long.");
    expression += key;
  }
  render();
}

$("#keys").addEventListener("click", (e) => {
  const btn = e.target.closest("[data-key]");
  if (btn) press(btn.dataset.key);
});
$("#history").addEventListener("click", (e) => {
  const item = e.target.closest("[data-hist]");
  if (item) { expression = history[Number(item.dataset.hist)].result; render(); }
});
$("#clear-history").addEventListener("click", () => { history = []; store.set("history", []); renderHistory(); });

document.addEventListener("keydown", (event) => {
  if (event.target.matches("input, select, textarea")) return;
  const map = { Enter: "=", "=": "=", Escape: "C", Backspace: "⌫", "*": "×", "/": "÷" };
  const key = map[event.key] || event.key;
  if (/^[0-9.+\-%]$/.test(key) || ["=", "C", "⌫", "×", "÷"].includes(key)) {
    event.preventDefault();
    press(key);
  }
});

render();
renderHistory();
