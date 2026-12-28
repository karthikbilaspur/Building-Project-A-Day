(() => {
  'use strict';

  const tabs = [...document.querySelectorAll('[role="tab"]')];
  const form = document.querySelector('#contactForm');
  const formStatus = document.querySelector('#formStatus');

  function activate(tab, focus = true) {
    if (!tab) return;

    tabs.forEach((item) => {
      const isActive = item === tab;
      item.setAttribute('aria-selected', String(isActive));
      item.tabIndex = isActive ? 0 : -1;
      item.classList.toggle('active', isActive);
      document.getElementById(item.dataset.panel).hidden =
        !isActive;
    });

    history.replaceState(null, '', `#${tab.dataset.panel}`);

    if (focus) tab.focus();
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => activate(tab, false));

    tab.addEventListener('keydown', (event) => {
      let next = null;

      if (event.key === 'ArrowRight') {
        next = tabs[(index + 1) % tabs.length];
      } else if (event.key === 'ArrowLeft') {
        next = tabs[(index - 1 + tabs.length) % tabs.length];
      } else if (event.key === 'Home') {
        next = tabs[0];
      } else if (event.key === 'End') {
        next = tabs[tabs.length - 1];
      }

      if (next) {
        event.preventDefault();
        activate(next);
      }
    });
  });

  document.querySelectorAll('[data-go]').forEach((button) => {
    button.addEventListener('click', () => {
      activate(
        tabs.find(
          (tab) => tab.dataset.panel === button.dataset.go
        )
      );
    });
  });

  // Open tab from URL hash, e.g. index.html#contact
  const fromHash = tabs.find(
    (tab) => tab.dataset.panel === location.hash.slice(1)
  );

  if (fromHash) activate(fromHash, false);

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    if (!form.reportValidity()) return;

    const name = document.querySelector('#name').value.trim();
    const email = document.querySelector('#email').value.trim();
    const message =
      document.querySelector('#message').value.trim();

    if (!name || !email || !message) {
      formStatus.textContent = 'Please complete all fields.';
      return;
    }

    formStatus.textContent =
      `Thanks, ${name}. Your message passed validation. ` +
      'This demo does not send or store it.';

    form.reset();
  });
})();
