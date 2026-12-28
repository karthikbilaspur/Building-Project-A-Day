(() => {
  'use strict';

  const menuToggle = document.querySelector('#menuToggle');
  const navList = document.querySelector('#navList');
  const dropdowns = [...document.querySelectorAll('.dropdown')];

  function closeDropdown(dropdown) {
    dropdown.classList.remove('open');
    dropdown
      .querySelector('.dropdown-toggle')
      ?.setAttribute('aria-expanded', 'false');
  }

  function closeAllDropdowns(except = null) {
    dropdowns.forEach((dropdown) => {
      if (dropdown !== except) closeDropdown(dropdown);
    });
  }

  function closeMobileMenu() {
    navList.classList.remove('show');
    menuToggle.setAttribute('aria-expanded', 'false');
    closeAllDropdowns();
  }

  menuToggle.addEventListener('click', () => {
    const isOpen = navList.classList.toggle('show');
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    if (!isOpen) closeAllDropdowns();
  });

  dropdowns.forEach((dropdown) => {
    const toggle = dropdown.querySelector('.dropdown-toggle');

    toggle.addEventListener('click', (event) => {
      event.stopPropagation();

      const willOpen = !dropdown.classList.contains('open');
      closeAllDropdowns(dropdown);
      dropdown.classList.toggle('open', willOpen);
      toggle.setAttribute('aria-expanded', String(willOpen));
    });
  });

  document.addEventListener('click', (event) => {
    if (!event.target.closest('.dropdown')) {
      closeAllDropdowns();
    }

    if (
      window.innerWidth <= 768 &&
      navList.classList.contains('show') &&
      !event.target.closest('.navigation-menu')
    ) {
      closeMobileMenu();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;

    const openDropdown =
      document.querySelector('.dropdown.open');
    const mobileOpen = navList.classList.contains('show');

    if (!openDropdown && !mobileOpen) return;

    closeAllDropdowns();
    navList.classList.remove('show');
    menuToggle.setAttribute('aria-expanded', 'false');

    const focusTarget =
      openDropdown?.querySelector('.dropdown-toggle') ||
      menuToggle;

    focusTarget.focus();
  });

  // Active link on click
  document
    .querySelectorAll('.nav-list .nav-link[href]')
    .forEach((link) => {
      link.addEventListener('click', (event) => {
        event.preventDefault();

        document
          .querySelectorAll('.nav-link.active')
          .forEach((item) => {
            item.classList.remove('active');
            item.removeAttribute('aria-current');
          });

        link.classList.add('active');
        link.setAttribute('aria-current', 'page');

        if (window.innerWidth <= 768) {
          closeMobileMenu();
        } else {
          closeAllDropdowns();
        }
      });
    });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 768) {
      navList.classList.remove('show');
      menuToggle.setAttribute('aria-expanded', 'false');
    }
  });
})();
