// ============================================================
// Random Webpage — Color Playground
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

let toastTimer;
function toast(message) {
    const el = $('toast');
    el.textContent = message;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
}

async function copyText(text, message) {
    try {
        await navigator.clipboard.writeText(text);
        toast(message);
    } catch {
        prompt('Copy this:', text);
    }
}

// ---------- Color helpers ----------
function hslToHex(h, s, l) {
    s /= 100;
    l /= 100;
    const k = (n) => (n + h / 30) % 12;
    const a = s * Math.min(l, 1 - l);
    const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
    const toHex = (x) => Math.round(x * 255).toString(16).padStart(2, '0');
    return `#${toHex(f(0))}${toHex(f(8))}${toHex(f(4))}`.toUpperCase();
}

// Pick black or white text based on perceived brightness
function readableText(hex) {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return (r * 299 + g * 587 + b * 114) / 1000 > 140 ? '#222222' : '#ffffff';
}

// ---------- Palette state ----------
let palette = [];       // array of hex strings
let locked = [false, false, false, false, false];
let gradientMode = false;
const history = [];

function generatePalette() {
    // One base hue + spread = harmonious colors, not 5 random clashes
    const baseHue = Math.floor(Math.random() * 360);
    const offsets = [0, 40, 90, 180, 220];

    palette = palette.map((oldColor, i) => {
        if (locked[i] && oldColor) return oldColor;
        const hue = (baseHue + offsets[i] + Math.floor(Math.random() * 30)) % 360;
        const saturation = 55 + Math.floor(Math.random() * 35);
        const lightness = 38 + Math.floor(Math.random() * 28);
        return hslToHex(hue, saturation, lightness);
    });
    if (palette.length === 0) {
        palette = offsets.map((offset) =>
            hslToHex((baseHue + offset) % 360, 70, 55)
        );
    }

    renderPalette();
    applyTheme();
    addToHistory();
}

function renderPalette() {
    const container = $('palette');
    container.innerHTML = '';

    palette.forEach((hex, i) => {
        const swatch = document.createElement('div');
        swatch.className = `swatch${locked[i] ? ' locked' : ''}`;
        swatch.style.background = hex;
        swatch.style.color = readableText(hex);
        swatch.title = 'Click to copy';
        swatch.innerHTML = `
      <button class="lock" aria-label="Lock color ${hex}">${locked[i] ? '🔒' : '🔓'}</button>
      <span>${hex}</span>`;

        swatch.addEventListener('click', () => copyText(hex, `📋 Copied ${hex}`));
        swatch.querySelector('.lock').addEventListener('click', (event) => {
            event.stopPropagation();
            locked[i] = !locked[i];
            renderPalette();
        });

        container.appendChild(swatch);
    });

    $('current-hex').textContent = palette.join('  ·  ');
}

function applyTheme() {
    // First palette color becomes the page accent;
    // gradient mode paints the body background instead
    document.documentElement.style.setProperty('--accent', palette[0]);
    document.body.style.background = gradientMode
        ? `linear-gradient(135deg, ${palette[0]}, ${palette[3]})`
        : '';
}

function addToHistory() {
    history.unshift([...palette]);
    if (history.length > 8) history.pop();

    const container = $('history');
    container.innerHTML = '';
    history.forEach((colors) => {
        const item = document.createElement('button');
        item.className = 'history-item';
        item.title = colors.join(', ');
        item.innerHTML = colors.map((c) => `<span style="background:${c}"></span>`).join('');
        item.addEventListener('click', () => {
            palette = [...colors];
            locked = [false, false, false, false, false];
            renderPalette();
            applyTheme();
            toast('🎨 Palette restored');
        });
        container.appendChild(item);
    });
}

$('change-color-btn').addEventListener('click', generatePalette);

$('gradient-btn').addEventListener('click', () => {
    gradientMode = !gradientMode;
    $('gradient-btn').textContent = gradientMode ? '🌈 Gradient: ON' : '🌈 Gradient Mode';
    applyTheme();
});

$('copy-palette-btn').addEventListener('click', () =>
    copyText(palette.join(', '), '📋 Palette copied!')
);

// Spacebar = new palette (unless typing or focused on a button)
document.addEventListener('keydown', (event) => {
    if (event.code !== 'Space') return;
    if (/INPUT|TEXTAREA|BUTTON|SELECT/.test(event.target.tagName)) return;
    event.preventDefault();
    generatePalette();
});

// ---------- Random image (replaces broken image.jpg) ----------
$('new-image-btn').addEventListener('click', () => {
    $('random-image').src = `https://picsum.photos/600/340?random=${Date.now()}`;
});

// ---------- Mobile menu + scroll-spy + reveal ----------
const menuToggle = $('menu-toggle');
menuToggle.addEventListener('click', () => {
    const open = $('nav-links').classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(open));
});
document.querySelectorAll('#nav-links a').forEach((link) =>
    link.addEventListener('click', () => $('nav-links').classList.remove('open'))
);

const observer = new IntersectionObserver(
    (entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('visible');
            document.querySelectorAll('#nav-links a').forEach((link) =>
                link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`)
            );
        });
    },
    { rootMargin: '-30% 0px -55% 0px' }
);
document.querySelectorAll('main section').forEach((s) => observer.observe(s));

// ---------- Dark mode (button now actually exists) ----------
function setTheme(dark) {
    document.body.classList.toggle('dark-mode', dark);
    $('dark-mode-toggle').textContent = dark ? '🌙' : '💡';
}
const savedTheme = store.get('darkMode');
setTheme(
    savedTheme === 'true' ||
    (savedTheme === null && window.matchMedia('(prefers-color-scheme: dark)').matches)
);
$('dark-mode-toggle').addEventListener('click', () => {
    const dark = !document.body.classList.contains('dark-mode');
    store.set('darkMode', String(dark));
    setTheme(dark);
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

// ---------- Init ----------
$('current-year').textContent = new Date().getFullYear();
generatePalette();