(() => {
  "use strict";
  const $ = s => document.querySelector(s);
  const board = $("#board"), status = $("#status");

  const THEMES = {
    animals: ["🦊","🐼","🦁","🐸","🦉","🐙","🦋","🐢","🦄","🐳","🦩","🐝","🦔","🐺","🦜","🐞","🦀","🐨"],
    food: ["🍎","🍕","🍩","🍓","🥑","🍔","🍦","🍇","🌮","🍰","🥕","🍉","🧀","🍿","🥞","🍋","🍒","🥐"],
    space: ["🚀","🪐","🌙","⭐","☄️","👽","🛸","🌍","🔭","🌌","☀️","🛰️","🌠","👨‍🚀","🔮","⚡","🌋","🧲"],
    symbols: ["◆","●","▲","■","★","♥","♠","♣","✦","⬟","⬢","✚","☾","⚑","♞","✿","⚓","♜"]
  };
  const COLS = { 6: 3, 8: 4, 12: 4, 18: 6 };

  let pairsTotal = 8, matched = 0, moves = 0;
  let first = null, lock = false;
  let playing = false, paused = false, won = false;
  let seconds = 0, interval = null, startedAt = 0, elapsedBefore = 0;
  let currentDeck = [];

  const store = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch {} }
  };
  const shuffle = a => {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const fmt = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  const buzz = ms => { try { navigator.vibrate?.(ms); } catch {} };

  function updateHUD() {
    $("#moves").textContent = moves;
    $("#pairs").textContent = `${matched} / ${pairsTotal}`;
    $("#time").textContent = fmt(seconds);
    const best = store.get(`memora-best-${pairsTotal}`);
    $("#best").textContent = best ? `${best} moves` : "—";
  }

  function setControls() {
    $("#restart").disabled = !currentDeck.length;
    $("#pause").disabled = !playing;
    $("#peek").disabled = !playing || paused;
  }

  function startTimer() {
    clearInterval(interval);
    startedAt = Date.now();
    interval = setInterval(() => {
      if (!playing || paused) return;
      seconds = elapsedBefore + Math.floor((Date.now() - startedAt) / 1000);
      $("#time").textContent = fmt(seconds);
    }, 250);
  }

  function buildBoard(deck) {
    board.className = `board cols-${COLS[pairsTotal]}`;
    board.replaceChildren();
    deck.forEach(icon => {
      const card = document.createElement("button");
      card.className = "card";
      card.type = "button";
      card.dataset.icon = icon;
      card.setAttribute("aria-label", "Hidden card");
      card.innerHTML = `<span class="card-inner">
          <span class="card-face card-front">?</span>
          <span class="card-face card-back">${icon}</span>
        </span>`;
      card.addEventListener("click", () => flip(card));
      board.append(card);
    });
  }

  function resetState() {
    first = null; lock = false;
    matched = 0; moves = 0; seconds = 0; elapsedBefore = 0;
    won = false; paused = false;
    board.classList.remove("paused");
    $("#pause").textContent = "Pause";
    $("#winPanel").hidden = true;
    $("#confetti").replaceChildren();
  }

  function newGame() {
    pairsTotal = Number($("#difficulty").value);
    const icons = shuffle([...THEMES[$("#theme").value]]).slice(0, pairsTotal);
    currentDeck = shuffle([...icons, ...icons]);
    resetState();
    buildBoard(currentDeck);
    playing = true;
    status.textContent = "Find all the pairs!";
    updateHUD(); setControls(); startTimer();
  }

  function restartSame() {
    if (!currentDeck.length) return;
    resetState();
    buildBoard(currentDeck);
    playing = true;
    status.textContent = "Same board — beat your last run!";
    updateHUD(); setControls(); startTimer();
  }

  function flip(card) {
    if (!playing || paused || lock || won) return;
    if (card.classList.contains("flipped") || card.classList.contains("matched")) return;

    card.classList.add("flipped");
    card.setAttribute("aria-label", `Card ${card.dataset.icon}`);
    if (!first) { first = card; return; }

    moves++;
    if (first.dataset.icon === card.dataset.icon) {
      [first, card].forEach(c => {
        c.classList.add("matched", "pop");
        c.disabled = true; // out of tab order
        c.addEventListener("animationend", () => c.classList.remove("pop"), { once: true });
      });
      first = null;
      matched++;
      buzz(15);
      updateHUD();
      if (matched === pairsTotal) win();
      else status.textContent = `Matched! ${pairsTotal - matched} pairs left.`;
    } else {
      lock = true;
      const a = first, b = card;
      first = null;
      a.classList.add("wrong"); b.classList.add("wrong");
      buzz(40);
      updateHUD();
      setTimeout(() => {
        [a, b].forEach(c => {
          c.classList.remove("flipped", "wrong");
          c.setAttribute("aria-label", "Hidden card");
        });
        lock = false;
      }, 750);
    }
  }

  function confetti() {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const box = $("#confetti");
    const colors = ["#a8e063", "#75b9ff", "#ffd166", "#ff7d85", "#c792ea"];
    for (let i = 0; i < 70; i++) {
      const p = document.createElement("i");
      p.style.left = Math.random() * 100 + "%";
      p.style.background = colors[i % colors.length];
      p.style.animationDuration = 1.6 + Math.random() * 1.4 + "s";
      p.style.animationDelay = Math.random() * 0.4 + "s";
      p.style.transform = `rotate(${Math.random() * 360}deg)`;
      box.append(p);
    }
    setTimeout(() => box.replaceChildren(), 3600);
  }

  function win() {
    won = true; playing = false;
    clearInterval(interval);
    const key = `memora-best-${pairsTotal}`;
    const best = Number(store.get(key) || Infinity);
    const isBest = moves < best;
    if (isBest) store.set(key, moves);
    updateHUD(); setControls();

    $("#winMoves").textContent = moves;
    $("#winTime").textContent = fmt(seconds);
    $("#winAccuracy").textContent = Math.round(pairsTotal / moves * 100) + "%";
    $("#winBest").textContent = isBest
      ? "New best score 🎉"
      : `Best on this difficulty: ${Math.min(best, moves)} moves`;
    $("#winPanel").hidden = false;
    status.textContent = `You won in ${moves} moves and ${fmt(seconds)}!`;
    buzz([30, 50, 30]);
    confetti();
    $("#playAgain").focus();
  }

  function togglePause() {
    if (!playing) return;
    paused = !paused;
    if (paused) {
      elapsedBefore = seconds;
      clearInterval(interval);
      status.textContent = "Paused.";
    } else {
      status.textContent = "Find all the pairs!";
      startTimer();
    }
    board.classList.toggle("paused", paused);
    $("#pause").textContent = paused ? "Resume" : "Pause";
    setControls();
  }

  function peek() {
    if (!playing || paused || lock || first) {
      if (first) status.textContent = "Finish this pair before peeking.";
      return;
    }
    lock = true;
    moves += 3;
    updateHUD();
    const hidden = [...board.children].filter(
      c => !c.classList.contains("matched") && !c.classList.contains("flipped"));
    hidden.forEach(c => {
      c.classList.add("flipped");
      c.setAttribute("aria-label", `Card ${c.dataset.icon}`);
    });
    status.textContent = "Peek! +3 moves.";
    setTimeout(() => {
      hidden.forEach(c => {
        c.classList.remove("flipped");
        c.setAttribute("aria-label", "Hidden card");
      });
      lock = false;
      if (playing) status.textContent = "Find all the pairs!";
    }, 1500);
  }

  $("#start").addEventListener("click", newGame);
  $("#playAgain").addEventListener("click", newGame);
  $("#restart").addEventListener("click", restartSame);
  $("#retryBoard").addEventListener("click", restartSame);
  $("#pause").addEventListener("click", togglePause);
  $("#peek").addEventListener("click", peek);
  // Changing setup mid-game now starts fresh instead of silently doing nothing
  $("#difficulty").addEventListener("change", newGame);
  $("#theme").addEventListener("change", newGame);

  document.addEventListener("keydown", e => {
    if (["SELECT", "INPUT", "TEXTAREA"].includes(document.activeElement.tagName)) return;
    const key = e.key.toLowerCase();
    if (key === "p") togglePause(); // Space removed: it flips focused cards
    if (key === "r") restartSame();
  });

  // Preview board behind the start prompt
  pairsTotal = Number($("#difficulty").value);
  const icons = shuffle([...THEMES[$("#theme").value]]).slice(0, pairsTotal);
  currentDeck = shuffle([...icons, ...icons]);
  buildBoard(currentDeck);
  updateHUD(); setControls();
  status.textContent = "Press New game to begin.";
})();