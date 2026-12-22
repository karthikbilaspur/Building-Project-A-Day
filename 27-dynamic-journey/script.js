const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

const environments = [
  ["#87CEEB", "#00BFFF"],
  ["#A2B29F", "#798C7F"],
  ["#F4A460", "#CD853F"],
  ["#A9A9A9", "#778899"],
  ["#c084fc", "#6d28d9"],
  ["#fde68a", "#f59e0b"],
];

let environmentIndex = 0;
let soundOn = true;
let audioContext = null;

let state = "start"; // start | playing | paused | over
let score = 0;
let health = 100;
let gems = 0;
let powerCount = 0;
let powerUntil = 0;
let lastHitAt = 0;

let highScore =
  Number(localStorage.getItem("explorerQuestHighScore")) || 0;

const positions = {};
const keys = {};

let animationId = null;
let lastTime = 0;
let toastTimer;

function beep(frequency, duration = 0.12) {
  if (!soundOn) {
    return;
  }

  try {
    if (!audioContext) {
      const AudioClass =
        window.AudioContext || window.webkitAudioContext;
      audioContext = new AudioClass();
    }

    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    oscillator.frequency.value = frequency;
    oscillator.connect(gain);
    gain.connect(audioContext.destination);

    gain.gain.setValueAtTime(0.08, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(
      0.001,
      audioContext.currentTime + duration
    );

    oscillator.start();
    oscillator.stop(audioContext.currentTime + duration);
  } catch (error) {
    // Sound is optional, ignore errors.
  }
}

function toast(message) {
  const toastElement = $("#toast");

  toastElement.textContent = message;
  toastElement.style.opacity = 1;

  clearTimeout(toastTimer);

  toastTimer = setTimeout(() => {
    toastElement.style.opacity = 0;
  }, 1800);
}

function showMessage(text) {
  const message = $("#msg");

  message.textContent = text;
  message.style.left = positions.explorer.x + "%";
  message.style.top = positions.explorer.y - 6 + "%";

  message.classList.remove("show");
  void message.offsetWidth;
  message.classList.add("show");
}

function clamp(value) {
  return Math.max(4, Math.min(96, value));
}

function distance(a, b) {
  const dx = a.x - b.x;
  const dy = (a.y - b.y) * 1.6;
  return Math.hypot(dx, dy);
}

function place(name) {
  for (let attempt = 0; attempt < 100; attempt++) {
    const candidate = {
      x: 6 + Math.random() * 88,
      y: 8 + Math.random() * 84,
    };

    const isFarFromOthers = Object.entries(positions).every(
      ([otherName, otherPosition]) => {
        return (
          otherName === name ||
          distance(candidate, otherPosition) > 12
        );
      }
    );

    if (isFarFromOthers) {
      positions[name] = candidate;
      return;
    }
  }

  positions[name] = {
    x: 10 + Math.random() * 80,
    y: 10 + Math.random() * 80,
  };
}

function draw() {
  for (const [name, position] of Object.entries(positions)) {
    const element = $("#" + name);
    element.style.left = position.x + "%";
    element.style.top = position.y + "%";
  }

  const isPowered = Date.now() < powerUntil;
  $("#explorer").classList.toggle("powered", isPowered);
}

function updateUI() {
  $("#score").textContent = score;
  $("#health").textContent = Math.max(0, health);
  $("#powerCount").textContent = powerCount;
  $("#high").textContent = highScore;

  $("#sScore").textContent = score;
  $("#sGems").textContent = gems;
  $("#sHigh").textContent = highScore;

  const healthFill = $("#healthFill");
  healthFill.style.width = Math.max(0, health) + "%";

  if (health > 50) {
    healthFill.style.background = "#2ecc71";
  } else if (health > 20) {
    healthFill.style.background = "orange";
  } else {
    healthFill.style.background = "red";
  }

  const canActivatePower =
    state === "playing" &&
    powerCount > 0 &&
    Date.now() >= powerUntil;

  $("#powerBtn").disabled = !canActivatePower;

  $("#pauseBtn").textContent =
    state === "paused" ? "▶ Resume" : "⏸ Pause";
}

function resetGame() {
  score = 0;
  health = 100;
  gems = 0;
  powerCount = 0;
  powerUntil = 0;
  lastHitAt = 0;

  positions.explorer = { x: 50, y: 50 };

  place("gem");
  place("rock");
  place("power");
  place("slime");

  draw();
  updateUI();
}

function startGame() {
  resetGame();

  state = "playing";
  $("#overlay").hidden = true;

  lastTime = performance.now();
  cancelAnimationFrame(animationId);
  animationId = requestAnimationFrame(gameLoop);

  updateUI();
  beep(660);
}

function endGame() {
  state = "over";
  cancelAnimationFrame(animationId);

  if (score > highScore) {
    highScore = score;
    localStorage.setItem("explorerQuestHighScore", highScore);
  }

  $("#overlayTitle").textContent = "Game Over!";
  $("#overlayText").innerHTML =
    "Final score: <b>" + score + "</b><br>" +
    "High score: <b>" + highScore + "</b>";
  $("#startBtn").textContent = "Restart Adventure";
  $("#overlay").hidden = false;

  updateUI();
  beep(160, 0.4);
}

function togglePause() {
  if (state === "playing") {
    state = "paused";
    cancelAnimationFrame(animationId);
  } else if (state === "paused") {
    state = "playing";
    lastTime = performance.now();
    animationId = requestAnimationFrame(gameLoop);
  }

  updateUI();
}

function hurt(amount, label) {
  if (Date.now() < powerUntil) {
    showMessage("Blocked!");
    return;
  }

  if (Date.now() - lastHitAt < 600) {
    return;
  }

  lastHitAt = Date.now();
  health -= amount;

  showMessage(label);
  beep(180);

  $("#explorer").classList.add("hit");

  setTimeout(() => {
    $("#explorer").classList.remove("hit");
  }, 200);
}

function gameLoop(now) {
  if (state !== "playing") {
    return;
  }

  const delta = Math.min(50, now - lastTime) / 16.7;
  lastTime = now;

  let deltaX = 0;
  let deltaY = 0;

  if (keys.up) {
    deltaY -= 0.55 * delta;
  }
  if (keys.down) {
    deltaY += 0.55 * delta;
  }
  if (keys.left) {
    deltaX -= 0.55 * delta;
  }
  if (keys.right) {
    deltaX += 0.55 * delta;
  }

  positions.explorer.x = clamp(positions.explorer.x + deltaX);
  positions.explorer.y = clamp(positions.explorer.y + deltaY);

  const explorer = positions.explorer;
  const slime = positions.slime;
  const slimeSpeed = 0.16 * delta;

  slime.x = clamp(
    slime.x +
      Math.sign(explorer.x - slime.x) *
        Math.min(slimeSpeed, Math.abs(explorer.x - slime.x))
  );

  slime.y = clamp(
    slime.y +
      Math.sign(explorer.y - slime.y) *
        Math.min(slimeSpeed, Math.abs(explorer.y - slime.y))
  );

  if (distance(explorer, positions.gem) < 6) {
    score += 10;
    gems++;
    showMessage("+10 💎");
    beep(880);
    place("gem");
  }

  if (distance(explorer, positions.power) < 6) {
    powerCount++;
    showMessage("+1 ⚡");
    beep(990);
    place("power");
  }

  if (distance(explorer, positions.rock) < 6) {
    hurt(5, "-5 ❤️");
    place("rock");
  }

  if (distance(explorer, positions.slime) < 6) {
    hurt(10, "-10 ❤️");
    place("slime");
  }

  draw();
  updateUI();

  if (health <= 0) {
    endGame();
    return;
  }

  animationId = requestAnimationFrame(gameLoop);
}

function activatePower() {
  const canActivate =
    state === "playing" &&
    powerCount > 0 &&
    Date.now() >= powerUntil;

  if (!canActivate) {
    return;
  }

  powerCount--;
  powerUntil = Date.now() + 10000;

  showMessage("⚡ Invincible 10s");
  beep(1200, 0.25);
  updateUI();
}

const keyMap = {
  ArrowUp: "up",
  w: "up",
  W: "up",
  ArrowDown: "down",
  s: "down",
  S: "down",
  ArrowLeft: "left",
  a: "left",
  A: "left",
  ArrowRight: "right",
  d: "right",
  D: "right",
};

window.addEventListener("keydown", (event) => {
  const direction = keyMap[event.key];

  if (direction) {
    keys[direction] = true;
    event.preventDefault();
  }

  if (event.key === "p" || event.key === "P") {
    activatePower();
  }

  if (event.key === "Escape") {
    togglePause();
  }
});

window.addEventListener("keyup", (event) => {
  const direction = keyMap[event.key];

  if (direction) {
    keys[direction] = false;
  }
});

$$(".pad button").forEach((button) => {
  const direction = button.dataset.dir;

  button.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    keys[direction] = true;
  });

  button.addEventListener("pointerup", () => {
    keys[direction] = false;
  });

  button.addEventListener("pointerleave", () => {
    keys[direction] = false;
  });

  button.addEventListener("pointercancel", () => {
    keys[direction] = false;
  });
});

