const PROJECT_ID = "124";
const $ = (selector) => document.querySelector(selector);

const store = {
    get(key, fallback) {
        try {
            return JSON.parse(localStorage.getItem(PROJECT_ID + ":" + key)) ?? fallback;
        } catch {
            return fallback;
        }
    },
    set(key, value) {
        localStorage.setItem(PROJECT_ID + ":" + key, JSON.stringify(value));
    },
};

const display = $("#display");
const resultBox = $("#result");

let memory = store.get("memory", 0);
let history = store.get("history", []);
let answer = 0;
let degrees = true;
let lastResult = null;

/* [STRIPPED 66 bytes] */
/* Safe expression parser (no eval)                                    */
/* Grammar: expr -> term ((+|-) term)*                                 */
/*          term -> factor ((*|/|implicit) factor)*                    */
/*          factor -> unary (^ factor)?   (right-associative)          */
/*          unary -> (-|+) unary | postfix                             */
/*          postfix -> atom (!|%)*                                     */
/* [STRIPPED 66 bytes] */

const FUNCTIONS = ["sin", "cos", "tan", "sqrt", "log", "ln", "abs"];

function tokenize(input) {
    const source = input
        .replace(/π/g, " pi ")
        .replace(/×/g, "*")
        .replace(/÷/g, "/")
        .replace(/−/g, "-")
        .toLowerCase();

    const tokens = [];
    let i = 0;

    while (i < source.length) {
        const char = source[i];

        if (/\s/.test(char)) { i++; continue; }

        if (/[0-9.]/.test(char)) {
            let number = "";
            while (i < source.length && /[0-9.]/.test(source[i])) number += source[i++];
            if ((number.match(/\./g) || []).length > 1) throw new Error("Invalid number: " + number);
            tokens.push({ type: "number", value: Number(number) });
            continue;
        }

        if (/[a-z]/.test(char)) {
            let word = "";
            while (i < source.length && /[a-z]/.test(source[i])) word += source[i++];
            if (FUNCTIONS.includes(word)) tokens.push({ type: "function", value: word });
            else if (word === "pi") tokens.push({ type: "number", value: Math.PI });
            else if (word === "e") tokens.push({ type: "number", value: Math.E });
            else if (word === "ans") tokens.push({ type: "number", value: answer });
            else throw new Error("Unknown name: " + word);
            continue;
        }

        if ("+-*/^%!()".includes(char)) {
            tokens.push({ type: char, value: char });
            i++;
            continue;
        }

        throw new Error("Unsupported character: " + char);
    }

    return tokens;
}

function evaluate(input) {
    const tokens = tokenize(input);
    if (!tokens.length) throw new Error("Enter an expression first.");

    let pos = 0;
    const peek = () => tokens[pos];
    const next = () => tokens[pos++];

    const toRadians = (value) => (degrees ? (value * Math.PI) / 180 : value);

    function applyFunction(name, value) {
        switch (name) {
            case "sin": return Math.sin(toRadians(value));
            case "cos": return Math.cos(toRadians(value));
            case "tan": return Math.tan(toRadians(value));
            case "sqrt":
                if (value < 0) throw new Error("sqrt of a negative number.");
                return Math.sqrt(value);
            case "log":
                if (value <= 0) throw new Error("log needs a positive number.");
                return Math.log10(value);
            case "ln":
                if (value <= 0) throw new Error("ln needs a positive number.");
                return Math.log(value);
            case "abs": return Math.abs(value);
            default: throw new Error("Unknown function: " + name);
        }
    }

    function factorial(value) {
        if (!Number.isInteger(value) || value < 0) {
            throw new Error("Factorial needs a non-negative whole number.");
        }
        if (value > 170) throw new Error("Factorial is too large.");
        let result = 1;
        for (let n = 2; n <= value; n++) result *= n;
        return result;
    }

    function atom() {
        const token = next();
        if (!token) throw new Error("Unexpected end of expression.");

        if (token.type === "number") return token.value;

        if (token.type === "function") {
            if (next()?.type !== "(") throw new Error(`Expected ( after ${token.value}.`);
            const value = expression();
            if (next()?.type !== ")") throw new Error("Missing closing ).");
            return applyFunction(token.value, value);
        }

        if (token.type === "(") {
            const value = expression();
            if (next()?.type !== ")") throw new Error("Missing closing ).");
            return value;
        }

        throw new Error("Unexpected: " + token.value);
    }

    function postfix() {
        let value = atom();
        while (peek()?.type === "!" || peek()?.type === "%") {
            value = next().type === "!" ? factorial(value) : value / 100;
        }
        return value;
    }

    function unary() {
        if (peek()?.type === "-") { next(); return -unary(); }
        if (peek()?.type === "+") { next(); return unary(); }
        return postfix();
    }

    function factor() {
        const base = unary();
        if (peek()?.type === "^") {
            next();
            return base ** factor(); // right-associative: 2^3^2 = 2^(3^2)
        }
        return base;
    }

    function term() {
        let value = factor();
        while (true) {
            const type = peek()?.type;
            if (type === "*" || type === "/") {
                next();
                const right = factor();
                if (type === "/" && right === 0) throw new Error("Division by zero.");
                value = type === "*" ? value * right : value / right;
            } else if (type === "number" || type === "function" || type === "(") {
                value *= factor(); // implicit multiplication: 2π, 3(4+1)
            } else {
                return value;
            }
        }
    }

    function expression() {
        let value = term();
        while (peek()?.type === "+" || peek()?.type === "-") {
            const operator = next().type;
            const right = term();
            value = operator === "+" ? value + right : value - right;
        }
        return value;
    }

    const result = expression();
    if (pos !== tokens.length) throw new Error("Unexpected: " + tokens[pos].value);
    if (!Number.isFinite(result)) throw new Error("Result is undefined or too large.");
    return result;
}

