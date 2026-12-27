const sliderContainer = document.querySelector('.slider-container');
const sliderElement = document.querySelector('.slider');
const paginationContainer = document.querySelector('.pagination');
const prevBtn = document.querySelector('.prev-btn');
const nextBtn = document.querySelector('.next-btn');
const loadingOverlay = document.querySelector('.loading-overlay');

let currentSlideIndex = 0;
let autoPlayInterval = null;
const AUTO_PLAY_DELAY = 5000;
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

const slidesData = [
  { backgroundImage: 'https://images.unsplash.com/photo-1549880338-65ddcdfd017b?auto=format&fit=crop&w=2100&q=80', title: 'Majestic Mountains', text: "Experience the grandeur of nature's towering giants." },
  { backgroundImage: 'https://images.unsplash.com/photo-1511593358241-7eea1f3c84e5?auto=format&fit=crop&w=1934&q=80', title: 'Serene Lake Views', text: "Find peace and tranquility by the water's edge." },
  { backgroundImage: 'https://images.unsplash.com/photo-1495467033336-2effd8753d51?auto=format&fit=crop&w=2100&q=80', title: 'Lush Green Forests', text: 'Immerse yourself in the vibrant beauty of the woods.' },
  { backgroundImage: 'https://images.unsplash.com/photo-1522735338363-cc7313be0ae0?auto=format&fit=crop&w=2689&q=80', title: 'Coastal Wonders', text: 'Feel the breeze and embrace the boundless ocean horizon.' },
  { backgroundImage: 'https://images.unsplash.com/photo-1559087867-ce4c91325525?auto=format&fit=crop&w=2100&q=80', title: 'Desert Landscapes', text: 'Discover the stark and captivating beauty of arid lands.' },
];

function preloadImages() {
  // allSettled: one broken image shouldn't kill the slider
  return Promise.allSettled(slidesData.map(slide => new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = resolve; img.onerror = reject;
    img.src = slide.backgroundImage;
  })));
}

function generateSlides() {
  slidesData.forEach((slide, index) => {
    const el = document.createElement('div');
    el.className = 'slide';
    el.id = `slide-${index}`; // so aria-controls actually points somewhere
    el.style.backgroundImage = `url(${slide.backgroundImage})`;
    el.setAttribute('role', 'group');
    el.setAttribute('aria-roledescription', 'slide');
    el.setAttribute('aria-label', `${index + 1} of ${slidesData.length}: ${slide.title}`);

    const content = document.createElement('div');
    content.className = 'slide-content';
    const h2 = document.createElement('h2'); h2.textContent = slide.title;
    const p = document.createElement('p'); p.textContent = slide.text;
    content.append(h2, p); // textContent, not innerHTML with raw strings
    el.appendChild(content);
    sliderElement.appendChild(el);
  });
}

function generatePaginationDots() {
  slidesData.forEach((_, index) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'pagination-dot';
    dot.setAttribute('aria-controls', `slide-${index}`);
    dot.setAttribute('aria-label', `Go to slide ${index + 1}`);
    dot.addEventListener('click', () => { setActiveSlide(index); resetAutoPlay(); });
    paginationContainer.appendChild(dot);
  });
}

function setActiveSlide(index) {
  const slides = sliderElement.querySelectorAll('.slide');
  const dots = paginationContainer.querySelectorAll('.pagination-dot');
  if (index < 0 || index >= slides.length) return;

  slides.forEach((slide, i) => {
    slide.classList.toggle('active', i === index);
    slide.setAttribute('aria-hidden', String(i !== index));
    slide.toggleAttribute('inert', i !== index); // replaces tabindex juggling
  });
  dots.forEach((dot, i) => {
    dot.classList.toggle('active', i === index);
    if (i === index) dot.setAttribute('aria-current', 'true');
    else dot.removeAttribute('aria-current'); // actually reset the old one
  });
  currentSlideIndex = index;
}

const showNextSlide = () => setActiveSlide((currentSlideIndex + 1) % slidesData.length);
const showPrevSlide = () => setActiveSlide((currentSlideIndex - 1 + slidesData.length) % slidesData.length);

function startAutoPlay() {
  stopAutoPlay();
  if (reduceMotion.matches || document.hidden) return;
  autoPlayInterval = setInterval(showNextSlide, AUTO_PLAY_DELAY);
}
function stopAutoPlay() { clearInterval(autoPlayInterval); autoPlayInterval = null; }
function resetAutoPlay() { startAutoPlay(); }

prevBtn.addEventListener('click', () => { showPrevSlide(); resetAutoPlay(); });
nextBtn.addEventListener('click', () => { showNextSlide(); resetAutoPlay(); });

// Pause on hover / keyboard focus, resume after
sliderContainer.addEventListener('mouseenter', stopAutoPlay);
sliderContainer.addEventListener('mouseleave', startAutoPlay);
sliderContainer.addEventListener('focusin', stopAutoPlay);
sliderContainer.addEventListener('focusout', startAutoPlay);
document.addEventListener('visibilitychange', () =>
  document.hidden ? stopAutoPlay() : startAutoPlay());

// Arrows only when focus is inside the slider, not the whole page
sliderContainer.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft') { showPrevSlide(); resetAutoPlay(); }
  if (e.key === 'ArrowRight') { showNextSlide(); resetAutoPlay(); }
});

let touchStartX = 0;
sliderElement.addEventListener('touchstart', e => {
  touchStartX = e.touches[0].clientX; stopAutoPlay();
}, { passive: true });
sliderElement.addEventListener('touchend', e => {
  const dx = e.changedTouches[0].clientX - touchStartX;
  if (dx > 50) showPrevSlide();
  else if (dx < -50) showNextSlide();
  startAutoPlay();
}, { passive: true });

// defer already waits for DOM, no DOMContentLoaded needed
(async function initializeSlider() {
  generateSlides();
  generatePaginationDots();
  setActiveSlide(0); // show first slide immediately, don't wait for all 5
  await preloadImages();
  loadingOverlay.classList.add('hidden');
  startAutoPlay();
})();