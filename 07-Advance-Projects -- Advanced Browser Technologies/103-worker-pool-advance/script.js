const PROJECT_ID = "103";
const $ = id => document.getElementById(id);

const store = {
    get(k, fallback) {
        try { return JSON.parse(localStorage.getItem(PROJECT_ID + ":" + k)) ?? fallback; }
        catch { return fallback; }
    },
    set(k, v) {
        try { localStorage.setItem(PROJECT_ID + ":" + k, JSON.stringify(v)); } catch {}
    }
};

/* Known values of pi(x), used to verify the count is correct */
const KNOWN_PI = {
    500000: 41538,
    1500000: 114155,
    3000000: 216816,
    5000000: 348513
};

/* Worker source, created from a Blob so no separate worker file is needed.
   Trial division skipping even numbers and multiples of 3 (6k +/- 1). */
const WORKER_CODE = `
onmessage = e => {
    const { id, a, b } = e.data;
    const t0 = performance.now();
    let count = 0;
    for (let n = a; n < b; n++) {
        if (n < 2) continue;
        if (n === 2 || n === 3) { count++; continue; }
        if (n % 2 === 0 || n % 3 === 0) continue;
        let prime = true;
        for (let d = 5; d * d <= n; d += 6) {
            if (n % d === 0 || n % (d + 2) === 0) { prime = false; break; }
        }
        if (prime) count++;
    }
    postMessage({ id, count, ms: performance.now() - t0, size: b - a });
};`;

/* Same algorithm on the main thread, for the baseline comparison.
   Runs in slices with setTimeout so the page stays responsive. */
function countPrimesMainThread(limit, onProgress) {
    return new Promise(resolve => {
        const t0 = performance.now();
        let n = 2, count = 0;
        const SLICE = 60000;
        (function step() {
            const end = Math.min(limit, n + SLICE);
            for (; n < end; n++) {
                if (n === 2 || n === 3) { count++; continue; }
                if (n % 2 === 0 || n % 3 === 0) continue;
                let prime = true;
                for (let d = 5; d * d <= n; d += 6) {
                    if (n % d === 0 || n % (d + 2) === 0) { prime = false; break; }
                }
                if (prime) count++;
            }
            onProgress(n / limit);
            if (n < limit) setTimeout(step, 0);
            else resolve({ count, seconds: (performance.now() - t0) / 1000 });
        })();
    });
}

let jobs = [], workers = [], cancelled = false;
let start = 0, tick = null, done = 0, total = 0, primeTotal = 0, numbersDone = 0;
let runConfig = null;

const fmt = n => n.toLocaleString();

/* Suggest a sensible default from the device's logical cores */
const cores = navigator.hardwareConcurrency || 4;
$("cpu-note").textContent =
    `This device reports ${cores} logical cores. More workers than cores usually stops helping.`;
const workerSelect = $("workers-count");
const closest = [...workerSelect.options]
    .map(o => +o.value)
    .reduce((a, b) => Math.abs(b - cores) < Math.abs(a - cores) ? b : a);
workerSelect.value = String(closest);

renderHistory();

$("run").onclick = run;
$("cancel").onclick = () => {
    cancelled = true;
    finish("Cancelled");
};
$("clear").onclick = () => {
    store.set("history", []);
    renderHistory();
};

function run() {
    if (workers.length) return;
    cancelled = false;
    done = 0;
    primeTotal = 0;
    numbersDone = 0;

    const limit = +$("limit").value;
    const count = +$("workers-count").value;
    const chunks = +$("chunks").value;
    total = chunks;
    runConfig = { limit, count, chunks };

    /* Split [2, limit) into near-equal chunks. More chunks than workers
       means fast workers take extra jobs, which balances the load because
       larger numbers take longer to test. */
    jobs = Array.from({ length: chunks }, (_, i) => ({
        id: i + 1,
        a: 2 + Math.floor(i * (limit - 2) / chunks),
        b: 2 + Math.floor((i + 1) * (limit - 2) / chunks)
    }));

    start = performance.now();
    $("run").disabled = true;
    $("cancel").disabled = false;
    setState("Running", "running");
    $("completed").textContent = `0 / ${total}`;
    $("prime-count").textContent = "—";
    $("progress").textContent = "0%";
    $("bar").style.width = "0%";
    $("eta").textContent = "—";
    $("throughput").textContent = "—";
    $("baseline-time").textContent = "—";
    $("speedup").textContent = "—";
    $("verify").textContent = "";
    $("worker-list").innerHTML = "";

    const blobUrl = URL.createObjectURL(new Blob([WORKER_CODE], { type: "text/javascript" }));

    for (let i = 0; i < count; i++) {
        const card = document.createElement("div");
        card.className = "worker";
        card.innerHTML = `<b>Worker ${i + 1}</b>
            <span class="worker-state">Waiting</span>
            <div class="mini-bar"><i></i></div>
            <span class="worker-meta">0 chunks · 0 primes</span>`;
        $("worker-list").append(card);

        const worker = new Worker(blobUrl);
        const stats = { chunks: 0, primes: 0 };
        workers.push(worker);

        worker.onmessage = e => {
            primeTotal += e.data.count;
            numbersDone += e.data.size;
            done++;
            stats.chunks++;
            stats.primes += e.data.count;

            card.querySelector(".worker-meta").textContent =
                `${stats.chunks} chunks · ${fmt(stats.primes)} primes · last ${e.data.ms.toFixed(0)}ms`;
            card.querySelector("i").style.width = "100%";
            paintProgress();
            dispatch(worker, card);
            if (done === total) finish("Completed");
        };
        worker.onerror = () => {
            card.querySelector(".worker-state").textContent = "Error";
            card.classList.add("done");
        };
        dispatch(worker, card);
    }

    tick = setInterval(paintClock, 100);
}

