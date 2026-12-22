const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];

let idx = 0;
let playing = !matchMedia("(prefers-reduced-motion: reduce)").matches;
let timer;

const L = $$(".lslide");
const R = $$(".rslide");
const n = R.length;
const titles = L.map((e) => e.querySelector("h2").textContent);

$("#dots").innerHTML = R
  .map(
    (_, i) =>
      `<button class="dot" aria-label="Go to slide ${i + 1}"></button>`
  )
  .join("");

const dots = $$(".dot");

function render() {
  R.forEach((e, i) => {
    e.style.transform = `translateY(${(i - idx) * 100}%)`;
  });

  L.forEach((e, i) => {
    e.style.transform = `translateY(${(idx - i) * 100}%)`;
  });

  dots.forEach((d, i) => d.classList.toggle("active", i === idx));

  $("#bar").style.width = ((idx + 1) / n) * 100 + "%";
  $("#sIdx").textContent = idx + 1 + "/" + n;
  $("#sTitle").textContent = titles[idx];
  $("#sAuto").textContent = playing ? "On" : "Off";
  $("#playBtn").textContent = playing
    ? "⏸ Pause autoplay"
    : "▶ Play autoplay";
}

function go(i) {
  idx = (i + n) % n;
  render();
  restart();
}

function restart() {
  clearInterval(timer);

  if (playing && !document.hidden) {
    timer = setInterval(() => {
      idx = (idx + 1) % n;
      render();
    }, 4000);
  }
}

$("#upBtn").onclick = () => go(idx + 1);
$("#downBtn").onclick = () => go(idx - 1);
dots.forEach((d, i) => (d.onclick = () => go(i)));

addEventListener("keydown", (e) => {
  if (e.key === "ArrowUp" || e.key === "ArrowRight") go(idx + 1);
  if (e.key === "ArrowDown" || e.key === "ArrowLeft") go(idx - 1);
});

// Mouse wheel
let wheelLock = 0;

$("#slider").addEventListener(
  "wheel",
  (e) => {
    e.preventDefault();

    const now = Date.now();
    if (now - wheelLock < 700) return;

    wheelLock = now;
    go(idx + (e.deltaY > 0 ? 1 : -1));
  },
  { passive: false }
);

// Touch swipe
let ty = 0;

$("#slider").addEventListener(
  "touchstart",
  (e) => {
    ty = e.touches[0].clientY;
  },
  { passive: true }
);

$("#slider").addEventListener("touchend", (e) => {
  const d = ty - e.changedTouches[0].clientY;
  if (Math.abs(d) > 40) go(idx + (d > 0 ? 1 : -1));
});

// Pause autoplay on hover
$("#slider").addEventListener("mouseenter", () => clearInterval(timer));
$("#slider").addEventListener("mouseleave", restart);

document.addEventListener("visibilitychange", restart);

$("#playBtn").onclick = () => {
  playing = !playing;
  render();
  restart();
};

$("#fullBtn").onclick = () => $("#slider").requestFullscreen?.();

// Theme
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

render();
restart();