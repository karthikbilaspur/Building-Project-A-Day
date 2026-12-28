// NovaPods Pro — Product Landing · script.js
const $ = (id) => document.getElementById(id);
const inr = (n) => '₹' + n.toLocaleString('en-IN');

const store = {
  get(key, fallback) {
    try {
      const v = localStorage.getItem(key);
      return v === null ? fallback : JSON.parse(v);
    } catch { return fallback; }
  },
  set(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* ignore */ }
  },
};

let productName = 'NovaPods Pro';
let unitPrice = 4999;
let quantity = 1;
let cartCount = store.get('novapodsCart', 0);

let toastTimer;
function showToast(msg) {
  const toast = $('toast');
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2800);
}

// ---------- Price rendering ----------
function renderPrice() {
  const total = unitPrice * quantity;
  $('price').textContent = inr(total);
  $('mrp').textContent = inr(Math.round(total / 0.7)); // 30% off
  $('emi').textContent = `or ${inr(Math.round(total / 12))}/month × 12 months, no-cost EMI`;
  $('cta-price').textContent = inr(unitPrice);
  $('qty-value').textContent = quantity;
}

// ---------- Color picker ----------
document.querySelectorAll('.color-dot').forEach((dot) => {
  dot.addEventListener('click', () => {
    document.querySelectorAll('.color-dot').forEach((d) =>
      d.classList.toggle('active', d === dot));
    $('product-stage').style.background = dot.dataset.bg;
    $('color-name').textContent = dot.dataset.color;
  });
});

// ---------- Variant + quantity ----------
document.querySelectorAll('.variant').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.variant').forEach((b) =>
      b.classList.toggle('active', b === btn));
    productName = btn.dataset.name;
    unitPrice = Number(btn.dataset.price);
    renderPrice();
  });
});

$('qty-minus').addEventListener('click', () => {
  quantity = Math.max(1, quantity - 1);
  renderPrice();
});
$('qty-plus').addEventListener('click', () => {
  quantity = Math.min(5, quantity + 1); // max 5 per order
  if (quantity === 5) showToast('ℹ Maximum 5 units per order');
  renderPrice();
});

// ---------- Cart ----------
function renderCart(bump = false) {
  const badge = $('cart-count');
  badge.textContent = cartCount;
  if (bump) {
    badge.classList.remove('bump');
    void badge.offsetWidth;
    badge.classList.add('bump');
  }
}

$('add-cart-btn').addEventListener('click', () => {
  cartCount += quantity;
  store.set('novapodsCart', cartCount);
  renderCart(true);
  showToast(`🛒 Added ${quantity} × ${productName} (${$('color-name').textContent}) — ${inr(unitPrice * quantity)}`);
});

$('buy-now-btn').addEventListener('click', () => {
  showToast(`⚡ Checkout: ${quantity} × ${productName} · Total ${inr(unitPrice * quantity)} (demo)`);
});

$('cart-btn').addEventListener('click', () => {
  showToast(cartCount
    ? `🛒 Your cart has ${cartCount} item${cartCount === 1 ? '' : 's'}`
    : '🛒 Your cart is empty — add some NovaPods!');
});

// ---------- Offer countdown (ends at midnight) ----------
function tickCountdown() {
  const now = new Date();
  const end = new Date(now);
  end.setHours(23, 59, 59, 999);
  const diff = Math.max(0, end - now);
  const h = Math.floor(diff / 3600000);
  const m = Math.floor(diff % 3600000 / 60000);
  const s = Math.floor(diff % 60000 / 1000);
  const pad = (n) => String(n).padStart(2, '0');
  $('countdown').textContent = `${pad(h)}:${pad(m)}:${pad(s)}`;
}
tickCountdown();
setInterval(tickCountdown, 1000);

// ---------- Reviews ----------
const REVIEWS = [
  { name: 'Priya S.', city: 'Bengaluru', stars: 5, text: 'ANC on my metro commute is unreal. Battery easily lasts my whole work week.' },
  { name: 'Arjun M.', city: 'Mysuru', stars: 5, text: 'Gaming mode has zero lag in 【entity-BGMI¦canonical_name=BGMI】. Calls are clear even on a busy road.' },
  { name: 'Sneha R.', city: 'Chennai', stars: 4, text: 'Super comfortable for long calls. Wish the case had a lanyard loop, otherwise perfect.' },
];
$('reviews-grid').innerHTML = REVIEWS.map((r) => `
  <article class="review-card">
    <div class="stars">${'★'.repeat(r.stars)}${'☆'.repeat(5 - r.stars)}</div>
    <p>"${r.text}"</p>
    <strong>${r.name}</strong><small>Verified buyer · ${r.city}</small>
  </article>`).join('');

// ---------- FAQ accordion ----------
const FAQS = [
  ['How long does delivery take?', '2–4 business days across India. Free shipping on all orders, COD available.'],
  ['What is the return policy?', '7-day no-questions returns. We arrange a free doorstep pickup and refund within 5 days.'],
  ['Is there a warranty?', 'Yes — 1-year warranty covering manufacturing defects, extendable to 2 years at checkout.'],
  ['Does it work with iPhone and Android?', 'Yes, Bluetooth 5.3 pairs with both. Multipoint connects to two devices at once.'],
];
$('faq-list').innerHTML = FAQS.map(([q, a]) => `
  <div class="faq-item">
    <button class="faq-q" aria-expanded="false">${q}<span class="arrow">▾</span></button>
    <div class="faq-a"><p>${a}</p></div>
  </div>`).join('');

document.querySelectorAll('.faq-item').forEach((item) => {
  const btn = item.querySelector('.faq-q');
  const panel = item.querySelector('.faq-a');
  btn.addEventListener('click', () => {
    const isOpen = item.classList.contains('open');
    document.querySelectorAll('.faq-item.open').forEach((other) => {
      other.classList.remove('open');
      other.querySelector('.faq-a').style.maxHeight = '0';
      other.querySelector('.faq-q').setAttribute('aria-expanded', 'false');
    });
    if (!isOpen) {
      item.classList.add('open');
      panel.style.maxHeight = panel.scrollHeight + 'px';
      btn.setAttribute('aria-expanded', 'true');
    }
  });
});

// ---------- Price-drop notify ----------
$('notify-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const email = $('notify-email').value.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    $('notify-msg').textContent = '⚠ Please enter a valid email address.';
    return;
  }
  store.set('novapodsNotify', email);
  $('notify-msg').textContent = `✅ Done! Price-drop alerts will go to ${email}`;
  e.target.reset();
});

// ---------- Init ----------
renderPrice();
renderCart();