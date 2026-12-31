(() => {
  "use strict";
  const $ = s => document.querySelector(s);
  const setup = $("#setup"), game = $("#game"), result = $("#result"), field = $("#playfield");

  const levels = {
    easy:   { time: 45, spawn: 1150, life: 4, ttl: 2600, size: 56, speed: 55 },
    normal: { time: 30, spawn: 850,  life: 3, ttl: 2100, size: 48, speed: 95 },
    hard:   { time: 20, spawn: 580,  life: 2, ttl: 1600, size: 40, speed: 145 }
  };
  const COMBO_WINDOW = 1200; // ms to keep combo alive
  const GOLD_CHANCE = 0.08;

  let level = "easy", bugEmoji = "🪰";
  let time, score, lives, paused, active;
  let bugs = [];           // {el,x,y,vx,vy,size,expiresAt,golden,dead}
  let combo = 0, bestCombo = 0, lastCatchAt = 0;
  let caught = 0, missed = 0;
  let raf = null, spawner = null, timer = null, lastFrame = 0;

  let bests = { easy: 0, normal: 0, hard: 0 };
  try { bests = { ...bests, ...JSON.parse(localStorage.getItem("bugcatch-bests") || "{}") }; } catch {}

  const cfg = () => levels[level];

  document.querySelectorAll(".choice").forEach(b => b.addEventListener("click", () => {
    level = b.dataset.level;
    document.querySelectorAll(".choice").forEach(x => x.classList.toggle("selected", x === b));
    update();
  }));

  document.querySelectorAll(".bug-choice").forEach(b => b.addEventListener("click", () => {
    bugEmoji = b.dataset.bug;
    document.querySelectorAll(".bug-choice").forEach(x => {
      x.classList.toggle("selected", x === b);
      x.setAttribute("aria-pressed", String(x === b));
    });
  }));

  function multiplier() { return Math.min(1 + Math.floor(combo / 3), 5); } // x1..x5

  function update() {
    $("#time").textContent = time ?? cfg().time;
    $("#score").textContent = score ?? 0;
    $("#best").textContent = bests[level];
    $("#lives").textContent = "♥ ".repeat(lives ?? cfg().life).trim() || "—";
    const c = $("#combo");
    c.textContent = "×" + multiplier() + (combo > 1 ? ` (${combo})` : "");
    c.classList.toggle("hot", multiplier() > 1);
  }

  function spawn() {
    if (!active || paused) return;
    field.querySelector(".game-hint")?.remove();

    const golden = Math.random() < GOLD_CHANCE;
    const size = golden ? cfg().size - 6 : cfg().size;
    const W = field.clientWidth, H = field.clientHeight;

    // Avoid spawning on top of an existing bug
    let x, y, tries = 0;
    do {
      x = Math.random() * Math.max(0, W - size);
      y = Math.random() * Math.max(0, H - size);
    } while (++tries < 10 && bugs.some(b => Math.hypot(b.x - x, b.y - y) < size));

    const angle = Math.random() * Math.PI * 2;
    const speed = cfg().speed * (golden ? 1.7 : 0.7 + Math.random() * 0.6);

    const el = document.createElement("button");
    el.type = "button";
    el.className = "bug" + (golden ? " golden" : "");
    el.textContent = golden ? "✨" + bugEmoji : bugEmoji;
    el.style.fontSize = size * 0.85 + "px";
    el.setAttribute("aria-label", golden ? "Catch golden insect" : "Catch insect");
    field.append(el);

    const bug = { el, x, y, size, golden, dead: false,
      vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
      expiresAt: performance.now() + cfg().ttl * (golden ? 0.7 : 1) };
    el._bug = bug;
    bugs.push(bug);
    draw(bug);
  }

  function draw(b) {
    const rot = Math.atan2(b.vy, b.vx) * 180 / Math.PI + 90;
    const t = `translate(${b.x}px,${b.y}px) rotate(${rot}deg)`;
    b.el.style.setProperty("--t", t);
    if (!b.dead) b.el.style.transform = t;
  }

  // One rAF loop drives movement + expiry, so pause truly pauses everything
  function loop(now) {
    if (!active) return;
    const dt = Math.min((now - lastFrame) / 1000, 0.05);
    lastFrame = now;

    if (!paused) {
      const W = field.clientWidth, H = field.clientHeight;
      for (const b of [...bugs]) {
        if (now >= b.expiresAt) { escape(b); continue; }
        b.x += b.vx * dt; b.y += b.vy * dt;
        if (b.x < 0 || b.x > W - b.size) { b.vx *= -1; b.x = Math.max(0, Math.min(b.x, W - b.size)); }
        if (b.y < 0 || b.y > H - b.size) { b.vy *= -1; b.y = Math.max(0, Math.min(b.y, H - b.size)); }
        draw(b);
      }
      // Combo decay bar
      const left = combo ? Math.max(0, 1 - (now - lastCatchAt) / COMBO_WINDOW) : 0;
      if (combo && left === 0) { combo = 0; update(); }
      $("#comboFill").style.width = left * 100 + "%";
    }
    raf = requestAnimationFrame(loop);
  }

  function floater(x, y, text, gold) {
    const f = document.createElement("span");
    f.className = "floater" + (gold ? " gold" : "");
    f.textContent = text;
    f.style.left = x + "px"; f.style.top = y + "px";
    field.append(f);
    f.addEventListener("animationend", () => f.remove());
  }

  // Event delegation: one listener for all bugs
  field.addEventListener("click", e => {
    const el = e.target.closest(".bug");
    if (!el || !active || paused || el._bug.dead) return;
    const b = el._bug;
    b.dead = true;
    bugs = bugs.filter(x => x !== b);

    const now = performance.now();
    combo = (now - lastCatchAt <= COMBO_WINDOW) ? combo + 1 : 1;
    lastCatchAt = now;
    bestCombo = Math.max(bestCombo, combo);

    const points = (b.golden ? 50 : 10) * multiplier();
    score += points;
    caught++;
    floater(b.x + b.size / 2, b.y, "+" + points, b.golden);

    el.classList.add("caught");
    el.addEventListener("animationend", () => el.remove(), { once: true });
    setTimeout(() => el.remove(), 300); // reduced-motion fallback
    update();
  });

  function escape(b) {
    bugs = bugs.filter(x => x !== b);
    b.el.remove();
    if (b.golden) return; // golden escaping costs nothing
    missed++;
    combo = 0;
    lives--;
    field.classList.remove("miss");
    void field.offsetWidth; // restart animation
    field.classList.add("miss");
    update();
    if (lives <= 0) finish("lost");
  }

  function clearTimers() {
    clearInterval(timer); clearInterval(spawner);
    cancelAnimationFrame(raf);
    timer = spawner = raf = null;
  }

  function finish(state) { // "won" | "lost" | "quit"
    if (!active) return;
    active = false;
    clearTimers();
    bugs.forEach(b => b.el.remove()); bugs = [];

    const isBest = score > bests[level];
    if (isBest) {
      bests[level] = score;
      try { localStorage.setItem("bugcatch-bests", JSON.stringify(bests)); } catch {}
    }

    $("#resultTitle").textContent =
      state === "won" ? "Great catching!" :
      state === "quit" ? "Round ended" : "The bugs got away!";
    $("#finalScore").textContent = score;
    $("#resultText").textContent =
      `${level[0].toUpperCase() + level.slice(1)} · Best: ${bests[level]}${isBest ? " · New best! 🎉" : ""}`;
    $("#statCaught").textContent = caught;
    $("#statMissed").textContent = missed;
    $("#statAccuracy").textContent =
      (caught + missed ? Math.round(caught / (caught + missed) * 100) : 0) + "%";
    $("#statCombo").textContent = "×" + Math.min(1 + Math.floor(bestCombo / 3), 5) + ` (${bestCombo})`;

    game.hidden = true;
    result.hidden = false;
    update();
  }

  function start() {
    clearTimers();
    score = 0; caught = 0; missed = 0;
    combo = 0; bestCombo = 0; lastCatchAt = 0;
    lives = cfg().life; time = cfg().time;
    paused = false; active = true; bugs = [];

    field.replaceChildren();
    setup.hidden = true; result.hidden = true; game.hidden = false;
    $("#pause").textContent = "Pause";
    $("#status").textContent = "";
    update();

    spawn();
    spawner = setInterval(spawn, cfg().spawn);
    timer = setInterval(() => {
      if (paused || !active) return;
      if (--time <= 0) { time = 0; update(); finish("won"); } else update();
    }, 1000);

    lastFrame = performance.now();
    raf = requestAnimationFrame(loop);
  }

  $("#start").addEventListener("click", start);
  $("#again").addEventListener("click", start);
  $("#menu").addEventListener("click", () => { result.hidden = true; setup.hidden = false; });
  $("#quit").addEventListener("click", () => finish("quit"));

  $("#pause").addEventListener("click", () => {
    if (!active) return;
    paused = !paused;
    $("#pause").textContent = paused ? "Resume" : "Pause";
    field.querySelector(".paused-label")?.remove();
    if (paused) {
      // Freeze expiry clocks so bugs don't die while paused
      const now = performance.now();
      bugs.forEach(b => { b.remaining = b.expiresAt - now; b.el.style.visibility = "hidden"; });
      const label = document.createElement("p");
      label.className = "paused-label"; label.textContent = "Paused";
      field.append(label);
    } else {
      const now = performance.now();
      bugs.forEach(b => { b.expiresAt = now + b.remaining; b.el.style.visibility = "visible"; });
      lastCatchAt = now; // don't kill combo for pausing
      lastFrame = now;
    }
    $("#status").textContent = paused ? "Game paused." : "Back in the game.";
  });

  update();
})();