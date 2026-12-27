// ============================================================
// Scientific Calculator — script.js
// Safe expression parser (tokenizer + recursive descent).
// No eval() anywhere.
// ============================================================

const $ = (id) => document.getElementById(id);

const state = {
  expression: '',
  justEvaluated: false,
  angleMode: 'deg', // 'deg' | 'rad'
  memory: 0,
  ans: 0,
};

const store = {
  get(key) {
    try { return localStorage.getItem(key); } catch { return null; }
  },
  set(key, value) {
    try { localStorage.setItem(key, value); } catch { /* ignore */ }
  },
};

// ============================================================
// Parser
// Grammar: expr -> term (('+'|'-') term)*
//          term -> factor (('*'|'/'|'mod' | implicit) factor)*
//          factor -> unary ('^' factor)?      (right-associative)
//          unary -> '-' unary | postfix
//          postfix -> primary ('!'|'%')*
//          primary -> number | constant | func '(' expr ')' | '(' expr ')'
// ============================================================

const FUNCTIONS = {
  sin: (x) => Math.sin(toRad(x)),
  cos: (x) => Math.cos(toRad(x)),
  tan: (x) => Math.tan(toRad(x)),
  asin: (x) => fromRad(Math.asin(x)),
  acos: (x) => fromRad(Math.acos(x)),
  atan: (x) => fromRad(Math.atan(x)),
  sinh: Math.sinh,
  cosh: Math.cosh,
  tanh: Math.tanh,
  log: Math.log10,
  ln: Math.log,
  sqrt: Math.sqrt,
  cbrt: Math.cbrt,
  abs: Math.abs,
  exp: Math.exp,
};

const CONSTANTS = { pi: Math.PI, e: Math.E, ans: () => state.ans };

function toRad(x) {
  return state.angleMode === 'deg' ? (x * Math.PI) / 180 : x;
}
function fromRad(x) {
  return state.angleMode === 'deg' ? (x * 180) / Math.PI : x;
}

function factorial(n) {
  if (n < 0 || !Number.isInteger(n)) throw new Error('Factorial needs a whole number ≥ 0');
  if (n > 170) throw new Error('Too large');
  let result = 1;
  for (let i = 2; i <= n; i++) result *= i;
  return result;
}

function tokenize(input) {
  const tokens = [];
  let i = 0;
  while (i < input.length) {
    const char = input[i];
    if (char === ' ') { i++; continue; }

    if (/[0-9.]/.test(char)) {
      let number = '';
      while (i < input.length && /[0-9.]/.test(input[i])) number += input[i++];
      // Scientific notation, e.g. 1.5e3 (but not the constant e alone)
      if (input[i] === 'e' && /[0-9+-]/.test(input[i + 1] || '')) {
        number += input[i++];
        if (input[i] === '+' || input[i] === '-') number += input[i++];
        while (i < input.length && /[0-9]/.test(input[i])) number += input[i++];
      }
      tokens.push({ type: 'number', value: parseFloat(number) });
      continue;
    }

    if (/[a-zA-Zπ]/.test(char)) {
      let name = '';
      while (i < input.length && /[a-zA-Z]/.test(input[i])) name += input[i++];
      if (char === 'π') { name = 'pi'; i++; }
      tokens.push({ type: 'name', value: name.toLowerCase() });
      continue;
    }

    if ('+-*/^()!%'.includes(char)) {
      tokens.push({ type: char });
      i++;
      continue;
    }

    throw new Error(`Unexpected character: ${char}`);
  }
  return tokens;
}

function evaluate(input, variables = {}) {
  const tokens = tokenize(input);
  let pos = 0;

  const peek = () => tokens[pos];
  const consume = (type) => {
    if (peek()?.type === type) { pos++; return true; }
    return false;
  };
  const expect = (type) => {
    if (!consume(type)) throw new Error(`Expected ${type}`);
  };

  function parseExpr() {
    let value = parseTerm();
    while (peek()?.type === '+' || peek()?.type === '-') {
      const op = tokens[pos++].type;
      const rhs = parseTerm();
      value = op === '+' ? value + rhs : value - rhs;
    }
    return value;
  }

  function parseTerm() {
    let value = parseFactor();
    while (true) {
      if (consume('*')) value *= parseFactor();
      else if (consume('/')) value /= parseFactor();
      else if (peek()?.type === 'name' && peek().value === 'mod') {
        pos++;
        value %= parseFactor();
      } else if (['number', 'name', '('].includes(peek()?.type)) {
        value *= parseFactor(); // implicit multiplication: 2pi, 3(4+1)
      } else break;
    }
    return value;
  }

  function parseFactor() {
    const base = parseUnary();
    if (consume('^')) return Math.pow(base, parseFactor());
    return base;
  }

  function parseUnary() {
    if (consume('-')) return -parseUnary();
    if (consume('+')) return parseUnary();
    return parsePostfix();
  }

  function parsePostfix() {
    let value = parsePrimary();
    while (true) {
      if (consume('!')) value = factorial(value);
      else if (consume('%')) value /= 100;
      else break;
    }
    return value;
  }

  function parsePrimary() {
    const token = tokens[pos++];
    if (!token) throw new Error('Unexpected end of expression');

    if (token.type === 'number') return token.value;

    if (token.type === '(') {
      const value = parseExpr();
      expect(')');
      return value;
    }

    if (token.type === 'name') {
      if (token.value in variables) return variables[token.value];
      if (token.value in CONSTANTS) {
        const constant = CONSTANTS[token.value];
        return typeof constant === 'function' ? constant() : constant;
      }
      if (token.value in FUNCTIONS) {
        expect('(');
        const arg = parseExpr();
        expect(')');
        return FUNCTIONS[token.value](arg);
      }
      throw new Error(`Unknown name: ${token.value}`);
    }

    throw new Error(`Unexpected: ${token.type}`);
  }

  const result = parseExpr();
  if (pos < tokens.length) throw new Error('Invalid expression');
  if (typeof result !== 'number' || Number.isNaN(result)) {
    throw new Error('Math error');
  }
  return result;
}

