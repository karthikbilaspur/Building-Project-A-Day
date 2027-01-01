const PROJECT_ID = "104";
const $ = id => document.getElementById(id);

/* Real worker code, created from a Blob so no separate worker file is needed.
   Each task burns CPU for roughly its target duration, reporting progress,
   and about 1 in 8 first attempts fail so retries are visible. */
const WORKER_CODE = `
onmessage = e => {
    const { id, kind, attempt } = e.data;
    const target = { quick: 700, normal: 1600, heavy: 3000 }[kind];
    const t0 = performance.now();
    let sink = 0, lastReport = 0;
    while (performance.now() - t0 < target) {
        for (let i = 0; i < 200000; i++) sink += Math.sqrt(i % 997);
        const pct = Math.min(100, (performance.now() - t0) / target * 100);
        if (pct - lastReport >= 10) {
            lastReport = pct;
            postMessage({ type: "progress", id, pct });
        }
    }
    const failed = attempt === 1 && Math.random() < 0.12;
    postMessage({
        type: failed ? "error" : "done",
        id,
        ms: performance.now() - t0,
        sink: Math.round(sink % 1000)
    });
};`;

const blobUrl = URL.createObjectURL(new Blob([WORKER_CODE], { type: "text/javascript" }));

const PRIORITY_RANK = { high: 0, normal: 1, low: 2 };
const MAX_ATTEMPTS = 2;

let tasks = [];
let slots = [];
let seq = 0;
let paused = false;
let firstTaskAt = null;
let finishedAt = [];

const counts = () => ({
    queued: tasks.filter(t => t.status === "queued").length,
    running: tasks.filter(t => t.status === "running").length,
    done: tasks.filter(t => t.status === "done").length,
    failed: tasks.filter(t => t.status === "failed").length
});

/* ---------- Pool ---------- */

function buildPool() {
    slots.forEach(s => s.worker.terminate());
    $("worker-list").innerHTML = "";

    slots = Array.from({ length: +$("pool").value }, (_, i) => {
        const el = document.createElement("div");
        el.className = "worker";
        el.innerHTML = `<b>Worker ${i + 1}</b>
            <span class="worker-state">Idle</span>
            <div class="mini-bar"><i></i></div>
            <span class="worker-meta">0 completed</span>`;
        $("worker-list").append(el);

        const slot = { el, worker: new Worker(blobUrl), task: null, completed: 0 };
        slot.worker.onmessage = e => onWorkerMessage(slot, e.data);
        slot.worker.onerror = () => {
            if (slot.task) settle(slot, false);
        };
        return slot;
    });

    pump();
    render();
}

function onWorkerMessage(slot, msg) {
    const task = slot.task;
    if (!task || task.id !== msg.id) return;

    if (msg.type === "progress") {
        slot.el.querySelector("i").style.width = msg.pct + "%";
        return;
    }
    task.runMs = msg.ms;
    settle(slot, msg.type === "done");
}

function settle(slot, ok) {
    const task = slot.task;
    slot.task = null;
    slot.el.classList.remove("busy");
    slot.el.querySelector(".worker-state").textContent = "Idle";
    slot.el.querySelector("i").style.width = "0%";

    if (ok) {
        task.status = "done";
        task.finishedAt = performance.now();
        slot.completed++;
        finishedAt.push(task.finishedAt);
    } else if (task.attempt < MAX_ATTEMPTS) {
        /* Retry: back to the front of its priority band */
        task.attempt++;
        task.status = "queued";
        task.retrying = true;
    } else {
        task.status = "failed";
        task.finishedAt = performance.now();
    }

    slot.el.querySelector(".worker-meta").textContent = `${slot.completed} completed`;
    render();
    pump();
}

/* ---------- Queue ---------- */

function nextTask() {
    /* Highest priority first, oldest first within a priority (FIFO) */
    return tasks
        .filter(t => t.status === "queued")
        .sort((a, b) =>
            PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority] || a.id - b.id)[0];
}

function pump() {
    if (paused) return;
    for (const slot of slots) {
        if (slot.task) continue;
        const task = nextTask();
        if (!task) break;

        slot.task = task;
        task.status = "running";
        task.retrying = false;
        task.startedAt = performance.now();
        task.waitMs = task.startedAt - task.queuedAt;

        slot.el.classList.add("busy");
        slot.el.querySelector(".worker-state").textContent =
            `Task #${task.id} · ${task.kind}${task.attempt > 1 ? " · retry" : ""}`;
        slot.el.querySelector("i").style.width = "0%";

        slot.worker.postMessage({ id: task.id, kind: task.kind, attempt: task.attempt });
    }
    render();
}

