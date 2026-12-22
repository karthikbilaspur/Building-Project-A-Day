const KEY = "bpad-expense-tracker-v1";

const form = document.querySelector("#transaction-form");
const list = document.querySelector("#list");
const balanceEl = document.querySelector("#balance");
const incomeEl = document.querySelector("#income");
const expensesEl = document.querySelector("#expenses");

let entries = load();

function load() {
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY) || "[]");
    return Array.isArray(parsed)
      ? parsed.filter(x =>
          x &&
          typeof x.id === "string" &&
          typeof x.description === "string" &&
          Number.isFinite(x.amount) &&
          ["income", "expense"].includes(x.type)
        )
      : [];
  } catch {
    return [];
  }
}

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(entries));
  } catch {
    alert("Could not save data. Browser storage may be disabled or full.");
  }
}

function money(value) {
  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency: "INR"
  }).format(value);
}

function render() {
  const income = entries
    .filter(x => x.type === "income")
    .reduce((s, x) => s + x.amount, 0);

  const expenses = entries
    .filter(x => x.type === "expense")
    .reduce((s, x) => s + x.amount, 0);

  balanceEl.textContent = money(income - expenses);
  incomeEl.textContent = money(income);
  expensesEl.textContent = money(expenses);

  list.replaceChildren();

  if (!entries.length) {
    const empty = document.createElement("p");
    empty.className = "empty";
    empty.textContent = "No transactions yet. Add your first one above.";
    list.append(empty);
    return;
  }

  [...entries].reverse().forEach(item => {
    const row = document.createElement("div");
    row.className = "transaction";

    const info = document.createElement("div");
    const name = document.createElement("strong");
    const meta = document.createElement("p");
    const amount = document.createElement("strong");
    const remove = document.createElement("button");

    name.textContent = item.description;

    meta.textContent = `${item.category} · ${new Date(item.createdAt).toLocaleDateString()}`;
    meta.className = "small muted";

    amount.textContent = `${item.type === "income" ? "+" : "−"}${money(item.amount)}`;
    amount.className = item.type === "income" ? "success" : "error";

    remove.type = "button";
    remove.className = "secondary";
    remove.textContent = "Delete";
    remove.setAttribute("aria-label", `Delete ${item.description}`);

    remove.addEventListener("click", () => {
      entries = entries.filter(x => x.id !== item.id);
      save();
      render();
    });

    info.append(name, meta);
    row.append(info, amount, remove);
    list.append(row);
  });
}

form.addEventListener("submit", event => {
  event.preventDefault();

  const description = document.querySelector("#description").value.trim();
  const amount = Number(document.querySelector("#amount").value);
  const type = document.querySelector("#type").value;
  const category = document.querySelector("#category").value;

  if (!description || !Number.isFinite(amount) || amount <= 0) {
    return;
  }

  entries.push({
    id: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`,
    description,
    amount,
    type,
    category,
    createdAt: new Date().toISOString()
  });

  save();
  form.reset();
  render();
});

document.querySelector("#clear").addEventListener("click", () => {
  if (!entries.length || !confirm("Delete all transactions from this browser?")) return;

  entries = [];
  save();
  render();
});

render();