const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];

const empties = $$(".empty");
const colors = ["#4682b4", "#FF69B4", "#33CC33", "#6666CC", "#CC6633", "#0ea5e9"];

let moves = +localStorage.dndMoves || 0;
let zone = Math.min(empties.length - 1, Math.max(0, +localStorage.dndZone || 0));

let visited;
try {
  visited = new Set(JSON.parse(localStorage.dndVisited || "[0]"));
} catch {
  visited = new Set([0]);
}
visited.add(zone);

let seed = Math.floor(Math.random() * 1000);
let toastTimer;

const fill = document.createElement("div");
fill.className = "fill";
fill.draggable = true;
fill.tabIndex = 0;
fill.setAttribute("aria-label", "Draggable element, use arrow keys to move");
fill.style.backgroundImage = `url(https://picsum.photos/seed/${seed}/300/300)`;
empties[zone].append(fill);

function toast(message) {
  const t = $("#toast");
  t.textContent = message;
  t.style.opacity = 1;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (t.style.opacity = 0), 1800);
}

function render() {
  $("#sMoves").textContent = moves;
  $("#sZone").textContent = zone + 1 + " / " + empties.length;
  $("#sBest").textContent = visited.size + " / " + empties.length;
  empties.forEach((e, i) => e.classList.toggle("active", i === zone));

  localStorage.dndMoves = moves;
  localStorage.dndZone = zone;
  localStorage.dndVisited = JSON.stringify([...visited]);
}

function moveTo(index) {
  index = (index + empties.length) % empties.length;
  if (index === zone) return;

  const hadFocus = document.activeElement === fill;

  zone = index;
  visited.add(zone);
  moves++;
  empties[zone].append(fill);

  if (hadFocus) fill.focus();
  render();

  if (visited.size === empties.length) toast("🎉 All 5 zones visited!");
}

/* ---------- Desktop: HTML5 drag ---------- */
fill.addEventListener("dragstart", () => {
  fill.classList.add("hold");
  setTimeout(() => fill.classList.add("invisible"), 0);
});

fill.addEventListener("dragend", () => {
  fill.classList.remove("hold", "invisible");
  empties.forEach((e) => e.classList.remove("hovered"));
});

empties.forEach((empty, i) => {
  empty.addEventListener("dragover", (e) => e.preventDefault());

  empty.addEventListener("dragenter", (e) => {
    e.preventDefault();
    empty.classList.add("hovered");
  });

  empty.addEventListener("dragleave", (e) => {
    if (!empty.contains(e.relatedTarget)) empty.classList.remove("hovered");
  });

  empty.addEventListener("drop", () => {
    empty.classList.remove("hovered");
    moveTo(i);
  });
});

/* ---------- Touch / pen: Pointer Events ---------- */
let clone = null;

function endPointer(e, shouldDrop) {
  if (!clone) return;

  const target = shouldDrop
    ? document.elementFromPoint(e.clientX, e.clientY)?.closest(".empty")
    : null;

  clone.remove();
  clone = null;
  fill.classList.remove("invisible");
  empties.forEach((el) => el.classList.remove("hovered"));

  if (target) moveTo(empties.indexOf(target));
}

fill.addEventListener("pointerdown", (e) => {
  if (e.pointerType === "mouse") return;

  const rect = fill.getBoundingClientRect();
  clone = fill.cloneNode();
  clone.classList.add("clone");
  clone.classList.remove("invisible", "hold");
  clone.style.width = rect.width + "px";
  clone.style.height = rect.height + "px";
  clone.style.left = rect.left + "px";
  clone.style.top = rect.top + "px";
  document.body.append(clone);
  fill.classList.add("invisible");
});

addEventListener("pointermove", (e) => {
  if (!clone) return;
  clone.style.left = e.clientX - clone.offsetWidth / 2 + "px";
  clone.style.top = e.clientY - clone.offsetHeight / 2 + "px";

  const target = document.elementFromPoint(e.clientX, e.clientY)?.closest(".empty");
  empties.forEach((el) => el.classList.toggle("hovered", el === target));
});

addEventListener("pointerup", (e) => endPointer(e, true));
addEventListener("pointercancel", (e) => endPointer(e, false));

/* ---------- Keyboard ---------- */
fill.addEventListener("keydown", (e) => {
  if (e.key === "ArrowRight") { e.preventDefault(); moveTo(zone + 1); }
  if (e.key === "ArrowLeft")  { e.preventDefault(); moveTo(zone - 1); }
});

/* ---------- Buttons ---------- */
$("#resetBtn").onclick = () => {
  moves = 0;
  visited = new Set([0]);
  zone = 0;
  empties[0].append(fill);
  render();
  toast("Reset");
};

$("#imageBtn").onclick = () => {
  seed = Math.floor(Math.random() * 1000);
  fill.style.backgroundImage = `url(https://picsum.photos/seed/${seed}/300/300)`;
  toast("New image");
};

$("#colorBtn").onclick = () => {
  const color = colors[Math.floor(Math.random() * colors.length)];
  document.documentElement.style.setProperty("--accent", color);
  toast("Color changed");
};

/* ---------- Theme / layout ---------- */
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
  .map(([name, href]) => `<a href="${href}" target="_blank" rel="noopener">${name}</a>`)
  .join("");

addEventListener("scroll", () => {
  $("#topBtn").style.display = scrollY > 300 ? "block" : "none";
});

$("#topBtn").onclick = () => scrollTo({ top: 0, behavior: "smooth" });
$("#year").textContent = new Date().getFullYear();
render();