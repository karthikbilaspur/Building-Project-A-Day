(() => {
    "use strict";

    const $ = s => document.querySelector(s);

    const setup = $("#setup");
    const game = $("#game");
    const result = $("#result");
    const field = $("#playfield");

    const levels = {
        easy: { time: 45, spawn: 1150, life: 4 },
        normal: { time: 30, spawn: 850, life: 3 },
        hard: { time: 20, spawn: 580, life: 2 }
    };

    let level = "easy";
    let bug = "🪰";
    let time = 45;
    let score = 0;
    let lives = 4;
    let timer = null;
    let spawner = null;
    let paused = false;
    let active = true;
    let best = 0;

    try {
        best = Number(localStorage.getItem("bugcatch-best")) || 0;
    } catch { }

    $("#best").textContent = best;

    document.querySelectorAll(".choice").forEach(b => {
        b.addEventListener("click", () => {
            level = b.dataset.level;
            document.querySelectorAll(".choice").forEach(x => {
                x.classList.toggle("selected", x === b);
            });
        });
    });

    document.querySelectorAll(".bug-choice").forEach(b => {
        b.addEventListener("click", () => {
            bug = b.dataset.bug;
            document.querySelectorAll(".bug-choice").forEach(x => {
                x.classList.toggle("selected", x === b);
                x.setAttribute("aria-pressed", String(x === b));
            });
        });
    });

    function clearTimers() {
        clearInterval(timer);
        clearInterval(spawner);
        timer = spawner = null;
    }

    function update() {
        $("#time").textContent = time;
        $("#score").textContent = score;
        $("#lives").textContent = "♥ ".repeat(lives).trim() || "—";
    }

    function spawn() {
        if (!active || paused) return;

        const hint = field.querySelector(".game-hint");
        if (hint) hint.remove();

        const b = document.createElement("button");
        b.className = "bug";
        b.type = "button";
        b.textContent = bug;
        b.setAttribute("aria-label", "Catch insect");

        const size = 54;
        const w = Math.max(0, field.clientWidth - size);
        const h = Math.max(0, field.clientHeight - size);

        b.style.left = Math.random() * w + "px";
        b.style.top = Math.random() * h + "px";

        b.addEventListener("click", () => {
            if (!active || paused) return;
            score += 10;
            $("#score").textContent = score;
            b.remove();
        });

        field.append(b);

        const ttl = level === "hard" ? 1050 : level === "normal" ? 1450 : 1900;

        setTimeout(() => {
            if (b.isConnected && active && !paused) {
                b.remove();
                lives--;
                update();
                if (lives <= 0) finish(false);
            }
        }, ttl);
    }

    function finish(won) {
        if (!active) return;

        active = false;
        clearTimers();

        const bestNow = Math.max(best, score);

        if (bestNow !== best) {
            best = bestNow;
            try {
                localStorage.setItem("bugcatch-best", String(best));
            } catch { }
        }

        $("#resultTitle").textContent = won ? "Great catching!" : "The bugs got away!";
        $("#finalScore").textContent = score;
        $("#resultText").textContent = `You caught ${score / 10} insects. Best score: ${best}.`;
        $("#best").textContent = best;

        game.hidden = true;
        result.hidden = false;
    }

    function start() {
        clearTimers();

        score = 0;
        lives = levels[level].life;
        time = levels[level].time;
        paused = false;
        active = true;

        field.replaceChildren();

        setup.hidden = true;
        result.hidden = true;
        game.hidden = false;

        $("#pause").textContent = "Pause";

        update();
        spawn();

        spawner = setInterval(spawn, levels[level].spawn);

        timer = setInterval(() => {
            if (paused || !active) return;
            time--;
            update();
            if (time <= 0) finish(true);
        }, 1000);
    }

    $("#start").addEventListener("click", start);
    $("#again").addEventListener("click", start);

    $("#menu").addEventListener("click", () => {
        result.hidden = true;
        setup.hidden = false;
    });

    $("#quit").addEventListener("click", () => finish(false));

    $("#pause").addEventListener("click", () => {
        paused = !paused;
        $("#pause").textContent = paused ? "Resume" : "Pause";

        field.querySelectorAll(".bug").forEach(b => {
            b.style.visibility = paused ? "hidden" : "visible";
        });

        $("#status").textContent = paused ? "Game paused." : "Back in the game.";
    });
})();