const $ = id => document.getElementById(id);
const orig = $("original"), out = $("result");
const ctx = orig.getContext("2d", { willReadFrequently: true });
const octx = out.getContext("2d", { willReadFrequently: true });

const MAX_W = 1600, MAX_H = 1200;

/* Worker source. One worker is created once and reused, instead of
   creating and terminating a new one for every effect. */
const WORKER_CODE = `
const KERNELS = {
    blur:    [1,2,1, 2,4,2, 1,2,1],
    sharpen: [0,-1,0, -1,5,-1, 0,-1,0],
    edge:    [-1,-1,-1, -1,8,-1, -1,-1,-1],
    emboss:  [-2,-1,0, -1,1,1, 0,1,2]
};

function applyPixel(d, i, effect, amount) {
    const r = d[i], g = d[i+1], b = d[i+2];
    switch (effect) {
        case "grayscale": {
            const v = .2126*r + .7152*g + .0722*b;
            d[i]   = r + (v - r) * amount;
            d[i+1] = g + (v - g) * amount;
            d[i+2] = b + (v - b) * amount;
            break;
        }
        case "sepia": {
            const sr = Math.min(255, .393*r + .769*g + .189*b);
            const sg = Math.min(255, .349*r + .686*g + .168*b);
            const sb = Math.min(255, .272*r + .534*g + .131*b);
            d[i] = r + (sr - r) * amount;
            d[i+1] = g + (sg - g) * amount;
            d[i+2] = b + (sb - b) * amount;
            break;
        }
        case "invert":
            d[i]   = r + (255 - 2*r) * amount;
            d[i+1] = g + (255 - 2*g) * amount;
            d[i+2] = b + (255 - 2*b) * amount;
            break;
        case "brightness": {
            const add = amount * 120 - 20;
            d[i] = r + add; d[i+1] = g + add; d[i+2] = b + add;
            break;
        }
        case "contrast": {
            const f = 1 + amount * 1.6;
            d[i]   = (r - 128) * f + 128;
            d[i+1] = (g - 128) * f + 128;
            d[i+2] = (b - 128) * f + 128;
            break;
        }
        case "saturate": {
            const gray = .2126*r + .7152*g + .0722*b;
            const f = 1 + amount * 2;
            d[i]   = gray + (r - gray) * f;
            d[i+1] = gray + (g - gray) * f;
            d[i+2] = gray + (b - gray) * f;
            break;
        }
        case "threshold": {
            const v = (.2126*r + .7152*g + .0722*b) > (1 - amount) * 255 ? 255 : 0;
            d[i] = d[i+1] = d[i+2] = v;
            break;
        }
        case "posterize": {
            const levels = Math.max(2, Math.round(16 - amount * 13));
            const step = 255 / (levels - 1);
            d[i]   = Math.round(r / step) * step;
            d[i+1] = Math.round(g / step) * step;
            d[i+2] = Math.round(b / step) * step;
            break;
        }
    }
}

function convolve(src, width, height, kernel, amount, report) {
    const d = src.data;
    const copy = new Uint8ClampedArray(d);
    const sum = kernel.reduce((a, b) => a + b, 0) || 1;
    const passes = 1 + Math.round(amount * 2);
    let input = copy;

    for (let pass = 0; pass < passes; pass++) {
        const output = new Uint8ClampedArray(input);
        for (let y = 0; y < height; y++) {
            for (let x = 0; x < width; x++) {
                let r = 0, g = 0, b = 0;
                for (let ky = -1; ky <= 1; ky++) {
                    for (let kx = -1; kx <= 1; kx++) {
                        const px = Math.min(width - 1, Math.max(0, x + kx));
                        const py = Math.min(height - 1, Math.max(0, y + ky));
                        const idx = (py * width + px) * 4;
                        const weight = kernel[(ky + 1) * 3 + (kx + 1)];
                        r += input[idx] * weight;
                        g += input[idx+1] * weight;
                        b += input[idx+2] * weight;
                    }
                }
                const i = (y * width + x) * 4;
                output[i] = r / sum;
                output[i+1] = g / sum;
                output[i+2] = b / sum;
            }
            if (y % 40 === 0) report((pass + y / height) / passes);
        }
        input = output;
    }
    d.set(input);
}

onmessage = e => {
    const { data, effect, intensity } = e.data;
    const amount = intensity / 100;
    const t0 = performance.now();
    const report = p => postMessage({ type: "progress", pct: Math.round(p * 100) });

    if (KERNELS[effect]) {
        convolve(data, data.width, data.height, KERNELS[effect], amount, report);
    } else {
        const d = data.data;
        const rows = data.height, rowSize = data.width * 4;
        for (let y = 0; y < rows; y++) {
            const start = y * rowSize;
            for (let i = start; i < start + rowSize; i += 4) applyPixel(d, i, effect, amount);
            if (y % 40 === 0) report(y / rows);
        }
    }
    postMessage(
        { type: "done", data, ms: performance.now() - t0 },
        [data.data.buffer]
    );
};`;

