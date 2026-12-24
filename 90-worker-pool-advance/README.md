# 🚀 Advanced Worker Pool

Parallel prime counting with a production-style pool.

## ✨ Advanced features

- Dynamic chunking: range split into 8/40/120 chunks;
  free workers pull the next chunk, so uneven chunk costs
  (big numbers are slower) balance themselves
- Priority queue: higher-priority tasks jump the line
- Timeout + retry: stuck/crashed worker is terminated,
  respawned, and its job retried automatically
- Cancellation: terminate pool, queued jobs reject
- Per-worker cards: current range, chunks completed,
  live progress bar; overall progress too
- Benchmark history with speedup vs your 1-worker run
- Pool size 1/2/4/8 to find your CPU's sweet spot

## 🧠 Try this

Run 3,000,000 with 1 worker, then 4 workers, then
8 workers. Speedup flattens near your core count.
Then compare 8 chunks vs 120 chunks at 4 workers:
more chunks = better load balancing, more message overhead.

## 🚀 Run

Open `index.html`. Keep the folder one level below the repo
root so `../nav.css` and `../nav.js` resolve.

## 🛠 Tech

HTML5 · CSS · Vanilla JS · Web Workers API

Made with ❤️ by V.Karthik · KarthikCodingSolutions · MIT
