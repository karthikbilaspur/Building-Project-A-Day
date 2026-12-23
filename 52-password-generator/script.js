"use strict";

const $ = id => document.getElementById(id);

const SETS = {
    upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
    lower: "abcdefghijklmnopqrstuvwxyz",
    numbers: "0123456789",
    symbols: "!@#$%^&*()-_=+[]{};:,.?"
};
const SIMILAR = /[Il1O0o]/g;

let history = [];

// Cryptographically secure random integer in [0, max)
function randomInt(max) {
    const limit = Math.floor(0x100000000 / max) * max;
    const buf = new Uint32Array(1);
    let value;
    do {
        crypto.getRandomValues(buf);
        value = buf[0];
    } while (value >= limit); // reject to avoid modulo bias
    return value % max;
}

const pick = chars => chars[randomInt(chars.length)];

function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
        const j = randomInt(i + 1);
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

function generate() {
    const excludeSimilar = $("similar").checked;
    const unique = $("unique").checked;
    const length = Number($("length").value);

    // Apply similar-exclusion to each set BEFORE picking required chars
    const activeSets = Object.entries(SETS)
        .filter(([id]) => $(id).checked)
        .map(([, chars]) => excludeSimilar ? chars.replace(SIMILAR, "") : chars)
        .filter(chars => chars.length);

    if (!activeSets.length) {
        $("status").textContent = "Select at least one character set.";
        return;
    }

    const pool = [...new Set(activeSets.join(""))].join("");

    if (unique && length > pool.length) {
        $("status").textContent =
            `Only ${pool.length} unique characters available. Reduce length or enable more sets.`;
        return;
    }

    const chars = [];

    // One guaranteed character from each selected set
    for (const set of activeSets) {
        let c = pick(set);
        while (unique && chars.includes(c)) c = pick(set);
        chars.push(c);
    }

    while (chars.length < length) {
        const c = pick(pool);
        if (unique && chars.includes(c)) continue;
        chars.push(c);
    }

    const password = shuffle(chars).join("");
    $("password").value = password;
    $("status").textContent = "";
    updateStrength(password, pool.length);

    history = [password, ...history.filter(p => p !== password)].slice(0, 5);
    renderHistory();
}

function updateStrength(password, poolSize) {
    // Entropy in bits is a better measure than counting character types
    const bits = Math.round(password.length * Math.log2(poolSize));
    const label =
        bits < 40 ? "Weak" :
            bits < 60 ? "Fair" :
                bits < 80 ? "Good" :
                    bits < 100 ? "Strong" : "Excellent";

    $("strength").textContent = `Strength: ${label} · ~${bits} bits of entropy`;
    $("meter").style.width = `${Math.min(100, bits)}%`;
    $("meter").dataset.level = label.toLowerCase();
}

function renderHistory() {
    const list = $("history");
    list.replaceChildren();

    if (!history.length) {
        const li = document.createElement("li");
        li.textContent = "No passwords generated yet.";
        list.append(li);
        return;
    }

    history.forEach(password => {
        const li = document.createElement("li");
        const code = document.createElement("code");
        code.textContent = password;

        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "secondary small";
        btn.textContent = "Copy";
        btn.addEventListener("click", () => copyText(password, btn));

        li.append(code, btn);
        list.append(li);
    });
}

async function copyText(text, button) {
    if (!text) return;
    try {
        await navigator.clipboard.writeText(text);
    } catch {
        $("password").value = text;
        $("password").select();
        document.execCommand("copy");
    }
    const original = button.textContent;
    button.textContent = "Copied!";
    setTimeout(() => button.textContent = original, 1200);
}

// Theme: persisted, defaults to system preference
function applyTheme(dark) {
    document.body.classList.toggle("dark", dark);
    try { localStorage.setItem("password-theme", dark ? "dark" : "light"); } catch { }
}

let savedTheme = null;
try { savedTheme = localStorage.getItem("password-theme"); } catch { }
applyTheme(savedTheme ? savedTheme === "dark"
    : matchMedia("(prefers-color-scheme: dark)").matches);

$("theme").addEventListener("click", () =>
    applyTheme(!document.body.classList.contains("dark")));

$("generate").addEventListener("click", generate);
$("copy").addEventListener("click", e => copyText($("password").value, e.currentTarget));
$("length").addEventListener("input", () => {
    $("length-value").textContent = $("length").value;
    generate();
});
["upper", "lower", "numbers", "symbols", "similar", "unique"]
    .forEach(id => $(id).addEventListener("change", generate));

$("clear").addEventListener("click", () => {
    history = [];
    renderHistory();
});

renderHistory();
generate();
