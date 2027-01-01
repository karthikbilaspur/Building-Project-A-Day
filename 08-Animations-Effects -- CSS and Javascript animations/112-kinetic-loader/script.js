const PROJECT_ID = "41";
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

const CIRCUMFERENCE = 2 * Math.PI * 42;   // 263.9, matches r="42"

const LOADERS = {
    kinetic: { name: "Kinetic squares", html: "<i></i><i></i><i></i><i></i>" },
    ring: {
        name: "Circular progress",
        html: '<svg viewBox="0 0 100 100" aria-hidden="true"><circle class="track" cx="50" cy="50" r="42"></circle><circle class="progress" cx="50" cy="50" r="42"></circle></svg><span id="ringValue">0%</span>'
    },
    dots:    { name: "Bouncing dots",  html: "<i></i><i></i><i></i>" },
    bars:    { name: "Equalizer bars", html: "<i></i><i></i><i></i><i></i><i></i>" },
    spinner: { name: "Spinner",        html: "" },
    pulse:   { name: "Pulse rings",    html: "<i></i><i></i><i></i>" }
};

let type = store.get("type", "kinetic");
let colour = store.get("colour", "#a8e063");
let size = store.get("size", 1);
let speed = store.get("speed", 1);
let duration = store.get("duration", 5);
let behaviour = store.get("behaviour", "linear");

let raf = null;
let startedAt = 0;
let elapsedBeforePause = 0;
let running = false;
let paused = false;
let progress = 0;

$("loaderType").value = type;
$("color").value = colour;
$("size").value = size;
$("speed").value = speed;
$("duration").value = duration;
$("behaviour").value = behaviour;

/* ---------- Rendering ---------- */

function buildLoader() {
    const loader = $("loader");
    loader.className = "loader " + type;
    loader.innerHTML = LOADERS[type].html;
    $("codeTitle").textContent = LOADERS[type].name + " CSS";
    paint(progress);
    updateSnippet();
}

function paint(p) {
    progress = p;
    const value = Math.round(p * 100);
    const indeterminate = behaviour === "indeterminate" && running;

    $("progressBar").style.width = indeterminate ? "" : value + "%";
    document.querySelector(".progress-track")
        .classList.toggle("indeterminate", indeterminate);
    $("progressText").textContent = indeterminate ? "Working…" : value + "%";
    $("loader").setAttribute("aria-valuenow", value);

    const ringValue = $("ringValue");
    const ringProgress = document.querySelector(".ring .progress");
    if (ringValue) ringValue.textContent = indeterminate ? "…" : value + "%";
    if (ringProgress) {
        ringProgress.style.strokeDashoffset =
            CIRCUMFERENCE * (1 - (indeterminate ? 0.25 : p));
    }
}

function applySettings() {
    const root = document.documentElement.style;
    root.setProperty("--loader-accent", colour);
    root.setProperty("--loader-size", size);
    root.setProperty("--loader-speed", speed);
    $("sizeLabel").textContent = size.toFixed(1) + "×";
    $("speedLabel").textContent = speed.toFixed(1) + "×";
    $("durationLabel").textContent = duration + " seconds";
    updateSnippet();
}

/* ---------- Simulation ---------- */

/* Maps elapsed fraction to displayed progress, so the bar can behave
   like real loading instead of a perfect ramp. */
function shape(t) {
    if (behaviour === "ease") return 1 - Math.pow(1 - t, 3);
    if (behaviour === "stalls") {
        /* Fast start, long stall around 60%, then a rush to finish */
        if (t < 0.3) return t * 2;
        if (t < 0.75) return 0.6 + (t - 0.3) * 0.22;
        return 0.7 + (t - 0.75) * 1.2;
    }
    return t;
}

