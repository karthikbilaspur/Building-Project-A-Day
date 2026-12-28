// ============================================================
// Client Success Stories — script.js
// ============================================================

const $ = (id) => document.getElementById(id);
const AUTOPLAY_MS = 6000;

const store = {
    get(key, fallback) {
        try {
            const value = localStorage.getItem(key);
            return value === null ? fallback : JSON.parse(value);
        } catch { return fallback; }
    },
    set(key, value) {
        try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* ignore */ }
    },
};

const AVATAR_GRADIENTS = [
    'linear-gradient(135deg,#3f51b5,#7986cb)',
    'linear-gradient(135deg,#ff4081,#ff80ab)',
    'linear-gradient(135deg,#009688,#4db6ac)',
    'linear-gradient(135deg,#ff9800,#ffb74d)',
    'linear-gradient(135deg,#9c27b0,#ba68c8)',
    'linear-gradient(135deg,#2196f3,#64b5f6)',
    'linear-gradient(135deg,#4caf50,#81c784)',
    'linear-gradient(135deg,#f44336,#e57373)',
];

const DEFAULT_TESTIMONIALS = [
    {
        author: 'John Doe', title: 'CEO, InnovateX Solutions', rating: 5,
        textFront: "This product is a game-changer! The features are incredibly powerful and intuitive, making my workflow so much smoother. I can't imagine going back to how things were before.",
        textBack: "I've been using this for months and it continues to impress with robust performance and excellent support. An indispensable tool in my daily operations.",
    },
    {
        author: 'Jane Smith', title: 'Marketing Director, GrowthUp Agency', rating: 4,
        textFront: 'I was blown away by the quality and efficiency of this service. It truly delivers on its promises, providing tangible results that boosted our productivity and client engagement.',
        textBack: 'The interface is clean, the documentation thorough, and the impact on our business metrics has been phenomenal. A definite must-have for modern teams.',
    },
    {
        author: 'Bob Johnson', title: 'Lead Developer, TechConnect', rating: 5,
        textFront: "Working with this platform has been a revelation. The codebase is clean, well-documented, and the API is incredibly flexible. Complex integrations became surprisingly easy.",
        textBack: "I highly recommend this to anyone looking for quality, scalable, reliable software. It performs exceptionally under load and the dev experience is fantastic.",
    },
    {
        author: 'Alice Williams', title: 'Founder, CreativeSpark', rating: 4,
        textFront: "As a small business owner, finding tools that are both powerful and affordable is key. This fits the bill perfectly — streamlined operations, excellent value.",
        textBack: 'What I appreciate most is the responsive support and continuous improvements. They genuinely listen to feedback, making it a reliable long-term partner.',
    },
    {
        author: '【entity-David Lee¦canonical_name=David Lee】', title: 'Product Manager, Innovision Corp', rating: 5,
        textFront: 'The intuitive design and powerful features drastically improved our product development lifecycle. A comprehensive solution that truly understands developer needs.',
        textBack: 'From robust API integrations to seamless deployment, every aspect is meticulously crafted. The team is constantly innovating.',
    },
];

let testimonials = [...DEFAULT_TESTIMONIALS, ...store.get('myReviews', [])];
let currentIndex = 0;

// ---------- Helpers ----------
function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (ch) => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    }[ch]));
}
function initials(name) {
    return name.split(/\s+/).filter(Boolean).map((word) => word[0]).slice(0, 2).join('').toUpperCase();
}
function gradientFor(name) {
    const hash = [...name].reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
    return AVATAR_GRADIENTS[hash % AVATAR_GRADIENTS.length];
}
function starRating(rating) {
    let html = '';
    for (let i = 1; i <= 5; i++) {
        html += `<span class="star${i <= rating ? '' : ' empty'}" aria-hidden="true">★</span>`;
    }
    return `<div class="testimonial-rating" role="img" aria-label="${rating} out of 5 stars">${html}</div>`;
}
function avatarHtml(data) {
    return `<div class="testimonial-avatar" style="background:${gradientFor(data.author)}"
    aria-hidden="true">${escapeHtml(initials(data.author))}</div>`;
}

