const PROJECT_ID = "53";
const $ = (s) => document.querySelector(s);
const store = {
  get(k, f) { try { return JSON.parse(localStorage.getItem(PROJECT_ID + ":" + k)) ?? f; } catch { return f; } },
  set(k, v) { try { localStorage.setItem(PROJECT_ID + ":" + k, JSON.stringify(v)); } catch {} },
};
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const setStatus = (t) => { const el = $("#status"); if (el) el.textContent = t; };

const STATS = [
  { icon: "🐦", label: "Twitter Followers", target: 12000 },
  { icon: "📺", label: "YouTube Subscribers", target: 5000 },
  { icon: "📘", label: "Facebook Fans", target: 7500 },
  { icon: "💻", label: "Projects Built", target: 53 },
];

$("#stats").innerHTML = STATS.map((s, i) => `
  <div class="stat"><div class="icon">${s.icon}</div>
  <strong id="stat-${i}">0</strong><span class="muted">${esc(s.label)}</span></div>`).join("");

const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

function animate(el, target, duration = 2000, prefix = "", suffix = "") {
  if (reduced) { el.textContent = prefix + target.toLocaleString("en-IN") + suffix; return; }
  const start = performance.now();
  function frame(now) {
    const progress = Math.min(1, (now - start) / duration);
    const value = Math.round(target * easeOut(progress));
    el.textContent = prefix + value.toLocaleString("en-IN") + suffix;
    if (progress < 1) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

function runStats() {
  STATS.forEach((s, i) => animate($("#stat-" + i), s.target, 2000));
  setStatus("🔢 Counters running…");
}

const observer = new IntersectionObserver((entries) => {
  if (entries.some((e) => e.isIntersecting)) { runStats(); observer.disconnect(); }
}, { threshold: 0.4 });
observer.observe($("#stats"));

$("#restart-btn").addEventListener("click", runStats);
$("#run-btn").addEventListener("click", () => {
  const target = Number($("#target").value);
  const duration = Math.max(100, Number($("#duration").value) || 2000);
  if (!isFinite(target)) return setStatus("⚠️ Enter a valid target number.");
  animate($("#custom-count"), target, duration, $("#prefix").value, $("#suffix").value);
  setStatus(`▶ Counting to ${target.toLocaleString("en-IN")} in ${duration}ms`);
});
