const $ = (id) => document.getElementById(id);
const STORAGE_KEY = 'calcHist';
const DEG_KEY = 'calcDeg';

let deg = localStorage.getItem(DEG_KEY) !== 'rad';
let hist = loadHistory();
let histIndex = -1;

function loadHistory() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(parsed) ? parsed.filter((h) => h && h.expr) : [];
  } catch {
    return [];
  }
}

// ---------- Tokenizer ----------
function tokenize(input) {
  const tokens = [];
  let i = 0;
  const s = input.toLowerCase().replace(/π/g, 'pi').replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-');

  while (i < s.length) {
    const ch = s[i];
    if (/\s/.test(ch)) { i++; continue; }

    if (/[0-9.]/.test(ch)) {
      let num = '';
      while (i < s.length && /[0-9.]/.test(s[i])) num += s[i++];
      if ((num.match(/\./g) || []).length > 1) throw new Error(`Invalid number "${num}"`);
      tokens.push({ type: 'num', value: parseFloat(num) });
      continue;
    }

    if (/[a-z]/.test(ch)) {
      let name = '';
      while (i < s.length && /[a-z]/.test(s[i])) name += s[i++];
      tokens.push({ type: 'name', value: name });
      continue;
    }

    if ('+-*/%^!(),'.includes(ch)) {
      tokens.push({ type: ch, value: ch });
      i++;
      continue;
    }

    throw new Error(`Invalid character "${ch}"`);
  }
  return tokens;
}

// ---------- Recursive descent parser (no eval, no Function) ----------
function evaluate(input) {
  const tokens = tokenize(input);
  if (tokens.length === 0) throw new Error('Type an expression first');
  let pos = 0;

  const peek = () => tokens[pos];
  const next = () => tokens[pos++];
  const expect = (type) => {
    if (peek()?.type !== type) throw new Error(`Expected "${type}"`);
    next();
  };

  const toRad = (x) => (deg ? (x * Math.PI) / 180 : x);
  const fromRad = (x) => (deg ? (x * 180) / Math.PI : x);

  const FUNCTIONS = {
    sqrt: Math.sqrt, abs: Math.abs, log: Math.log10, ln: Math.log,
    sin: (x) => Math.sin(toRad(x)), cos: (x) => Math.cos(toRad(x)), tan: (x) => Math.tan(toRad(x)),
    asin: (x) => fromRad(Math.asin(x)), acos: (x) => fromRad(Math.acos(x)), atan: (x) => fromRad(Math.atan(x)),
    exp: Math.exp, floor: Math.floor, ceil: Math.ceil, round: Math.round,
  };
  const CONSTANTS = { pi: Math.PI, e: Math.E, tau: Math.PI * 2 };

  function factorial(n) {
    if (n < 0 || !Number.isInteger(n)) throw new Error('Factorial needs a non-negative integer');
    if (n > 170) throw new Error('Factorial too large');
    let r = 1;
    for (let k = 2; k <= n; k++) r *= k;
    return r;
  }

  // expression := term (('+'|'-') term)*
  function parseExpression() {
    let value = parseTerm();
    while (peek()?.type === '+' || peek()?.type === '-') {
      const op = next().type;
      const rhs = parseTerm();
      value = op === '+' ? value + rhs : value - rhs;
    }
    return value;
  }

  // term := factor (('*'|'/'|'%'| implicit) factor)*
  function parseTerm() {
    let value = parseFactor();
    while (true) {
      const t = peek();
      if (t?.type === '*' || t?.type === '/' || t?.type === '%') {
        next();
        const rhs = parseFactor();
        if ((t.type === '/' || t.type === '%') && rhs === 0) throw new Error('Division by zero');
        value = t.type === '*' ? value * rhs : t.type === '/' ? value / rhs : value % rhs;
      } else if (t?.type === 'num' || t?.type === 'name' || t?.type === '(') {
        value *= parseFactor(); // implicit multiplication: 2(3+4), 2pi, 3sqrt(9)
      } else break;
    }
    return value;
  }

  // factor := unary ('^' factor)?   right-associative
  function parseFactor() {
    const base = parseUnary();
    if (peek()?.type === '^') {
      next();
      return Math.pow(base, parseFactor());
    }
    return base;
  }

  function parseUnary() {
    if (peek()?.type === '-') { next(); return -parseUnary(); }
    if (peek()?.type === '+') { next(); return parseUnary(); }
    return parsePostfix();
  }

  function parsePostfix() {
    let value = parsePrimary();
    while (peek()?.type === '!') {
      next();
      value = factorial(value);
    }
    return value;
  }

  function parsePrimary() {
    const token = next();
    if (!token) throw new Error('Unexpected end of expression');

    if (token.type === 'num') return token.value;

    if (token.type === '(') {
      const value = parseExpression();
      expect(')');
      return value;
    }

    if (token.type === 'name') {
      if (token.value in CONSTANTS) return CONSTANTS[token.value];
      if (token.value in FUNCTIONS) {
        expect('(');
        const arg = parseExpression(); // nesting works: sin(cos(0))
        expect(')');
        return FUNCTIONS[token.value](arg);
      }
      throw new Error(`Unknown name "${token.value}"`);
    }

    throw new Error(`Unexpected "${token.value}"`);
  }

  const result = parseExpression();
  if (pos < tokens.length) throw new Error(`Unexpected "${tokens[pos].value}"`);
  if (!Number.isFinite(result)) throw new Error('Math error (result is not finite)');
  return Math.round(result * 1e10) / 1e10;
}

