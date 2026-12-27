// ============================================================
// Advanced Worker Pool — script.js
// Dynamic chunking · priority queue · timeout+retry · cancel
// ============================================================

const $ = (id) => document.getElementById(id);
const fmt = (n) => n.toLocaleString('en-IN');
$('cores').textContent = navigator.hardwareConcurrency || 'unknown';

// ============================================================
// Advanced pool
// ============================================================

class AdvancedPool {
    constructor(workerCode, size, { timeoutMs = 30000, retries = 1 } = {}) {
        this.size = size;
        this.timeoutMs = timeoutMs;
        this.retries = retries;
        this.queue = []; // sorted by priority, highest first
        this.destroyed = false;
        this.url = URL.createObjectURL(
            new Blob([workerCode], { type: 'text/javascript' })
        );
        this.workers = Array.from({ length: size }, (_, i) =>
            this.spawn(i + 1));
    }

    spawn(id) {
        const worker = new Worker(this.url);
        worker.id = id;
        worker.busy = false;
        worker.chunksDone = 0;

        worker.onmessage = (event) => {
            const { type } = event.data;
            if (type === 'progress') {
                worker.onProgress?.(event.data);
                return;
            }
            clearTimeout(worker.timer);
            worker.busy = false;
            worker.chunksDone++;
            worker.resolve(event.data);
            this.pump();
            renderWorkers(this);
        };

        worker.onerror = () => this.handleFailure(worker, 'Worker crashed');
        return worker;
    }

    /** Queue a task. Higher priority runs sooner. */
    run(taskData, { priority = 0, onProgress = null } = {}) {
        return new Promise((resolve, reject) => {
            this.queue.push({
                taskData, priority, onProgress, resolve, reject,
                attempts: 0,
            });
            this.queue.sort((a, b) => b.priority - a.priority);
            this.pump();
        });
    }

    pump() {
        if (this.destroyed) return;
        this.workers.forEach((worker) => {
            if (worker.busy || this.queue.length === 0) return;
            const job = this.queue.shift();
            worker.busy = true;
            worker.job = job;
            worker.resolve = job.resolve;
            worker.onProgress = job.onProgress;
            worker.currentRange =
                `${fmt(job.taskData.from)}–${fmt(job.taskData.to)}`;

            // Timeout: kill + respawn the worker, retry the job
            worker.timer = setTimeout(
                () => this.handleFailure(worker, 'Task timed out'),
                this.timeoutMs
            );
            worker.postMessage(job.taskData);
        });
        renderWorkers(this);
    }

    handleFailure(worker, reason) {
        if (this.destroyed) return;
        clearTimeout(worker.timer);
        const job = worker.job;
        const index = this.workers.indexOf(worker);
        worker.terminate();
        this.workers[index] = this.spawn(worker.id);

        if (job && job.attempts < this.retries) {
            job.attempts++;
            console.warn(`${reason}, retrying (attempt ${job.attempts})`);
            this.queue.unshift(job);
        } else if (job) {
            job.reject(new Error(reason));
        }
        this.pump();
    }

    terminate() {
        this.destroyed = true;
        this.queue.forEach((job) => job.reject(new Error('Pool terminated')));
        this.queue = [];
        this.workers.forEach((worker) => {
            clearTimeout(worker.timer);
            worker.terminate();
        });
    }
}

// ============================================================
// Worker: count primes in [from, to], report progress
// ============================================================

const workerCode = `
  self.onmessage = (event) => {
    const { from, to } = event.data;
    let count = 0;
    const span = to - from;

    for (let n = Math.max(2, from); n <= to; n++) {
      if (n % 20000 === 0) {
        self.postMessage({ type: 'progress',
          percent: Math.round(((n - from) / span) * 100) });
      }
      if (n > 2 && n % 2 === 0) continue;
      let prime = true;
      for (let d = 3; d * d <= n; d += 2) {
        if (n % d === 0) { prime = false; break; }
      }
      if (prime) count++;
    }
    self.postMessage({ type: 'done', from, to, count });
  };
`;

