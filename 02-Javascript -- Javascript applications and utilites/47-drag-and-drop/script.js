const PROJECT_ID = "47";
const $ = (selector) => document.querySelector(selector);

const store = {
  get(key, fallback) {
    try {
      return JSON.parse(localStorage.getItem(PROJECT_ID + ":" + key)) ?? fallback;
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    localStorage.setItem(PROJECT_ID + ":" + key, JSON.stringify(value));
  },
};

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[c]));

/* ---------------- Data ---------------- */

const COLUMNS = [
  { id: "todo", title: "📝 To Do" },
  { id: "doing", title: "🚧 In Progress" },
  { id: "done", title: "✅ Done" },
];

const SAMPLES = [
  "Design landing page", "Fix login bug", "Write README",
  "Record project video", "Review pull request", "Plan Project 48",
  "Update nav.js", "Test on mobile",
];

const DEFAULT = [
  { id: "1", text: "Design landing page", priority: "high", column: "todo" },
  { id: "2", text: "Build drag and drop", priority: "medium", column: "doing" },
  { id: "3", text: "Finish Project 46", priority: "low", column: "done" },
];

function validTask(t) {
  return t && typeof t.text === "string" && t.text.trim() &&
    COLUMNS.some((c) => c.id === t.column) &&
    ["low", "medium", "high"].includes(t.priority);
}

let tasks = store.get("tasks", DEFAULT);
if (!Array.isArray(tasks)) tasks = [...DEFAULT];
tasks = tasks.filter(validTask).map((t) => ({ ...t, id: String(t.id || Date.now() + Math.random()) }));

let dragId = null;
const setStatus = (t) => { $("#status").textContent = t; };
const save = () => store.set("tasks", tasks);

/* ---------------- Render ---------------- */

function render() {
  const query = $("#search").value.trim().toLowerCase();

  $("#board").innerHTML = COLUMNS.map((column) => {
    const cards = tasks.filter((t) =>
      t.column === column.id && t.text.toLowerCase().includes(query));

    return `
      <section class="column" data-column="${column.id}">
        <h2>${column.title}</h2>
        <span class="count">${cards.length} task${cards.length === 1 ? "" : "s"}</span>
        <div class="cards">
          ${cards.length ? cards.map((t) => `
            <article class="card" draggable="true" tabindex="0"
                     data-id="${t.id}" data-priority="${t.priority}"
                     aria-label="${esc(t.text)}, ${t.priority} priority">
              <p>${esc(t.text)}</p>
              <div class="meta">
                <span>${t.priority} priority</span>
                <span>
                  <button data-edit="${t.id}" aria-label="Edit">✏️</button>
                  <button data-delete="${t.id}" aria-label="Delete">🗑️</button>
                </span>
              </div>
            </article>`).join("")
          : `<div class="empty">Drop tasks here</div>`}
        </div>
      </section>`;
  }).join("");

  const done = tasks.filter((t) => t.column === "done").length;
  $("#stats").textContent = tasks.length
    ? `${done}/${tasks.length} done · ${Math.round(done / tasks.length * 100)}%`
    : "No tasks yet";
  save();
}

/* ---------------- Drag and drop ---------------- */

$("#board").addEventListener("dragstart", (event) => {
  const card = event.target.closest(".card");
  if (!card) return;
  dragId = card.dataset.id;
  card.classList.add("dragging");
  event.dataTransfer.effectAllowed = "move";
  event.dataTransfer.setData("text/plain", dragId);
});

$("#board").addEventListener("dragend", () => {
  dragId = null;
  document.querySelectorAll(".dragging,.drag-over")
    .forEach((el) => el.classList.remove("dragging", "drag-over"));
});

$("#board").addEventListener("dragover", (event) => {
  const column = event.target.closest(".column");
  if (!column) return;
  event.preventDefault();
  document.querySelectorAll(".column").forEach((c) =>
    c.classList.toggle("drag-over", c === column));
});

$("#board").addEventListener("drop", (event) => {
  const column = event.target.closest(".column");
  if (!column || !dragId) return;
  event.preventDefault();

  const task = tasks.find((t) => t.id === dragId);
  const targetCard = event.target.closest(".card");

  tasks = tasks.filter((t) => t.id !== dragId);
  task.column = column.dataset.column;

  if (targetCard && targetCard.dataset.id !== dragId) {
    const index = tasks.findIndex((t) => t.id === targetCard.dataset.id);
    tasks.splice(index, 0, task);          // drop before target = reorder
  } else {
    tasks.push(task);
  }
  render();
  setStatus(`🗂️ Moved “${task.text}” to ${column.querySelector("h2").textContent}.`);
});

/* ---------------- Actions ---------------- */

function addTask(text, priority = "medium", column = "todo") {
  text = text.trim().slice(0, 80);
  if (!text) return setStatus("⚠️ Type a task first.");
  tasks.push({ id: String(Date.now() + Math.random()), text, priority, column });
  render();
  setStatus(`➕ Added “${text}”.`);
}

$("#add-btn").addEventListener("click", () => {
  addTask($("#new-task").value, $("#new-priority").value);
  $("#new-task").value = "";
  $("#new-task").focus();
});

$("#new-task").addEventListener("keydown", (event) => {
  if (event.key === "Enter") $("#add-btn").click();
});

$("#sample-btn").addEventListener("click", () => {
  const text = SAMPLES[Math.floor(Math.random() * SAMPLES.length)];
  const priority = ["low", "medium", "high"][Math.floor(Math.random() * 3)];
  addTask(text, priority);
});

$("#clear-done").addEventListener("click", () => {
  const count = tasks.filter((t) => t.column === "done").length;
  tasks = tasks.filter((t) => t.column !== "done");
  render();
  setStatus(count ? `🧹 Cleared ${count} done task(s).` : "Nothing in Done.");
});

$("#search").addEventListener("input", render);

$("#board").addEventListener("click", (event) => {
  const del = event.target.closest("[data-delete]");
  const edit = event.target.closest("[data-edit]");

  if (del) {
    const task = tasks.find((t) => t.id === del.dataset.delete);
    tasks = tasks.filter((t) => t.id !== del.dataset.delete);
    render();
    setStatus(`🗑️ Deleted “${task.text}”.`);
  }
  if (edit) {
    const task = tasks.find((t) => t.id === edit.dataset.edit);
    const text = prompt("Edit task:", task.text);
    if (text && text.trim()) {
      task.text = text.trim().slice(0, 80);
      render();
      setStatus("✏️ Task updated.");
    }
  }
});

/* Keyboard alternative to dragging */
$("#board").addEventListener("keydown", (event) => {
  const card = event.target.closest(".card");
  if (!card || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
  event.preventDefault();
  const task = tasks.find((t) => t.id === card.dataset.id);
  const index = COLUMNS.findIndex((c) => c.id === task.column);
  const next = Math.min(2, Math.max(0, index + (event.key === "ArrowRight" ? 1 : -1)));
  task.column = COLUMNS[next].id;
  render();
  document.querySelector(`[data-id="${task.id}"]`)?.focus();
  setStatus(`🗂️ Moved “${task.text}” to ${COLUMNS[next].title}.`);
});

document.addEventListener("keydown", (event) => {
  if (event.target.matches("input, select, textarea, button")) return;
  if (event.key.toLowerCase() === "n") $("#new-task").focus();
});

/* ---------------- Init ---------------- */

render();
