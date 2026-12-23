(() => {
    "use strict";
    const $ = s => document.querySelector(s);

    const type = $("#loaderType"), color = $("#color"),
        duration = $("#duration"), durationLabel = $("#durationLabel"),
        kinetic = $("#kinetic"), ring = $("#ring"), dots = $("#dots"),
        bar = $("#progressBar"), text = $("#progressText"),
        ringValue = $("#ringValue"), ringProgress = ring.querySelector(".progress"),
        elapsed = $("#elapsedText"), state = $("#stateLabel"),
        status = $("#status"), code = $("#cssCode");

    const CIRCUMFERENCE = 264;
    let raf = 0, startAt = 0, runDuration = 5000;

    function updateColor() {
        document.documentElement.style.setProperty("--loader-accent", color.value);
        code.textContent = `--loader-accent: ${color.value};`;
    }

    function choose() {
        kinetic.hidden = type.value !== "kinetic";
        ring.hidden = type.value !== "ring";
        dots.hidden = type.value !== "dots";
        reset();
    }

    function paint(p) {
        const value = Math.round(p * 100);
        bar.style.width = value + "%";
        text.textContent = value + "%";
        ringValue.textContent = value + "%";
        ringProgress.style.strokeDashoffset = CIRCUMFERENCE * (1 - p);
    }

    function reset() {
        cancelAnimationFrame(raf);
        paint(0);
        elapsed.textContent = "Ready to start";
        state.textContent = "Ready";
        status.textContent = "";
    }

    function start() {
        reset();
        runDuration = Number(duration.value) * 1000;
        startAt = performance.now();
        state.textContent = "Running";
        elapsed.textContent = "Simulating progress…";

        function tick(now) {
            const p = Math.min((now - startAt) / runDuration, 1);
            paint(p);
            if (p < 1) {
                raf = requestAnimationFrame(tick);
            } else {
                state.textContent = "Complete";
                elapsed.textContent = "Finished";
                status.textContent = "Demo completed successfully.";
            }
        }
        raf = requestAnimationFrame(tick);
    }

    type.addEventListener("change", choose);
    color.addEventListener("input", updateColor);
    duration.addEventListener("input", () => {
        durationLabel.textContent = `${duration.value} seconds`;
    });
    $("#start").addEventListener("click", start);
    $("#reset").addEventListener("click", reset);
    $("#copy").addEventListener("click", async () => {
        try {
            await navigator.clipboard.writeText(code.textContent);
            status.textContent = "CSS variable copied.";
        } catch {
            status.textContent = "Clipboard unavailable; copy the code manually.";
        }
    });

    updateColor();
    choose();
})();