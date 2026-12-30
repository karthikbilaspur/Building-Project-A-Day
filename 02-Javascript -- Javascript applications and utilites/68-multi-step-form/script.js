// Wave labels: split into spans with staggered delay
document.querySelectorAll('.form-control label').forEach(l => {
  l.innerHTML = [...l.innerText]
    .map((c, i) => `<span style="transition-delay:${i * 40}ms">${c === ' ' ? '&nbsp;' : c}</span>`)
    .join('');
});

let step = 0;
const steps = [...document.querySelectorAll('.step')];
const $ = id => document.getElementById(id);

const state = JSON.parse(localStorage.getItem('msf') || '{}');
['name', 'email', 'username', 'interest', 'level'].forEach(id => {
  if (state[id]) $(id).value = state[id];
});

function save() {
  ['name', 'email', 'username', 'interest', 'level'].forEach(id => {
    state[id] = $(id).value;
  });
  localStorage.setItem('msf', JSON.stringify(state));
}

function validate() {
  let e = steps[step].querySelector('.error');
  e.textContent = '';

  if (step === 0) {
    if ($('name').value.trim().length < 3) return e.textContent = 'Enter full name', false;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test($('email').value)) return e.textContent = 'Enter valid email', false;
  }

  if (step === 1) {
    if ($('username').value.trim().length < 3) return e.textContent = 'Username min 3 chars', false;
    if ($('password').value.length < 8) return e.textContent = 'Password min 8 chars', false;
  }

  return true;
}

function render() {
  steps.forEach((s, i) => s.classList.toggle('active', i === step));
  $('bar').style.width = ((step + 1) / steps.length * 100) + '%';
  $('stepLabel').textContent = `Step ${step + 1} of ${steps.length}`;
  $('back').disabled = step === 0;
  $('next').textContent = step === steps.length - 1 ? 'Submit' : 'Next';

  if (step === 3) {
    $('review').innerHTML = `
      <p><b>Name:</b> ${$('name').value}</p>
      <p><b>Email:</b> ${$('email').value}</p>
      <p><b>Username:</b> ${$('username').value}</p>
      <p><b>Interest:</b> ${$('interest').value} (${$('level').value})</p>
    `;
  }
}

$('next').onclick = () => {
  if (!validate()) return;
  save();

  if (step < steps.length - 1) {
    step++;
    render();
  } else {
    $('form').hidden = true;
    $('success').hidden = false;
    $('summary').textContent = `Welcome ${$('name').value}! Account @${$('username').value} created for ${$('interest').value}.`;
    localStorage.removeItem('msf');
  }
};

$('back').onclick = () => {
  if (step > 0) {
    step--;
    render();
  }
};

$('show').onchange = e => $('password').type = e.target.checked ? 'text' : 'password';

document.addEventListener('keydown', e => {
  if (e.key === 'Enter') {
    e.preventDefault();
    $('next').click();
  }
});

render();