function tick(now) {
    const elapsedMs = elapsedBeforePause + (now - startedAt);
    const t = Math.min(elapsedMs / (duration * 1000), 1);
    paint(Math.min(shape(t), 1));
    $("elapsedText").textContent =
        `${(elapsedMs / 1000).toFixed(1)}s of ${duration}s`;

    if (t < 1) {
        raf = requestAnimationFrame(tick);
    } else {
        finish();
    }
}

function start() {
    cancelAnimationFrame(raf);
    running = true;
    paused = false;
    elapsedBeforePause = 0;
    startedAt = performance.now();
    $("stateLabel").textContent = "Running";
    $("status").textContent = "";
    $("pause").disabled = false;
    $("pause").textContent = "Pause";
    $("start").textContent = "Restart demo";
    paint(0);
    raf = requestAnimationFrame(tick);
}

function finish() {
    running = false;
    paused = false;
    paint(1);
    $("stateLabel").textContent = "Complete";
    $("elapsedText").textContent = `Finished in ${duration}s`;
    $("status").textContent = "Demo completed successfully.";
    $("pause").disabled = true;
    $("start").textContent = "Start demo";
}

function reset() {
    cancelAnimationFrame(raf);
    running = false;
    paused = false;
    elapsedBeforePause = 0;
    paint(0);
    $("stateLabel").textContent = "Ready";
    $("elapsedText").textContent = "Ready to start";
    $("status").textContent = "";
    $("pause").disabled = true;
    $("pause").textContent = "Pause";
    $("start").textContent = "Start demo";
}

$("start").onclick = start;
$("reset").onclick = reset;
$("pause").onclick = () => {
    if (!running) return;
    if (paused) {
        paused = false;
        startedAt = performance.now();
        $("stateLabel").textContent = "Running";
        $("pause").textContent = "Pause";
        raf = requestAnimationFrame(tick);
    } else {
        paused = true;
        elapsedBeforePause += performance.now() - startedAt;
        cancelAnimationFrame(raf);
        $("stateLabel").textContent = "Paused";
        $("pause").textContent = "Resume";
    }
};

/* ---------- Controls ---------- */

$("loaderType").onchange = e => {
    type = e.target.value;
    store.set("type", type);
    buildLoader();
};
$("color").oninput = e => {
    colour = e.target.value;
    store.set("colour", colour);
    applySettings();
};
$("size").oninput = e => {
    size = +e.target.value;
    store.set("size", size);
    applySettings();
};
$("speed").oninput = e => {
    speed = +e.target.value;
    store.set("speed", speed);
    applySettings();
};
$("duration").oninput = e => {
    duration = +e.target.value;
    store.set("duration", duration);
    applySettings();
};
$("behaviour").onchange = e => {
    behaviour = e.target.value;
    store.set("behaviour", behaviour);
    paint(progress);
};

/* ---------- Copyable CSS ---------- */

