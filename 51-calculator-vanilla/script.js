'use strict';

// Calculator Suite — plain browser JavaScript; no framework or build step.
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const state = { active: 'basic', basic: '', scientific: '', lastAnswer: '0', angle: 'DEG' };

// ---------- Calculator navigation ----------
function switchCalculator(name) {
  state.active = name;
  $$('.nav-tab').forEach(button => {
    const active = button.dataset.calculator === name;
    button.classList.toggle('active', active);
    button.setAttribute('aria-selected', String(active));
    button.tabIndex = active ? 0 : -1;
  });
  $$('.calculator-panel').forEach(panel => { panel.hidden = panel.id !== `panel-${name}`; });
}
$$('.nav-tab').forEach(button => button.addEventListener('click', () => switchCalculator(button.dataset.calculator)));

// ---------- Safe expression parser (no eval / Function constructor) ----------
function tokenize(expression, scientific = false) {
  const tokens = [];
  const pattern = scientific
    ? /\s*(?:(\d+(?:\.\d*)?|\.\d+)|([a-zA-Z]+)|(\*\*|[()+\-*/%^]))/gy
    : /\s*(?:(\d+(?:\.\d*)?|\.\d+)|([()+\-*/]))/gy;
  let position = 0;
  while (position < expression.length) {
    pattern.lastIndex = position;
    const match = pattern.exec(expression);
    if (!match) throw new Error('Invalid character');
    position = pattern.lastIndex;
    if (match[1]) tokens.push({ type: 'number', value: Number(match[1]) });
    else if (match[2]) tokens.push({ type: 'name', value: match[2].toLowerCase() });
    else if (match[3]) tokens.push({ type: 'operator', value: match[3] });
  }
  return tokens;
}
function evaluateMath(expression, scientific = false, angle = 'DEG') {
  const tokens = tokenize(expression, scientific);
  if (!tokens.length) throw new Error('Enter an expression');
  let index = 0;
  const peek = () => tokens[index];
  const take = () => tokens[index++];
  const expect = value => { if (!peek() || peek().value !== value) throw new Error('Check your parentheses'); take(); };
  const constants = { pi: Math.PI, e: Math.E };
  const functions = {
    sin: x => Math.sin(angle === 'DEG' ? x * Math.PI / 180 : x),
    cos: x => Math.cos(angle === 'DEG' ? x * Math.PI / 180 : x),
    tan: x => Math.tan(angle === 'DEG' ? x * Math.PI / 180 : x),
    log: x => Math.log10(x), ln: x => Math.log(x), sqrt: x => Math.sqrt(x)
  };
  function primary() {
    const token = take();
    if (!token) throw new Error('Incomplete expression');
    if (token.type === 'number') return token.value;
    if (token.value === '(') { const value = addSub(); expect(')'); return value; }
    if (token.type === 'name' && scientific) {
      if (Object.hasOwn(constants, token.value)) return constants[token.value];
      if (Object.hasOwn(functions, token.value)) {
        expect('('); const argument = addSub(); expect(')');
        return functions[token.value](argument);
      }
    }
    throw new Error('Unexpected input');
  }
  function unary() {
    if (peek()?.value === '+') { take(); return unary(); }
    if (peek()?.value === '-') { take(); return -unary(); }
    return primary();
  }
  function power() { let value = unary(); if (peek()?.value === '^' || peek()?.value === '**') { take(); value **= power(); } return value; }
  function multiply() { let value = power(); while (['*', '/', '%'].includes(peek()?.value)) { const op = take().value; const right = power(); if ((op === '/' || op === '%') && right === 0) throw new Error('Cannot divide by zero'); value = op === '*' ? value * right : op === '/' ? value / right : value % right; } return value; }
  function addSub() { let value = multiply(); while (['+', '-'].includes(peek()?.value)) { const op = take().value; const right = multiply(); value = op === '+' ? value + right : value - right; } return value; }
  const result = addSub();
  if (index !== tokens.length) throw new Error('Unexpected input');
  if (!Number.isFinite(result)) throw new Error('Result is outside the supported range');
  return Number(result.toPrecision(12));
}
function pretty(value) { return Number(value).toLocaleString('en-US', { maximumFractionDigits: 10 }); }

