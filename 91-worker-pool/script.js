// ============================================================
// Worker Pool Basics — script.js
// The whole pool pattern in ~40 lines. Reuse this anywhere.
// ============================================================

const $ = (id) => document.getElementById(id);

// ---------- The Pool ----------
class WorkerPool {
    constructor(workerCode, size) {
        this.queue = [];
        this.workers = [];
        const url = URL.createObjectURL(
            new Blob([workerCode], { type: 'text/javascript' })
        );

        for (let i = 0; i < size; i++) {
            const worker = new Worker(url);
            worker.id = i + 1;
            worker.busy = false;
            worker.onmessage = (event) => {
                worker.busy = false;
                worker.resolve(event.data);
                this.next();
                renderWorkers();
            };
            this.workers.push(worker);
        }
    }

    /** Queue a task. Returns a Promise for its result. */
    run(taskData) {
        return new Promise((resolve) => {
            this.queue.push({ taskData, resolve });
            this.next();
            renderWorkers();
        });
    }

    /** Give queued tasks to any free workers. */
    next() {
        this.workers.forEach((worker) => {
            if (worker.busy || this.queue.length === 0) return;
            const { taskData, resolve } = this.queue.shift();
            worker.busy = true;
            worker.currentTask = taskData.taskId;
            worker.resolve = resolve;
            worker.postMessage(taskData);
        });
    }
}

// ---------- Worker code: count primes in a range ----------
const workerCode = `
  self.onmessage = (event) => {
    const { taskId, limit } = event.data;
    const start = Date.now();
    let count = 0;
    for (let n = 2; n <= limit; n++) {
      let prime = true;
      for (let d = 2; d * d <= n; d++) {
        if (n % d === 0) { prime = false; break; }
      }
      if (prime) count++;
    }
    self.postMessage({ taskId, limit, count, ms: Date.now() - start });
  };
`;

const POOL_SIZE = Math.min(4, navigator.hardwareConcurrency || 4);
const pool = new WorkerPool(workerCode, POOL_SIZE);
$('pool-size').textContent = POOL_SIZE;

// ---------- UI ----------
let nextTaskId = 1;
let doneCount = 0;

function renderWorkers() {
    $('queue-size').textContent = pool.queue.length;
    $('workers').innerHTML = pool.workers.map((worker) => `
    <div class="worker-card ${worker.busy ? 'busy' : ''}">
      <div class="icon">${worker.busy ? '⚙️' : '💤'}</div>
      <div class="name">Worker ${worker.id}</div>
      <div class="state">${worker.busy ? `Task #${worker.currentTask}` : 'idle'}</div>
    </div>
  `).join('');
}

function log(kind, text) {
    document.querySelector('.log .empty')?.remove();
    const entry = document.createElement('p');
    entry.className = kind;
    entry.textContent = text;
    $('log').prepend(entry);
}

async function addTask() {
    const taskId = nextTaskId++;
    const limit = 50000 + Math.floor(Math.random() * 150000);
    log('queued', `⏳ Task #${taskId} queued (primes up to ${limit.toLocaleString()})`);

    const result = await pool.run({ taskId, limit });

    doneCount++;
    $('done-count').textContent = doneCount;
    log('done',
        `✅ Task #${result.taskId}: ${result.count.toLocaleString()} primes ` +
        `up to ${result.limit.toLocaleString()} in ${result.ms}ms`);
}

$('add-one-btn').addEventListener('click', addTask);
$('add-ten-btn').addEventListener('click', () => {
    for (let i = 0; i < 10; i++) addTask();
});
$('clear-btn').addEventListener('click', () => {
    $('log').innerHTML = '<p class="empty">Log cleared.</p>';
});

renderWorkers();
$('year').textContent = new Date().getFullYear();