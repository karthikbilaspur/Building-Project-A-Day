'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const state = { active: 'basic', basic: '', scientific: '', lastAnswer: '0', angle: 'DEG' };

function switchCalculator(name) {
  state.active = name;
  $$('.nav-tab').forEach(b => { const a = b.dataset.calculator === name; b.classList.toggle('active', a); b.setAttribute('aria-selected', String(a)); b.tabIndex = a ? 0 : -1; });
  $$('.calculator-panel').forEach(p => { p.hidden = p.id !== `panel-${name}`; });
  history.replaceState(null, '', `#${name}`);
}
$$('.nav-tab').forEach(b => b.addEventListener('click', () => switchCalculator(b.dataset.calculator)));

function tokenize(expression, scientific = false) {
  const tokens = [];
  const pattern = scientific ? /\s*(?:(\d+(?:\.\d*)?|\.\d+)|([a-zA-Z]+)|(\*\*|[()+\-*/%^]))/gy : /\s*(?:(\d+(?:\.\d*)?|\.\d+)|([()+\-*/]))/gy;
  let pos = 0;
  while (pos < expression.length) {
    if (/^\s+$/.test(expression.slice(pos))) break;
    pattern.lastIndex = pos;
    const m = pattern.exec(expression);
    if (!m) throw new Error('Invalid character');
    pos = pattern.lastIndex;
    if (m[1]) tokens.push({ type: 'number', value: Number(m[1]) });
    else if (m[2]) tokens.push({ type: 'name', value: m[2].toLowerCase() });
    else if (m[3]) tokens.push({ type: 'operator', value: m[3] });
  }
  return tokens;
}