// ============================================================
// Benchmark runner: split range into many chunks.
// Workers pull the next chunk when free, so a slow chunk
// never blocks the rest (dynamic load balancing).
// ============================================================

let pool = null;
let running = false;
const history = [];

function renderWorkers(activePool) {
    if (!activePool) return;
    $('workers').innerHTML = activePool.workers.map((worker) => `
    <div class="worker-card">
      <div class="name">
        <span>${worker.busy ? '⚙️' : '💤'} Worker ${worker.id}</span>
        <span class="chunks">${worker.chunksDone} chunks</span>
      </div>
      <div class="range">${worker.busy ? worker.currentRange : 'idle'}</div>
      <div class="mini-track">
        <div class="mini-bar" id="mini-bar-${worker.id}"></div>
      </div>
    </div>
  `).join('');
}

$('run-btn').addEventListener('click', async () => {
    if (running) return;
    running = true;

    const limit = Number($('limit-select').value);
    const poolSize = Number($('pool-select').value);
    const chunkCount = Number($('chunk-select').value);

    pool = new AdvancedPool(workerCode, poolSize);
    $('run-btn').disabled = true;
    $('cancel-btn').hidden = false;
    $('overall-bar').style.width = '0%';
    renderWorkers(pool);

    // Build chunks
    const chunkSize = Math.ceil(limit / chunkCount);
    const chunks = [];
    for (let from = 2; from <= limit; from += chunkSize) {
        chunks.push({ from, to: Math.min(limit, from + chunkSize - 1) });
    }

    let chunksFinished = 0;
    const start = performance.now();

    try {
        const results = await Promise.all(chunks.map((chunk) =>
            pool.run(chunk, {
                onProgress: ({ percent }) => {
                    // Find which worker is on this chunk via pool state
                    pool.workers.forEach((worker) => {
                        if (worker.busy &&
                            worker.currentRange ===
                            `${fmt(chunk.from)}–${fmt(chunk.to)}`) {
                            const bar = $(`mini-bar-${worker.id}`);
                            if (bar) bar.style.width = `${percent}%`;
                        }
                    });
                },
            }).then((result) => {
                chunksFinished++;
                $('overall-bar').style.width =
                    `${(chunksFinished / chunks.length) * 100}%`;
                $('status').innerHTML =
                    `Chunk <strong>${chunksFinished}/${chunks.length}</strong> done…`;
                return result;
            })
        ));

        const totalPrimes = results.reduce((sum, r) => sum + r.count, 0);
        const ms = Math.round(performance.now() - start);

        $('status').innerHTML =
            `✅ <strong>${fmt(totalPrimes)}</strong> primes up to ${fmt(limit)} ` +
            `in <strong>${fmt(ms)}ms</strong> with ${poolSize} worker(s), ` +
            `${chunks.length} chunks.`;

        history.unshift({ limit, poolSize, chunks: chunks.length, ms, totalPrimes });
        renderHistory();
    } catch (error) {
        $('status').textContent = `⏹ ${error.message}`;
    } finally {
        pool.terminate();
        pool = null;
        running = false;
        $('run-btn').disabled = false;
        $('cancel-btn').hidden = true;
    }
});

$('cancel-btn').addEventListener('click', () => {
    pool?.terminate(); // rejects queued jobs, kills running workers
});

function renderHistory() {
    // Speedup measured against the slowest 1-worker run of same limit
    $('history').innerHTML = history.map((run) => {
        const baseline = history.find(
            (h) => h.limit === run.limit && h.poolSize === 1);
        const speedup = baseline && run.poolSize > 1
            ? `<span class="speedup">${(baseline.ms / run.ms).toFixed(2)}× faster</span>`
            : '';
        return `
      <div class="history-row">
        <span>${fmt(run.limit)} · ${run.poolSize} worker(s) · ${run.chunks} chunks</span>
        <span>${fmt(run.totalPrimes)} primes · <strong>${fmt(run.ms)}ms</strong> ${speedup}</span>
      </div>`;
    }).join('');
}

$('year').textContent = new Date().getFullYear();