const worker = new Worker(
    URL.createObjectURL(new Blob([WORKER_CODE], { type: "text/javascript" }))
);

let hasImage = false;
let processing = false;
let beat = 0;
let workerStart = 0;

/* The heartbeat proves the UI thread is free while the worker runs */
setInterval(() => { $("heartbeat").textContent = ++beat; }, 500);

worker.onmessage = e => {
    if (e.data.type === "progress") {
        $("bar").style.width = e.data.pct + "%";
        $("progress-pill").textContent = `Processing ${e.data.pct}%`;
        return;
    }
    octx.putImageData(e.data.data, 0, 0);
    const total = performance.now() - workerStart;
    $("time").textContent = total.toFixed(1) + " ms";
    $("bar").style.width = "100%";
    $("progress-pill").textContent = "Done";
    $("progress-pill").className = "pill done";
    $("status").textContent =
        `Processing complete. Worker compute ${e.data.ms.toFixed(1)} ms, ` +
        `round trip ${total.toFixed(1)} ms. Watch the heartbeat: it never stopped.`;
    processing = false;
    $("apply").disabled = false;
    $("download").disabled = false;
};
worker.onerror = () => {
    processing = false;
    $("apply").disabled = false;
    $("status").textContent = "Worker error. Try a smaller image.";
};

/* ---------- Loading images ---------- */

function setCanvasSize(w, h) {
    [orig, out].forEach(c => { c.width = w; c.height = h; });
    $("size").textContent = `${w} × ${h}`;
    hasImage = true;
    $("apply").disabled = $("reset").disabled = false;
    $("download").disabled = true;
    $("time").textContent = $("main-time").textContent = "—";
    $("bar").style.width = "0%";
    $("progress-pill").textContent = "Ready";
    $("progress-pill").className = "pill";
}

function loadFile(file) {
    if (!file || !file.type.startsWith("image/")) {
        $("status").textContent = "That file is not an image.";
        return;
    }
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
        const scale = Math.min(1, MAX_W / image.width, MAX_H / image.height);
        const w = Math.max(1, Math.round(image.width * scale));
        const h = Math.max(1, Math.round(image.height * scale));
        setCanvasSize(w, h);
        ctx.drawImage(image, 0, 0, w, h);
        octx.drawImage(image, 0, 0, w, h);
        $("status").textContent = scale < 1
            ? `Loaded ${file.name}, scaled from ${image.width} × ${image.height} to ${w} × ${h}. Ready to process.`
            : `Loaded ${file.name}. Ready to process.`;
        URL.revokeObjectURL(url);
    };
    image.onerror = () => {
        $("status").textContent = "Could not load that image.";
        URL.revokeObjectURL(url);
    };
    image.src = url;
}

/* A generated sample, so the project demos well with no upload */
$("sample").onclick = () => {
    const w = 1200, h = 800;
    setCanvasSize(w, h);
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, "#2b4c9b");
    sky.addColorStop(.55, "#e88ca0");
    sky.addColorStop(1, "#f7c873");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = "#fff3c4";
    ctx.beginPath();
    ctx.arc(w * .72, h * .34, 80, 0, Math.PI * 2);
    ctx.fill();

    const ridge = (base, amp, color, seed) => {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(0, h);
        for (let x = 0; x <= w; x += 20) {
            ctx.lineTo(x, base - Math.abs(Math.sin(x / 170 + seed)) * amp
                             - Math.sin(x / 47 + seed) * 18);
        }
        ctx.lineTo(w, h);
        ctx.closePath();
        ctx.fill();
    };
    ridge(h * .72, 150, "#4a4e8f", 1);
    ridge(h * .84, 120, "#2e3566", 4);
    ridge(h * .96, 80, "#171d3d", 8);

    ctx.fillStyle = "#ffffffcc";
    for (let i = 0; i < 90; i++) {
        ctx.fillRect(Math.random() * w, Math.random() * h * .4, 2, 2);
    }
    octx.drawImage(orig, 0, 0);
    $("status").textContent = "Sample image ready. Try Edge detect or Posterize.";
};

