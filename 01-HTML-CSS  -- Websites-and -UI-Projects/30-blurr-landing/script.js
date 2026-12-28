// Soko — AI Launch · script.js
const $ = (id) => document.getElementById(id);
const modal = $('learn-modal');
const modalBox = modal.querySelector('.modal-box');
let lastFocused = null;

const store = {
  get(key) { try { return localStorage.getItem(key); } catch { return null; } },
  set(key, value) { try { localStorage.setItem(key, value); } catch { /* ignore */ } },
};

// ---------- Modal ----------
function openModal() {
  lastFocused = document.activeElement;
  modal.hidden = false;
  $('close-btn').focus();
  // If they already signed up, say so instead of asking again
  const saved = store.get('soko-notify-email');
  if (saved) setMsg(`✅ You're already on the list, ${saved}!`);
}

function closeModal() {
  if (modal.hidden) return;
  modal.hidden = true;
  if (lastFocused) lastFocused.focus(); // return focus to Learn More
}

$('learn-more-btn').addEventListener('click', openModal);
$('close-btn').addEventListener('click', closeModal);
modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });

document.addEventListener('keydown', (e) => {
  if (modal.hidden) return;
  if (e.key === 'Escape') closeModal();
  if (e.key === 'Tab') {
    // Keep Tab focus inside the modal
    const focusables = modalBox.querySelectorAll('button, input, a[href]');
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault(); last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault(); first.focus();
    }
  }
});

// ---------- Notify form (demo — saves to localStorage) ----------
function setMsg(text, isError = false) {
  const msg = $('notify-msg');
  msg.textContent = text;
  msg.classList.toggle('error', isError);
}

$('notify-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const input = $('notify-email');
  const email = input.value.trim();

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    input.classList.add('invalid');
    setMsg('⚠ Please enter a valid email address.', true);
    input.focus();
    return;
  }
  input.classList.remove('invalid');

  if (store.get('soko-notify-email') === email) {
    setMsg(`✅ You're already on the list, ${email}!`);
  } else {
    store.set('soko-notify-email', email);
    setMsg(`✅ You're on the list, ${email}!`);
  }
  e.target.reset();
});

$('notify-email').addEventListener('input', (e) =>
  e.target.classList.remove('invalid'));

// ---------- Social links (placeholder hrefs — no dead-tab jump) ----------
document.querySelectorAll('.social-links a').forEach((link) => {
  link.addEventListener('click', (e) => {
    if (link.getAttribute('href') === '#') e.preventDefault();
  });
});