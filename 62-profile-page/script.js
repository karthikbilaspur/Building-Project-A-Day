// ============================================================
// Profile Portfolio — script.js
// ============================================================

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);

// ---------- Projects data (edit this list, cards render themselves) ----------
const projects = [
    { emoji: '⏳', title: 'Countdown Timer', category: 'tool', tech: 'JS · localStorage', desc: 'Customizable deadline timer with presets, share links and dark mode.', link: '../82-timer/' },
    { emoji: '🎮', title: 'Tic Tac Toe', category: 'game', tech: 'JS · AI', desc: 'Play against the computer with accessibility and educational modes.', link: '../112-tic-tac-toe-website/' },
    { emoji: '🐍', title: 'Snake Game', category: 'game', tech: 'Canvas · JS', desc: 'Classic snake with score tracking and increasing speed.', link: '../74-snake/' },
    { emoji: '🧮', title: 'Scientific Calculator', category: 'tool', tech: 'JS · Math', desc: 'Graphing, matrix, statistics and unit conversion in one app.', link: '../124-scientific-calculator/' },
    { emoji: '🌦️', title: 'Weather App', category: 'web', tech: 'API · JS', desc: 'Live weather, forecast and air-quality dashboard.', link: '../105-weather-app/' },
    { emoji: '🛒', title: 'E-commerce Website', category: 'web', tech: 'HTML · CSS · JS', desc: 'Product grid, cart and checkout flow.', link: '../103-ecommerce-website/' },
];

function renderProjects(filter = 'all') {
    const grid = $('#project-grid');
    grid.innerHTML = '';

    projects
        .filter((p) => filter === 'all' || p.category === filter)
        .forEach((p) => {
            const card = document.createElement('article');
            card.className = 'card';
            card.innerHTML = `
        <div class="emoji">${p.emoji}</div>
        <h3>${p.title}</h3>
        <p>${p.desc}</p>
        <p class="tech">${p.tech}</p>
        <a href="${p.link}" class="button">View Project</a>`;
            grid.appendChild(card);
        });
}

renderProjects();

$$('.filter').forEach((button) => {
    button.addEventListener('click', () => {
        $$('.filter').forEach((b) => b.classList.remove('active'));
        button.classList.add('active');
        renderProjects(button.dataset.filter);
    });
});

// ---------- Typing effect ----------
const roles = ['websites.', 'Python tools.', 'computer-vision apps.', 'games.', 'cool UIs.'];
let roleIndex = 0;
let charIndex = 0;
let deleting = false;

function typeRole() {
    const word = roles[roleIndex];
    charIndex += deleting ? -1 : 1;
    $('#typed').textContent = word.slice(0, charIndex);

    let delay = deleting ? 45 : 95;
    if (!deleting && charIndex === word.length) {
        delay = 1600;
        deleting = true;
    } else if (deleting && charIndex === 0) {
        deleting = false;
        roleIndex = (roleIndex + 1) % roles.length;
        delay = 350;
    }
    setTimeout(typeRole, delay);
}
typeRole();

// ---------- Hero button smooth scroll ----------
$('#learn-more').addEventListener('click', () => {
    $('#about').scrollIntoView({ behavior: 'smooth' });
});

// ---------- Mobile menu ----------
const menuToggle = $('#menu-toggle');
menuToggle.addEventListener('click', () => {
    const open = $('#nav-links').classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', open);
});
$$('#nav-links a').forEach((link) =>
    link.addEventListener('click', () => $('#nav-links').classList.remove('open'))
);

// ---------- Dark mode (saved + system preference) ----------
function setTheme(dark) {
    document.body.classList.toggle('dark-mode', dark);
    $('#theme-toggle').textContent = dark ? '🌙' : '💡';
}

const savedTheme = localStorage.getItem('darkMode');
setTheme(
    savedTheme === 'true' ||
    (savedTheme === null && window.matchMedia('(prefers-color-scheme: dark)').matches)
);

$('#theme-toggle').addEventListener('click', () => {
    const dark = !document.body.classList.contains('dark-mode');
    localStorage.setItem('darkMode', String(dark));
    setTheme(dark);
});

// ---------- Scroll: progress bar, active link, back-to-top ----------
// IntersectionObserver is cheaper and more accurate than a scroll handler
// for active-link tracking; scroll is only used for the progress bar.
const sectionObserver = new IntersectionObserver(
    (entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            $$('#nav-links a').forEach((link) =>
                link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`)
            );
        });
    },
    { rootMargin: '-40% 0px -55% 0px' }
);
$$('main section').forEach((section) => sectionObserver.observe(section));

window.addEventListener('scroll', () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    $('#scroll-progress').style.width = `${(window.scrollY / max) * 100}%`;
    $('#back-to-top').classList.toggle('show', window.scrollY > 500);
}, { passive: true });

$('#back-to-top').addEventListener('click', () =>
    window.scrollTo({ top: 0, behavior: 'smooth' })
);

// ---------- Reveal on scroll + skill bars + counters ----------
const revealObserver = new IntersectionObserver(
    (entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('visible');
            entry.target.querySelectorAll('.bar div').forEach((bar) => {
                bar.style.width = `${bar.dataset.level}%`;
            });
            revealObserver.unobserve(entry.target);
        });
    },
    { threshold: 0.15 }
);
$$('.reveal').forEach((el) => revealObserver.observe(el));

$$('[data-count]').forEach((el) => {
    const target = Number(el.dataset.count);
    let current = 0;
    const step = Math.max(1, Math.ceil(target / 60));
    const timer = setInterval(() => {
        current = Math.min(target, current + step);
        el.textContent = `${current}+`;
        if (current === target) clearInterval(timer);
    }, 25);
});

// ---------- Contact form (validates, then opens mail client) ----------
$('#contact-form').addEventListener('submit', (event) => {
    event.preventDefault();

    const name = $('#name').value.trim();
    const email = $('#email').value.trim();
    const message = $('#message').value.trim();
    const status = $('#form-status');

    if (!name || !message) {
        status.textContent = '⚠️ Please fill in your name and message.';
        status.style.color = '#dc3545';
        return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        status.textContent = '⚠️ Please enter a valid email address.';
        status.style.color = '#dc3545';
        return;
    }

    const subject = encodeURIComponent(`Portfolio message from ${name}`);
    const body = encodeURIComponent(`${message}\n\n— ${name} (${email})`);
    window.location.href = `mailto:your@email.com?subject=${subject}&body=${body}`;

    status.textContent = '✅ Opening your mail app...';
    status.style.color = '#28a745';
    event.target.reset();
});

// ---------- Footer year ----------
$('#current-year').textContent = new Date().getFullYear();