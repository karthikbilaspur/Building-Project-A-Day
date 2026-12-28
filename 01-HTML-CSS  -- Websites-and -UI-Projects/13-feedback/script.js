const options = [...document.querySelectorAll('.rating')];
const submitBtn = document.querySelector('#submit');
const resetBtn = document.querySelector('#reset');
const statusEl = document.querySelector('#status');
const commentEl = document.querySelector('#comment');

let selected = '';

options.forEach((button) => {
  button.addEventListener('click', () => {
    selected = button.dataset.rating;

    options.forEach((option) => {
      const isActive = option === button;
      option.classList.toggle('selected', isActive);
      option.setAttribute('aria-pressed', String(isActive));
    });

    submitBtn.disabled = false;
    statusEl.className = 'small';
    statusEl.textContent = '';
  });
});

submitBtn.addEventListener('click', () => {
  if (!selected) {
    return;
  }

  const feedback = {
    rating: selected,
    comment: commentEl.value.trim(),
    createdAt: new Date().toISOString()
  };

  try {
    const saved = JSON.parse(
      localStorage.getItem('customer-feedback') || '[]'
    );
    saved.push(feedback);
    localStorage.setItem(
      'customer-feedback',
      JSON.stringify(saved)
    );
  } catch {
    // Storage is optional in this demo.
  }

  statusEl.className = 'small success';
  statusEl.textContent =
    `Thank you! Your "${feedback.rating}" feedback has been recorded.`;

  options.forEach((button) => {
    button.disabled = true;
  });
  commentEl.disabled = true;
  submitBtn.disabled = true;
  resetBtn.hidden = false;
});

resetBtn.addEventListener('click', () => {
  selected = '';

  options.forEach((button) => {
    button.disabled = false;
    button.classList.remove('selected');
    button.setAttribute('aria-pressed', 'false');
  });

  commentEl.value = '';
  commentEl.disabled = false;
  submitBtn.disabled = true;
  resetBtn.hidden = true;
  statusEl.className = 'small';
  statusEl.textContent = '';

  options[0].focus();
});