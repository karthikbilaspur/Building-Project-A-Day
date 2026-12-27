// ============================================================
// Dynamic Splitscreen Experience — script.js
// ============================================================

const $ = (id) => document.getElementById(id);
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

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

// ============================================================
// Split expansion (hover on desktop, tap/focus everywhere)
// ============================================================

const splitScreen = $('split-screen');

function setHover(side) {
    splitScreen.classList.toggle('hover-left', side === 'left');
    splitScreen.classList.toggle('hover-right', side === 'right');
}

document.querySelectorAll('.side').forEach((sideEl) => {
    const side = sideEl.dataset.side;
    sideEl.addEventListener('mouseenter', () => setHover(side));
    sideEl.addEventListener('focusin', () => setHover(side));
    // Tap toggles expansion on touch devices
    sideEl.addEventListener('click', (event) => {
        if (event.target.closest('button')) return;
        const already = splitScreen.classList.contains(`hover-${side}`);
        setHover(already ? null : side);
    });
});
splitScreen.addEventListener('mouseleave', () => setHover(null));

// ============================================================
// Toast + progress bar
// ============================================================

let toastTimer;
function showToast(message) {
    const toast = $('toast');
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 3200);
}

function setProgress(width, color = 'var(--color-success)') {
    const fill = $('progress-fill');
    fill.style.width = `${width}%`;
    fill.style.background = color;
}

// ============================================================
// Modals (shared open/close, focus trap, focus return)
// ============================================================

let lastFocused = null;

function openModal(modal) {
    lastFocused = document.activeElement;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    const first = modal.querySelector('input, button:not(.close-button), .close-button');
    first?.focus();
}

function closeModal(modal) {
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    lastFocused?.focus();
}

document.querySelectorAll('.modal').forEach((modal) => {
    modal.addEventListener('click', (event) => {
        if (event.target === modal || event.target.closest('[data-close]')) {
            closeModal(modal);
        }
    });

    // Keep Tab inside the open modal
    modal.addEventListener('keydown', (event) => {
        if (event.key !== 'Tab') return;
        const focusable = [...modal.querySelectorAll(
            'button:not(:disabled), input, a[href]'
        )].filter((el) => el.offsetParent !== null);
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
        }
    });
});

document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    document.querySelectorAll('.modal.is-open').forEach(closeModal);
});

// ============================================================
// Services
// ============================================================

$('learn-more-button').addEventListener('click', () => {
    openModal($('services-modal'));
});

$('services-subscribe').addEventListener('click', () => {
    closeModal($('services-modal'));
    openSignup();
});

// ============================================================
// Signup — persisted subscribers, duplicate detection
// ============================================================

const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

function getSubscribers() {
    return store.get('subscribers', []);
}

function updateSubscriberCount() {
    const count = getSubscribers().length;
    $('subscriber-count').textContent = count === 0
        ? '✨ Be the first to join!'
        : `🎉 ${count} ${count === 1 ? 'person has' : 'people have'} already joined`;
}

function openSignup() {
    $('signup-form').reset();
    $('weekly-digest').checked = true;
    ['name-error', 'email-error'].forEach((id) => { $(id).textContent = ''; });
    ['name-input', 'email-input'].forEach((id) => $(id).classList.remove('invalid'));
    const feedback = $('signup-feedback');
    feedback.textContent = '';
    feedback.className = 'feedback-message';
    const submit = $('modal-submit-button');
    submit.disabled = false;
    submit.textContent = 'Submit';
    openModal($('signup-modal'));
    $('name-input').focus();
}

$('sign-up-button').addEventListener('click', openSignup);

function setFieldError(input, errorEl, message) {
    errorEl.textContent = message || '';
    input.classList.toggle('invalid', Boolean(message));
    return !message;
}

$('name-input').addEventListener('input', () =>
    setFieldError($('name-input'), $('name-error'), ''));
$('email-input').addEventListener('input', () =>
    setFieldError($('email-input'), $('email-error'), ''));

let submitting = false;
$('signup-form').addEventListener('submit', async (event) => {
    event.preventDefault();
    if (submitting) return;

    const name = $('name-input').value.trim();
    const email = $('email-input').value.trim().toLowerCase();
    const feedback = $('signup-feedback');

    const valid = [
        setFieldError($('name-input'), $('name-error'),
            name.length < 2 ? 'Please enter your name.' : ''),
        setFieldError($('email-input'), $('email-error'),
            !isValidEmail(email) ? 'Please enter a valid email address.' : ''),
    ].every(Boolean);

    if (!valid) {
        feedback.textContent = 'Please correct the errors above.';
        feedback.className = 'feedback-message error';
        return;
    }

    if (getSubscribers().some((s) => s.email === email)) {
        feedback.textContent = `ℹ️ ${email} is already subscribed. You're in!`;
        feedback.className = 'feedback-message success';
        return;
    }

    submitting = true;
    const submit = $('modal-submit-button');
    submit.disabled = true;
    submit.textContent = 'Submitting…';
    feedback.className = 'feedback-message';
    setProgress(35, 'var(--color-accent-gold)');

    await delay(900);
    setProgress(75, 'var(--color-accent-gold)');
    await delay(600);

    const subscribers = getSubscribers();
    subscribers.push({
        name,
        email,
        weeklyDigest: $('weekly-digest').checked,
        joinedAt: new Date().toISOString(),
    });
    store.set('subscribers', subscribers);
    updateSubscriberCount();

    setProgress(100);
    feedback.textContent =
        `🎉 Thanks, ${name}! Confirmation sent to ${email}` +
        ($('weekly-digest').checked ? ' + weekly digest enabled.' : '.');
    feedback.className = 'feedback-message success';
    submit.textContent = 'Subscribed ✓';

    await delay(2200);
    closeModal($('signup-modal'));
    showToast(`Welcome aboard, ${name}! 🎉`);
    setProgress(0);
    submitting = false;
});

// ============================================================
// Footer links + init
// ============================================================

document.querySelectorAll('[data-toast]').forEach((link) => {
    link.addEventListener('click', (event) => {
        event.preventDefault();
        showToast(link.dataset.toast);
    });
});

$('current-year').textContent = new Date().getFullYear();
updateSubscriberCount();