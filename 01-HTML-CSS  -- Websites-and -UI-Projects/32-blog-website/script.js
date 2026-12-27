const MENU = [
    { name: 'Margherita Pizza', emoji: '🍕', price: 299, type: 'veg', desc: 'San Marzano tomato, mozzarella, basil' },
    { name: 'Chicken Burger', emoji: '🍔', price: 199, type: 'nonveg', desc: 'Crispy chicken, cheese, house sauce' },
    { name: 'Garden Salad', emoji: '🥗', price: 149, type: 'veg', desc: 'Mixed greens, feta, lemon dressing' },
    { name: 'Tomato Soup', emoji: '🍅', price: 129, type: 'veg', desc: 'Roasted tomato, cream swirl, croutons' },
    { name: 'Butter Chicken', emoji: '🍛', price: 329, type: 'nonveg', desc: 'Our signature — creamy tomato makhani' },
    { name: 'Masala Dosa', emoji: '🫓', price: 119, type: 'veg', desc: 'Crispy dosa, spiced potato, sambar' },
    { name: 'Paneer Tikka', emoji: '🧀', price: 249, type: 'veg', desc: 'Char-grilled cottage cheese, mint chutney' },
    { name: 'Chocolate Cake', emoji: '🍰', price: 139, type: 'dessert', desc: 'Dark chocolate truffle slice' },
    { name: 'Gulab Jamun', emoji: '🍮', price: 99, type: 'dessert', desc: 'Warm, with cardamom syrup (2 pc)' }
];

const POSTS = [
    {
        id: 'butter-chicken', title: 'The Secret Behind Our Butter Chicken',
        meta: 'By Chef Meera · Dec 20, 2025',
        body: 'Most people rush the makhani. We don\'t. Our tomatoes roast for two hours before they ever meet cream, and the chicken marinates overnight in hung curd and Kashmiri chilli. That patience is the whole recipe — everything else is just stirring.'
    },
    {
        id: 'market-morning', title: '5 AM at KR Market: Where Our Vegetables Come From',
        meta: 'By Karthik · Dec 12, 2025',
        body: 'Every morning starts before sunrise at KR Market. We buy from the same three farmers my grandfather bought from, which means the menu bends with the season — if the drumsticks look tired, sambar changes. Fresh is not a label here, it\'s a schedule.'
    },
    {
        id: 'dosa-guide', title: 'Crispy Dosa at Home: 4 Mistakes Everyone Makes',
        meta: 'By Chef Meera · Dec 2, 2025',
        body: 'Batter too cold, pan too hot, spreading too slow, flipping too early. Fix those four and your dosa will shatter like ours. Bonus tip: a halved onion dipped in oil seasons the pan better than any spray.'
    }
];

const escapeHtml = s => { const d = document.createElement('div'); d.textContent = s; return d.innerHTML; };

// --- Menu ---
function renderMenu(filter = 'all') {
    document.getElementById('menu-grid').innerHTML = MENU
        .filter(item => filter === 'all' || item.type === filter)
        .map(item => `
      <article class="menu-card">
        <div class="emoji">${item.emoji}</div>
        <h3>${item.name}</h3>
        <p>${item.desc}</p>
        <span class="badge badge-${item.type}">${item.type === 'veg' ? '🟢 VEG' : item.type === 'nonveg' ? '🔴 NON-VEG' : '🍰 DESSERT'}</span>
        <div class="price">₹${item.price}</div>
      </article>`).join('');
}
renderMenu();
document.querySelectorAll('.filter-btn').forEach(btn =>
    btn.addEventListener('click', () => {
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        renderMenu(btn.dataset.filter);
    }));

// --- Blog + persistent comments ---
let comments = JSON.parse(localStorage.getItem('saffron-comments') || '{}');

function renderPosts() {
    document.getElementById('blog-posts').innerHTML = POSTS.map(post => {
        const list = comments[post.id] || [];
        return `
    <article class="blog-post" data-post="${post.id}">
      <h3>${post.title}</h3>
      <p class="blog-meta">${post.meta}</p>
      <p>${post.body}</p>
      <div class="comments">
        <h4>💬 Comments (${list.length})</h4>
        ${list.length
                ? `<ul>${list.map(c => `<li><strong>${escapeHtml(c.name)}:</strong> ${escapeHtml(c.text)}</li>`).join('')}</ul>`
                : '<p class="no-comments">No comments yet — be the first!</p>'}
        <form class="comment-form">
          <input type="text" name="name" placeholder="Your name" maxlength="40" required>
          <textarea name="comment" placeholder="Write a comment…" rows="1" maxlength="300" required></textarea>
          <button type="submit">Post</button>
        </form>
      </div>
    </article>`;
    }).join('');
}
renderPosts();

// Delegation: works for every post, no duplicate IDs
document.getElementById('blog-posts').addEventListener('submit', e => {
    e.preventDefault();
    const form = e.target;
    const postId = form.closest('.blog-post').dataset.post;
    const name = form.querySelector('[name="name"]').value.trim();
    const text = form.querySelector('[name="comment"]').value.trim();
    if (!name || !text) return;
    (comments[postId] ||= []).push({ name, text });
    localStorage.setItem('saffron-comments', JSON.stringify(comments));
    renderPosts();
});

// --- Reservation modal ---
const modal = document.getElementById('reserve-modal');
const openModal = () => { modal.style.display = 'block'; };
document.getElementById('reserve-btn').addEventListener('click', openModal);
document.getElementById('reserve-nav-btn').addEventListener('click', openModal);
document.querySelector('.close').addEventListener('click', () => modal.style.display = 'none');
window.addEventListener('click', e => { if (e.target === modal) modal.style.display = 'none'; });
document.addEventListener('keydown', e => { if (e.key === 'Escape') modal.style.display = 'none'; });

// Block past dates
document.getElementById('res-date').min = new Date().toISOString().split('T')[0];

document.getElementById('reserve-form').addEventListener('submit', e => {
    e.preventDefault();
    const name = document.getElementById('res-name').value.trim();
    const phone = document.getElementById('res-phone').value.trim();
    const date = document.getElementById('res-date').value;
    const time = document.getElementById('res-time').value;
    const guests = document.getElementById('res-guests').value;
    const msg = document.getElementById('reserve-msg');

    if (!/^\d{10}$/.test(phone)) {
        msg.textContent = '❌ Enter a valid 10-digit phone number.';
        msg.style.color = '#c62828';
        return;
    }
    const niceDate = new Date(date + 'T00:00:00')
        .toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
    msg.innerHTML = `✅ Table booked, ${escapeHtml(name)}!<br>${guests} guest(s) · ${niceDate} · ${time}<br>We'll SMS ${phone} to confirm.`;
    msg.style.color = '#2e7d32';
    e.target.reset();
});

// --- Contact form ---
document.getElementById('contact-form').addEventListener('submit', e => {
    e.preventDefault();
    const name = document.getElementById('contact-name').value.trim();
    const msg = document.getElementById('contact-msg');
    msg.textContent = `✅ Thanks ${name}! We'll reply within a day.`;
    msg.style.color = '#2e7d32';
    e.target.reset();
});