function evaluateMath(expression, scientific = false, angle = 'DEG') {
  const tokens = tokenize(expression, scientific);
  if (!tokens.length) throw new Error('Enter an expression');
  let index = 0;
  const peek = () => tokens[index], take = () => tokens[index++];
  const expect = v => { if (!peek() || peek().value !== v) throw new Error('Check your parentheses'); take(); };
  const constants = { pi: Math.PI, e: Math.E };
  const toRad = x => angle === 'DEG' ? x * Math.PI / 180 : x;
  const functions = { sin: x => Math.sin(toRad(x)), cos: x => Math.cos(toRad(x)), tan: x => Math.tan(toRad(x)), log: x => Math.log10(x), ln: x => Math.log(x), sqrt: x => Math.sqrt(x) };
  function primary() {
    const t = take();
    if (!t) throw new Error('Incomplete expression');
    if (t.type === 'number') return t.value;
    if (t.value === '(') { const v = addSub(); expect(')'); return v; }
    if (t.type === 'name' && scientific) {
      if (Object.hasOwn(constants, t.value)) return constants[t.value];
      if (Object.hasOwn(functions, t.value)) { expect('('); const a = addSub(); expect(')'); return functions[t.value](a); }
    }
    throw new Error('Unexpected input');
  }
  function unary() {
    if (peek()?.value === '+') { take(); return unary(); }
    if (peek()?.value === '-') { take(); return -unary(); }
    return primary();
  }
  function power() { let v = unary(); if (peek()?.value === '^' || peek()?.value === '**') { take(); v **= power(); } return v; }
  function multiply() {
    let v = power();
    while (true) {
      const p = peek();
      if (['*', '/', '%'].includes(p?.value)) {
        const op = take().value, right = power();
        if ((op === '/' || op === '%') && right === 0) throw new Error('Cannot divide by zero');
        v = op === '*' ? v * right : op === '/' ? v / right : v % right;
      } else if (p?.value === '(' || p?.type === 'name' || p?.type === 'number') {
        v *= power(); // implicit multiplication: 2(3), 2pi, (2)(3)
      } else break;
    }
    return v;
  }
  function addSub() { let v = multiply(); while (['+', '-'].includes(peek()?.value)) { const op = take().value, right = multiply(); v = op === '+' ? v + right : v - right; } return v; }
  const result = addSub();
  if (index !== tokens.length) throw new Error('Unexpected input');
  if (!Number.isFinite(result)) throw new Error('Result is outside the supported range');
  return Number(result.toPrecision(12));
}
const pretty = v => Number(v).toLocaleString('en-US', { maximumFractionDigits: 10 });
const trimToken = s => s.replace(/(sin\(|cos\(|tan\(|sqrt\(|log\(|ln\(|Ans|pi|.)$/, '');

function updateBasic() { $('#basic-expression').textContent = state.basic || 'Ready for a calculation'; $('#basic-result').textContent = state.basic ? ' ' : '0'; }
function basicAction(value) {
  if (value === 'C') { state.basic = ''; updateBasic(); return; }
  if (value === 'DEL') { state.basic = state.basic.slice(0, -1); updateBasic(); return; }
  if (value === '=') { try { const a = evaluateMath(state.basic); $('#basic-result').textContent = pretty(a); state.lastAnswer = String(a); state.basic = String(a); $('#basic-expression').textContent = state.basic; } catch (e) { $('#basic-result').textContent = e.message; } return; }
  if (/^[+*/]$/.test(value) && !state.basic) return;
  if (/^[+*/-]$/.test(value) && /[+*/-]$/.test(state.basic)) state.basic = state.basic.slice(0, -1);
  state.basic += value; updateBasic();
}
$('#basic-keypad').addEventListener('click', e => { const b = e.target.closest('button[data-value]'); if (b) basicAction(b.dataset.value); });

function updateScientific() { $('#scientific-expression').textContent = state.scientific || 'Try sin(30) or sqrt(25)'; $('#scientific-result').textContent = state.scientific ? ' ' : '0'; }
function scientificAction(value) {
  if (value === 'C') { state.scientific = ''; updateScientific(); return; }
  if (value === 'DEL') { state.scientific = trimToken(state.scientific); updateScientific(); return; }
  if (value === 'Ans') { state.scientific += state.lastAnswer; updateScientific(); return; }
  if (value === '=') {
    try { const a = evaluateMath(state.scientific, true, state.angle); $('#scientific-result').textContent = pretty(a); state.lastAnswer = String(a); state.scientific = String(a); }
    catch (e) { $('#scientific-result').textContent = e.message; }
    $('#scientific-expression').textContent = state.scientific || 'Try sin(30) or sqrt(25)'; return;
  }
  if (/^[+*/^]$/.test(value) && /[+*/^]$/.test(state.scientific)) state.scientific = state.scientific.slice(0, -1);
  state.scientific += value; updateScientific();
}
$('#scientific-keypad').addEventListener('click', e => { const b = e.target.closest('button[data-value]'); if (b) scientificAction(b.dataset.value); });
$$('[data-angle]').forEach(b => b.addEventListener('click', () => {
  state.angle = b.dataset.angle;
  $$('[data-angle]').forEach(i => { const a = i === b; i.classList.toggle('active', a); i.setAttribute('aria-pressed', String(a)); });
}));

const unitDefinitions = {
  length: { meters: 1, feet: .3048, inches: .0254, kilometers: 1000, miles: 1609.344, centimeters: .01, millimeters: .001 },
  weight: { kilograms: 1, pounds: .45359237, grams: .001, ounces: .028349523125, milligrams: .000001, stones: 6.35029318 },
  temperature: { celsius: 'c', fahrenheit: 'f', kelvin: 'k' }
};
function populateUnits() {
  const units = Object.keys(unitDefinitions[$('#unit-category').value]);
  const opts = units.map(u => `<option value="${u}">${u[0].toUpperCase() + u.slice(1)}</option>`).join('');
  $('#unit-from').innerHTML = opts; $('#unit-to').innerHTML = opts;
  $('#unit-from').value = units[0]; $('#unit-to').value = units[1] || units[0];
  $('#unit-output').textContent = '—'; $('#unit-detail').textContent = 'Your result will appear here.';
}
function convertTemperature(v, from, to) {
  let c = v;
  if (from === 'fahrenheit') c = (v - 32) * 5 / 9;
  if (from === 'kelvin') c = v - 273.15;
  if (to === 'fahrenheit') return c * 9 / 5 + 32;
  if (to === 'kelvin') return c + 273.15;
  return c;
}
function convertUnits() {
  const raw = $('#unit-value').value.trim(), value = Number(raw), category = $('#unit-category').value, from = $('#unit-from').value, to = $('#unit-to').value;
  if (raw === '' || !Number.isFinite(value)) { $('#unit-output').textContent = 'Invalid input'; $('#unit-detail').textContent = 'Enter a valid number to convert.'; return; }
  const kelvin = category === 'temperature' ? convertTemperature(value, from, 'kelvin') : null;
  if (kelvin !== null && kelvin < 0) { $('#unit-output').textContent = 'Invalid temperature'; $('#unit-detail').textContent = 'Values cannot be below absolute zero.'; return; }
  const result = category === 'temperature' ? convertTemperature(value, from, to) : value * unitDefinitions[category][from] / unitDefinitions[category][to];
  $('#unit-output').textContent = `${pretty(result)} ${to}`;
  $('#unit-detail').textContent = `${pretty(value)} ${from} = ${pretty(result)} ${to}`;
}
$('#unit-category').addEventListener('change', populateUnits);
$('#unit-convert').addEventListener('click', convertUnits);
$('#unit-value').addEventListener('input', convertUnits);
['unit-from', 'unit-to'].forEach(id => $(`#${id}`).addEventListener('change', convertUnits));
$('#unit-swap').addEventListener('click', () => { const f = $('#unit-from'), t = $('#unit-to'), p = f.value; f.value = t.value; t.value = p; convertUnits(); });

function updateTip() {
  const bill = Number($('#bill-amount').value), tipPercent = Number($('#tip-percent').value);
  const people = Math.max(1, Math.floor(Number($('#people-count').value) || 1));
  $('#tip-percent-label').textContent = `${tipPercent}%`;
  if (document.activeElement !== $('#people-count')) $('#people-count').value = people;
  if ($('#bill-amount').value.trim() === '' || !Number.isFinite(bill) || bill < 0) {
    $('#tip-amount').textContent = '$0.00'; $('#total-bill').textContent = '$0.00'; $('#per-person').textContent = '$0.00'; return;
  }
  const tip = bill * tipPercent / 100, total = bill + tip;
  $('#tip-amount').textContent = `$${tip.toFixed(2)}`;
  $('#total-bill').textContent = `$${total.toFixed(2)}`;
  $('#per-person').textContent = `$${(total / people).toFixed(2)}`;
}
['bill-amount', 'tip-percent', 'people-count'].forEach(id => $(`#${id}`).addEventListener('input', updateTip));

function updateBMI() {
  const height = Number($('#height-cm').value), weight = Number($('#weight-kg').value), answer = $('#bmi-answer');
  if (!height || !weight || height <= 0 || weight <= 0) {
    $('#bmi-value').textContent = '—'; $('#bmi-category').textContent = 'Enter your height and weight.'; answer.dataset.category = ''; return;
  }
  const bmi = weight / ((height / 100) ** 2);
  let category, key;
  if (bmi < 18.5) { category = 'Underweight'; key = 'underweight'; }
  else if (bmi < 25) { category = 'Normal weight'; key = 'normal'; }
  else if (bmi < 30) { category = 'Overweight'; key = 'overweight'; }
  else { category = 'Obesity'; key = 'obesity'; }
  $('#bmi-value').textContent = bmi.toFixed(2); $('#bmi-category').textContent = category; answer.dataset.category = key;
}
['height-cm', 'weight-kg'].forEach(id => $(`#${id}`).addEventListener('input', updateBMI));

document.addEventListener('keydown', e => {
  if (e.altKey || e.ctrlKey || e.metaKey) return;
  if (e.target.matches('input,select,textarea')) return;
  const action = state.active === 'basic' ? basicAction : state.active === 'scientific' ? scientificAction : null;
  if (!action) return;
  if (e.key === 'Escape') { action('C'); return; }
  const allowed = state.active === 'scientific' ? /^[0-9.+\-*/^()]$/ : /^[0-9.+\-*/()]$/;
  if (allowed.test(e.key)) { e.preventDefault(); action(e.key); }
  else if (e.key === 'Enter' || e.key === '=') { e.preventDefault(); action('='); }
  else if (e.key === 'Backspace') { e.preventDefault(); action('DEL'); }
});

populateUnits(); updateBasic(); updateScientific();
switchCalculator(['basic', 'scientific', 'unit', 'tip', 'bmi'].includes(location.hash.slice(1)) ? location.hash.slice(1) : 'basic');