$("file").onchange = e => loadFile(e.target.files[0]);

["dragenter", "dragover"].forEach(ev =>
    document.addEventListener(ev, e => { e.preventDefault(); document.body.classList.add("dragging"); }));
["dragleave", "drop"].forEach(ev =>
    document.addEventListener(ev, e => { e.preventDefault(); document.body.classList.remove("dragging"); }));
document.addEventListener("drop", e => loadFile(e.dataTransfer.files[0]));
document.addEventListener("paste", e => {
    const item = [...(e.clipboardData?.items || [])].find(i => i.type.startsWith("image/"));
    if (item) loadFile(item.getAsFile());
});

/* ---------- Processing ---------- */

$("intensity").oninput = e => { $("intensity-value").textContent = e.target.value; };

$("apply").onclick = () => {
    if (!hasImage || processing) return;
    const effect = $("effect").value;
    const intensity = +$("intensity").value;

    /* getImageData returns a copy, so transferring its buffer to the
       worker does not detach the original canvas pixels. */
    const data = ctx.getImageData(0, 0, orig.width, orig.height);

    processing = true;
    workerStart = performance.now();
    $("apply").disabled = true;
    $("bar").style.width = "0%";
    $("progress-pill").textContent = "Processing 0%";
    $("progress-pill").className = "pill working";
    $("status").textContent = "Processing in background worker…";

    worker.postMessage({ data, effect, intensity }, [data.data.buffer]);

    if ($("compare-main").checked) runOnMainThread(effect, intensity);
};

/* Same pixel math on the UI thread, to feel the freeze.
   Only the per-pixel effects are duplicated here. */
function runOnMainThread(effect, intensity) {
    const data = ctx.getImageData(0, 0, orig.width, orig.height);
    const d = data.data;
    const amount = intensity / 100;
    const t0 = performance.now();
    for (let i = 0; i < d.length; i += 4) {
        const r = d[i], g = d[i + 1], b = d[i + 2];
        if (effect === "grayscale") {
            const v = .2126 * r + .7152 * g + .0722 * b;
            d[i] = r + (v - r) * amount;
            d[i + 1] = g + (v - g) * amount;
            d[i + 2] = b + (v - b) * amount;
        } else if (effect === "invert") {
            d[i] = r + (255 - 2 * r) * amount;
            d[i + 1] = g + (255 - 2 * g) * amount;
            d[i + 2] = b + (255 - 2 * b) * amount;
        } else if (effect === "sepia") {
            d[i] = r + (Math.min(255, .393 * r + .769 * g + .189 * b) - r) * amount;
            d[i + 1] = g + (Math.min(255, .349 * r + .686 * g + .168 * b) - g) * amount;
            d[i + 2] = b + (Math.min(255, .272 * r + .534 * g + .131 * b) - b) * amount;
        } else {
            d[i] = r + amount * 100;
            d[i + 1] = g + amount * 100;
            d[i + 2] = b + amount * 100;
        }
    }
    $("main-time").textContent = (performance.now() - t0).toFixed(1) + " ms";
}

$("reset").onclick = () => {
    if (!hasImage) return;
    octx.drawImage(orig, 0, 0);
    $("time").textContent = $("main-time").textContent = "—";
    $("bar").style.width = "0%";
    $("progress-pill").textContent = "Ready";
    $("progress-pill").className = "pill";
    $("download").disabled = true;
    $("status").textContent = "Original restored.";
};

/* Hold the processed canvas to peek at the original */
let savedResult = null;
out.addEventListener("pointerdown", () => {
    if (!hasImage) return;
    savedResult = octx.getImageData(0, 0, out.width, out.height);
    octx.drawImage(orig, 0, 0);
});
["pointerup", "pointerleave", "pointercancel"].forEach(ev =>
    out.addEventListener(ev, () => {
        if (savedResult) { octx.putImageData(savedResult, 0, 0); savedResult = null; }
    }));

$("download").onclick = () => {
    const a = document.createElement("a");
    a.href = out.toDataURL("image/jpeg", 0.92);
    a.download = `image-lab-${$("effect").value}.jpg`;
    a.click();
};