// Event KeyCodes - upgraded
const keyContainer = document.getElementById("key-container");
const filterInput = document.getElementById("filter-input");
const keyStatistics = document.getElementById("key-statistics");

const sortButtons = {
  key: document.getElementById("sort-name-button"),
  code: document.getElementById("sort-code-button"),
  keyCode: document.getElementById("sort-key-code-button")
};
const sortLabels = { key: "Name", code: "Code", keyCode: "Key Code" };

let allKeys = [];
let nextId = 1;
let activeSort = { field: null, order: "none" }; // none -> asc -> desc -> none

/* Theme: saved + system preference, dark by default like the original */
const savedTheme = localStorage.getItem("event-keycodes-theme");
if (savedTheme === "dark" || (!savedTheme && matchMedia("(prefers-color-scheme: dark)").matches)) {
  document.body.classList.add("dark-theme");
}
document.getElementById("themeBtn").addEventListener("click", () => {
  const isDark = document.body.classList.toggle("dark-theme");
  localStorage.setItem("event-keycodes-theme", isDark ? "dark" : "light");
});

let toastTimer;
function toast(message) {
  const element = document.getElementById("toast");
  element.textContent = message;
  element.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => element.classList.remove("show"), 2200);
}

function locationName(location) {
  return ["Standard", "Left", "Right", "Numpad"][location] || "Standard";
}

function modifiers(event) {
  const list = [];
  if (event.ctrlKey) list.push("Ctrl");
  if (event.altKey) list.push("Alt");
  if (event.shiftKey) list.push("Shift");
  if (event.metaKey) list.push("Meta");
  return list.join(" + ");
}

function createKeyElement(data) {
  const card = document.createElement("article");
  card.className = "key";

  const remove = document.createElement("button");
  remove.className = "remove";
  remove.type = "button";
  remove.textContent = "×";
  remove.setAttribute("aria-label", "Remove " + data.key);
  remove.addEventListener("click", () => {
    allKeys = allKeys.filter((item) => item.id !== data.id);
    render();
  });

  card.append(remove);
  [
    ["key-name", "Key", data.key],
    ["key-code", "Code", data.code],
    ["key-value", "Key Code", String(data.keyCode)]
  ].forEach(([className, label, value]) => {
    const row = document.createElement("div");
    row.className = className;
    row.append(label + ":");
    const span = document.createElement("span");
    span.textContent = value;
    row.append(span);
    card.append(row);
  });

  const meta = document.createElement("div");
  meta.className = "meta";
  meta.textContent = data.location + (data.modifiers ? " · " + data.modifiers : "");
  card.append(meta);
  return card;
}

function visibleKeys() {
  const query = filterInput.value.trim().toLowerCase();
  let list = query
    ? allKeys.filter((item) =>
        item.key.toLowerCase().includes(query) ||
        item.code.toLowerCase().includes(query) ||
        String(item.keyCode).includes(query))
    : [...allKeys];

  if (activeSort.field && activeSort.order !== "none") {
    const direction = activeSort.order === "asc" ? 1 : -1;
    list.sort((a, b) => {
      if (activeSort.field === "keyCode") return (a.keyCode - b.keyCode) * direction;
      return a[activeSort.field].toLowerCase()
        .localeCompare(b[activeSort.field].toLowerCase()) * direction;
    });
  }
  return list;
}

function render() {
  const list = visibleKeys();
  keyContainer.replaceChildren();

  if (list.length === 0) {
    const message = document.createElement("div");
    message.className = "initial-message";
    message.textContent = allKeys.length
      ? "No keys match your filter."
      : "Press any key to see its key code information!";
    keyContainer.append(message);
  } else {
    list.forEach((data) => keyContainer.append(createKeyElement(data)));
  }
  updateStatistics(list.length);
}

function updateStatistics(shownCount) {
  if (allKeys.length === 0) {
    keyStatistics.textContent = "No keys pressed yet.";
    return;
  }
  const unique = new Set(allKeys.map((item) => item.code)).size;
  const counts = {};
  allKeys.forEach((item) => {
    counts[item.key] = (counts[item.key] || 0) + 1;
  });
  const [mostFrequent, maxCount] = Object.entries(counts)
    .sort((a, b) => b[1] - a[1])[0];

  keyStatistics.textContent =
    "Total: " + allKeys.length +
    " | Showing: " + shownCount +
    " | Unique codes: " + unique +
    " | Most frequent: " + mostFrequent + " (" + maxCount + "x)";
}

function updateSortButtons() {
  Object.entries(sortButtons).forEach(([field, button]) => {
    const arrow = activeSort.field === field
      ? (activeSort.order === "asc" ? " ↑" : activeSort.order === "desc" ? " ↓" : "")
      : "";
    button.textContent = "Sort by " + sortLabels[field] + arrow;
  });
}

Object.entries(sortButtons).forEach(([field, button]) => {
  button.addEventListener("click", () => {
    if (activeSort.field !== field) {
      activeSort = { field, order: "asc" };
    } else if (activeSort.order === "asc") {
      activeSort.order = "desc";
    } else {
      activeSort = { field: null, order: "none" };
    }
    updateSortButtons();
    render();
  });
});

window.addEventListener("keydown", (event) => {
  // Typing in the filter must not record keys (old bug)
  if (event.target === filterInput) return;
  // Holding a key down fires repeat events; ignore them (replaces 50ms throttle)
  if (event.repeat) return;
  // Stop Space / arrows / Tab scrolling or moving focus while testing keys.
  // Browser shortcuts like Ctrl+R, Ctrl+T are left alone.
  if (!event.ctrlKey && !event.metaKey &&
      [" ", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Tab"].includes(event.key)) {
    event.preventDefault();
  }

  allKeys.unshift({
    id: nextId++,
    key: event.key === " " ? "Space" : event.key,
    code: event.code || "(no code)",
    keyCode: event.keyCode || event.which || 0,
    location: locationName(event.location),
    modifiers: modifiers(event)
  });
  render();
});

filterInput.addEventListener("input", render);

document.getElementById("clear-keys-button").addEventListener("click", () => {
  allKeys = [];
  render();
  toast("Cleared");
});

document.getElementById("copy-keys-button").addEventListener("click", async () => {
  const list = visibleKeys();
  if (list.length === 0) {
    toast("Nothing to copy");
    return;
  }
  const text = list.map((item) =>
    "Key: " + item.key + "\nCode: " + item.code + "\nKey Code: " + item.keyCode
  ).join("\n\n");
  try {
    await navigator.clipboard.writeText(text);
    toast("Copied " + list.length + " key(s)");
  } catch {
    toast("Copy failed - clipboard needs HTTPS or localhost");
  }
});

document.getElementById("year").textContent = new Date().getFullYear();
updateSortButtons();
render();
