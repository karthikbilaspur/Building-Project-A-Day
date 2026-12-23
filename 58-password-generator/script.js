(() => {
    "use strict";
    const $ = id => document.getElementById(id);
    const els = Object.fromEntries(
        ["result", "length", "lengthRange", "lengthVal", "uppercase", "lowercase", "numbers", "symbols",
            "excludeSimilar", "excludeAmbiguous", "customSymbols", "template", "wordCount", "separator",
            "capitalize", "addNumber", "addSymbol", "bulkCount", "autoClear", "error", "generate", "copyBtn",
            "showBtn", "regenBtn", "tooltip", "strengthText", "entropyText", "crackText", "meter", "meterWrap",
            "bulkWrap", "bulkList", "downloadBtn", "hashAlgo", "history", "clearHistory", "themeBtn", "menuBtn",
            "menu", "year", "passwordOptions", "phraseOptions"].map(id => [id, $(id)]));

    const SETS = {
        lower: "abcdefghijklmnopqrstuvwxyz",
        upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
        number: "0123456789",
        symbol: "!@#$%^&*(){}[]=<>/,.`~+-?_\"'\\|;:"
    };
    const SIMILAR = "il1oO0";
    const AMBIGUOUS = "{}[]()/\\'\"`~,;:.<>";
    const WORDS = `adventure apple banana brave canyon cherry clever crystal daring diamond eagle elephant emerald fierce forest galaxy gentle grape harmony happy horizon island jolly journey kiwi lemon lively mango melody moonlight mountain noble ocean orange paradise peaceful penguin phoenix planet quick radiant rainbow rhythm river serene silence sparkle sunshine tranquil treasure umbrella unicorn vanilla velvet vivid volcano whisper wildflower wonder xylophone yellow youthful zealous zigzag zodiac`.split(" ");

    /* Secure random integer in [0, max) using rejection sampling (no modulo bias) */
    function randInt(max) {
        if (max <= 1) return 0;
        const limit = Math.floor(0x100000000 / max) * max;
        const buf = new Uint32Array(1);
        let x;
        do { crypto.getRandomValues(buf); x = buf[0]; } while (x >= limit);
        return x % max;
    }
    const pick = pool => pool[randInt(pool.length)];
    function shuffle(arr) {
        for (let i = arr.length - 1; i > 0; i--) {
            const j = randInt(i + 1);
            [arr[i], arr[j]] = [arr[j], arr[i]];
        }
        return arr;
    }
    const strip = (s, chars) => [...s].filter(c => !chars.includes(c)).join("");

    function activeSets() {
        const sets = [];
        if (els.lowercase.checked) sets.push(SETS.lower);
        if (els.uppercase.checked) sets.push(SETS.upper);
        if (els.numbers.checked) sets.push(SETS.number);
        if (els.symbols.checked) sets.push(els.customSymbols.value.trim() || SETS.symbol);
        return sets.map(s => {
            if (els.excludeSimilar.checked) s = strip(s, SIMILAR);
            if (els.excludeAmbiguous.checked) s = strip(s, AMBIGUOUS);
            return [...new Set(s)].join("");
        }).filter(Boolean);
    }

    function generateOne() {
        const template = els.template.value;
        const length = Math.min(128, Math.max(4, parseInt(els.length.value, 10) || 16));

        if (template === "pin") {
            const pool = els.excludeSimilar.checked ? strip(SETS.number, SIMILAR) : SETS.number;
            return { password: Array.from({ length }, () => pick(pool)).join(""), poolSize: pool.length };
        }

        if (template === "phrase") {
            const count = Math.min(10, Math.max(3, parseInt(els.wordCount.value, 10) || 5));
            let words = Array.from({ length: count }, () => pick(WORDS));
            if (els.capitalize.checked) words = words.map(w => w[0].toUpperCase() + w.slice(1));
            let password = words.join(els.separator.value);
            if (els.addNumber.checked) password += pick(SETS.number) + pick(SETS.number);
            if (els.addSymbol.checked) password += pick("!@#$%&*?");
            // Entropy from word choices (+ number/symbol if added)
            const bits = count * Math.log2(WORDS.length)
                + (els.addNumber.checked ? Math.log2(100) : 0)
                + (els.addSymbol.checked ? Math.log2(8) : 0);
            return { password, entropy: bits };
        }

        const sets = activeSets();
        if (!sets.length) return null;
        const pool = sets.join("");
        // One guaranteed char per selected type, rest from full pool, then shuffle
        const chars = sets.slice(0, length).map(pick);
        while (chars.length < length) chars.push(pick(pool));
        return { password: shuffle(chars).join(""), poolSize: pool.length };
    }

    function strengthOf(password, entropy) {
        let score = entropy;
        if (/(.)\1{2,}/.test(password)) score -= 12;                       // aaa
        if (/abc|bcd|cde|123|234|345|456|567|678|789|qwerty|asdf|zxcv/i.test(password)) score -= 12;
        if (/password|secret|admin|letmein/i.test(password)) score -= 25;
        if (score < 40) return ["Weak", "#dc2626", 25];
        if (score < 65) return ["Medium", "#f59e0b", 50];
        if (score < 90) return ["Strong", "#22c55e", 78];
        return ["Excellent", "#16a34a", 100];
    }
    function crackTime(entropy) {
        const seconds = Math.pow(2, entropy - 1) / 1e10; // avg guesses @ 10B/sec offline
        const units = [[31557600 * 100, "centuries"], [31557600, "years"], [86400, "days"], [3600, "hours"], [60, "minutes"], [1, "seconds"]];
        for (const [size, name] of units)
            if (seconds >= size) return `≈ ${(seconds / size).toLocaleString("en-IN", { maximumFractionDigits: 1 })} ${name} to crack offline`;
        return "Cracked almost instantly offline";
    }

    let current = "", shown = true, bulk = [];
    async function generate() {
        els.error.textContent = "";
        if (els.template.value === "default" && !activeSets().length) {
            els.error.textContent = "Select at least one character type.";
            return;
        }
        const count = parseInt(els.bulkCount.value, 10);
        bulk = Array.from({ length: count }, generateOne).filter(Boolean);
        if (!bulk.length) return;

        const first = bulk[0];
        current = first.password;
        const entropy = first.entropy ?? current.length * Math.log2(first.poolSize);
        shown = true; syncVisibility();

        const [label, color, pct] = strengthOf(current, entropy);
        els.strengthText.textContent = `Strength: ${label}`;
        els.entropyText.textContent = `${entropy.toFixed(1)} bits entropy`;
        els.crackText.textContent = crackTime(entropy);
        els.meter.style.width = pct + "%";
        els.meter.style.background = color;
        els.meterWrap.setAttribute("aria-valuenow", pct);

        els.bulkWrap.hidden = count === 1;
        els.bulkList.innerHTML = bulk.map((b, i) =>
            `<li><span>${escapeHtml(b.password)}</span><button data-copy="${i}" aria-label="Copy password ${i + 1}">📋</button></li>`).join("");

        addHistory(current);
    }
    const escapeHtml = s => s.replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
    function syncVisibility() {
        els.result.textContent = shown ? current : "•".repeat(Math.min(current.length, 32));
        els.showBtn.innerHTML = `<i class="fas fa-eye${shown ? "" : "-slash"}"></i>`;
    }

    /* History: masked + hash only, never the password itself */
    async function addHistory(password) {
        try {
            const buf = await crypto.subtle.digest(els.hashAlgo.value, new TextEncoder().encode(password));
            const hash = [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("");
            const items = JSON.parse(localStorage.getItem("pwd-history") || "[]");
            items.unshift({
                mask: password.slice(0, 2) + "••••" + password.slice(-2),
                len: password.length, algo: els.hashAlgo.value, hash: hash.slice(0, 24) + "…",
                time: new Date().toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" })
            });
            localStorage.setItem("pwd-history", JSON.stringify(items.slice(0, 10)));
        } catch { /* hashing unavailable (non-secure context) */ }
        renderHistory();
    }
    function renderHistory() {
        const items = JSON.parse(localStorage.getItem("pwd-history") || "[]");
        els.history.innerHTML = items.length
            ? items.map(i => `<li><span>${escapeHtml(i.mask)} · ${i.len} chars · ${i.time}</span><span title="${i.algo}">${i.hash}</span></li>`).join("")
            : `<li>No history yet.</li>`;
        els.clearHistory.style.display = items.length ? "" : "none";
    }

    /* Copy with optional auto-clear */
    let clearTimer;
    async function copyText(text) {
        if (!text) return;
        try {
            await navigator.clipboard.writeText(text);
            els.tooltip.classList.add("show");
            setTimeout(() => els.tooltip.classList.remove("show"), 1500);
            clearTimeout(clearTimer);
            if (els.autoClear.checked) clearTimer = setTimeout(async () => {
                try { if (await navigator.clipboard.readText() === text) await navigator.clipboard.writeText(""); }
                catch { /* clipboard read not permitted */ }
            }, 30000);
        } catch { els.error.textContent = "Copy failed, select the password and copy manually."; }
    }

    /* Presets */
    const PRESETS = {
        strong: { template: "default", length: 16, upper: 1, lower: 1, num: 1, sym: 1, similar: 0, ambiguous: 0 },
        max: { template: "default", length: 32, upper: 1, lower: 1, num: 1, sym: 1, similar: 0, ambiguous: 0 },
        pin: { template: "pin", length: 6 },
        phrase: { template: "phrase" },
        easy: { template: "default", length: 14, upper: 1, lower: 1, num: 1, sym: 0, similar: 1, ambiguous: 1 }
    };
    document.querySelector(".presets").addEventListener("click", e => {
        const p = PRESETS[e.target.dataset.preset]; if (!p) return;
        els.template.value = p.template;
        if (p.length) { els.length.value = els.lengthRange.value = p.length; }
        if ("upper" in p) {
            els.uppercase.checked = !!p.upper; els.lowercase.checked = !!p.lower;
            els.numbers.checked = !!p.num; els.symbols.checked = !!p.sym;
            els.excludeSimilar.checked = !!p.similar; els.excludeAmbiguous.checked = !!p.ambiguous;
        }
        syncTemplate(); generate();
    });

    function syncTemplate() {
        const isPhrase = els.template.value === "phrase";
        els.phraseOptions.hidden = !isPhrase;
        els.passwordOptions.hidden = isPhrase;
        const isPin = els.template.value === "pin";
        [els.uppercase, els.lowercase, els.numbers, els.symbols, els.excludeAmbiguous, els.customSymbols]
            .forEach(el => el.disabled = isPin);
        els.lengthVal.textContent = els.length.value;
    }

    /* Events: regenerate live on any option change */
    els.generate.addEventListener("click", generate);
    els.regenBtn.addEventListener("click", generate);
    els.copyBtn.addEventListener("click", () => copyText(current));
    els.showBtn.addEventListener("click", () => { shown = !shown; syncVisibility(); });
    els.bulkList.addEventListener("click", e => {
        const i = e.target.closest("[data-copy]")?.dataset.copy;
        if (i !== undefined) copyText(bulk[i].password);
    });
    els.downloadBtn.addEventListener("click", () => {
        const a = document.createElement("a");
        a.href = URL.createObjectURL(new Blob([bulk.map(b => b.password).join("\n")], { type: "text/plain" }));
        a.download = "passwords.txt"; a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    });
    els.lengthRange.addEventListener("input", () => { els.length.value = els.lengthRange.value; syncTemplate(); generate(); });
    els.length.addEventListener("input", () => {
        const v = parseInt(els.length.value, 10);
        els.error.textContent = (v >= 4 && v <= 128) ? "" : "Length must be between 4 and 128.";
        if (!els.error.textContent) { els.lengthRange.value = v; syncTemplate(); generate(); }
    });
    [els.uppercase, els.lowercase, els.numbers, els.symbols, els.excludeSimilar, els.excludeAmbiguous,
    els.customSymbols, els.wordCount, els.separator, els.capitalize, els.addNumber, els.addSymbol]
        .forEach(el => el.addEventListener("input", generate));
    els.template.addEventListener("change", () => { syncTemplate(); generate(); });
    els.clearHistory.addEventListener("click", () => {
        if (confirm("Clear stored history?")) { localStorage.removeItem("pwd-history"); renderHistory(); }
    });
    document.addEventListener("keydown", e => {
        if (e.target.matches("input, select, textarea") || e.ctrlKey || e.metaKey) return;
        if (e.key === " " || e.key.toLowerCase() === "g") { e.preventDefault(); generate(); }
        if (e.key.toLowerCase() === "c") copyText(current);
    });

    /* Theme + menu + year (merged from your inline script) */
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme === "dark" || (!savedTheme && matchMedia("(prefers-color-scheme: dark)").matches))
        document.body.classList.add("dark");
    const syncTheme = () => els.themeBtn.textContent = document.body.classList.contains("dark") ? "☀️" : "🌙";
    syncTheme();
    els.themeBtn.addEventListener("click", () => {
        document.body.classList.toggle("dark");
        localStorage.setItem("theme", document.body.classList.contains("dark") ? "dark" : "light");
        syncTheme();
    });
    els.menuBtn.addEventListener("click", () => {
        const open = els.menu.classList.toggle("active");
        els.menuBtn.setAttribute("aria-expanded", String(open));
    });
    els.menu.addEventListener("click", () => { els.menu.classList.remove("active"); els.menuBtn.setAttribute("aria-expanded", "false"); });
    els.year.textContent = new Date().getFullYear();

    syncTemplate(); renderHistory(); generate();
})();
