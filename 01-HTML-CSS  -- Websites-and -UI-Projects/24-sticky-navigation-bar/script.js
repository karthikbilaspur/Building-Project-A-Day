// ============================================================
// Sticky Navigation Bar — script.js
// ============================================================

const $ = (id) => document.getElementById(id);

const store = {
    get(key) {
        try { return localStorage.getItem(key); } catch { return null; }
    },
    set(key, value) {
        try { localStorage.setItem(key, value); } catch { /* ignore */ }
    },
};

const nav = $('main-nav');
const navLinks = $('nav-links');
const navToggle = $('nav-toggle');
const dropdown = $('projects-dropdown');
const dropdownToggle = $('dropdown-toggle');

// ============================================================
// Scroll: shrink nav, progress bar, back-to-top (rAF-throttled)
// ============================================================

let ticking = false;
function onScroll() {
    const scrollY = window.scrollY;
    nav.classList.toggle('sticky', scrollY > 40);
    $('back-to-top').classList.toggle('show', scrollY > 500);

    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const progress = maxScroll > 0 ? (scrollY / maxScroll) * 100 : 0;
    $('scroll-progress-fill').style.width = `${progress}%`;
    ticking = false;
}
window.addEventListener('scroll', () => {
    if (!ticking) {
        ticking = true;
        requestAnimationFrame(onScroll);
    }
}, { passive: true });
onScroll();

$('back-to-top').addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
});

// ============================================================
// Mobile menu
// ============================================================

function setMobileMenu(open) {
    navLinks.classList.toggle('show', open);
    navToggle.classList.toggle('open', open);
    navToggle.setAttribute('aria-expanded', String(open));
}

navToggle.addEventListener('click', () => {
    setMobileMenu(!navLinks.classList.contains('show'));
});

// Close after tapping any link
navLinks.addEventListener('click', (event) => {
    if (event.target.closest('a')) {
        setMobileMenu(false);
        setDropdown(false);
    }
});

// Close when resizing up to desktop
window.addEventListener('resize', () => {
    if (window.innerWidth > 768) setMobileMenu(false);
});

// ============================================================
// Dropdown (click works everywhere; hover handled in CSS)
// ============================================================

function setDropdown(open) {
    dropdown.classList.toggle('open', open);
    dropdownToggle.setAttribute('aria-expanded', String(open));
}

dropdownToggle.addEventListener('click', (event) => {
    event.stopPropagation();
    setDropdown(!dropdown.classList.contains('open'));
});

// Click outside / Escape closes dropdown and mobile menu
document.addEventListener('click', (event) => {
    if (!dropdown.contains(event.target)) setDropdown(false);
    if (!nav.contains(event.target)) setMobileMenu(false);
});
document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
        setDropdown(false);
        setMobileMenu(false);
    }
});

// ============================================================
// Scrollspy — highlight the section in view
// ============================================================

const linkBySection = {};
document.querySelectorAll('.nav-link[href^="#"]').forEach((link) => {
    linkBySection[link.getAttribute('href').slice(1)] = link;
});

const spyObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        Object.values(linkBySection).forEach((link) =>
            link.classList.toggle('active', link === linkBySection[entry.target.id]));
        // Projects section also lights up the dropdown toggle
        dropdownToggle.classList.toggle('active', entry.target.id === 'projects');
    });
}, { rootMargin: '-40% 0px -55% 0px' });

document.querySelectorAll('main section[id]').forEach((section) =>
    spyObserver.observe(section));

// ============================================================
// Reveal sections/cards on scroll
// ============================================================

const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            revealObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.12 });

document.querySelectorAll('.section, .card').forEach((el) =>
    revealObserver.observe(el));

// ============================================================
// Dark mode
// ============================================================

function setTheme(dark) {
    document.body.classList.toggle('dark-mode', dark);
    $('theme-toggle').textContent = dark ? '☀️' : '🌙';
}
const savedTheme = store.get('darkMode');
setTheme(savedTheme === 'true' ||
    (savedTheme === null && window.matchMedia('(prefers-color-scheme: dark)').matches));
$('theme-toggle').addEventListener('click', () => {
    const dark = !document.body.classList.contains('dark-mode');
    store.set('darkMode', String(dark));
    setTheme(dark);
});

// ============================================================
// Contact form + toast
// ============================================================

let toastTimer;
function showToast(message) {
    const toast = $('toast');
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 3200);
}

$('contact-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const name = $('contact-name').value.trim();
    const email = $('contact-email').value.trim();
    const message = $('contact-message').value.trim();
    const feedback = $('form-feedback');

    if (name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || message.length < 5) {
        feedback.textContent = '⚠️ Please fill your name, a valid email, and a message.';
        feedback.className = 'form-feedback error';
        return;
    }
    feedback.textContent = `✅ Thanks, ${name}! Your message has been noted.`;
    feedback.className = 'form-feedback success';
    showToast('Message sent! 📬');
    event.target.reset();
});

$('current-year').textContent = new Date().getFullYear();