// ============================================================
// Display / input
// ============================================================

function formatNumber(value) {
  if (!Number.isFinite(value)) return '∞';
  // Kill floating point noise: 0.1 + 0.2 -> 0.3
  const rounded = Math.round(value * 1e12) / 1e12;
  if (Math.abs(rounded) >= 1e15 || (rounded !== 0 && Math.abs(rounded) < 1e-9)) {
    return rounded.toExponential(8).replace(/\.?0+e/, 'e');
  }
  return String(rounded);
}

function render() {
  $('expression').textContent = state.expression;
  $('result').textContent = state.expression || '0';
  $('result').classList.remove('error');
  $('mode-indicator').textContent = state.angleMode.toUpperCase();
  $('memory-indicator').textContent = state.memory !== 0 ? 'M' : '';
}

function input(text) {
  // After "=", typing a number starts fresh; typing an operator continues
  if (state.justEvaluated) {
    state.expression = /^[0-9.(πa-z]/.test(text) ? '' : 'ans';
    state.justEvaluated = false;
  }
  state.expression += text;
  render();
}

function backspace() {
  state.justEvaluated = false;
  // Delete a whole function name at once, e.g. "sin("
  state.expression = state.expression.replace(
    /(sin|cos|tan|asin|acos|atan|sinh|cosh|tanh|log|ln|sqrt|cbrt|abs|exp|ans|pi|mod)\(?$|.$/,
    ''
  );
  render();
}

function clearAll() {
  state.expression = '';
  state.justEvaluated = false;
  render();
}

function equals() {
  if (!state.expression.trim()) return;
  const expr = state.expression;

  try {
    const value = evaluate(expr);
    state.ans = value;
    $('expression').textContent = `${expr} =`;
    $('result').textContent = formatNumber(value);
    $('result').classList.remove('error');
    addHistory(expr, value);
    state.expression = '';
    state.justEvaluated = true;
  } catch (error) {
    $('result').textContent = error.message;
    $('result').classList.add('error');
  }
}

// ============================================================
// Buttons
// ============================================================

// [label, insertText, cssClass]
const KEYS = [
  ['sin', 'sin(', 'btn-fn'], ['cos', 'cos(', 'btn-fn'], ['tan', 'tan(', 'btn-fn'],
  ['π', 'pi', 'btn-fn'], ['e', 'e', 'btn-fn'],

  ['asin', 'asin(', 'btn-fn'], ['acos', 'acos(', 'btn-fn'], ['atan', 'atan(', 'btn-fn'],
  ['ln', 'ln(', 'btn-fn'], ['log', 'log(', 'btn-fn'],

  ['√', 'sqrt(', 'btn-fn'], ['x²', '^2', 'btn-fn'], ['xʸ', '^', 'btn-fn'],
  ['(', '(', 'btn-fn'], [')', ')', 'btn-fn'],

  ['7', '7', ''], ['8', '8', ''], ['9', '9', ''],
  ['DEL', 'DEL', 'btn-clear'], ['AC', 'AC', 'btn-clear'],

  ['4', '4', ''], ['5', '5', ''], ['6', '6', ''],
  ['×', '*', 'btn-op'], ['÷', '/', 'btn-op'],

  ['1', '1', ''], ['2', '2', ''], ['3', '3', ''],
  ['+', '+', 'btn-op'], ['−', '-', 'btn-op'],

  ['0', '0', ''], ['.', '.', ''], ['%', '%', 'btn-fn'],
  ['x!', '!', 'btn-fn'], ['=', '=', 'btn-equals'],

  ['|x|', 'abs(', 'btn-fn'], ['eˣ', 'exp(', 'btn-fn'], ['mod', 'mod', 'btn-fn'],
  ['ANS', 'ans', 'btn-fn'], ['±', '±', 'btn-fn'],
];

KEYS.forEach(([label, value, className]) => {
  const button = document.createElement('button');
  button.className = `btn ${className}`;
  button.textContent = label;
  button.addEventListener('click', () => {
    if (value === 'AC') clearAll();
    else if (value === 'DEL') backspace();
    else if (value === '=') equals();
    else if (value === '±') {
      state.expression = state.expression.startsWith('-')
        ? state.expression.slice(1)
        : `-${state.expression}`;
      render();
    } else input(value);
  });
  $('keys').appendChild(button);
});

// DEG / RAD
$('deg-rad-btn').addEventListener('click', () => {
  state.angleMode = state.angleMode === 'deg' ? 'rad' : 'deg';
  $('deg-rad-btn').textContent = state.angleMode.toUpperCase();
  render();
});

// Memory
document.querySelectorAll('[data-action]').forEach((button) => {
  button.addEventListener('click', () => {
    const action = button.dataset.action;
    let current = state.ans;
    try {
      if (state.expression) current = evaluate(state.expression);
    } catch { /* keep ans */ }

    if (action === 'mc') state.memory = 0;
    if (action === 'mr') input(String(state.memory));
    if (action === 'm-plus') state.memory += current;
    if (action === 'm-minus') state.memory -= current;
    render();
  });
});

// ============================================================
// History (saved)
// ============================================================

function getHistory() {
  try { return JSON.parse(store.get('calcHistory')) || []; }
  catch { return []; }
}

function addHistory(expr, value) {
  const history = getHistory();
  history.unshift({ expr, value });
  store.set('calcHistory', JSON.stringify(history.slice(0, 30)));
  renderHistory();
}

function renderHistory() {
  const history = getHistory();
  $('history-empty').style.display = history.length ? 'none' : 'block';
  $('history-list').innerHTML = '';

  history.forEach(({ expr, value }) => {
    const item = document.createElement('li');
    const button = document.createElement('button');
    button.innerHTML =
      `<span class="expr">${expr} =</span> <span class="ans">${formatNumber(value)}</span>`;
    button.addEventListener('click', () => {
      state.expression = String(value);
      state.justEvaluated = false;
      render();
    });
    item.appendChild(button);
    $('history-list').appendChild(item);
  });
}

$('clear-history').addEventListener('click', () => {
  store.set('calcHistory', '[]');
  renderHistory();
});

$('history-toggle').addEventListener('click', () => {
  const panel = $('history-panel');
  panel.style.display = panel.style.display === 'none' ? 'block' : 'none';
});

// ============================================================
// Graph f(x)
// ============================================================

function plotGraph() {
  const canvas = $('graph');
  const ctx = canvas.getContext('2d');
  const { width, height } = canvas;
  const expr = $('graph-input').value.trim();
  const range = 10; // x and y from -10 to 10

  const dark = document.body.classList.contains('dark-mode');
  ctx.clearRect(0, 0, width, height);

  // Grid + axes
  ctx.strokeStyle = dark ? '#303849' : '#dde2ee';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 10; i++) {
    const x = (width / 10) * i;
    const y = (height / 10) * i;
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, height); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y); ctx.stroke();
  }
  ctx.strokeStyle = dark ? '#8b94ad' : '#77809a';
  ctx.beginPath(); ctx.moveTo(width / 2, 0); ctx.lineTo(width / 2, height); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, height / 2); ctx.lineTo(width, height / 2); ctx.stroke();

  // Curve
  ctx.strokeStyle = '#4f6df5';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  let started = false;

  for (let px = 0; px <= width; px++) {
    const x = (px / width) * range * 2 - range;
    let y;
    try {
      y = evaluate(expr, { x });
    } catch {
      started = false;
      continue;
    }
    if (!Number.isFinite(y) || Math.abs(y) > range * 1.5) {
      started = false; // break the line at asymptotes like 1/x
      continue;
    }
    const py = height / 2 - (y / range) * (height / 2);
    if (!started) { ctx.moveTo(px, py); started = true; }
    else ctx.lineTo(px, py);
  }
  ctx.stroke();
}

