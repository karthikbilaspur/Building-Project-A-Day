// ============================================================
// Project Starter — script.js
// ============================================================

const $ = (id) => document.getElementById(id);

// ---------- Safe storage ----------
const store = {
    get(key) {
        try { return localStorage.getItem(key); } catch { return null; }
    },
    set(key, value) {
        try { localStorage.setItem(key, value); } catch { /* ignore */ }
    },
};

// ---------- Toast (replaces alert) ----------
let toastTimer;
function toast(message) {
    const el = $('toast');
    el.textContent = message;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}

// ---------- Button + counter (saved) ----------
let clicks = Number(store.get('starterClicks')) || 0;
$('click-count').textContent = clicks;

$('my-button').addEventListener('click', () => {
    clicks += 1;
    $('click-count').textContent = clicks;
    store.set('starterClicks', String(clicks));

    if (clicks === 10) toast('🎉 10 clicks! You found the easter egg.');
    else if (clicks === 50) toast('🏆 50 clicks. Okay, you win.');
    else toast('Button clicked!');
});

// ---------- Accent color picker (saved) ----------
function setAccent(color) {
    document.documentElement.style.setProperty('--accent', color);
    document.querySelectorAll('.swatch').forEach((swatch) =>
        swatch.classList.toggle('selected', swatch.dataset.accent === color)
    );
}

setAccent(store.get('accent') || '#007bff');

document.querySelectorAll('.swatch').forEach((swatch) => {
    swatch.addEventListener('click', () => {
        setAccent(swatch.dataset.accent);
        store.set('accent', swatch.dataset.accent);
        toast('🎨 Accent color updated');
    });
});

// ---------- Mobile menu ----------
const menuToggle = $('menu-toggle');
menuToggle.addEventListener('click', () => {
    const open = $('nav-links').classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(open));
});
document.querySelectorAll('#nav-links a').forEach((link) =>
    link.addEventListener('click', () => $('nav-links').classList.remove('open'))
);

// Note: no preventDefault on nav links — href="#about" + CSS
// scroll-behavior: smooth already works, and the URL hash updates,
// so back button and shareable section links keep working.

// ---------- Dark mode ----------
function setTheme(dark) {
    document.body.classList.toggle('dark-mode', dark);
    $('theme-toggle').textContent = dark ? '🌙' : '💡';
}

const savedTheme = store.get('darkMode');
setTheme(
    savedTheme === 'true' ||
    (savedTheme === null && window.matchMedia('(prefers-color-scheme: dark)').matches)
);

$('theme-toggle').addEventListener('click', () => {
    const dark = !document.body.classList.contains('dark-mode');
    store.set('darkMode', String(dark));
    setTheme(dark);
});

// ---------- Scroll: header shadow, progress, back-to-top ----------
window.addEventListener('scroll', () => {
    $('site-header').classList.toggle('scrolled', window.scrollY > 100);

    const max = document.documentElement.scrollHeight - window.innerHeight;
    $('scroll-progress').style.width = max > 0 ? `${(window.scrollY / max) * 100}%` : '0';

    $('back-to-top').classList.toggle('show', window.scrollY > 400);
}, { passive: true });

$('back-to-top').addEventListener('click', () =>
    window.scrollTo({ top: 0, behavior: 'smooth' })
);

// ---------- Scroll-spy + reveal (IntersectionObserver) ----------
const spyObserver = new IntersectionObserver(
    (entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            document.querySelectorAll('#nav-links a').forEach((link) =>
                link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`)
            );
        });
    },
    { rootMargin: '-40% 0px -55% 0px' }
);

const revealObserver = new IntersectionObserver(
    (entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                revealObserver.unobserve(entry.target);
            }
        });
    },
    { threshold: 0.12 }
);

document.querySelectorAll('main section').forEach((section) => {
    spyObserver.observe(section);
    revealObserver.observe(section);
});

// ---------- Contact form ----------
$('contact-form').addEventListener('submit', (event) => {
    event.preventDefault();

    const name = $('name').value.trim();
    const email = $('email').value.trim();
    const message = $('message').value.trim();
    const status = $('form-status');

    function fail(text) {
        status.textContent = `⚠️ ${text}`;
        status.style.color = 'var(--error)';
    }

    if (!name || !message) return fail('Please fill in your name and message.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail('Please enter a valid email address.');

    status.textContent = '';
    toast(`✅ Thanks ${name}! Form submitted successfully.`);
    event.target.reset();
});

// ---------- Footer ----------
$('current-year').textContent = new Date().getFullYear();