let toastTimer;
function showToast(message) {
    const toast = $('toast');
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 3000);
}

// ============================================================
// Render carousel + dots + summary
// ============================================================

function renderCarousel() {
    $('display-wrapper').innerHTML = testimonials.map((data, index) => `
    <article class="testimonial-card${index === currentIndex ? ' active' : ''}"
             data-index="${index}" aria-hidden="${index !== currentIndex}">
      <div class="card-inner" role="button" tabindex="${index === currentIndex ? 0 : -1}"
           aria-label="Testimonial by ${escapeHtml(data.author)}. Activate to flip.">
        <div class="card-face card-front">
          ${avatarHtml(data)}
          ${starRating(data.rating)}
          <p class="testimonial-text">${escapeHtml(data.textFront)}</p>
          <p class="testimonial-author"><strong>${escapeHtml(data.author)}</strong>, ${escapeHtml(data.title)}</p>
          <span class="flip-hint">↻ Click to flip</span>
        </div>
        <div class="card-face card-back">
          ${starRating(data.rating)}
          <p class="testimonial-text">${escapeHtml(data.textBack)}</p>
          <p class="testimonial-author"><strong>${escapeHtml(data.author)}</strong>, ${escapeHtml(data.title)}</p>
          <span class="flip-hint">↻ Click to flip back</span>
        </div>
      </div>
    </article>
  `).join('');

    $('dots-container').innerHTML = testimonials.map((data, index) => `
    <button class="testimonial-dot${index === currentIndex ? ' active' : ''}"
            data-index="${index}"
            aria-label="Show testimonial ${index + 1} by ${escapeHtml(data.author)}"></button>
  `).join('');

    document.querySelectorAll('.card-inner').forEach((inner) => {
        const flip = () => inner.closest('.testimonial-card').classList.toggle('flipped');
        inner.addEventListener('click', flip);
        inner.addEventListener('keydown', (event) => {
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                flip();
            }
        });
    });
    document.querySelectorAll('.testimonial-dot').forEach((dot) => {
        dot.addEventListener('click', () => goTo(Number(dot.dataset.index)));
    });

    updateChrome();
    renderSummary();
}

function renderSummary() {
    const total = testimonials.length;
    const average = testimonials.reduce((sum, t) => sum + t.rating, 0) / total;
    const fiveStar = testimonials.filter((t) => t.rating === 5).length;
    $('summary-bar').innerHTML = `
    <span class="summary-chip">⭐ <strong>${average.toFixed(1)}</strong> average rating</span>
    <span class="summary-chip">💬 <strong>${total}</strong> reviews</span>
    <span class="summary-chip">🏆 <strong>${Math.round(fiveStar / total * 100)}%</strong> five-star</span>
  `;
}

function updateChrome() {
    $('counter').textContent = `${currentIndex + 1} / ${testimonials.length}`;
    document.querySelectorAll('.testimonial-dot').forEach((dot, i) =>
        dot.classList.toggle('active', i === currentIndex));
}

// ============================================================
// Navigation
// ============================================================

function goTo(index, direction) {
    const total = testimonials.length;
    const newIndex = ((index % total) + total) % total;
    if (newIndex === currentIndex) { restartProgress(); return; }

    const cards = document.querySelectorAll('.testimonial-card');
    const dir = direction || (newIndex > currentIndex ? 'next' : 'prev');

    cards[currentIndex].classList.remove('active', 'flipped', 'from-prev');
    cards[currentIndex].setAttribute('aria-hidden', 'true');
    cards[currentIndex].querySelector('.card-inner').tabIndex = -1;

    currentIndex = newIndex;
    const card = cards[currentIndex];
    card.classList.toggle('from-prev', dir === 'prev');
    // Force reflow so the slide-in direction applies
    void card.offsetWidth;
    card.classList.add('active');
    card.setAttribute('aria-hidden', 'false');
    card.querySelector('.card-inner').tabIndex = 0;

    updateChrome();
    $('live-region').textContent =
        `Testimonial ${currentIndex + 1} of ${total} by ${testimonials[currentIndex].author}`;
    restartProgress();
}