function snippet() {
    const c = colour, s = size.toFixed(1), v = speed.toFixed(1);
    const head = `/* ${LOADERS[type].name} · Project 41 */\n`;
    const body = {
        kinetic: `.kinetic { display:flex; gap:8px; align-items:center; transform:scale(${s}); }
.kinetic i { width:17px; height:17px; background:${c}; border-radius:4px;
  animation:kinetic ${(.85 / speed).toFixed(2)}s ease-in-out infinite alternate; }
.kinetic i:nth-child(2) { animation-delay:${(.14 / speed).toFixed(2)}s; }
.kinetic i:nth-child(3) { animation-delay:${(.28 / speed).toFixed(2)}s; }
.kinetic i:nth-child(4) { animation-delay:${(.42 / speed).toFixed(2)}s; }
@keyframes kinetic { to { transform:translateY(-24px) rotate(45deg); opacity:.55; } }
/* HTML: <div class="kinetic"><i></i><i></i><i></i><i></i></div> */`,

        dots: `.dots { display:flex; gap:11px; align-items:center; transform:scale(${s}); }
.dots i { width:14px; height:14px; background:${c}; border-radius:50%;
  animation:dot ${(.6 / speed).toFixed(2)}s ease-in-out infinite alternate; }
.dots i:nth-child(2) { animation-delay:${(.18 / speed).toFixed(2)}s; }
.dots i:nth-child(3) { animation-delay:${(.36 / speed).toFixed(2)}s; }
@keyframes dot { to { transform:translateY(-17px); opacity:.4; } }
/* HTML: <div class="dots"><i></i><i></i><i></i></div> */`,

        bars: `.bars { display:flex; gap:6px; align-items:center; height:56px; transform:scale(${s}); }
.bars i { width:7px; height:18px; background:${c}; border-radius:4px;
  animation:bar ${(.7 / speed).toFixed(2)}s ease-in-out infinite alternate; }
.bars i:nth-child(2) { animation-delay:${(.1 / speed).toFixed(2)}s; }
.bars i:nth-child(3) { animation-delay:${(.2 / speed).toFixed(2)}s; }
.bars i:nth-child(4) { animation-delay:${(.3 / speed).toFixed(2)}s; }
.bars i:nth-child(5) { animation-delay:${(.4 / speed).toFixed(2)}s; }
@keyframes bar { to { height:52px; opacity:.55; } }
/* HTML: <div class="bars"><i></i><i></i><i></i><i></i><i></i></div> */`,

        spinner: `.spinner { width:64px; height:64px; border-radius:50%;
  border:6px solid #303845; border-top-color:${c};
  animation:spin ${(.8 / speed).toFixed(2)}s linear infinite; }
@keyframes spin { to { transform:scale(${s}) rotate(360deg); } }
/* HTML: <div class="spinner"></div> */`,

        pulse: `.pulse { position:relative; width:22px; height:22px; transform:scale(${s}); }
.pulse i { position:absolute; inset:0; border-radius:50%; background:${c};
  animation:pulse ${(1.6 / speed).toFixed(2)}s ease-out infinite; }
.pulse i:nth-child(2) { animation-delay:${(.53 / speed).toFixed(2)}s; }
.pulse i:nth-child(3) { animation-delay:${(1.06 / speed).toFixed(2)}s; }
@keyframes pulse { 0% { transform:scale(.6); opacity:.9; }
  100% { transform:scale(3.4); opacity:0; } }
/* HTML: <div class="pulse"><i></i><i></i><i></i></div> */`,

        ring: `.ring { width:135px; height:135px; position:relative;
  display:grid; place-items:center; transform:scale(${s}); }
.ring svg { width:100%; height:100%; transform:rotate(-90deg); }
.ring circle { fill:none; stroke-width:7; }
.ring .track { stroke:#303845; }
.ring .progress { stroke:${c}; stroke-linecap:round;
  stroke-dasharray:${CIRCUMFERENCE.toFixed(1)};
  stroke-dashoffset:${CIRCUMFERENCE.toFixed(1)}; }
/* Set progress p (0 to 1) from JS:
   el.style.strokeDashoffset = ${CIRCUMFERENCE.toFixed(1)} * (1 - p);
   HTML: <div class="ring"><svg viewBox="0 0 100 100">
     <circle class="track" cx="50" cy="50" r="42"></circle>
     <circle class="progress" cx="50" cy="50" r="42"></circle>
   </svg><span>0%</span></div> */`
    };
    return head + body[type];
}

function updateSnippet() {
    $("cssCode").textContent = snippet();
}

$("copy").onclick = async () => {
    try {
        await navigator.clipboard.writeText(snippet());
        $("status").textContent = LOADERS[type].name + " CSS copied.";
    } catch {
        /* Clipboard API needs a secure context, so select the code instead */
        const range = document.createRange();
        range.selectNodeContents($("cssCode"));
        const selection = getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        $("status").textContent = "Clipboard unavailable, code selected. Press Ctrl+C.";
    }
};

applySettings();
buildLoader();
reset();