const format = (value) => String(Number(value.toPrecision(12)));

/* [STRIPPED 66 bytes] */
/* Calculator UI                                                       */
/* [STRIPPED 66 bytes] */

const KEYS = [
    "7", "8", "9", "÷", "⌫",
    "4", "5", "6", "×", "(",
    "1", "2", "3", "−", ")",
    "0", ".", "%", "+", "^",
    "sin(", "cos(", "tan(", "sqrt(", "!",
    "log(", "ln(", "abs(", "π", "e",
    "ans", "C", "=", "", "",
];

$("#calc-keys").innerHTML = KEYS
    .filter(Boolean)
    .map((key) => {
        const kind =
            key === "=" ? "equals" :
                "÷×−+^%!⌫C".includes(key) ? "operator" : "";
        return `<button class="btn secondary key ${kind}" data-key="${key}">${key}</button>`;
    })
    .join("");

function insert(text) {
    const start = display.selectionStart ?? display.value.length;
    const end = display.selectionEnd ?? display.value.length;
    display.value = display.value.slice(0, start) + text + display.value.slice(end);
    display.focus();
    display.setSelectionRange(start + text.length, start + text.length);
}

function showResult(text, isError = false) {
    resultBox.textContent = text;
    resultBox.classList.toggle("error", isError);
}

function calculate() {
    const expressionText = display.value.trim();
    try {
        const value = evaluate(expressionText);
        answer = value;
        lastResult = value;
        showResult(`${expressionText} = ${format(value)}`);

        history.unshift({ expression: expressionText, result: format(value) });
        history = history.slice(0, 10);
        store.set("history", history);
        renderHistory();
    } catch (error) {
        lastResult = null;
        showResult(error.message, true);
    }
}

$("#calc-keys").addEventListener("click", (event) => {
    const button = event.target.closest("[data-key]");
    if (!button) return;
    const key = button.dataset.key;

    if (key === "=") calculate();
    else if (key === "C") { display.value = ""; display.focus(); }
    else if (key === "⌫") {
        const start = display.selectionStart ?? display.value.length;
        if (start > 0) {
            display.value = display.value.slice(0, start - 1) + display.value.slice(start);
            display.focus();
            display.setSelectionRange(start - 1, start - 1);
        }
    } else insert(key);
});

$("#calculate").addEventListener("click", calculate);
display.addEventListener("keydown", (event) => {
    if (event.key === "Enter") calculate();
    if (event.key === "Escape") display.value = "";
});

$("#clear").addEventListener("click", () => {
    display.value = "";
    lastResult = null;
    showResult(degrees ? "Angles are in degrees." : "Angles are in radians.");
    display.focus();
});

$("#angle-mode").addEventListener("click", (event) => {
    degrees = !degrees;
    event.target.textContent = degrees ? "DEG" : "RAD";
    showResult(degrees ? "Angles are now in degrees." : "Angles are now in radians.");
});

