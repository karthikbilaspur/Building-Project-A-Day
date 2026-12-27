"use strict";

const $ = id => document.getElementById(id);
const TOPICS = ["html", "css", "javascript", "python", "java", "php"];
const TIME = { easy: 20, medium: 40, hard: 60 };
const POINTS = { easy: 2, medium: 3, hard: 5 };
const cache = new Map(); // topic -> questions, so replays don't refetch

let topic = "";
let questions = [];
let index = 0;
let answers = {};
let hintedIds = new Set();
let hints = 5;
let seconds = 0;
let tick = null;
let loading = false;

function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
}

async function loadTopic(name) {
    if (cache.has(name)) return cache.get(name);
    const res = await fetch(`json/${name}.json`);
    if (!res.ok) throw new Error(`Could not load json/${name}.json (${res.status})`);
    const data = await res.json();
    if (!Array.isArray(data) || !data.length) throw new Error(`json/${name}.json is empty`);
    cache.set(name, data);
    return data;
}

TOPICS.forEach(name => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "topic";
    btn.dataset.topic = name;
    btn.textContent = name.toUpperCase();
    btn.setAttribute("aria-pressed", "false");
    $("topics").append(btn);
});

$("topics").addEventListener("click", e => {
    const btn = e.target.closest("[data-topic]");
    if (!btn || loading) return;
    topic = btn.dataset.topic;
    document.querySelectorAll(".topic").forEach(x => {
        const on = x === btn;
        x.classList.toggle("selected", on);
        x.setAttribute("aria-pressed", String(on));
    });
    $("start-btn").disabled = false;
    $("load-error").textContent = "";
    showBest();
});

function showBest() {
    let best = null;
    try { best = localStorage.getItem(`quiz-best-${topic}`); } catch { }
    $("best").textContent = best ? `Best score on ${topic.toUpperCase()}: ${best} points` : "";
}

async function begin() {
    if (loading || !topic) return;
    loading = true;
    const startBtn = $("start-btn");
    startBtn.disabled = true;
    startBtn.textContent = "Loading questions…";
    $("load-error").textContent = "";
    try {
        const bank = await loadTopic(topic);
        questions = shuffle(bank).slice(0, 30).map(q => ({
            ...q,
            options: shuffle(q.options)
        }));
    } catch (err) {
        $("load-error").textContent =
            `${err.message}. If you opened index.html as a file, run a local server instead (fetch is blocked on file://).`;
        return;
    } finally {
        loading = false;
        startBtn.disabled = false;
        startBtn.textContent = "Start quiz";
    }
    index = 0;
    answers = {};
    hintedIds = new Set();
    hints = 5;
    $("start").hidden = true;
    $("result").hidden = true;
    $("game").hidden = false;
    show();
}

function show() {
    clearInterval(tick);
    const q = questions[index];
    seconds = TIME[q.difficulty] ?? 30;
    $("progress").textContent =
        `Question ${index + 1}/${questions.length} · ${q.difficulty} · ${POINTS[q.difficulty]} pts`;
    $("bar-fill").style.width = `${(index / questions.length) * 100}%`;
    $("question").textContent = q.question;
    $("hint").textContent = "";
    updateHints();
    const box = $("answers");
    box.replaceChildren();
    q.options.forEach(option => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "answer";
        btn.textContent = option;
        btn.addEventListener("click", () => choose(q, option, btn));
        box.append(btn);
    });
    $("next-btn").textContent = index === questions.length - 1 ? "Finish" : "Next";
    clock();
    tick = setInterval(() => {
        seconds--;
        clock();
        if (seconds <= 0) next();
    }, 1000);
}

function choose(q, option, btn) {
    if (q.id in answers) return;
    answers[q.id] = option;
    clearInterval(tick);
    document.querySelectorAll(".answer").forEach(b => {
        b.disabled = true;
        if (b.textContent === q.answer) b.classList.add("correct");
    });
    if (option !== q.answer) btn.classList.add("wrong");
    btn.classList.add("chosen");
    updateHints();
}

function clock() {
    $("timer").textContent = `${Math.max(0, seconds)}s`;
    $("timer").classList.toggle("low", seconds <= 5);
}

function updateHints() {
    $("score").textContent = `Hints: ${hints}`;
    const q = questions[index];
    $("hint-btn").textContent = `Use hint (${hints} left)`;
    $("hint-btn").disabled = !hints || hintedIds.has(q.id) || q.id in answers;
}

function next() {
    if (index < questions.length - 1) { index++; show(); }
    else finish();
}

function finish() {
    clearInterval(tick);
    $("bar-fill").style.width = "100%";
    const correct = questions.filter(q => answers[q.id] === q.answer);
    const score = correct.reduce((s, q) => s + (POINTS[q.difficulty] ?? 0), 0);
    const max = questions.reduce((s, q) => s + (POINTS[q.difficulty] ?? 0), 0);
    let best = 0;
    try {
        best = Number(localStorage.getItem(`quiz-best-${topic}`)) || 0;
        if (score > best) localStorage.setItem(`quiz-best-${topic}`, String(score));
    } catch { }
    $("game").hidden = true;
    $("result").hidden = false;
    $("final-score").textContent =
        `You scored ${score} / ${max} points. Correct: ${correct.length} / ${questions.length}.` +
        (score > best ? " New best!" : "");
    const review = $("review");
    review.replaceChildren();
    const missed = questions.filter(q => answers[q.id] !== q.answer);
    if (missed.length) {
        const h = document.createElement("h3");
        h.textContent = "Review";
        review.append(h);
        missed.forEach(q => {
            const div = document.createElement("div");
            div.className = "review-item";
            const p1 = document.createElement("p");
            p1.textContent = q.question;
            const p2 = document.createElement("p");
            p2.className = "review-answer";
            p2.textContent = `Your answer: ${answers[q.id] ?? "Skipped / timed out"} · Correct: ${q.answer}`;
            div.append(p1, p2);
            review.append(div);
        });
    }
}

$("start-btn").addEventListener("click", begin);
$("next-btn").addEventListener("click", next);
$("hint-btn").addEventListener("click", () => {
    const q = questions[index];
    if (!hints || hintedIds.has(q.id) || q.id in answers) return;
    hints--;
    hintedIds.add(q.id);
    $("hint").textContent = q.hint || "No hint available.";
    updateHints();
});
$("again").addEventListener("click", () => {
    $("result").hidden = true;
    $("start").hidden = false;
    showBest();
});

function applyTheme(dark) {
    document.body.classList.toggle("dark", dark);
    try { localStorage.setItem("quiz-theme", dark ? "dark" : "light"); } catch { }
}
let saved = null;
try { saved = localStorage.getItem("quiz-theme"); } catch { }
applyTheme(saved ? saved === "dark" : matchMedia("(prefers-color-scheme: dark)").matches);
$("theme").addEventListener("click", () =>
    applyTheme(!document.body.classList.contains("dark")));
