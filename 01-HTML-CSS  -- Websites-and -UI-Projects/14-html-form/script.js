const form = document.querySelector('#account-form');
const tabs = [...document.querySelectorAll('.tab')];
const title = document.querySelector('#form-title');
const nameWrap = document.querySelector('#name-wrap');
const passwordWrap = document.querySelector('#password-wrap');
const nameInput = document.querySelector('#name');
const emailInput = document.querySelector('#email');
const passwordInput = document.querySelector('#password');
const togglePasswordBtn =
  document.querySelector('#toggle-password');
const message = document.querySelector('#message');
const submitBtn = document.querySelector('#submit');

let mode = 'login';

const config = {
  login: ['Welcome back', 'Sign in'],
  register: ['Create an account', 'Create account'],
  reset: ['Reset your password', 'Send reset instructions']
};

function setMode(nextMode) {
  mode = nextMode;

  title.textContent = config[mode][0];
  submitBtn.textContent = config[mode][1];

  nameWrap.hidden = mode !== 'register';
  passwordWrap.hidden = mode === 'reset';

  nameInput.required = mode === 'register';
  passwordInput.required = mode !== 'reset';
  passwordInput.autocomplete =
    mode === 'register' ? 'new-password' : 'current-password';

  message.className = 'small';
  message.textContent = '';

  tabs.forEach((tab) => {
    const isActive = tab.dataset.tab === mode;
    tab.classList.toggle('active', isActive);
    tab.classList.toggle('secondary', !isActive);
    tab.setAttribute('aria-pressed', String(isActive));
  });
}

tabs.forEach((tab) => {
  tab.addEventListener('click', () => {
    setMode(tab.dataset.tab);
  });
});

togglePasswordBtn.addEventListener('click', () => {
  const reveal = passwordInput.type === 'password';

  passwordInput.type = reveal ? 'text' : 'password';
  togglePasswordBtn.textContent = reveal ? 'Hide' : 'Show';
  togglePasswordBtn.setAttribute('aria-pressed', String(reveal));
  passwordInput.focus();
});

form.addEventListener('submit', (event) => {
  event.preventDefault();
  message.className = 'small error';

  if (!emailInput.validity.valid) {
    message.textContent = 'Enter a valid email address.';
    emailInput.focus();
    return;
  }

  if (mode === 'register' && !nameInput.value.trim()) {
    message.textContent = 'Enter your name.';
    nameInput.focus();
    return;
  }

  if (mode !== 'reset' && passwordInput.value.length < 8) {
    message.textContent =
      'Password must contain at least 8 characters.';
    passwordInput.focus();
    return;
  }

  message.className = 'small success';

  if (mode === 'reset') {
    message.textContent =
      'Demo: reset instructions would be sent by a secure backend.';
  } else if (mode === 'register') {
    message.textContent =
      'Demo: registration validated. Connect a backend to create an account.';
  } else {
    message.textContent =
      'Demo: login form validated. No authentication was performed.';
  }
});

setMode('login');
