const board = document.querySelector("#board");
const sizeInput = document.querySelector("#size");
const fadeInput = document.querySelector("#fade");
const sizeValue = document.querySelector("#size-value");
const fadeValue = document.querySelector("#fade-value");
const themeButton = document.querySelector("#theme");

const palette = [
  "#ff5d73",
  "#ffb84d",
  "#f5e663",
  "#58d6a5",
  "#58b8ff",
  "#a78bfa",
  "#f472d0"
];

let fade = 650;
let activeTimers = new WeakMap();

function build() {
  const size = Number(sizeInput.value);
  sizeValue.textContent = size;

  board.replaceChildren();
  board.style.setProperty("--columns", size);

  const fragment = document.createDocumentFragment();

  for (let i = 0; i < size * size; i++) {
    const tile = document.createElement("button");
    tile.type = "button";
    tile.className = "tile";
    tile.setAttribute("aria-label", `Color tile ${i + 1}`);
    tile.addEventListener("pointerenter", () => paint(tile));
    tile.addEventListener("pointerdown", () => paint(tile));
    fragment.append(tile);
  }

  board.append(fragment);
}

function paint(tile) {
  const previous = activeTimers.get(tile);
  if (previous) clearTimeout(previous);

  const color = palette[Math.floor(Math.random() * palette.length)];
  tile.style.setProperty("--tile-color", color);
  tile.classList.add("lit");

  const timer = setTimeout(() => {
    tile.classList.remove("lit");
    tile.style.removeProperty("--tile-color");
  }, fade);

  activeTimers.set(tile, timer);
}

sizeInput.addEventListener("input", build);

fadeInput.addEventListener("input", () => {
  fade = Number(fadeInput.value);
  fadeValue.textContent = `${fade} ms`;
});

themeButton.addEventListener("click", () => {
  const light = document.body.classList.toggle("light");
  themeButton.textContent = light ? "Dark theme" : "Light theme";

  try {
    localStorage.setItem("hoverboard-theme", light ? "light" : "dark");
  } catch {}
});

try {
  if (localStorage.getItem("hoverboard-theme") === "light") {
    document.body.classList.add("light");
    themeButton.textContent = "Dark theme";
  }
} catch {}

fadeValue.textContent = `${fade} ms`;
build();