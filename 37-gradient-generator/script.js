const kind = document.querySelector("#kind");
const angle = document.querySelector("#angle");
const angleValue = document.querySelector("#angle-value");
const a = document.querySelector("#color-a");
const b = document.querySelector("#color-b");
const preview = document.querySelector("#preview");
const output = document.querySelector("#output");
const status = document.querySelector("#status");
const angleWrap = document.querySelector("#angle-wrap");

function update() {
  const css = kind.value === "linear"
    ? `linear-gradient(${angle.value}deg, ${a.value}, ${b.value})`
    : `radial-gradient(circle, ${a.value}, ${b.value})`;

  preview.style.background = css;
  output.value = `background: ${css};`;
  angleValue.textContent = `${angle.value}°`;
  angleWrap.hidden = kind.value === "radial";
}

[kind, angle, a, b].forEach(el => {
  el.addEventListener("input", update);
});

document.querySelector("#random").addEventListener("click", () => {
  const randomColor = () =>
    `#${Math.floor(Math.random() * 0xffffff).toString(16).padStart(6, "0")}`;

  a.value = randomColor();
  b.value = randomColor();
  update();
});

document.querySelector("#copy").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(output.value);
    status.className = "small success";
    status.textContent = "CSS copied to clipboard.";
  } catch {
    output.select();
    status.className = "small muted";
    status.textContent = "Clipboard access was blocked. Select and copy the CSS manually.";
  }
});

update();