function dispatch(worker, card) {
    const state = card.querySelector(".worker-state");
    if (cancelled || !jobs.length) {
        state.textContent = cancelled ? "Stopped" : "Idle, queue empty";
        card.classList.remove("busy");
        card.classList.add("done");
        return;
    }
    const job = jobs.shift();
    state.textContent = `Chunk ${job.id} · ${fmt(job.a)} to ${fmt(job.b)}`;
    card.querySelector("i").style.width = "35%";
    card.classList.add("busy");
    worker.postMessage(job);
}

function paintClock() {
    const elapsed = (performance.now() - start) / 1000;
    $("elapsed").textContent = elapsed.toFixed(1) + "s";
    if (done > 0 && done < total) {
        const eta = elapsed / done * (total - done);
        $("eta").textContent = eta.toFixed(1) + "s";
    }
    if (elapsed > 0 && numbersDone > 0) {
        $("throughput").textContent = fmt(Math.round(numbersDone / elapsed)) + "/s";
    }
}

function paintProgress() {
    $("completed").textContent = `${done} / ${total}`;
    $("prime-count").textContent = fmt(primeTotal);
    $("progress").textContent = Math.round(done / total * 100) + "%";
    $("bar").style.width = done / total * 100 + "%";
    paintClock();
}

function setState(label, cls) {
    $("state").textContent = label;
    $("state").className = "pill " + cls;
}

async function finish(label) {
    clearInterval(tick);
    const elapsed = (performance.now() - start) / 1000;
    workers.forEach(w => w.terminate());
    workers = [];
    jobs = [];
    $("run").disabled = false;
    $("cancel").disabled = true;
    $("elapsed").textContent = elapsed.toFixed(2) + "s";
    $("eta").textContent = label === "Completed" ? "0.0s" : "—";
    setState(label, label === "Completed" ? "done" : "cancelled");

    let baselineSeconds = null;
    if (label === "Completed") {
        const expected = KNOWN_PI[runConfig.limit];
        $("verify").textContent = expected
            ? (primeTotal === expected
                ? `✅ Verified: π(${fmt(runConfig.limit)}) = ${fmt(expected)}, exact match.`
                : `⚠️ Expected ${fmt(expected)} but counted ${fmt(primeTotal)}.`)
            : "";

        if ($("baseline").checked) {
            setState("Running single-thread baseline…", "running");
            const base = await countPrimesMainThread(runConfig.limit, p => {
                $("baseline-time").textContent = Math.round(p * 100) + "%";
            });
            baselineSeconds = base.seconds;
            $("baseline-time").textContent = baselineSeconds.toFixed(2) + "s";
            $("speedup").textContent = (baselineSeconds / elapsed).toFixed(2) + "×";
            setState("Completed", "done");
        }
    }

    const entry = {
        time: new Date().toLocaleTimeString(),
        label,
        limit: runConfig.limit,
        workers: runConfig.count,
        chunks: runConfig.chunks,
        done, total,
        seconds: +elapsed.toFixed(2),
        primes: primeTotal,
        speedup: baselineSeconds ? +(baselineSeconds / elapsed).toFixed(2) : null
    };
    const history = [entry, ...store.get("history", [])].slice(0, 12);
    store.set("history", history);
    renderHistory();
}

function renderHistory() {
    const history = store.get("history", []);
    const el = $("history");
    if (!history.length) {
        el.innerHTML = "No benchmark runs yet.";
        el.className = "history muted";
        return;
    }
    el.className = "history";
    el.innerHTML = history.map(h =>
        `<p>${h.time} · ${h.label} · π(${fmt(h.limit)}) · ${h.workers} workers · ` +
        `${h.done}/${h.total} chunks · ${h.seconds}s · ${fmt(h.primes)} primes` +
        `${h.speedup ? ` · ${h.speedup}× vs single-thread` : ""}</p>`
    ).join("");
}