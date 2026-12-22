const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const CUP_L = 0.25;
const colors = ["#3494e4", "#0ea5e9", "#06b6d4", "#3b82f6", "#6366f1", "#14b8a6"];

let goal = Number(localStorage.getItem("goal")) || 2;
let allTime = Number(localStorage.getItem("allTime")) || 0;

const today = new Date().toDateString();
if (localStorage.getItem("date") !== today) {
  localStorage.setItem("date", today);
  localStorage.removeItem("full");
}
let full = Number(localStorage.getItem("full")) || 0;
let toastTimer;

const totalCups = () => Math.max(1, Math.round(goal / CUP_L));

function toast(message) {
  const t = $("#toast");
  t.textContent = message;
  t.style.opacity = 1;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (t.style.opacity = 0), 1800);
}

function save() {
  localStorage.setItem("goal", goal);
  localStorage.setItem("full", full);
  localStorage.setItem("allTime", allTime);
}

function render() {
  full = Math.min(full, totalCups());
  $("#goal-value").textContent = goal;

  $("#cups").innerHTML = "";
  for (let i = 0; i < totalCups(); i++) {
    const cup = document.createElement("button");
    cup.className = "cup-small" + (i < full ? " full" : "");
    cup.textContent = "250ml";
    cup.setAttribute("aria-label", `Glass ${i + 1}`);
    cup.setAttribute("aria-pressed", i < full);
    cup.onclick = () => setFull(i === full - 1 ? i : i + 1);
    $("#cups").appendChild(cup);
  }

  const percent = (full / totalCups()) * 100;
  $("#percentage").style.height = percent + "%";
  $("#percentage").textContent = percent ? Math.round(percent) + "%" : "";
  $("#remained").style.visibility = full === totalCups() ? "hidden" : "visible";
  $("#liters").textContent = Math.max(0, goal - full * CUP_L).toFixed(2) + "L";

  $("#sToday").textContent = (full * CUP_L).toFixed(2) + " L";
  $("#sPercent").textContent = Math.round(percent) + "%";
  $("#sAllTime").textContent = allTime.toFixed(2) + " L";
}

function setFull(next) {
  allTime = Math.max(0, allTime + (next - full) * CUP_L);
  full = next;
  save();
  render();
  if (full === totalCups()) toast("🎉 Goal complete!");
}

$("#set-goal-btn").onclick = () => {
  const val = parseFloat($("#goal-input").value);
  if (!val || val <= 0) return toast("Enter a valid goal");
  goal = Math.round(val / CUP_L) * CUP_L;
  save();
  render();
  toast("Goal set to " + goal + "L");
};

$("#resetBtn").onclick = () => { setFull(0); toast("Reset"); };

$("#colorBtn").onclick = () => {
  const color = colors[Math.floor(Math.random() * colors.length)];
  document.documentElement.style.setProperty("--accent", color);
  toast("Color changed");
};

/* Theme / layout */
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

const url = encodeURIComponent(location.href);
const title = encodeURIComponent(document.title);
$("#shareRow").innerHTML = [
  ["【entity-Facebook¦canonical_name=Facebook】", "https://facebook.com/sharer/sharer.php?u=" + url],
  ["X", "https://twitter.com/intent/tweet?url=" + url + "&text=" + title],
  ["LinkedIn", "https://linkedin.com/sharing/share-offsite/?url=" + url],
  ["WhatsApp", "https://wa.me/?text=" + title + "%20" + url],
].map(([name, href]) => `<a href="${href}" target="_blank" rel="noopener">${name}</a>`).join("");

addEventListener("scroll", () => {
  $("#topBtn").style.display = scrollY > 300 ? "block" : "none";
});
$("#topBtn").onclick = () => scrollTo({ top: 0, behavior: "smooth" });
$("#year").textContent = new Date().getFullYear();
render();