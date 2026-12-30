let habits = JSON.parse(localStorage.getItem('habits') || '[]');
const today = new Date().toISOString().slice(0, 10);

function streak(h) {
  let s = 0;
  let d = new Date();

  while (h.days.includes(d.toISOString().slice(0, 10))) {
    s++;
    d.setDate(d.getDate() - 1);
  }

  return s;
}

function save() {
  localStorage.setItem('habits', JSON.stringify(habits));
  render();
}

function render() {
  document.getElementById('progress').textContent = habits.length
    ? habits.filter(h => h.days.includes(today)).length + '/' + habits.length + ' done today'
    : 'Add first habit';

  let list = document.getElementById('list');
  list.innerHTML = '';

  habits.forEach((h, i) => {
    let d = document.createElement('div');
    d.className = 'card';
    d.innerHTML = `
      <h3>${h.name}</h3>
      <p>🔥 ${streak(h)} day streak | Total ${h.days.length}</p>
      <button>${h.days.includes(today) ? '✅ Done' : 'Mark Done'}</button>
      <button>Delete</button>
    `;

    let [a, b] = d.querySelectorAll('button');

    a.onclick = () => {
      h.days = h.days.includes(today)
        ? h.days.filter(x => x !== today)
        : [...h.days, today];
      save();
    };

    b.onclick = () => {
      habits.splice(i, 1);
      save();
    };

    list.appendChild(d);
  });
}

document.getElementById('add').onclick = () => {
  let v = document.getElementById('habit').value.trim();
  if (v) {
    habits.push({ name: v, days: [] });
    save();
  }
};

render();