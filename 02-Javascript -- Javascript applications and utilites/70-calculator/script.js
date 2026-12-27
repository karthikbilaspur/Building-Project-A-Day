const display = document.getElementById('display');
const expressionEl = document.getElementById('expression');
const historyList = document.getElementById('history-list');

let expr = '';            // what user typed, e.g. "2+3*sin(90)"
let justEvaluated = false;
let angleMode = 'DEG';    // or 'RAD'
let memory = null;
let history = JSON.parse(localStorage.getItem('calc-history') || '[]');

function render() {
    display.value = expr || '0';
    document.getElementById('memory-indicator').textContent =
        memory !== null ? `M = ${format(memory)}` : '';
}

function format(n) {
    if (!isFinite(n)) return 'Error';
    // Trim floating point noise: 0.1+0.2 -> 0.3
    return String(Math.round(n * 1e10) / 1e10);
}

function insert(text) {
    if (justEvaluated && /[0-9.πe(]/.test(text)) expr = ''; // start fresh after =
    justEvaluated = false;
    // Prevent two decimals in the same number
    if (text === '.') {
        const lastNumber = expr.split(/[^0-9.]/).pop();
        if (lastNumber.includes('.')) return;
    }
    expr += text;
    render();
}

function insertFn(fn) {
    if (justEvaluated) expr = '';
    justEvaluated = false;
    expr += fn + '(';
    render();
}

// Safe evaluation: only allow digits, operators, and known functions
function evaluate(input) {
    let js = input
        .replace(/π/g, 'Math.PI')
        .replace(/\be\b/g, 'Math.E')
        .replace(/\^/g, '**')
        .replace(/%/g, '/100')
        .replace(/sin\(/g, angleMode === 'DEG' ? 'sinDeg(' : 'Math.sin(')
        .replace(/cos\(/g, angleMode === 'DEG' ? 'cosDeg(' : 'Math.cos(')
        .replace(/tan\(/g, angleMode === 'DEG' ? 'tanDeg(' : 'Math.tan(')
        .replace(/log\(/g, 'Math.log10(')   // base 10
        .replace(/ln\(/g, 'Math.log(')      // natural log
        .replace(/sqrt\(/g, 'Math.sqrt(')
        .replace(/exp\(/g, 'Math.exp(');

    // Implicit multiplication: 2π, 2(3+4), )( 
    js = js.replace(/(\d|\)|Math\.PI|Math\.E)(\(|Math\.PI|Math\.E|sinDeg|cosDeg|tanDeg|Math\.)/g, '$1*$2');

    if (!/^[0-9+\-*/().\s*]*$/.test(js.replace(/Math\.(PI|E|sin|cos|tan|log10|log|sqrt|exp)|sinDeg|cosDeg|tanDeg/g, ''))) {
        throw new Error('Invalid expression');
    }

    const sinDeg = x => Math.sin(x * Math.PI / 180);
    const cosDeg = x => Math.cos(x * Math.PI / 180);
    const tanDeg = x => Math.tan(x * Math.PI / 180);

    const result = Function('sinDeg', 'cosDeg', 'tanDeg', `"use strict"; return (${js})`)(sinDeg, cosDeg, tanDeg);
    if (typeof result !== 'number' || isNaN(result) || !isFinite(result)) throw new Error('Math error');
    return result;
}

function equals() {
    if (!expr) return;
    try {
        const result = evaluate(expr);
        expressionEl.textContent = expr + ' =';
        history.unshift({ expr, result: format(result) });
        history = history.slice(0, 20);
        localStorage.setItem('calc-history', JSON.stringify(history));
        renderHistory();
        expr = format(result);
        justEvaluated = true;
    } catch {
        expressionEl.textContent = expr;
        expr = '';
        display.value = 'Error';
        justEvaluated = true;
        return;
    }
    render();
}

function renderHistory() {
    historyList.innerHTML = history.map((h, i) =>
        `<li data-index="${i}"><span>${h.expr}</span><span class="result">= ${h.result}</span></li>`
    ).join('');
    document.querySelector('.history-empty').style.display = history.length ? 'none' : 'block';
}

// Click history item to reuse its result
historyList.addEventListener('click', (e) => {
    const li = e.target.closest('li');
    if (!li) return;
    expr = history[Number(li.dataset.index)].result;
    justEvaluated = false;
    render();
});

document.getElementById('clear-history').addEventListener('click', () => {
    history = [];
    localStorage.removeItem('calc-history');
    renderHistory();
});

// All calculator buttons via delegation
document.querySelector('.calculator').addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;

    if (btn.dataset.insert) insert(btn.dataset.insert);
    else if (btn.dataset.fn) insertFn(btn.dataset.fn);
    else if (btn.dataset.action === 'equals') equals();
    else if (btn.dataset.action === 'clear') {
        expr = ''; expressionEl.textContent = ''; justEvaluated = false; render();
        // NOTE: C no longer wipes memory/history
    }
    else if (btn.dataset.action === 'backspace') {
        expr = expr.slice(0, -1); justEvaluated = false; render();
    }
    else if (btn.dataset.action === 'negate') {
        if (expr) { expr = expr.startsWith('-(') ? expr.slice(2, -1) : `-(${expr})`; render(); }
    }
    else if (btn.dataset.action === 'ms') {
        try { memory = evaluate(expr || '0'); } catch { memory = null; }
        render();
    }
    else if (btn.dataset.action === 'mr') {
        if (memory !== null) insert(format(memory));
    }
    else if (btn.dataset.action === 'mc') { memory = null; render(); }
    else if (btn.dataset.action === 'mplus') {
        try { memory = (memory || 0) + evaluate(expr || '0'); } catch { }
        render();
    }
});

// DEG / RAD toggle
document.getElementById('angle-toggle').addEventListener('click', (e) => {
    angleMode = angleMode === 'DEG' ? 'RAD' : 'DEG';
    e.target.textContent = angleMode;
});

// Dark mode toggle, saved
const themeBtn = document.getElementById('theme-toggle');
function applyTheme(dark) {
    document.body.classList.toggle('dark-mode', dark);
    themeBtn.textContent = dark ? '☀️' : '🌙';
    localStorage.setItem('calc-theme', dark ? 'dark' : 'light');
}
applyTheme(localStorage.getItem('calc-theme') === 'dark' ||
    (!localStorage.getItem('calc-theme') && matchMedia('(prefers-color-scheme: dark)').matches));
themeBtn.addEventListener('click', () => applyTheme(!document.body.classList.contains('dark-mode')));

// Keyboard support
document.addEventListener('keydown', (e) => {
    if (/^[0-9.+\-*/()%^]$/.test(e.key)) insert(e.key);
    else if (e.key === 'Enter' || e.key === '=') { e.preventDefault(); equals(); }
    else if (e.key === 'Backspace') { expr = expr.slice(0, -1); render(); }
    else if (e.key === 'Escape') { expr = ''; expressionEl.textContent = ''; render(); }
});

render();
renderHistory();