$("#startBtn").addEventListener("click", startGame);
$("#pauseBtn").addEventListener("click", togglePause);
$("#powerBtn").addEventListener("click", activatePower);

$("#envBtn").addEventListener("click", () => {
  environmentIndex =
    (environmentIndex + 1) % environments.length;

  const colors = environments[environmentIndex];

  $("#area").style.background =
    "linear-gradient(135deg, " +
    colors[0] +
    ", " +
    colors[1] +
    ")";

  toast("New environment");
});

$("#soundBtn").addEventListener("click", (event) => {
  soundOn = !soundOn;
  event.target.textContent = soundOn ? "🔊 Sound" : "🔇 Muted";
});

let dark = localStorage.theme === "dark";

document.body.classList.toggle("dark", dark);
$("#themeBtn").textContent = dark ? "☀" : "🌙";

$("#themeBtn").addEventListener("click", () => {
  dark = !dark;
  document.body.classList.toggle("dark", dark);
  localStorage.theme = dark ? "dark" : "light";
  $("#themeBtn").textContent = dark ? "☀" : "🌙";
});

$("#fontBtn").addEventListener("click", () => {
  document.body.classList.toggle("large");
});

$("#menuBtn").addEventListener("click", () => {
  $("#sidebar").classList.toggle("open");
});