$('graph-btn').addEventListener('click', plotGraph);
$('graph-input').addEventListener('keydown', (event) => {
  if (event.key === 'Enter') plotGraph();
});

// ============================================================
// Keyboard
// ============================================================

document.addEventListener('keydown', (event) => {
  if (/INPUT|TEXTAREA|SELECT/.test(event.target.tagName)) return;

  if (/^[0-9.+\-*/^()%!]$/.test(event.key)) input(event.key);
  else if (event.key === 'Enter' || event.key === '=') { event.preventDefault(); equals(); }
  else if (event.key === 'Backspace') backspace();
  else if (event.key === 'Escape') clearAll();
});

// ============================================================
// Theme + init
// ============================================================

function setTheme(dark) {
  document.body.classList.toggle('dark-mode', dark);
  $('theme-toggle').textContent = dark ? '🌙' : '💡';
  plotGraph();
}
const savedTheme = store.get('darkMode');
setTheme(
  savedTheme === 'true' ||
  (savedTheme === null && window.matchMedia('(prefers-color-scheme: dark)').matches)
);
$('theme-toggle').addEventListener('click', () => {
  const dark = !document.body.classList.contains('dark-mode');
  store.set('darkMode', String(dark));
  setTheme(dark);
});

$('current-year').textContent = new Date().getFullYear();
render();
renderHistory();
plotGraph();