function pickPriority() {
    const choice = $("priority").value;
    if (choice !== "auto") return choice;
    return Math.random() < 0.25 ? "high" : "normal";
}

function addTasks(list) {
    if (!firstTaskAt) firstTaskAt = performance.now();
    list.forEach(({ kind, priority }) => {
        tasks.push({
            id: ++seq,
            kind,
            priority,
            status: "queued",
            attempt: 1,
            retrying: false,
            queuedAt: performance.now(),
            waitMs: null,
            runMs: null
        });
    });
    render();
    pump();
}

/* ---------- Rendering ---------- */

const fmtMs = ms => ms === null || ms === undefined ? "—"
    : ms < 1000 ? Math.round(ms) + "ms"
    : (ms / 1000).toFixed(2) + "s";

function render() {
    const c = counts();
    $("queued").textContent = c.queued;
    $("running").textContent = c.running;
    $("done").textContent = c.done;
    $("failed").textContent = c.failed;

    const finished = tasks.filter(t => t.status === "done" && t.runMs !== null);
    const avg = (list, key) => list.length
        ? list.reduce((sum, t) => sum + t[key], 0) / list.length
        : null;
    $("avg-wait").textContent = fmtMs(avg(finished, "waitMs"));
    $("avg-run").textContent = fmtMs(avg(finished, "runMs"));

    /* Throughput over the last 10 seconds */
    const now = performance.now();
    finishedAt = finishedAt.filter(t => now - t < 10000);
    $("throughput").textContent = finishedAt.length
        ? (finishedAt.length / 10).toFixed(1) + "/s"
        : "—";

    $("utilisation").textContent = slots.length
        ? Math.round(c.running / slots.length * 100) + "%"
        : "0%";

    const el = $("tasks");
    if (!tasks.length) {
        el.className = "tasks muted";
        el.textContent = "No tasks added.";
        return;
    }
    el.className = "tasks";
    el.innerHTML = [...tasks].reverse().map(t => {
        const status = t.retrying && t.status === "queued" ? "retrying" : t.status;
        const timing = t.status === "done"
            ? ` · waited ${fmtMs(t.waitMs)} · ran ${fmtMs(t.runMs)}`
            : t.attempt > 1 ? ` · attempt ${t.attempt}` : "";
        return `<div class="task">
            <b>#${t.id}</b>
            <span class="meta">${t.kind} ·
                <span class="pri-${t.priority}">${t.priority}</span> priority${timing}</span>
            <em class="${status}">${status}</em>
            ${t.status === "queued"
                ? `<button class="cancel-task" data-cancel="${t.id}">Cancel</button>`
                : "<span></span>"}
        </div>`;
    }).join("");
}

/* ---------- Controls ---------- */

$("pool").onchange = () => {
    if (slots.some(s => s.task)) {
        alert("Wait until active tasks finish before resizing the pool.");
        $("pool").value = String(slots.length);
        return;
    }
    buildPool();
};

$("add").onclick = () => addTasks([{ kind: $("kind").value, priority: pickPriority() }]);

$("batch").onclick = () => addTasks(
    Array.from({ length: 10 }, () => ({ kind: $("kind").value, priority: pickPriority() }))
);

$("mixed").onclick = () => addTasks(
    Array.from({ length: 12 }, () => ({
        kind: ["quick", "normal", "heavy"][Math.floor(Math.random() * 3)],
        priority: Math.random() < 0.25 ? "high" : Math.random() < 0.2 ? "low" : "normal"
    }))
);

$("pause").onclick = () => {
    paused = !paused;
    $("pause").textContent = paused ? "Resume queue" : "Pause queue";
    $("pause").setAttribute("aria-pressed", String(paused));
    $("queue-state").textContent = paused ? "Paused" : "Active";
    $("queue-state").className = "pill" + (paused ? " paused" : "");
    pump();
};

$("clear").onclick = () => {
    tasks = tasks.filter(t => t.status === "queued" || t.status === "running");
    render();
};

$("cancel-queued").onclick = () => {
    tasks.forEach(t => { if (t.status === "queued") t.status = "cancelled"; });
    render();
};

$("tasks").onclick = e => {
    const btn = e.target.closest("[data-cancel]");
    if (!btn) return;
    const task = tasks.find(t => t.id === +btn.dataset.cancel);
    if (task && task.status === "queued") {
        task.status = "cancelled";
        render();
    }
};

/* Keep throughput and utilisation fresh even between events */
setInterval(render, 1000);

buildPool();