(() => {
  'use strict';

  const grid = document.getElementById('galleryGrid');
  const cards = [...grid.querySelectorAll('.gallery-card')];
  const filters = [...document.querySelectorAll('.filter-button')];
  const searchInput = document.getElementById('gallerySearch');
  const resultCount = document.getElementById('resultCount');
  const emptyState = document.getElementById('emptyState');
  const themeToggle = document.getElementById('themeToggle');

  const lightbox = document.getElementById('lightbox');
  const lightboxImage = document.getElementById('lightboxImage');
  const imageLoading = document.getElementById('imageLoading');
  const title = document.getElementById('lightboxTitle');
  const description = document.getElementById('lightboxDescription');
  const category = document.getElementById('lightboxCategory');
  const counter = document.getElementById('lightboxCounter');
  const closeButton = document.getElementById('closeLightbox');
  const previousButton = document.getElementById('previousImage');
  const nextButton = document.getElementById('nextImage');

  let activeFilter = 'all';
  let visibleCards = [...cards];
  let currentIndex = 0;
  let previousFocus = null;
  let touchStartX = 0;
  let closeTimer = null;

  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    themeToggle.setAttribute(
      'aria-label',
      theme === 'dark'
        ? 'Switch to light theme'
        : 'Switch to dark theme'
    );

    try {
      localStorage.setItem('frame-theme', theme);
    } catch (_) {}
  }

  let savedTheme = 'dark';
  try {
    savedTheme = localStorage.getItem('frame-theme') || 'dark';
  } catch (_) {}

  applyTheme(savedTheme);

  themeToggle.addEventListener('click', () => {
    applyTheme(
      document.documentElement.dataset.theme === 'dark'
        ? 'light'
        : 'dark'
    );
  });

  function filterGallery() {
    const query = searchInput.value.trim().toLocaleLowerCase();

    visibleCards = cards.filter((card) => {
      const matchesCategory =
        activeFilter === 'all' ||
        card.dataset.category === activeFilter;

      const searchable =
        `${card.dataset.title} ${card.dataset.description} ${card.dataset.category}`
          .toLocaleLowerCase();

      return matchesCategory && searchable.includes(query);
    });

    cards.forEach((card) => {
      card.hidden = !visibleCards.includes(card);
    });

    resultCount.textContent =
      `${visibleCards.length} ` +
      (visibleCards.length === 1 ? 'photograph' : 'photographs');

    emptyState.hidden = visibleCards.length !== 0;
  }

  filters.forEach((button) => {
    button.addEventListener('click', () => {
      activeFilter = button.dataset.filter;

      filters.forEach((filter) => {
        const selected = filter === button;
        filter.classList.toggle('active', selected);
        filter.setAttribute('aria-pressed', String(selected));
      });

      filterGallery();
    });
  });

  searchInput.addEventListener('input', filterGallery);

  function setImage(index) {
    if (!visibleCards.length) return;

    currentIndex =
      (index + visibleCards.length) % visibleCards.length;

    const card = visibleCards[currentIndex];
    const imagePath = card.dataset.image;

    lightboxImage.classList.remove('loaded');
    imageLoading.classList.remove('done');
    lightboxImage.alt = card.querySelector('img').alt;
    title.textContent = card.dataset.title;
    description.textContent = card.dataset.description;
    category.textContent =
      card.dataset.category === 'art'
        ? 'Art & spaces'
        : card.dataset.category;
    counter.textContent =
      `${String(currentIndex + 1).padStart(2, '0')} / ` +
      `${String(visibleCards.length).padStart(2, '0')}`;

    const preload = new Image();

    preload.onload = () => {
      lightboxImage.src = imagePath;
      lightboxImage.classList.add('loaded');
      imageLoading.classList.add('done');
    };

    preload.onerror = () => {
      imageLoading.classList.add('done');
      description.textContent =
        'Sorry, this photograph could not be loaded.';
    };

    preload.src = imagePath;
  }

  function openLightbox(card) {
    const index = visibleCards.indexOf(card);
    if (index < 0) return;

    if (closeTimer) window.clearTimeout(closeTimer);

    previousFocus = document.activeElement;
    lightbox.hidden = false;
    document.body.classList.add('modal-open');

    requestAnimationFrame(() => {
      lightbox.classList.add('open');
    });

    setImage(index);
    closeButton.focus();
  }

  function closeLightbox() {
    if (lightbox.hidden) return;

    lightbox.classList.remove('open');
    document.body.classList.remove('modal-open');

    closeTimer = window.setTimeout(() => {
      lightbox.hidden = true;
      lightboxImage.removeAttribute('src');

      if (previousFocus?.focus) {
        previousFocus.focus();
      }
    }, 230);
  }

  cards.forEach((card) => {
    card.addEventListener('click', () => openLightbox(card));
  });

  closeButton.addEventListener('click', closeLightbox);
  previousButton.addEventListener('click', () => {
    setImage(currentIndex - 1);
  });
  nextButton.addEventListener('click', () => {
    setImage(currentIndex + 1);
  });

  lightbox.addEventListener('click', (event) => {
    if (event.target === lightbox) closeLightbox();
  });

  document.addEventListener('keydown', (event) => {
    if (lightbox.hidden) return;

    if (event.key === 'Escape') {
      event.preventDefault();
      closeLightbox();
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      setImage(currentIndex - 1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      setImage(currentIndex + 1);
    } else if (event.key === 'Tab') {
      const controls = [closeButton, previousButton, nextButton];
      const first = controls[0];
      const last = controls[controls.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (
        !event.shiftKey &&
        document.activeElement === last
      ) {
        event.preventDefault();
        first.focus();
      }
    }
  });

  lightbox.addEventListener(
    'touchstart',
    (event) => {
      touchStartX = event.changedTouches[0].clientX;
    },
    { passive: true }
  );

  lightbox.addEventListener(
    'touchend',
    (event) => {
      const delta =
        event.changedTouches[0].clientX - touchStartX;

      if (Math.abs(delta) < 55) return;

      setImage(currentIndex + (delta < 0 ? 1 : -1));
    },
    { passive: true }
  );

  filterGallery();
})();