// ---------- UI ----------
function render() {
  const box = $('history');
  box.innerHTML = '';
  hist.forEach(({ expr, value }) => {
    const card = document.createElement('div');
    card.className = 'card';
    card.textContent = `${expr} = ${value}`; // textContent, never innerHTML
    card.title = 'Click to reuse';
    card.addEventListener('click', () => {
      $('expr').value = expr;
      $('expr').focus();
    });
    box.appendChild(card);
  });
}

function renderDeg() {
  $('deg').textContent = deg ? 'DEG' : 'RAD';
}

function calc() {
  const expr = $('expr').value.trim();
  try {
    const value = evaluate(expr);
    $('result').textContent = `= ${value}`;
    $('result').className = '';
    hist.unshift({ expr, value });
    hist = hist.slice(0, 10);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(hist));
    histIndex = -1;
    render();
  } catch (err) {
    $('result').textContent = `Error: ${err.message}`;
    $('result').className = 'error';
  }
}

$('calc').addEventListener('click', calc);

$('deg').addEventListener('click', () => {
  deg = !deg;
  localStorage.setItem(DEG_KEY, deg ? 'deg' : 'rad');
  renderDeg();
  if ($('expr').value.trim()) calc();
});

$('clear').addEventListener('click', () => {
  hist = [];
  localStorage.removeItem(STORAGE_KEY);
  render();
});

$('clear-expr').addEventListener('click', () => {
  $('expr').value = '';
  $('result').textContent = '';
  $('expr').focus();
});

document.querySelectorAll('[data-insert]').forEach((btn) =>
  btn.addEventListener('click', () => {
    const input = $('expr');
    const text = btn.dataset.insert;
    const start = input.selectionStart ?? input.value.length;
    input.value = input.value.slice(0, start) + text + input.value.slice(input.selectionEnd ?? start);
    const cursor = text === '()' ? start + 1 : start + text.length;
    input.focus();
    input.setSelectionRange(cursor, cursor);
  })
);

$('expr').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') calc();
  if (e.key === 'ArrowUp' && hist.length) {
    e.preventDefault();
    histIndex = Math.min(histIndex + 1, hist.length - 1);
    $('expr').value = hist[histIndex].expr;
  }
  if (e.key === 'ArrowDown' && histIndex >= 0) {
    e.preventDefault();
    histIndex--;
    $('expr').value = histIndex >= 0 ? hist[histIndex].expr : '';
  }
  if (e.key === 'Escape') $('clear-expr').click();
});

renderDeg();
render();
$('expr').focus();