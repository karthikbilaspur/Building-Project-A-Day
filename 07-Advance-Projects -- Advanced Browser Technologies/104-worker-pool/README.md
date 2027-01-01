
# 🧵 Worker Pool Basics

Project 104 · A priority task queue on a real Web Worker pool

Add jobs, prioritise them, pause the queue, and watch workers process tasks concurrently, with retries and timing stats. No frameworks, no build step.

[HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
[CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
[JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
[Web Workers](https://img.shields.io/badge/Web_Workers-FF6F00?style=for-the-badge)
[License](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)

[▶ Live Demo](index.html) · [🐛 Report Bug](../../issues) · [🐛 Report Bug](../../issues) · [✨ Request Feature](../../issues)

<!-- Add a screenshot / GIF here: ![Demo](output-images/demo.gif) -->

</div>

---

## 📖 About

Part of my Building-Projects-A-Day challenge. Project 103 split one big job across workers. This project does the opposite: many small jobs arrive over time and a fixed pool of workers pulls them from a priority queue. That is the pattern behind job queues, image processing pipelines, and background task systems.

Tasks run on real Web Workers doing CPU work, not `setTimeout` simulations, so the page stays responsive even with heavy tasks running.

## ✨ Features

| Feature | Details |

|---|---|
| 🧵 Real worker pool | 1 to 6 Web Workers created from a Blob, no separate worker file |
| 🔴 Priority queue | High, normal, and low priority; FIFO within each priority |
| 🎲 Auto priority | 25% of tasks randomly become high priority |
| 📦 Batch adding | Add 1, 10, or a mixed batch of 12 random tasks |
| ⏸ Pause / resume | Running tasks finish, queued tasks wait |
| 🔁 Automatic retry | About 1 in 8 first attempts fail and are retried once |
| ❌ Cancellation | Cancel individual queued tasks or all queued tasks |
| 📊 Live stats | Queued, running, completed, failed |
| ⏱ Timing stats | Average wait time, average run time, throughput, pool utilisation |
| 🖥 Worker cards | Current task, live progress bar from the worker, completed count |
| 🧹 Queue management | Clear finished tasks without touching queued or running ones |
| 🎨 Responsive UI | Stat grid and worker cards adapt to mobile |

## 🛠 Tech Stack

- HTML5 semantic markup
- CSS3 Grid, Flexbox, custom properties, responsive
- Vanilla JavaScript Web Workers, Blob URLs, `postMessage`, priority queue, `performance.now()`

## 📁 Project Structure

```text
104-worker-pool-basics/
├── index.html       # Controls, stats, workers, task queue
├── styles.css       # Panels, stat grid, worker cards, task rows
├── script.js        # Worker pool, priority queue, retries, stats
├── output-images/   # Screenshots and output images
└── README.md        # You are here
```

> Also uses shared parent files `../../nav.css` and `../../nav.js` for previous/next project navigation. Worker code lives inside `script.js` as a Blob, so there is no `worker.js` file to keep in sync.

## 🚀 Getting Started

```bash
git clone https://github.com/<your-username>/Building-Projects-A-Day.git
cd Building-Projects-A-Day/104-worker-pool-basics
python -m http.server 8000
# visit http://localhost:8000
```

Use a local server rather than `file://`, since worker and nav loading can be restricted on file URLs in some browsers.

## 🎮 Usage

- Choose pool size, task type, and priority
- Add task, Add 10 tasks, or Add mixed batch
- Watch high-priority tasks jump ahead of normal ones
- Pause queue to stop dispatching while running tasks finish
- Cancel queued tasks individually, or clear finished ones

Things worth trying:

| Experiment | What it shows |

|---|---|
| Pool size 1, add 10 normal tasks | Serial processing, average wait time climbs |
| Pool size 6, add 10 normal tasks | Concurrency, wait time collapses |
| Pause, add mixed batch, resume | Priority ordering in action |
| Heavy tasks with a small pool | Pool utilisation pinned at 100%, queue backs up |
| Scroll and click during heavy tasks | UI stays responsive because work is off-thread |

## 🧠 How It Works

1. Enqueue. Each task gets an id, kind, priority, attempt count, and queue timestamp.
2. Schedule. Whenever a worker is idle and the queue is not paused, the scheduler picks the highest-priority queued task, oldest first within that priority.
3. Dispatch. The task is sent to the worker with `postMessage`. The worker burns CPU for roughly its target duration, quick 0.7s, normal 1.6s, heavy 3s, and reports progress every 10%.
4. Settle. On success the task is marked done with its wait and run times. On failure it is requeued for one retry, then marked failed.
5. Measure. Average wait, average run, throughput over the last 10 seconds, and pool utilisation are derived from task timestamps.

### 103 vs 104

|  | 103 Advanced Worker Pool | 104 Worker Pool Basics |

|---|---|---|
| Shape of work | One job split into chunks | Many jobs arriving over time |
| Scheduling | Workers pull chunks until done | Priority queue, FIFO within priority |
| Goal | Finish faster, measure speedup | Keep up, measure wait and throughput |
| Failure handling | Cancel terminates everything | Per-task retry, then fail |

## ⚠️ Limitations

- Task durations are simulated CPU burn, not useful work. The point is scheduling behaviour.
- Running tasks cannot be cancelled individually, only queued ones. Cancelling a running task would require terminating and recreating its worker.
- Priority is strict, so a steady stream of high-priority tasks can starve low-priority ones. Production queues usually add aging, where waiting tasks gradually gain priority.
- Pool size can only change while no tasks are running.
- Nothing is persisted. Refreshing clears the queue.

## 🔮 Roadmap

- [x] Real Web Worker pool
- [x] Priority queue with FIFO ordering
- [x] Pause, cancel queued, clear finished
- [x] Retry on failure
- [x] Wait, run, throughput, and utilisation stats
- [ ] Priority aging to prevent starvation
- [ ] Cancel a running task by restarting its worker
- [ ] Delayed tasks and scheduled tasks
- [ ] Concurrency limit per task type
- [ ] Persist queue in `localStorage`

## 🤝 Contributing

Issues and PRs are welcome. Fork, branch, commit, open a PR.

## 📄 License

Distributed under the MIT License.

## 👨‍💻 Author

V. Karthik, built as part of the Building-Projects-A-Day challenge.

⭐ Star the repo if this helped you · [⬅ 103 · Advanced Worker Pool](../103-advanced-worker-pool/) · [Next Project ➡](../)
