const catalogue = [
  ["Wireless headphones", "Audio", "Comfortable over-ear headphones for everyday listening."],
  ["Desk lamp", "Home", "Adjustable warm-light desk lamp."],
  ["Travel backpack", "Accessories", "Lightweight backpack with practical compartments."],
  ["Mechanical keyboard", "Tech", "Compact keyboard with tactile switches."],
  ["Ceramic mug", "Home", "Simple everyday ceramic coffee mug."],
  ["Bluetooth speaker", "Audio", "Portable speaker for music on the go."]
];

const panel = document.querySelector("#search-panel");
const openButton = document.querySelector("#open-search");
const input = document.querySelector("#search");
const products = document.querySelector("#products");
const count = document.querySelector("#count");

let timer;

function render(query = "") {
  const term = query.trim().toLowerCase();
  const filtered = catalogue.filter(item =>
    item.join(" ").toLowerCase().includes(term)
  );

  products.replaceChildren();
  count.textContent = `Showing ${filtered.length} of ${catalogue.length} products`;

  if (!filtered.length) {
    const empty = document.createElement("p");
    empty.className = "empty";
    empty.textContent = "No products match your search.";
    products.append(empty);
    return;
  }

  filtered.forEach(([name, category, description]) => {
    const card = document.createElement("article");
    card.className = "product panel";

    const title = document.createElement("h2");
    const tag = document.createElement("span");
    const text = document.createElement("p");

    title.textContent = name;
    tag.className = "tag";
    tag.textContent = category;
    text.textContent = description;

    card.append(tag, title, text);
    products.append(card);
  });
}

openButton.addEventListener("click", () => {
  const opening = panel.hidden;
  panel.hidden = !opening;
  openButton.setAttribute("aria-expanded", String(opening));
  openButton.textContent = opening ? "Close search" : "⌕ Search";

  if (opening) {
    input.focus();
  } else {
    input.value = "";
    render();
  }
});

input.addEventListener("input", () => {
  clearTimeout(timer);
  timer = setTimeout(() => render(input.value), 250);
});

document.querySelector("#clear").addEventListener("click", () => {
  input.value = "";
  render();
  input.focus();
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape" && !panel.hidden) {
    panel.hidden = true;
    openButton.setAttribute("aria-expanded", "false");
    openButton.textContent = "⌕ Search";
    input.value = "";
    render();
    openButton.focus();
  }
});

render();