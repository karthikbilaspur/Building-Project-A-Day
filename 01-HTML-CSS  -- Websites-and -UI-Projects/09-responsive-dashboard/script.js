const toggleButton = document.getElementById('toggle-button');
const accordionToggle = document.getElementById('accordion-toggle');
const accordionContent = document.getElementById('accordion-content');
const fontSizeBtn = document.getElementById('font-size-btn');

function setDark(isDark) {
  document.body.classList.toggle('dark-mode', isDark);
  toggleButton.textContent = isDark
    ? 'Toggle Light Mode'
    : 'Toggle Dark Mode';
  localStorage.setItem('darkMode', String(isDark));
}

toggleButton.addEventListener('click', () => {
  setDark(!document.body.classList.contains('dark-mode'));
});

setDark(localStorage.getItem('darkMode') === 'true');

accordionToggle.addEventListener('click', () => {
  const isHidden = accordionContent.classList.toggle('hidden');
  accordionToggle.setAttribute('aria-expanded', String(!isHidden));
});

fontSizeBtn.addEventListener('click', () => {
  const isLarge = document.body.classList.toggle('large-font');
  fontSizeBtn.textContent = isLarge
    ? 'Decrease Font Size'
    : 'Increase Font Size';
});