$$(".acc").forEach((accordion) => {
  accordion.addEventListener("click", () => {
    const panel = accordion.nextElementSibling;
    panel.hidden = !panel.hidden;
    accordion.setAttribute("aria-expanded", !panel.hidden);
  });
});

const pageUrl = encodeURIComponent(location.href);
const pageTitle = encodeURIComponent(document.title);

const shareLinks = [
  [
    "Facebook",
    "https://facebook.com/sharer/sharer.php?u=" + pageUrl,
  ],
  [
    "X",
    "https://twitter.com/intent/tweet?url=" +
      pageUrl +
      "&text=" +
      pageTitle,
  ],
  [
    "LinkedIn",
    "https://linkedin.com/sharing/share-offsite/?url=" + pageUrl,
  ],
  [
    "WhatsApp",
    "https://wa.me/?text=" + pageTitle + "%20" + pageUrl,
  ],
];

$("#shareRow").innerHTML = shareLinks
  .map(([name, href]) => {
    return (
      '<a href="' +
      href +
      '" target="_blank" rel="noopener">' +
      name +
      "</a>"
    );
  })
  .join("");

window.addEventListener("scroll", () => {
  $("#topBtn").style.display =
    window.scrollY > 300 ? "block" : "none";
});

$("#topBtn").addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

$("#year").textContent = new Date().getFullYear();

$("#area").style.background =
  "linear-gradient(135deg, " +
  environments[0][0] +
  ", " +
  environments[0][1] +
  ")";

resetGame();