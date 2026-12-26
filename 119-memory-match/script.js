const PROJECT_ID = "119";
const $ = (s, root = document) => root.querySelector(s);
const store = {
    get(k, fallback) { try { return JSON.parse(localStorage.getItem(PROJECT_ID + ":" + k)) ?? fallback; } catch { return fallback; } },
    set(k, v) { localStorage.setItem(PROJECT_ID + ":" + k, JSON.stringify(v)); }
};
const say = (selector, text) => { const el = $(selector); if (el) el.textContent = text; };
const shuffle = a => {
    const arr = [...a];
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
};
const fmtTime = s => Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");

const THEMES = {
    fruits: ["🍋", "🍉", "🍇", "🍒", "🥝", "🍍", "🥑", "🍓", "🥕", "🌽", "🍄", "🥥", "🍊", "🍐", "🫐", "🍑", "🥨", "🍪"],
    animals: ["🐶", "🐱", "🦁", "🐼", "🦊", "🐸", "🦉", "🐢", "🦋", "🐙", "🦒", "🐘", "🦓", "🐨", "🦩", "🐳", "🦔", "🐿️"],
    space: ["🚀", "🪐", "🌙", "⭐", "☀️", "🌍", "🛸", "☄️", "🔭", "👽", "🌌", "🛰️", "🌠", "🔮", "⚡", "🌈", "❄️", "🔥"],
    faces: ["😀", "😎", "🤩", "😴", "🤔", "😇", "🥳", "😱", "🤠", "👻", "🤖", "🎃", "😺", "🙈", "💀", "👑", "🎭", "🫠"]
};
const LABELS = { 8: "Easy · 8 pairs", 12: "Medium · 12 pairs", 18: "Hard · 18 pairs" };

let cards = [], first = null, lock = false, paused = false, started = false;
let moves = 0, matches = 0, streak = 0, score = 0, seconds = 0, timer = null;
let lastSavedAt = null;

const pairs = () => +$("#difficulty").value;

function renderBest() {
    const best = store.get("best-" + pairs(), []);
    say("#best-label", LABELS[pairs()]);
    $("#best").innerHTML = best.length
        ? best.map(x => `<li class="${x.at === lastSavedAt ? "new" : ""}"><strong>${fmtTime(x.seconds)}</strong> · ${x.moves} moves · ${x.score} pts · ${x.accuracy}% accuracy${x.at === lastSavedAt ? " · new" : ""}</li>`).join("")
        : "<li>No scores yet for this difficulty.</li>";
}

function renderStats() {
    say("#moves", moves);
    say("#matches", matches + " / " + pairs());
    say("#timer", fmtTime(seconds));
    say("#accuracy", moves ? Math.round(matches / moves * 100) + "%" : "—");
    say("#streak", streak);
    say("#score", score);
}

function renderBoard() {
    const board = $("#memory");
    board.className = pairs() === 8 ? "cols-4" : "cols-6";
    board.classList.toggle("paused", paused);
    board.innerHTML = cards.map((c, i) => `
    <button class="card ${c.open ? "open" : ""} ${c.done ? "done" : ""} ${c.shake ? "shake" : ""}"
            data-i="${i}" aria-label="Card ${i + 1}${c.done ? ", matched" : c.open ? ", " + c.v : ", face down"}"
            ${c.done ? "disabled" : ""}>
      <span class="card-inner">
        <span class="card-face card-back">?</span>
        <span class="card-face card-front">${c.v}</span>
      </span>
    </button>`).join("");
    renderStats();
}

function startTimer() {
    if (started) return;
    started = true;
    timer = setInterval(() => {
        if (paused) return;
        seconds++;
        say("#timer", fmtTime(seconds));
    }, 1000);
}

function start() {
    clearInterval(timer);
    const icons = shuffle(THEMES[$("#theme").value]).slice(0, pairs());
    cards = shuffle(icons.flatMap(v => [
        { v, open: false, done: false, shake: false },
        { v, open: false, done: false, shake: false }
    ]));
    first = null;
    lock = paused = started = false;
    moves = matches = streak = score = seconds = 0;
    lastSavedAt = null;
    say("#pause", "Pause");
    say("#status", "Flip two cards to find matching pairs. Timer starts on your first flip.");
    renderBoard();
    renderBest();
}

function finish() {
    clearInterval(timer);
    const accuracy = moves ? Math.round(matches / moves * 100) : 0;
    const entry = { moves, seconds, score, accuracy, at: Date.now() };
    const best = store.get("best-" + pairs(), []);
    best.push(entry);
    best.sort((a, b) => a.seconds - b.seconds || a.moves - b.moves);
    const top = best.slice(0, 5);
    store.set("best-" + pairs(), top);
    lastSavedAt = top.includes(entry) ? entry.at : null;
    const perfect = moves === pairs();
    say("#status", `You matched every pair in ${fmtTime(seconds)} with ${moves} moves${perfect ? " — a perfect game" : ""}! 🎉${lastSavedAt ? " New best score saved." : ""}`);
    renderBest();
}

$("#memory").onclick = e => {
    const btn = e.target.closest("[data-i]");
    if (!btn || lock || paused) return;
    const i = +btn.dataset.i;
    const card = cards[i];
    if (card.open || card.done) return;

    startTimer();
    card.open = true;

    if (first === null) {
        first = i;
        renderBoard();
        return;
    }

    moves++;
    const a = first;
    first = null;

    if (cards[a].v === card.v) {
        cards[a].done = card.done = true;
        matches++;
        streak++;
        score += 100 + (streak - 1) * 25;
        say("#status", streak > 1 ? `Match! ${streak} in a row, combo bonus applied.` : "Match found!");
        renderBoard();
        if (matches === pairs()) finish();
    } else {
        streak = 0;
        score = Math.max(0, score - 10);
        cards[a].shake = card.shake = true;
        lock = true;
        say("#status", "Not a match. Remember those positions.");
        renderBoard();
        setTimeout(() => {
            cards[a].open = card.open = false;
            cards[a].shake = card.shake = false;
            lock = false;
            renderBoard();
        }, 750);
    }
};

$("#peek").onclick = () => {
    if (lock || paused || matches === pairs()) return;
    startTimer();
    moves += 3;
    streak = 0;
    lock = true;
    const hidden = cards.filter(c => !c.open && !c.done);
    hidden.forEach(c => c.open = true);
    say("#status", "Peek! Memorise the board. +3 moves.");
    renderBoard();
    setTimeout(() => {
        hidden.forEach(c => { if (!c.done) c.open = false; });
        if (first !== null) cards[first].open = true;
        lock = false;
        renderBoard();
    }, 2000);
};

$("#pause").onclick = () => {
    if (!started || matches === pairs()) return;
    paused = !paused;
    say("#pause", paused ? "Resume" : "Pause");
    say("#status", paused ? "Paused. Board hidden so you cannot memorise it." : "Resumed. Good luck!");
    renderBoard();
};

$("#restart").onclick = start;
$("#difficulty").onchange = start;
$("#theme").onchange = start;
$("#clear-best").onclick = () => {
    [8, 12, 18].forEach(n => store.set("best-" + n, []));
    lastSavedAt = null;
    renderBest();
    say("#status", "Best scores cleared for all difficulties.");
};

start();