// ---------- Basic calculator ----------
function updateBasic() {
  $('#basic-expression').textContent = state.basic || 'Ready for a calculation';
  $('#basic-result').textContent = state.basic ? ' ' : '0';
}
function basicAction(value) {
  if (value === 'C') { state.basic = ''; updateBasic(); return; }
  if (value === 'DEL') { state.basic = state.basic.slice(0, -1); updateBasic(); return; }
  if (value === '=') {
    try { const answer = evaluateMath(state.basic); $('#basic-result').textContent = pretty(answer); state.lastAnswer = String(answer); }
    catch (error) { $('#basic-result').textContent = error.message; }
    return;
  }
  if (/^[+*/]$/.test(value) && !state.basic) return;
  if (/^[+*/-]$/.test(value) && /[+*/-]$/.test(state.basic)) state.basic = state.basic.slice(0, -1);
  state.basic += value;
  updateBasic();
}
$('#basic-keypad').addEventListener('click', event => {
  const button = event.target.closest('button[data-value]'); if (button) basicAction(button.dataset.value);
});

// ---------- Scientific calculator ----------
function updateScientific() {
  $('#scientific-expression').textContent = state.scientific || 'Try sin(30) or sqrt(25)';
  $('#scientific-result').textContent = state.scientific ? ' ' : '0';
}
function scientificAction(value) {
  if (value === 'C') { state.scientific = ''; updateScientific(); return; }
  if (value === 'DEL') { state.scientific = state.scientific.slice(0, -1); updateScientific(); return; }
  if (value === 'Ans') { state.scientific += state.lastAnswer; updateScientific(); return; }
  if (value === '=') {
    try { const answer = evaluateMath(state.scientific, true, state.angle); $('#scientific-result').textContent = pretty(answer); state.lastAnswer = String(answer); state.scientific = String(answer); }
    catch (error) { $('#scientific-result').textContent = error.message; }
    $('#scientific-expression').textContent = state.scientific || 'Try sin(30) or sqrt(25)';
    return;
  }
  if (/^[+*/^]$/.test(value) && /[+*/^]$/.test(state.scientific)) state.scientific = state.scientific.slice(0, -1);
  state.scientific += value;
  updateScientific();
  $('#scientific-result').textContent = ' ';
}
$('#scientific-keypad').addEventListener('click', event => {
  const button = event.target.closest('button[data-value]'); if (button) scientificAction(button.dataset.value);
});
$$('[data-angle]').forEach(button => button.addEventListener('click', () => {
  state.angle = button.dataset.angle;
  $$('[data-angle]').forEach(item => { const active = item === button; item.classList.toggle('active', active); item.setAttribute('aria-pressed', String(active)); });
}));

