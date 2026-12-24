// ============================================================
// Dynamic Scroll Experience — script.js
// ============================================================

const sections = Array.from(document.querySelectorAll('.section'));
const progressBar = document.querySelector('.scroll-indicator-bar');
const progressWrap = document.querySelector('.scroll-indicator');
const thumb = document.querySelector('.custom-scrollbar-thumb');
const announcer = document.getElementById('aria-live-announcer');

let activeIndex = 0;
let ticking = false;

function announce(message) {
    announcer.textContent = '';
    // Re-setting after a tick makes screen readers re-announce
    setTimeout(() => { announcer.textContent = message; }, 50);
}

// ============================================================
// Progress bar + custom scrollbar (rAF-throttled)
// ============================================================

function updateScrollUI() {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const progress = max > 0 ? window.scrollY / max : 0;

    progressBar.style.width = `${progress * 100}%`;
    progressWrap.setAttribute('aria-valuenow', String(Math.round(progress * 100)));

    // Thumb height proportional to visible fraction
    const thumbHeight = Math.max(
        48,
        (window.innerHeight / document.documentElement.scrollHeight) * window.innerHeight
    );
    thumb.style.height = `${thumbHeight}px`;
    thumb.style.transform =
        `translateY(${progress * (window.innerHeight - thumbHeight)}px)`;

    ticking = false;
}

window.addEventListener('scroll', () => {
    if (!ticking) {
        ticking = true;
        requestAnimationFrame(updateScrollUI);
    }
}, { passive: true });

window.addEventListener('resize', updateScrollUI);

// Drag the thumb to scroll
thumb.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    thumb.classList.add('dragging');
    thumb.setPointerCapture(event.pointerId);

    const startY = event.clientY;
    const startScroll = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const track = window.innerHeight - thumb.offsetHeight;

    function onMove(moveEvent) {
        const ratio = (moveEvent.clientY - startY) / track;
        window.scrollTo(0, startScroll + ratio * max);
    }
    function onUp() {
        thumb.classList.remove('dragging');
        thumb.removeEventListener('pointermove', onMove);
        thumb.removeEventListener('pointerup', onUp);
    }
    thumb.addEventListener('pointermove', onMove);
    thumb.addEventListener('pointerup', onUp);
});

// ============================================================
// Active section via IntersectionObserver
// ============================================================

const dotNav = document.getElementById('dot-nav');
sections.forEach((section, index) => {
    const dot = document.createElement('button');
    dot.dataset.title = section.dataset.title;
    dot.setAttribute('aria-label', `Go to ${section.dataset.title} section`);
    dot.addEventListener('click', () => goToSection(index));
    dotNav.appendChild(dot);
});
const dots = Array.from(dotNav.children);

function setActive(index) {
    if (index === activeIndex && sections[index].classList.contains('active')) return;
    activeIndex = index;
    sections.forEach((section, i) => {
        section.classList.toggle('active', i === index);
        if (i === index) section.setAttribute('aria-current', 'true');
        else section.removeAttribute('aria-current');
    });
    dots.forEach((dot, i) => dot.classList.toggle('active', i === index));
    announce(`${sections[index].dataset.title} section, ${index + 1} of ${sections.length}`);
    runCounters(sections[index]);
}

const observer = new IntersectionObserver(
    (entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) setActive(sections.indexOf(entry.target));
        });
    },
    { threshold: 0.55 }
);
sections.forEach((section) => observer.observe(section));

// ============================================================
// Animated counters (once per section)
// ============================================================

function runCounters(section) {
    section.querySelectorAll('.counter:not(.done)').forEach((counter) => {
        counter.classList.add('done');
        const target = Number(counter.dataset.target);
        const duration = 1400;
        const start = performance.now();

        function tick(now) {
            const progress = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            counter.textContent = Math.round(target * eased).toLocaleString();
            if (progress < 1) requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
    });
}

// ============================================================
// Lazy-load backgrounds (+ shuffle after load)
// ============================================================

function loadBackground(section, button, seedSuffix = '') {
    button.disabled = true;
    button.textContent = 'Loading…';

    const url = `https://picsum.photos/seed/${section.id}${seedSuffix}/1920/1080`;
    const img = new Image();

    img.onload = () => {
        section.style.backgroundImage = `url(${url})`;
        section.classList.add('image-loaded');
        button.disabled = false;
        button.textContent = '🔀 Shuffle Background';
        announce(`Background image loaded for ${section.dataset.title} section`);
    };
    img.onerror = () => {
        button.disabled = false;
        button.textContent = 'Failed — try again';
    };
    img.src = url;
}

sections.forEach((section) => {
    const button = section.querySelector('.lazy-load-button');
    let shuffles = 0;
    button.addEventListener('click', () => {
        shuffles++;
        loadBackground(section, button, shuffles > 1 ? `-${shuffles}` : '');
    });
});

document.getElementById('load-all').addEventListener('click', (event) => {
    sections.forEach((section) => {
        if (!section.classList.contains('image-loaded')) {
            section.querySelector('.lazy-load-button').click();
        }
    });
    event.target.textContent = '🖼️ Backgrounds Loaded';
});

// ============================================================
// Navigation: keys, snap toggle, back to top
// ============================================================

function goToSection(index) {
    const target = sections[Math.max(0, Math.min(index, sections.length - 1))];
    target.scrollIntoView({ behavior: 'smooth' });
}

document.addEventListener('keydown', (event) => {
    // Never hijack keys while the user is on a button/input —
    // Space/Enter must still activate focused controls
    if (/BUTTON|INPUT|TEXTAREA|SELECT|A/.test(event.target.tagName)) return;

    if (event.key === 'ArrowDown' || event.key === 'PageDown') {
        event.preventDefault();
        goToSection(activeIndex + 1);
    } else if (event.key === 'ArrowUp' || event.key === 'PageUp') {
        event.preventDefault();
        goToSection(activeIndex - 1);
    } else if (event.key === 'Home') {
        event.preventDefault();
        goToSection(0);
    } else if (event.key === 'End') {
        event.preventDefault();
        goToSection(sections.length - 1);
    }
});

document.getElementById('snap-toggle').addEventListener('click', (event) => {
    const on = document.documentElement.classList.toggle('snap');
    event.target.textContent = on ? '🧲 Snap: On' : '🧲 Snap: Off';
    event.target.setAttribute('aria-pressed', String(on));
});

document.getElementById('back-to-top').addEventListener('click', () => goToSection(0));

// Init
sections[0].classList.add('active');
dots[0].classList.add('active');
updateScrollUI();