$("#copy").addEventListener("click", async () => {
    if (lastResult === null) return showResult("Calculate something first.", true);
    try {
        await navigator.clipboard.writeText(format(lastResult));
        showResult("Result copied: " + format(lastResult));
    } catch {
        showResult("Clipboard is not available in this browser context.", true);
    }
});

/* [STRIPPED 66 bytes] */
/* History and memory                                                  */
/* [STRIPPED 66 bytes] */

function renderHistory() {
    $("#history").innerHTML = history.length
        ? history
            .map(
                (entry, i) =>
                    `<li><button data-history="${i}">${entry.expression} = ${entry.result}</button></li>`
            )
            .join("")
        : "<li>No calculations yet.</li>";
}

$("#history").addEventListener("click", (event) => {
    const button = event.target.closest("[data-history]");
    if (!button) return;
    display.value = history[Number(button.dataset.history)].expression;
    display.focus();
});

$("#clear-history").addEventListener("click", () => {
    history = [];
    store.set("history", history);
    renderHistory();
});

function renderMemory() {
    $("#memory-value").textContent = format(memory);
    store.set("memory", memory);
}

function memoryChange(sign) {
    try {
        memory += sign * evaluate(display.value);
        renderMemory();
        showResult(`Memory is now ${format(memory)}.`);
    } catch (error) {
        showResult(error.message, true);
    }
}

$("#memory-add").addEventListener("click", () => memoryChange(1));
$("#memory-subtract").addEventListener("click", () => memoryChange(-1));
$("#memory-recall").addEventListener("click", () => insert(`(${format(memory)})`));
$("#memory-clear").addEventListener("click", () => {
    memory = 0;
    renderMemory();
    showResult("Memory cleared.");
});

/* [STRIPPED 66 bytes] */
/* Unit converter                                                      */
/* [STRIPPED 66 bytes] */

// factor = how many base units one of this unit is
const UNITS = {
    Length: {
        base: "m",
        units: { mm: 0.001, cm: 0.01, m: 1, km: 1000, inch: 0.0254, foot: 0.3048, mile: 1609.344 },
    },
    Mass: {
        base: "kg",
        units: { g: 0.001, kg: 1, tonne: 1000, pound: 0.45359237, ounce: 0.028349523125 },
    },
    Temperature: {
        base: "°C",
        units: { "°C": 1, "°F": 1, K: 1 }, // handled specially below
    },
};

const unitOptions = Object.entries(UNITS)
    .map(
        ([group, { units }]) =>
            `<optgroup label="${group}">` +
            Object.keys(units).map((unit) => `<option>${unit}</option>`).join("") +
            "</optgroup>"
    )
    .join("");

$("#convert-from").innerHTML = unitOptions;
$("#convert-to").innerHTML = unitOptions;
$("#convert-from").value = "km";
$("#convert-to").value = "mile";

function groupOf(unit) {
    return Object.entries(UNITS).find(([, { units }]) => unit in units);
}

function convert() {
    const value = Number($("#convert-value").value);
    const from = $("#convert-from").value;
    const to = $("#convert-to").value;
    const box = $("#convert-result");

    if (!Number.isFinite(value)) {
        box.textContent = "Enter a number to convert.";
        return;
    }

    const [fromGroup, fromData] = groupOf(from);
    const [toGroup, toData] = groupOf(to);

    if (fromGroup !== toGroup) {
        box.textContent = `Cannot convert ${fromGroup.toLowerCase()} to ${toGroup.toLowerCase()}.`;
        return;
    }

    let result;
    if (fromGroup === "Temperature") {
        const celsius = from === "°C" ? value : from === "°F" ? ((value - 32) * 5) / 9 : value - 273.15;
        result = to === "°C" ? celsius : to === "°F" ? (celsius * 9) / 5 + 32 : celsius + 273.15;
    } else {
        result = (value * fromData.units[from]) / toData.units[to];
    }

    box.textContent = `${format(value)} ${from} = ${format(result)} ${to}`;
}

["#convert-value", "#convert-from", "#convert-to"].forEach((selector) => {
    $(selector).addEventListener("input", convert);
    $(selector).addEventListener("change", convert);
});

renderHistory();
renderMemory();
convert();
display.focus();