// ---------- Unit converter ----------
const unitDefinitions = {
  length: { meters: 1, feet: .3048, inches: .0254, kilometers: 1000, miles: 1609.344, centimeters: .01, millimeters: .001 },
  weight: { kilograms: 1, pounds: .45359237, grams: .001, ounces: .028349523125, milligrams: .000001, stones: 6.35029318 },
  temperature: { celsius: 'c', fahrenheit: 'f', kelvin: 'k' }
};
function populateUnits() {
  const category = $('#unit-category').value;
  const units = Object.keys(unitDefinitions[category]);
  $('#unit-from').innerHTML = units.map(unit => `<option value="${unit}">${unit[0].toUpperCase() + unit.slice(1)}</option>`).join('');
  $('#unit-to').innerHTML = units.map(unit => `<option value="${unit}">${unit[0].toUpperCase() + unit.slice(1)}</option>`).join('');
  $('#unit-from').value = units[0]; $('#unit-to').value = units[1] || units[0];
  $('#unit-output').textContent = '—'; $('#unit-detail').textContent = 'Your result will appear here.';
}
function convertTemperature(value, from, to) {
  let celsius = value;
  if (from === 'fahrenheit') celsius = (value - 32) * 5 / 9;
  if (from === 'kelvin') celsius = value - 273.15;
  if (to === 'fahrenheit') return celsius * 9 / 5 + 32;
  if (to === 'kelvin') return celsius + 273.15;
  return celsius;
}
function convertUnits() {
  const value = Number($('#unit-value').value), category = $('#unit-category').value;
  const from = $('#unit-from').value, to = $('#unit-to').value;
  if ($('#unit-value').value.trim() === '' || !Number.isFinite(value)) { $('#unit-output').textContent = 'Invalid input'; $('#unit-detail').textContent = 'Enter a valid number to convert.'; return; }
  if (category === 'temperature' && value < -273.15 && (from === 'celsius' || from === 'kelvin')) { $('#unit-output').textContent = 'Invalid temperature'; $('#unit-detail').textContent = 'Values cannot be below absolute zero.'; return; }
  let result;
  if (category === 'temperature') result = convertTemperature(value, from, to);
  else result = value * unitDefinitions[category][from] / unitDefinitions[category][to];
  $('#unit-output').textContent = `${pretty(result)} ${to}`;
  $('#unit-detail').textContent = `${pretty(value)} ${from} = ${pretty(result)} ${to}`;
}
$('#unit-category').addEventListener('change', populateUnits);
$('#unit-convert').addEventListener('click', convertUnits);
$('#unit-swap').addEventListener('click', () => { const from = $('#unit-from'), to = $('#unit-to'), previous = from.value; from.value = to.value; to.value = previous; convertUnits(); });

// ---------- Tip calculator ----------
function updateTip() {
  const bill = Number($('#bill-amount').value);
  const tipPercent = Number($('#tip-percent').value);
  const people = Math.max(1, Math.floor(Number($('#people-count').value) || 1));
  $('#tip-percent-label').textContent = `${tipPercent}%`;
  $('#people-count').value = people;
  if ($('#bill-amount').value.trim() === '' || !Number.isFinite(bill) || bill < 0) {
    $('#tip-amount').textContent = '$0.00'; $('#total-bill').textContent = '$0.00'; $('#per-person').textContent = '$0.00'; return;
  }
  const tip = bill * tipPercent / 100, total = bill + tip;
  $('#tip-amount').textContent = `$${tip.toFixed(2)}`;
  $('#total-bill').textContent = `$${total.toFixed(2)}`;
  $('#per-person').textContent = `$${(total / people).toFixed(2)}`;
}
['bill-amount', 'tip-percent', 'people-count'].forEach(id => $(`#${id}`).addEventListener('input', updateTip));

// ---------- BMI calculator ----------
function updateBMI() {
  const height = Number($('#height-cm').value), weight = Number($('#weight-kg').value);
  const answer = $('#bmi-answer');
  if (!height || !weight || height <= 0 || weight <= 0 || !Number.isFinite(height + weight)) {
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

// ---------- Keyboard support ----------
document.addEventListener('keydown', event => {
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  const target = event.target;
  if (target.matches('input,select,textarea')) return;
  if (event.key === 'Escape') { if (state.active === 'basic') basicAction('C'); else if (state.active === 'scientific') scientificAction('C'); return; }
  if (state.active === 'basic') {
    if (/^[0-9.+\-*/()]$/.test(event.key)) { event.preventDefault(); basicAction(event.key); }
    else if (event.key === 'Enter' || event.key === '=') { event.preventDefault(); basicAction('='); }
    else if (event.key === 'Backspace') { event.preventDefault(); basicAction('DEL'); }
  } else if (state.active === 'scientific') {
    if (/^[0-9.+\-*/^()]$/.test(event.key)) { event.preventDefault(); scientificAction(event.key); }
    else if (event.key === 'Enter' || event.key === '=') { event.preventDefault(); scientificAction('='); }
    else if (event.key === 'Backspace') { event.preventDefault(); scientificAction('DEL'); }
  }
});

// ---------- Initialize ----------
populateUnits();
updateBasic();
updateScientific();
switchCalculator('basic');
