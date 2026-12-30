const $ = (id) => document.getElementById(id);
const STORAGE_KEY = 'tx';

const CATEGORIES = {
  expense: ['Food', 'Travel', 'Shopping', 'Bills', 'Health', 'Entertainment', 'Other'],
  income: ['Salary', 'Freelance', 'Interest', 'Gift', 'Other'],
};
const CHART_COLORS = ['#38bdf8', '#f472b6', '#4ade80', '#facc15', '#a78bfa', '#fb923c', '#94a3b8'];

const inr = new Intl.NumberFormat('en-IN', {
  style: 'currency', currency: 'INR', maximumFractionDigits: 2,
});
const fmt = (paise) => inr.format(paise / 100); // store paise, no float errors

function loadTx() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    if (!Array.isArray(parsed)) return [];
    // Migrate old format: signed rupee amounts, no id
    return parsed.map((t) => t.id ? t : {
      id: crypto.randomUUID(),
      title: t.title,
      amount: Math.round(Math.abs(t.amount) * 100),
      type: t.amount >= 0 ? 'income' : 'expense',
      cat: t.cat || 'Other',
      date: (t.date || new Date().toISOString()).slice(0, 10),
    });
  } catch {
    return [];
  }
}

let tx = loadTx();
let chart = null;
let editingId = null;

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tx));
  render();
}

function fillCategories() {
  const type = $('type').value;
  $('cat').innerHTML = CATEGORIES[type].map((c) => `<option>${c}</option>`).join('');
}

function fillFilter() {
  const current = $('filter-cat').value;
  const all = [...new Set([...CATEGORIES.expense, ...CATEGORIES.income])];
  $('filter-cat').innerHTML = '<option value="">All Categories</option>' +
    all.map((c) => `<option>${c}</option>`).join('');
  $('filter-cat').value = current;
}

