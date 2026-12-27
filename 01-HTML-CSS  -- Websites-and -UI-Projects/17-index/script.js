(() => {
    "use strict";

    const tabs = [...document.querySelectorAll(".tab")];

    function activate(tab) {
        tabs.forEach(t => {
            const on = t === tab;
            t.classList.toggle("active", on);
            t.setAttribute("aria-selected", String(on));
            document.getElementById(t.dataset.tab).hidden = !on;
        });
        tab.focus();
    }

    tabs.forEach((t, i) => {
        t.addEventListener("click", () => activate(t));

        t.addEventListener("keydown", e => {
            if (["ArrowRight", "ArrowLeft"].includes(e.key)) {
                e.preventDefault();
                activate(
                    tabs[
                    (i + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length
                    ]
                );
            }
        });
    });

    const len = document.querySelector("#length");
    const lenVal = document.querySelector("#lengthValue");
    const out = document.querySelector("#passwordOut");
    const pStatus = document.querySelector("#passwordStatus");

    len.addEventListener("input", () => {
        lenVal.textContent = len.value;
    });

    function randomSet(s) {
        const a = new Uint32Array(1);
        crypto.getRandomValues(a);
        return a[0] % s.length;
    }

    function generate() {
        const sets = [];

        if (document.querySelector("#upper").checked) {
            sets.push("ABCDEFGHJKLMNPQRSTUVWXYZ");
        }
        if (document.querySelector("#lower").checked) {
            sets.push("abcdefghijkmnopqrstuvwxyz");
        }
        if (document.querySelector("#numbers").checked) {
            sets.push("23456789");
        }
        if (document.querySelector("#symbols").checked) {
            sets.push("!@#$%^&*()-_=+[]{}");
        }

        if (!sets.length) {
            pStatus.textContent = "Select at least one character type.";
            return;
        }

        const chars = sets.join("");

        const random = () => {
            const a = new Uint32Array(1);
            crypto.getRandomValues(a);
            return a[0] % chars.length;
        };

        let result = sets.map(s => s[randomSet(s)]).join("");

        while (result.length < Number(len.value)) {
            result += chars[random()];
        }

        const arr = [...result];

        for (let i = arr.length - 1; i > 0; i--) {
            const a = new Uint32Array(1);
            crypto.getRandomValues(a);
            const j = a[0] % (i + 1);
            [arr[i], arr[j]] = [arr[j], arr[i]];
        }

        out.textContent = arr.join("");
        pStatus.textContent = "Generated securely in your browser.";
    }

    document.querySelector("#generate").addEventListener("click", generate);

    document.querySelector("#copyPassword").addEventListener("click", async () => {
        if (!out.textContent || out.textContent === "Choose your settings") return;

        try {
            await navigator.clipboard.writeText(out.textContent);
            pStatus.textContent = "Password copied.";
        } catch {
            pStatus.textContent =
                "Clipboard access unavailable; select and copy the password.";
        }
    });

    generate();

    const date = document.querySelector("#targetDate");
    const display = document.querySelector("#countdownDisplay");
    const cStatus = document.querySelector("#countdownStatus");

    let target = 0;

    date.min = new Date(
        Date.now() - new Date().getTimezoneOffset() * 60000
    )
        .toISOString()
        .slice(0, 16);

    date.addEventListener("change", () => {
        target = new Date(date.value).getTime();
        cStatus.textContent =
            target > Date.now() ? "Countdown set." : "Choose a future date and time.";
    });

    function countdown() {
        if (!target || target <= Date.now()) {
            if (target) {
                display.innerHTML = "<p>That moment has arrived.</p>";
            }
            return;
        }

        let s = Math.floor((target - Date.now()) / 1000);

        const vals = [
            Math.floor(s / 86400),
            Math.floor((s % 86400) / 3600),
            Math.floor((s % 3600) / 60),
            s % 60
        ];

        display.querySelectorAll("b").forEach((b, i) => {
            b.textContent = String(vals[i]).padStart(2, "0");
        });
    }

    setInterval(countdown, 1000);

    let remaining = 1500;
    let focusInterval = null;

    const clock = document.querySelector("#focusClock");
    const focusInput = document.querySelector("#focusMinutes");
    const fStatus = document.querySelector("#focusStatus");

    function paint() {
        clock.textContent = `${String(Math.floor(remaining / 60)).padStart(2, "0")}:${String(
            remaining % 60
        ).padStart(2, "0")}`;
    }

    function resetFocus() {
        clearInterval(focusInterval);
        focusInterval = null;
        remaining = Math.max(1, Math.min(120, Number(focusInput.value) || 25)) * 60;
        paint();
        fStatus.textContent = "Ready when you are.";
    }

    document.querySelector("#focusStart").addEventListener("click", () => {
        if (focusInterval) return;
        if (remaining <= 0) resetFocus();

        focusInterval = setInterval(() => {
            remaining--;
            paint();

            if (remaining <= 0) {
                clearInterval(focusInterval);
                focusInterval = null;
                fStatus.textContent = "Session complete. Take a short break!";
            }
        }, 1000);

        fStatus.textContent = "Focus session running.";
    });

    document.querySelector("#focusPause").addEventListener("click", () => {
        clearInterval(focusInterval);
        focusInterval = null;
        fStatus.textContent = "Paused.";
    });

    document.querySelector("#focusReset").addEventListener("click", resetFocus);
    focusInput.addEventListener("change", resetFocus);

    resetFocus();

    const note = document.querySelector("#noteText");
    const nStatus = document.querySelector("#noteStatus");

    try {
        note.value = localStorage.getItem("workbench-note") || "";
    } catch { }

    document.querySelector("#saveNote").addEventListener("click", () => {
        try {
            localStorage.setItem("workbench-note", note.value);
            nStatus.textContent = "Note saved on this device.";
        } catch {
            nStatus.textContent = "Could not save note in browser storage.";
        }
    });

    document.querySelector("#clearNote").addEventListener("click", () => {
        note.value = "";
        try {
            localStorage.removeItem("workbench-note");
        } catch { }
        nStatus.textContent = "Note cleared.";
    });
})();