(() => {
  "use strict";

  const key = "milestone-counters-v2";

  const defaults = [
    { id: "a", icon: "♥",  label: "People reached",    target: 12000 },
    { id: "b", icon: "▶",  label: "Subscribers",       target: 5200 },
    { id: "c", icon: "🚀", label: "Projects shipped",  target: 248 },
    { id: "d", icon: "⭐", label: "Five-star reviews", target: 980 },
  ];

  const grid = document.querySelector("#metrics");
  const form = document.querySelector("#counterForm");
  const status = document.querySelector("#status");

  let items;
  try {
    items = JSON.parse(localStorage.getItem(key)) || defaults;
  } catch {
    items = defaults;
  }

  function save() {
    try {
      localStorage.setItem(key, JSON.stringify(items));
    } catch {
      status.textContent = "Browser storage is unavailable; changes may not persist.";
    }
  }

  function render() {
    grid.replaceChildren();

    items.forEach((item) => {
      const card = document.createElement("article");
      card.className = "metric-card";

      const icon = document.createElement("div");
      icon.className = "metric-icon";
      icon.textContent = item.icon;

      const number = document.createElement("div");
      number.className = "metric-number";
      number.textContent = "0";

      const label = document.createElement("div");
      label.className = "metric-label";
      label.textContent = item.label;

      const del = document.createElement("button");
      del.className = "delete";
      del.type = "button";
      del.textContent = "×";
      del.setAttribute("aria-label", `Delete ${item.label}`);
      del.addEventListener("click", () => {
        items = items.filter((x) => x.id !== item.id);
        save();
        render();
        status.textContent = `Deleted ${item.label}.`;
      });

      card.append(icon, number, label, del);
      grid.append(card);

      const target = Number(item.target);
      const duration = 1600;
      const start = performance.now();

      function tick(now) {
        const p = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        number.textContent = Math.round(target * eased).toLocaleString();
        if (p < 1) requestAnimationFrame(tick);
      }

      if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
        requestAnimationFrame(tick);
      } else {
        number.textContent = target.toLocaleString();
      }
    });
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const label = document.querySelector("#metricLabel").value.trim();
    const target = Number(document.querySelector("#metricValue").value);
    const icon = document.querySelector("#metricIcon").value.trim() || "✨";

    if (!label || !Number.isSafeInteger(target) || target < 0 || target > 999999999) {
      status.textContent = "Enter a name and a whole number from 0 to 999,999,999.";
      return;
    }

    items.push({
      id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
      icon,
      label,
      target,
    });

    save();
    render();
    form.reset();
    document.querySelector("#metricIcon").value = "✨";
    status.textContent = `Added ${label}.`;
  });

  render();
})();