function render() {
  const income = tx.filter((t) => t.type === 'income').reduce((a, t) => a + t.amount, 0);
  const expense = tx.filter((t) => t.type === 'expense').reduce((a, t) => a + t.amount, 0);
  const thisMonth = new Date().toISOString().slice(0, 7);
  const monthNet = tx
    .filter((t) => t.date.startsWith(thisMonth))
    .reduce((a, t) => a + (t.type === 'income' ? t.amount : -t.amount), 0);

  $('balance').textContent = `Balance: ${fmt(income - expense)}`;
  $('income').textContent = fmt(income);
  $('expense').textContent = fmt(expense);
  $('month-net').textContent = fmt(monthNet);
  $('month-net').style.color = monthNet >= 0 ? '#4ade80' : '#f87171';

  const q = $('search').value.trim().toLowerCase();
  const filterCat = $('filter-cat').value;
  const visible = [...tx]
    .sort((a, b) => b.date.localeCompare(a.date))
    .filter((t) => (!filterCat || t.cat === filterCat) && t.title.toLowerCase().includes(q));

  const list = $('list');
  list.innerHTML = '';

  visible.forEach((t) => {
    const card = document.createElement('div');
    card.className = `card ${t.type}`;

    const info = document.createElement('div');
    info.className = 'info';
    const title = document.createElement('b');
    title.textContent = t.title; // textContent, never innerHTML
    const meta = document.createElement('span');
    meta.className = 'meta';
    meta.textContent = `${t.cat} · ${new Date(`${t.date}T00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}`;
    info.append(title, meta);

    const amt = document.createElement('span');
    amt.className = 'amt';
    amt.textContent = `${t.type === 'income' ? '+' : '−'}${fmt(t.amount)}`;

    const actions = document.createElement('div');
    actions.className = 'row-actions';
    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.className = 'secondary';
    editBtn.textContent = 'Edit';
    editBtn.addEventListener('click', () => startEdit(t.id));
    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'danger';
    delBtn.textContent = 'Delete';
    delBtn.addEventListener('click', () => {
      if (!confirm(`Delete "${t.title}"?`)) return;
      tx = tx.filter((x) => x.id !== t.id);
      if (editingId === t.id) cancelEdit();
      save();
    });
    actions.append(editBtn, delBtn);

    card.append(info, amt, actions);
    list.appendChild(card);
  });

  $('empty').hidden = visible.length > 0;
  $('empty').textContent = tx.length === 0
    ? 'No transactions yet. Add your first income or expense above.'
    : 'No transactions match your search / filter.';

  renderChart();
}

function renderChart() {
  const cats = {};
  tx.filter((t) => t.type === 'expense')
    .forEach((t) => { cats[t.cat] = (cats[t.cat] || 0) + t.amount / 100; });

  const labels = Object.keys(cats);
  $('chart-empty').hidden = labels.length > 0;
  $('chart').style.display = labels.length ? '' : 'none';
  if (!window.Chart || labels.length === 0) return;

  if (!chart) {
    chart = new Chart($('chart'), {
      type: 'doughnut',
      data: { labels, datasets: [{ data: Object.values(cats), backgroundColor: CHART_COLORS, borderWidth: 0 }] },
      options: {
        plugins: {
          legend: { position: 'bottom', labels: { color: '#94a3b8' } },
          tooltip: { callbacks: { label: (c) => ` ${c.label}: ${inr.format(c.parsed)}` } },
        },
      },
    });
  } else {
    chart.data.labels = labels; // update in place, no destroy/recreate
    chart.data.datasets[0].data = Object.values(cats);
    chart.update();
  }
}

function startEdit(id) {
  const t = tx.find((x) => x.id === id);
  if (!t) return;
  editingId = id;
  $('title').value = t.title;
  $('amount').value = t.amount / 100;
  $('type').value = t.type;
  fillCategories();
  $('cat').value = t.cat;
  $('date').value = t.date;
  $('add').textContent = 'Update';
  $('cancel-edit').hidden = false;
  $('title').focus();
}

function cancelEdit() {
  editingId = null;
  $('form').reset();
  $('type').value = 'expense';
  fillCategories();
  $('date').value = new Date().toLocaleDateString('en-CA');
  $('add').textContent = 'Add';
  $('cancel-edit').hidden = true;
  $('error').textContent = '';
}

$('type').addEventListener('change', fillCategories);
$('cancel-edit').addEventListener('click', cancelEdit);
$('search').addEventListener('input', render);
$('filter-cat').addEventListener('change', render);

$('form').addEventListener('submit', (e) => {
  e.preventDefault();
  const title = $('title').value.trim();
  const amount = Math.round(Number($('amount').value) * 100);

  if (!title || !amount || amount <= 0) {
    $('error').textContent = 'Enter a title and an amount greater than 0.';
    return;
  }
  $('error').textContent = '';

  const data = {
    title,
    amount,
    type: $('type').value,
    cat: $('cat').value,
    date: $('date').value || new Date().toLocaleDateString('en-CA'),
  };

  if (editingId) {
    Object.assign(tx.find((t) => t.id === editingId), data);
  } else {
    tx.unshift({ id: crypto.randomUUID(), ...data });
  }
  cancelEdit();
  save();
});

$('csv').addEventListener('click', () => {
  if (tx.length === 0) {
    $('error').textContent = 'Nothing to export yet.';
    return;
  }
  const escape = (v) => `"${String(v).replace(/"/g, '""')}"`; // commas/quotes safe
  const rows = [...tx]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((t) => [t.title, t.type, (t.amount / 100).toFixed(2), t.cat, t.date].map(escape).join(','));
  const csv = '﻿title,type,amount,category,date\n' + rows.join('\n'); // BOM for Excel ₹/text
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = 'expenses.csv';
  a.click();
  URL.revokeObjectURL(url);
});

fillCategories();
fillFilter();
$('date').value = new Date().toLocaleDateString('en-CA');
render();