$('prev-btn').addEventListener('click', () => goTo(currentIndex - 1, 'prev'));
$('next-btn').addEventListener('click', () => goTo(currentIndex + 1, 'next'));

$('shuffle-btn').addEventListener('click', () => {
    // Fisher–Yates
    for (let i = testimonials.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [testimonials[i], testimonials[j]] = [testimonials[j], testimonials[i]];
    }
    currentIndex = 0;
    renderCarousel();
    renderGrid();
    restartProgress();
    showToast('🔀 Testimonials shuffled');
});

// Keyboard: only when not typing in a field
document.addEventListener('keydown', (event) => {
    if (/INPUT|TEXTAREA|SELECT/.test(event.target.tagName)) return;
    if (event.key === 'ArrowLeft') goTo(currentIndex - 1, 'prev');
    if (event.key === 'ArrowRight') goTo(currentIndex + 1, 'next');
});

// Swipe
let touchStartX = null;
const wrapper = $('display-wrapper');
wrapper.addEventListener('touchstart', (event) => {
    touchStartX = event.touches[0].clientX;
}, { passive: true });
wrapper.addEventListener('touchend', (event) => {
    if (touchStartX === null) return;
    const diff = touchStartX - event.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) {
        goTo(currentIndex + (diff > 0 ? 1 : -1), diff > 0 ? 'next' : 'prev');
    }
    touchStartX = null;
}, { passive: true });

// ============================================================
// Autoplay — rAF progress, pauses on hover/focus/hidden tab
// ============================================================

let userPaused = false;
let hoverPaused = false;
let focusPaused = false;
let progressStart = performance.now();
let elapsedBeforePause = 0;
let rafId = null;
let wasPaused = false;

const isPaused = () => userPaused || hoverPaused || focusPaused || document.hidden;

// Only bank/resume elapsed time on an actual pause transition,
// so overlapping sources (hover + focus + hidden) don't double-count.
function syncPause() {
    const paused = isPaused();
    if (paused && !wasPaused) {
        elapsedBeforePause += performance.now() - progressStart;
    }
    if (!paused && wasPaused) {
        progressStart = performance.now();
    }
    wasPaused = paused;
}

function progressLoop(now) {
    if (!isPaused()) {
        const elapsed = elapsedBeforePause + (now - progressStart);
        $('progress-fill').style.width = `${Math.min(elapsed / AUTOPLAY_MS * 100, 100)}%`;
        if (elapsed >= AUTOPLAY_MS) {
            goTo(currentIndex + 1, 'next');
            return; // goTo restarts the loop
        }
    }
    rafId = requestAnimationFrame(progressLoop);
}

function restartProgress() {
    cancelAnimationFrame(rafId);
    elapsedBeforePause = 0;
    progressStart = performance.now();
    wasPaused = isPaused();
    $('progress-fill').style.width = '0%';
    rafId = requestAnimationFrame(progressLoop);
}

$('play-pause-btn').addEventListener('click', () => {
    userPaused = !userPaused;
    syncPause();
    $('play-pause-btn').classList.toggle('paused', userPaused);
    $('play-pause-btn').setAttribute('aria-label',
        userPaused ? 'Play autoplay' : 'Pause autoplay');
});

const carousel = $('carousel');
carousel.addEventListener('mouseenter', () => { hoverPaused = true; syncPause(); });
carousel.addEventListener('mouseleave', () => { hoverPaused = false; syncPause(); });
carousel.addEventListener('focusin', () => { focusPaused = true; syncPause(); });
carousel.addEventListener('focusout', () => { focusPaused = false; syncPause(); });
document.addEventListener('visibilitychange', syncPause);

// ============================================================
// All-reviews grid
// ============================================================

