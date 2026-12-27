// ============================================================
// Rotating Navigation — script.js
// ============================================================

const $ = (id) => document.getElementById(id);
const container = $('container');

const store = {
    get(key) {
        try { return localStorage.getItem(key); } catch { return null; }
    },
    set(key, value) {
        try { localStorage.setItem(key, value); } catch { /* ignore */ }
    },
};

let toastTimer;
function toast(message) {
    const el = $('toast');
    el.textContent = message;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
}

// ---------- Open / close ----------
function setNav(open) {
    container.classList.toggle('show-nav', open);
    $('open').setAttribute('aria-expanded', String(open));
    if (open) document.querySelector('#main-nav a')?.focus();
}

$('open').addEventListener('click', () => setNav(true));
$('close').addEventListener('click', () => setNav(false));

// Esc closes; clicking the rotated page closes too
document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && container.classList.contains('show-nav')) {
        setNav(false);
        $('open').focus();
    }
});

document.querySelector('.content').addEventListener('click', (event) => {
    if (!container.classList.contains('show-nav')) return;
    // Don't swallow clicks on interactive elements
    if (/BUTTON|INPUT|TEXTAREA|SELECT|A|LABEL/.test(event.target.tagName)) return;
    setNav(false);
});

// ---------- Page switching ----------
function showPage(page) {
    document.querySelectorAll('.page').forEach((section) =>
        section.classList.toggle('active', section.id === `page-${page}`)
    );
    document.querySelectorAll('#main-nav a').forEach((link) =>
        link.classList.toggle('active', link.dataset.page === page)
    );
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

document.querySelectorAll('#main-nav a').forEach((link) => {
    link.addEventListener('click', (event) => {
        event.preventDefault();
        showPage(link.dataset.page);
        history.replaceState(null, '', `#${link.dataset.page}`);
        setNav(false);
    });
});

// Deep link: open straight to #about, #projects, etc.
const startPage = location.hash.replace('#', '');
if (['home', 'about', 'projects', 'contact'].includes(startPage)) {
    showPage(startPage);
} else {
    showPage('home');
}

// ---------- Rotation angle slider ----------
$('angle-slider').addEventListener('input', (event) => {
    const angle = event.target.value;
    $('angle-value').textContent = `${angle}°`;
    document.documentElement.style.setProperty('--angle', `-${angle}deg`);
});

// ---------- Theme color swatches ----------
function setThemeColor(color) {
    document.documentElement.style.setProperty('--theme', color);
    document.querySelectorAll('.swatch').forEach((swatch) =>
        swatch.classList.toggle('selected', swatch.dataset.color === color)
    );
    store.set('navThemeColor', color);
}

document.querySelectorAll('.swatch').forEach((swatch) => {
    swatch.addEventListener('click', () => setThemeColor(swatch.dataset.color));
});
setThemeColor(store.get('navThemeColor') || '#333333');

// ---------- Dark mode ----------
function setDark(dark) {
    document.body.classList.toggle('dark-mode', dark);
    $('theme-toggle').textContent = dark ? '☀️ Light Mode' : '🌙 Dark Mode';
}
const savedDark = store.get('darkMode');
setDark(
    savedDark === 'true' ||
    (savedDark === null && window.matchMedia('(prefers-color-scheme: dark)').matches)
);
$('theme-toggle').addEventListener('click', () => {
    const dark = !document.body.classList.contains('dark-mode');
    store.set('darkMode', String(dark));
    setDark(dark);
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
        status.style.color = '#dc3545';
    }

    if (!name || !message) return fail('Please fill in your name and message.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail('Please enter a valid email address.');

    status.textContent = '';
    toast(`✅ Thanks ${name}! Message sent.`);
    event.target.reset();
});