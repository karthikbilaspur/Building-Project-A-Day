const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];

let times = +localStorage.dchTimes || 0;
let liked = localStorage.dchLiked === "1";
const base = 1248;
let last = 0;

const loveMe = $("#loveMe");

function toast(message) {
  const t = $("#toast");
  t.textContent = message;
  t.style.opacity = 1;
  setTimeout(() => (t.style.opacity = 0), 1800);
}

function render() {
  $("#times").textContent = times;
  $("#sTimes").textContent = times;
  $("#sLiked").textContent = liked ? "Yes" : "No";

  const total = base + (liked ? 1 : 0);
  $("#sLikes").textContent = total;
  $("#likeCount").textContent = total.toLocaleString() + " likes";
  $("#feedback").classList.toggle("show", liked);

  const heart = $("#actionHeart");
  heart.className = (liked ? "fa-solid" : "fa-regular") + " fa-heart";

  $("#likeBtn").classList.toggle("liked", liked);
  $("#likeBtn").setAttribute("aria-pressed", liked);

  localStorage.dchTimes = times;
  localStorage.dchLiked = liked ? "1" : "0";
}

function burst(x, y) {
  const rect = loveMe.getBoundingClientRect();
  const cx = x - rect.left;
  const cy = y - rect.top;

  const heart = document.createElement("i");
  heart.className = "fa-solid fa-heart burst";
  heart.style.left = cx + "px";
  heart.style.top = cy + "px";
  loveMe.append(heart);
  setTimeout(() => heart.remove(), 750);

  for (let i = 0; i < 8; i++) {
    const mini = document.createElement("i");
    mini.className = "fa-solid fa-heart mini";
    mini.style.left = cx + "px";
    mini.style.top = cy + "px";
    mini.style.setProperty("--x", Math.random() * 140 - 70 + "px");
    loveMe.append(mini);
    setTimeout(() => mini.remove(), 850);
  }
}

function doubleLike(x, y) {
  times++;
  liked = true;
  burst(x, y);
  render();
}

loveMe.addEventListener("click", (e) => {
  const now = Date.now();

  if (now - last < 300) {
    doubleLike(e.clientX, e.clientY);
    last = 0;
  } else {
    last = now;
  }
});

loveMe.addEventListener("keydown", (e) => {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    const rect = loveMe.getBoundingClientRect();
    doubleLike(rect.left + rect.width / 2, rect.top + rect.height / 2);
  }
});

$("#likeBtn").onclick = () => {
  liked = !liked;
  render();
  toast(liked ? "Liked ❤" : "Unliked");
};

$("#saveBtn").onclick = (e) => {
  const on = $("#saveIcon").classList.toggle("fa-solid");
  $("#saveIcon").classList.toggle("fa-regular", !on);
  e.currentTarget.setAttribute("aria-pressed", on);
  toast(on ? "Saved" : "Removed");
};

$("#commentBtn").onclick = () => toast("Comments: 86");

$("#shareBtn").onclick = async () => {
  try {
    await navigator.share({ title: document.title, url: location.href });
  } catch {
    await navigator.clipboard.writeText(location.href);
    toast("Link copied");
  }
};

$$("[data-img]").forEach((button) => {
  button.onclick = () => {
    $("#postImg").src = button.dataset.img;
  };
});

$("#resetBtn").onclick = () => {
  times = 0;
  liked = false;
  render();
  toast("Reset");
};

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