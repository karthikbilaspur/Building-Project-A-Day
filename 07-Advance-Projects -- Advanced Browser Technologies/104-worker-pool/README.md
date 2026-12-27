# 🏊 Worker Pool Basics

The worker pool pattern in ~40 lines of vanilla JS:
create N workers once, queue tasks, free workers pull
the next task, each task returns a Promise.
Demo: prime-counting tasks, live worker cards showing
busy/idle, queue length and completion log.
Pool size = min(4, navigator.hardwareConcurrency).
Run: open index.html one level below repo root so
`../nav.css` / `../nav.js` resolve.
Made by V.Karthik · KarthikCodingSolutions · MIT