function renderGrid() {
    const minRating = Number($('rating-filter').value);
    const sort = $('review-sort').value;

    let list = testimonials
        .map((data, index) => ({ ...data, index }))
        .filter((data) => data.rating >= minRating);
    if (sort === 'rating-desc') list.sort((a, b) => b.rating - a.rating);
    if (sort === 'name') list.sort((a, b) => a.author.localeCompare(b.author));

    $('review-grid').innerHTML = list.map((data) => `
    <article class="review-card" data-index="${data.index}" tabindex="0"
             aria-label="Jump to review by ${escapeHtml(data.author)}">
      <div class="review-head">
        ${avatarHtml(data)}
        <div>
          <h3>${escapeHtml(data.author)} ${data.mine ? '<span class="yours-tag">YOURS</span>' : ''}</h3>
          <p>${escapeHtml(data.title)}</p>
        </div>
      </div>
      ${starRating(data.rating)}
      <p>${escapeHtml(data.textFront)}</p>
    </article>
  `).join('');
    $('reviews-empty').hidden = list.length > 0;

    document.querySelectorAll('.review-card').forEach((card) => {
        const jump = () => {
            goTo(Number(card.dataset.index));
            $('testimonials').scrollIntoView({ behavior: 'smooth' });
        };
        card.addEventListener('click', jump);
        card.addEventListener('keydown', (event) => {
            if (event.key === 'Enter') jump();
        });
    });
}

$('rating-filter').addEventListener('change', renderGrid);
$('review-sort').addEventListener('change', renderGrid);

// ============================================================
// Add your review (persisted)
// ============================================================

let pickedRating = 5;
function paintStars(hoverRating) {
    const shown = hoverRating ?? pickedRating;
    document.querySelectorAll('#star-picker button').forEach((button) => {
        const rating = Number(button.dataset.rating);
        const filled = rating <= shown;
        button.textContent = filled ? '★' : '☆';
        button.classList.toggle('filled', filled);
        button.setAttribute('aria-checked', String(rating === pickedRating));
    });
}
document.querySelectorAll('#star-picker button').forEach((button) => {
    button.addEventListener('click', () => {
        pickedRating = Number(button.dataset.rating);
        paintStars();
    });
    button.addEventListener('mouseenter', () => {
        paintStars(Number(button.dataset.rating));
    });
});
$('star-picker').addEventListener('mouseleave', () => paintStars());
paintStars();

$('review-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const name = $('review-name').value.trim();
    const title = $('review-title').value.trim() || 'Happy Client';
    const text = $('review-text').value.trim();
    const feedback = $('form-feedback');

    if (name.length < 2 || text.length < 10) {
        feedback.textContent = '⚠ Add your name and a review of at least 10 characters.';
        feedback.className = 'form-feedback error';
        return;
    }

    const review = {
        author: name,
        title,
        rating: pickedRating,
        textFront: text,
        textBack: `Thanks for the ${pickedRating}-star review, ${name}! Your feedback keeps KarthikCodingSolutions improving every single day.`,
        mine: true,
    };

    const mine = store.get('myReviews', []);
    mine.push(review);
    store.set('myReviews', mine);
    testimonials.push(review);

    currentIndex = testimonials.length - 1;
    renderCarousel();
    renderGrid();
    restartProgress();

    feedback.textContent = '✅ Review published — it\'s now live in the carousel above!';
    feedback.className = 'form-feedback success';
    showToast('🎉 Your review is live!');
    event.target.reset();
    pickedRating = 5;
    paintStars();
    $('testimonials').scrollIntoView({ behavior: 'smooth' });
});

// ============================================================
// Dark mode + init
// ============================================================

function setTheme(dark) {
    document.body.classList.toggle('dark-mode', dark);
    $('theme-toggle').textContent = dark ? '☀' : '🌙';
}
const savedTheme = store.get('darkMode');
setTheme(savedTheme === 'true' ||
    (savedTheme === null && window.matchMedia('(prefers-color-scheme: dark)').matches));
$('theme-toggle').addEventListener('click', () => {
    const dark = !document.body.classList.contains('dark-mode');
    store.set('darkMode', String(dark));
    setTheme(dark);
});

renderCarousel();
renderGrid();
restartProgress();