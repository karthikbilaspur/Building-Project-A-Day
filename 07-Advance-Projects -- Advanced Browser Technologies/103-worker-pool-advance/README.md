
# ⚙️ Advanced Worker Pool

Project 103 · Parallel prime counting with a Web Worker pool

Split one heavy job across CPU cores, watch each worker live, and measure the speedup against single-threaded JavaScript. No frameworks, no build step.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Web Workers](https://img.shields.io/badge/Web_Workers-FF6F00?style=for-the-badge)
![License](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)

[▶ Live Demo](index.html) · [🐛 Report Bug](../../issues) · [✨ Request Feature](../../issues)

<!-- Add a screenshot / GIF here: ![Demo](output-images/demo.gif) -->

</>

---

## 📖 About

Part of my Building-Projects-A-Day challenge. JavaScript normally runs on one thread, so a heavy loop freezes the page. This project counts prime numbers up to 5 million using a pool of Web Workers, each pulling chunks from a shared queue, while the UI stays smooth and reports live telemetry.

## ✨ Features

| Feature | Details |

|---|---|
| 🧵 Worker pool | 1 to 8 workers created from a Blob, no separate worker file needed |
| 📦 Chunk queue | Work split into 8 to 256 chunks; idle workers pull the next job |
| ⚖ Load balancing | More chunks than workers, so fast workers take extra work |
| 📊 Live telemetry | Progress, elapsed, ETA, completed chunks, prime count, throughput |
| 🖥 Per-worker cards | Current chunk and range, chunks done, primes found, last chunk time |
| 🏁 Single-thread baseline | Runs the same algorithm on the main thread and reports real speedup |
| ✅ Result verification | Count checked against known π(x) values |
| 🧠 Smart default | Worker count preselected from `navigator.hardwareConcurrency` |
| ⏹ Cancel | Terminates all workers instantly |
| 🕘 Run history | Last 12 runs saved in `localStorage`, with speedup |
| 🎨 Responsive UI | Stat grid and worker cards adapt to mobile |

## 🛠 Tech Stack

- HTML5 semantic markup, ARIA live region
- CSS3 Grid, Flexbox, custom properties, responsive
- Vanilla JavaScript Web Workers, Blob URLs, `postMessage`, `performance.now()`, `localStorage`

## 📁 Project Structure

```text
103-advanced-worker-pool/
├── index.html       # Controls, stats, worker activity, history
├── styles.css       # Panels, stat grid, worker cards, progress bars
├── script.js        # Worker pool, job queue, telemetry, baseline, history
├── output-images/   # Screenshots and output images
└── README.md        # You are here
```

> Also uses shared parent files `../../nav.css` and `../../nav.js` for previous/next project navigation. The worker code lives inside `script.js` as a Blob, so there is no `worker.js` file to keep in sync.

## 🚀 Getting Started

```bash
git clone https://github.com/<your-username>/Building-Projects-A-Day.git
cd Building-Projects-A-Day/103-advanced-worker-pool
python -m http.server 8000
# visit http://localhost:8000
```

Use a local server rather than `file://`, since worker and nav loading can be restricted on file URLs in some browsers.

## 🎮 Usage

- Pick a workload: count primes below 500k, 1.5M, 3M, or 5M
- Pick workers and chunks. Try 1 worker first, then 4, and compare
- Leave Compare with single-thread on to measure speedup
- Watch worker cards pull chunks from the queue
- Cancel stops everything immediately

Things worth trying:

| Experiment | What it shows |

|---|---|
| 1 worker vs 4 workers | Parallel speedup, and where it stops scaling |
| 8 chunks vs 128 chunks | Load balancing: bigger numbers take longer to test |
| Workers beyond your core count | Oversubscription, more workers stops helping |
| 500k workload | Worker startup overhead can eat the gains on small jobs |

## 🧠 How It Works

1. Split. The range `[2, limit)` is divided into near-equal chunks, each a job `{ id, a, b }`.
2. Pool. Workers are created from a Blob URL containing the prime-counting code.
3. Dispatch. Each worker gets one job. When it replies with `{ id, count, ms }`, the main thread immediately sends it the next job from the queue. This pull model is the load balancer: a worker that finishes early simply takes more chunks.
4. Aggregate. Counts are summed, telemetry is repainted, and when all chunks return the workers are terminated.
5. Verify. The total is checked against known values: π(500,000) = 41,538, π(1,500,000) = 114,155, π(3,000,000) = 216,816, π(5,000,000) = 348,513.
6. Baseline. The identical algorithm runs on the main thread in `setTimeout` slices so the page does not freeze, giving an honest speedup figure.

The prime test itself uses trial division skipping even numbers and multiples of 3, checking only divisors of the form 6k ± 1.

## ⚠️ Limitations

- Speedup is capped by physical cores and by how evenly chunks finish. Expect less than the worker count.
- Small workloads may be slower in parallel because worker startup and `postMessage` overhead dominate.
- Trial division is deliberately CPU-heavy for benchmarking. A sieve would be far faster but is harder to split across workers without shared memory.
- Results vary with device, browser, thermals, and background load. Compare runs on the same machine.
- Run history is stored locally in this browser only, under the `103:` prefix.

## 🔮 Roadmap

- [x] Worker pool with chunk queue
- [x] Live per-worker telemetry and ETA
- [x] Single-thread baseline and speedup
- [x] Result verification against π(x)
- [ ] Speedup chart across worker counts (1, 2, 4, 8 auto-run)
- [ ] Segmented sieve workload to compare algorithms
- [ ] `SharedArrayBuffer` + `Atomics` shared counter
- [ ] Transferable objects demo with image processing
- [ ] Export history as CSV

## 🤝 Contributing

Issues and PRs are welcome. Fork, branch, commit, open a PR.

## 📄 License

Distributed under the MIT License.

## 👨‍💻 Author

V. Karthik, built as part of the Building-Projects-A-Day challenge.

⭐ Star the repo if this helped you · [⬅ 102 · Chess](../102-chess-using-ai/) · [Next Project ➡](../)
