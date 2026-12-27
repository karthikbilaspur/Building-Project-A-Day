(() => {
    "use strict";

    const $ = s => document.querySelector(s);
    const board = $("#board"), status = $("#status");

    const THEMES = {
        animals: ["🦊", "🐼", "🦁", "🐸", "🦉", "🐙", "🦋", "🐢", "🦄", "🐳", "🦩", "🐝", "🦔", "🐺", "🦜", "🐞", "🦀", "🐨"],
        food: ["🍎", "🍕", "🍩", "🍓", "🥑", "🍔", "🍦", "🍇", "🌮", "🍰", "🥕", "🍉", "🧀", "🍿", "🥞", "🍋", "🍒", "🥐"],
        space: ["🚀", "🪐", "🌙", "⭐", "☄️", "👽", "🛸", "🌍", "🔭", "🌌", "☀️", "🛰️", "🌠", "👨‍🚀", "🔮", "⚡", "🌋", "🧲"],
        symbols: ["◆", "●", "▲", "■", "★", "♥", "♠", "♣", "✦", "⬟", "⬢", "✚", "☾", "⚑", "♞", "✿", "⚓", "♜"]
    };

    const COLS = { 6: 3, 8: 4, 12: 4, 18: 6 };

    let pairsTotal = 8, matched = 0, moves = 0;
    let first = null, lock = false;
    let playing = false, paused = false, won = false;
    let seconds = 0, interval = null, startedAt = 0, elapsedBefore = 0;

    const shuffle = a => {
        for (let i = a.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [a[i], a[j]] = [a[j], a[i]];
        }
        return a;
    };

    const fmt = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

    function updateHUD() {
        $("#moves").textContent = moves;
        $("#pairs").textContent = `${matched} / ${pairsTotal}`;
        $("#time").textContent = fmt(seconds);
        const best = localStorage.getItem(`memora-best-${pairsTotal}`);
        $("#best").textContent = best ? `${best} moves` : "—";
    }

    function startTimer() {
        clearInterval(interval);
        startedAt = Date.now();
        interval = setInterval(() => {
            if (!playing || paused) return;
            seconds = elapsedBefore + Math.floor((Date.now() - startedAt) / 1000);
            $("#time").textContent = fmt(seconds);
        }, 250);
    }

    function generate() {
        pairsTotal = Number($("#difficulty").value);
        const icons = shuffle([...THEMES[$("#theme").value]]).slice(0, pairsTotal);
        const deck = shuffle([...icons, ...icons]);

        board.className = `board cols-${COLS[pairsTotal]}`;
        board.replaceChildren();
        first = null; lock = false;
        matched = 0; moves = 0; seconds = 0; elapsedBefore = 0;
        won = false; paused = false;
        $("#pause").textContent = "Pause";

        deck.forEach(icon => {
            const card = document.createElement("button");
            card.className = "card";
            card.type = "button";
            card.dataset.icon = icon;
            card.setAttribute("aria-label", "Hidden card");
            card.innerHTML = `
                <span class="card-inner">
                    <span class="card-face card-front">?</span>
                    <span class="card-face card-back">${icon}</span>
                </span>`;
            card.addEventListener("click", () => flip(card));
            board.append(card);
        });

        updateHUD();
    }

    function flip(card) {
        if (!playing || paused || lock || won) return;
        if (card.classList.contains("flipped") || card.classList.contains("matched")) return;

        card.classList.add("flipped");
        card.setAttribute("aria-label", `Card ${card.dataset.icon}`);

        if (!first) { first = card; return; }

        moves++;
        updateHUD();

        if (first.dataset.icon === card.dataset.icon) {
            first.classList.add("matched");
            card.classList.add("matched");
            first = null;
            matched++;
            updateHUD();

            if (matched === pairsTotal) win();
            else status.textContent = `Matched! ${pairsTotal - matched} pairs left.`;
        } else {
            lock = true;
            const a = first, b = card;
            first = null;
            a.classList.add("wrong");
            b.classList.add("wrong");
            setTimeout(() => {
                a.classList.remove("flipped", "wrong");
                b.classList.remove("flipped", "wrong");
                a.setAttribute("aria-label", "Hidden card");
                b.setAttribute("aria-label", "Hidden card");
                lock = false;
            }, 750);
        }
    }

    function win() {
        won = true;
        playing = false;
        clearInterval(interval);
        const key = `memora-best-${pairsTotal}`;
        const best = Number(localStorage.getItem(key) || Infinity);
        const isBest = moves < best;
        if (isBest) localStorage.setItem(key, moves);
        updateHUD();
        status.textContent =
            `You won in ${moves} moves and ${fmt(seconds)}!${isBest ? " New best score 🎉" : ""}`;
    }

    function start() {
        generate();
        playing = true;
        status.textContent = "Find all the pairs!";
        startTimer();
    }

    function togglePause() {
        if (!playing) return;
        paused = !paused;
        if (paused) {
            elapsedBefore = seconds;
            clearInterval(interval);
            status.textContent = "Paused.";
        } else {
            status.textContent = "Find all the pairs!";
            startTimer();
        }
        board.classList.toggle("paused", paused);
        $("#pause").textContent = paused ? "Resume" : "Pause";
    }

    function peek() {
        if (!playing || paused || lock) return;
        lock = true;
        moves += 3;
        updateHUD();
        const hidden = [...board.children].filter(
            c => !c.classList.contains("matched") && !c.classList.contains("flipped")
        );
        hidden.forEach(c => c.classList.add("flipped"));
        status.textContent = "Peek! +3 moves.";
        setTimeout(() => {
            hidden.forEach(c => {
                if (c !== first) c.classList.remove("flipped");
            });
            lock = false;
            status.textContent = "Find all the pairs!";
        }, 1500);
    }

    $("#start").addEventListener("click", start);
    $("#restart").addEventListener("click", start);
    $("#pause").addEventListener("click", togglePause);
    $("#peek").addEventListener("click", peek);
    $("#difficulty").addEventListener("change", () => { if (!playing) generate(); });
    $("#theme").addEventListener("change", () => { if (!playing) generate(); });

    document.addEventListener("keydown", e => {
        if (["SELECT", "INPUT", "TEXTAREA"].includes(document.activeElement.tagName)) return;
        const key = e.key.toLowerCase();
        if (key === "p" || key === " ") { e.preventDefault(); togglePause(); }
        if (key === "r") start();
    });

    generate();
    status.textContent = "Press New game to begin.";
})();