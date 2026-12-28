// 32 · Blog Website — script.js
const $ = (id) => document.getElementById(id);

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

const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[c]));

// ---------- Blog data: add your posts here ----------
const POSTS = [
  { id: 1, emoji: '🚀', cover: 'linear-gradient(135deg,#6d28d9,#db2777)', category: 'Journey', date: '2026-12-28', likes: 128, featured: true,
    title: '100 Days, 100 Websites: What Building Daily Taught Me',
    excerpt: 'Halfway through the challenge, the biggest lesson is not about code at all.',
    body: ['When I started this challenge, I thought the hard part would be ideas. It was not. The hard part is showing up on day 40 when the project feels boring and the code refuses to cooperate.',
           'Building daily changed how I learn. Instead of watching tutorials, I hit real problems: a modal that traps focus, a countdown that destroys its own DOM node, a search bar that needs keyboard navigation. Every bug became a lesson I actually remember.',
           'My advice: keep each project small enough to finish, write down what broke, and reuse your own patterns. My nav.js and nav.css now power every project, so each new site starts at 30% done.'] },
  { id: 2, emoji: '⚡', cover: 'linear-gradient(135deg,#f59e0b,#ef4444)', category: 'JavaScript', date: '2026-12-26', likes: 96,
    title: 'Debounce vs Throttle, Explained With a Search Bar',
    excerpt: 'Two tiny functions that stop your app from melting on every keystroke.',
    body: ['A search input fires on every keystroke. Without control, that means filtering, rendering and network calls dozens of times per second.',
           'Debounce waits until you stop typing: perfect for search. Throttle runs at most once per interval: perfect for scroll and resize handlers.',
           'In my Smart Search project I debounce rendering by 160ms. The UI feels instant, but the work happens once instead of twenty times.'] },
  { id: 3, emoji: '🎨', cover: 'linear-gradient(135deg,#06b6d4,#3b82f6)', category: 'CSS', date: '2026-12-24', likes: 84,
    title: 'CSS Variables Make Theming Almost Free',
    excerpt: 'Define colors once, swap a data-theme attribute, get dark mode.',
    body: ['Every theme in my clock project is just a set of CSS custom properties. Light, dark, vibrant, sunset: same layout, different variable values.',
           'The trick is naming variables by role, not color: --bg, --card, --text, --accent. Then a theme is a small block of overrides under html[data-theme="dark"].',
           'Custom user colors become trivial too: set the variables from a color picker and save them to localStorage.'] },
  { id: 4, emoji: '🛡', cover: 'linear-gradient(135deg,#10b981,#059669)', category: 'JavaScript', date: '2026-12-22', likes: 73,
    title: 'Building an OTP Screen That Feels Real',
    excerpt: 'Auto-advance inputs, paste-to-fill, expiry timers and attempt limits.',
    body: ['A good OTP screen is mostly edge cases. Paste should fill all boxes. Backspace on an empty box should move left. SMS autofill dumps six digits into the first input.',
           'Then come the rules: the code expires in two minutes, five wrong attempts lock it, and resend cooldowns grow each time so nobody can brute-force it.',
           'The biggest lesson: never destroy DOM nodes your timer still needs. Replacing innerHTML wiped my countdown span and crashed every tick after expiry.'] },
  { id: 5, emoji: '🐍', cover: 'linear-gradient(135deg,#3776ab,#ffd343)', category: 'Python', date: '2026-12-20', likes: 67,
    title: 'Renaming 100 Project Folders With One Python Script',
    excerpt: 'Inconsistent folder names, typos and all — fixed with a dry-run first.',
    body: ['After 100 projects, my folder names were chaos: awesome_product_landing_page next to drag_adnd_drop. Renaming by hand would take an evening and break links.',
           'The script builds a rename plan, prints a dry-run preview, applies a typo map, and only then touches the filesystem. Preview first, mutate second: that order has saved me more than once.',
           'Same pattern works for bulk footer updates, image conversion, and any repetitive cleanup.'] },
  { id: 6, emoji: '🕐', cover: 'linear-gradient(135deg,#2c3e50,#3498db)', category: 'CSS', date: '2026-12-18', likes: 58,
    title: 'Container Query Units: Ticks That Scale Anywhere',
    excerpt: 'How cqw units fixed my clock face in fullscreen mode.',
    body: ['My analog clock ticks were sized in pixels, so in fullscreen they huddled in the middle of a giant face. Percentages helped, but transform-origin math got messy.',
           'Container query units solve it cleanly: make the clock a container, size ticks in cqw, and every part scales with the clock itself, at any size.',
           'It is one of those modern CSS features that deletes a whole category of JavaScript resize code.'] },
  { id: 7, emoji: '🔍', cover: 'linear-gradient(135deg,#4f46e5,#06b6d4)', category: 'JavaScript', date: '2026-12-16', likes: 91,
    title: 'Relevance Ranking for a Tiny Search Engine',
    excerpt: 'Title prefix beats title match beats tag beats description.',
    body: ['Filtering is easy; ranking is what makes search feel smart. I score every item: title starts-with gets 10, title contains 6, tag match 4, category 3, description 2.',
           'Sort by score and the best result floats to the top, exactly like users expect from big search engines, in about fifteen lines of code.',
           'Add highlighted matches and recent searches in localStorage and a basic filter starts feeling like a real product.'] },
  { id: 8, emoji: '📱', cover: 'linear-gradient(135deg,#ec4899,#f97316)', category: 'Design', date: '2026-12-14', likes: 49,
    title: 'clamp() Is the Only Responsive Font Trick You Need',
    excerpt: 'Fluid typography without a pile of media queries.',
    body: ['font-size: clamp(2rem, 5vw, 3.3rem) gives you a minimum, a fluid middle, and a maximum in one line. Headings shrink gracefully on phones and stop growing on huge monitors.',
           'I use it for titles, hero text, even the OTP digit boxes. Fewer breakpoints, fewer surprises.',
           'Pair it with auto-fit grids and most layouts become responsive almost by accident.'] },
  { id: 9, emoji: '💾', cover: 'linear-gradient(135deg,#8b5cf6,#6366f1)', category: 'JavaScript', date: '2026-12-12', likes: 62,
    title: 'localStorage, But Safely: The try/catch Wrapper',
    excerpt: 'Private mode and quota errors should never crash your app.',
    body: ['localStorage throws in some private-browsing modes and when storage is full. One uncaught throw during init can kill your whole script.',
           'I wrap it in a tiny store object: get with a fallback, set that swallows errors. Preferences become a progressive enhancement, not a single point of failure.',
           'Theme, cart, bookmarks, recent searches: all of them use the same five-line wrapper across my projects.'] },
];

const PAGE_SIZE = 6;
let activeCategory = 'All';
let showBookmarksOnly = false;
let visibleCount = PAGE_SIZE;
let bookmarks = store.get('blogBookmarks', []);
let likedPosts = store.get('blogLikes', []);
let openPostId = null;

const readTime = (post) =>
  Math.max(1, Math.round(post.body.join(' ').split(/\s+/).length / 180));
const formatDate = (iso) => new Date(iso + 'T00:00:00')
  .toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

let toastTimer;
function showToast(msg) {
  const toast = $('toast');
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
}

// ---------- Filtering ----------
function filteredPosts() {
  const q = $('search-input').value.trim().toLowerCase();
  return POSTS.filter((post) => {
    if (showBookmarksOnly && !bookmarks.includes(post.id)) return false;
    if (activeCategory !== 'All' && post.category !== activeCategory) return false;
    if (!q) return true;
    return (post.title + ' ' + post.excerpt + ' ' + post.category)
      .toLowerCase().includes(q);
  });
}

const metaHtml = (post) => `
  <div class="post-meta">
    <span>📅 ${formatDate(post.date)}</span>
    <span>⏱ ${readTime(post)} min read</span>
    <span>❤ ${post.likes + (likedPosts.includes(post.id) ? 1 : 0)}</span>
  </div>`;

// ---------- Render ----------
function render() {
  const posts = filteredPosts();
  const isDefaultView = activeCategory === 'All' && !showBookmarksOnly &&
    !$('search-input').value.trim();
  const featured = isDefaultView ? posts.find((p) => p.featured) : null;
  const gridPosts = featured ? posts.filter((p) => p !== featured) : posts;

  $('featured-post').hidden = !featured;
  if (featured) {
    $('featured-post').innerHTML = `
      <div class="featured-cover" style="background:${featured.cover}">${featured.emoji}</div>
      <div class="featured-info">
        <span class="tag">⭐ Featured · ${escapeHtml(featured.category)}</span>
        <h2>${escapeHtml(featured.title)}</h2>
        <p>${escapeHtml(featured.excerpt)}</p>
        ${metaHtml(featured)}
      </div>`;
    $('featured-post').onclick = () => openReader(featured.id);
  }

  const visible = gridPosts.slice(0, visibleCount);
  $('posts-grid').innerHTML = visible.map((post) => `
    <article class="post-card" data-id="${post.id}" tabindex="0">
      <div class="post-cover" style="background:${post.cover}">${post.emoji}</div>
      <div class="post-info">
        <div><span class="tag">${escapeHtml(post.category)}</span></div>
        <h3>${escapeHtml(post.title)}</h3>
        <p>${escapeHtml(post.excerpt)}</p>
        <div class="post-foot">
          ${metaHtml(post)}
          <button class="bookmark-btn ${bookmarks.includes(post.id) ? 'saved' : ''}"
                  data-bookmark="${post.id}"
                  aria-label="Bookmark ${escapeHtml(post.title)}">🔖</button>
        </div>
      </div>
    </article>`).join('');

  $('empty-state').hidden = posts.length > 0;
  $('load-more-btn').hidden = gridPosts.length <= visibleCount;
  $('result-count').textContent = showBookmarksOnly
    ? `🔖 ${posts.length} bookmarked post${posts.length === 1 ? '' : 's'}`
    : `${posts.length} post${posts.length === 1 ? '' : 's'}${activeCategory !== 'All' ? ' in ' + activeCategory : ''}`;
  $('bookmark-count').textContent = bookmarks.length;

  document.querySelectorAll('.post-card').forEach((card) => {
    card.addEventListener('click', (e) => {
      if (e.target.closest('.bookmark-btn')) return;
      openReader(Number(card.dataset.id));
    });
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') openReader(Number(card.dataset.id));
    });
  });
  document.querySelectorAll('[data-bookmark]').forEach((btn) => {
    btn.addEventListener('click', () => toggleBookmark(Number(btn.dataset.bookmark)));
  });
}

function toggleBookmark(id) {
  const saved = bookmarks.includes(id);
  bookmarks = saved ? bookmarks.filter((b) => b !== id) : [...bookmarks, id];
  store.set('blogBookmarks', bookmarks);
  showToast(saved ? '🔖 Removed from bookmarks' : '🔖 Bookmarked!');
  syncReaderBookmark();
  render();
}

// ---------- Category filters ----------
const CATEGORIES = ['All', ...new Set(POSTS.map((p) => p.category))];
$('filter-row').innerHTML = CATEGORIES.map((cat) =>
  `<button class="filter-chip${cat === 'All' ? ' active' : ''}" data-cat="${cat}">${cat}</button>`
).join('');
document.querySelectorAll('.filter-chip').forEach((chip) => {
  chip.addEventListener('click', () => {
    activeCategory = chip.dataset.cat;
    visibleCount = PAGE_SIZE;
    document.querySelectorAll('.filter-chip').forEach((c) =>
      c.classList.toggle('active', c === chip));
    render();
  });
});

// ---------- Search ----------
let searchTimer;
$('search-input').addEventListener('input', (e) => {
  $('clear-search').hidden = e.target.value === '';
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => { visibleCount = PAGE_SIZE; render(); }, 160);
});
$('clear-search').addEventListener('click', () => {
  $('search-input').value = '';
  $('clear-search').hidden = true;
  render();
  $('search-input').focus();
});

$('load-more-btn').addEventListener('click', () => {
  visibleCount += PAGE_SIZE;
  render();
});

$('bookmarks-btn').addEventListener('click', () => {
  showBookmarksOnly = !showBookmarksOnly;
  $('bookmarks-btn').classList.toggle('active', showBookmarksOnly);
  visibleCount = PAGE_SIZE;
  render();
  if (showBookmarksOnly && !bookmarks.length) showToast('🔖 No bookmarks yet — tap 🔖 on any post');
});

// ---------- Article reader ----------
let lastFocused = null;
function openReader(id) {
  const post = POSTS.find((p) => p.id === id);
  if (!post) return;
  openPostId = id;
  lastFocused = document.activeElement;
  $('reader-emoji').textContent = post.emoji;
  $('reader-meta').textContent =
    `${post.category} · ${formatDate(post.date)} · ${readTime(post)} min read · by V.Karthik`;
  $('reader-title').textContent = post.title;
  $('reader-body').innerHTML = post.body.map((para) => `<p>${escapeHtml(para)}</p>`).join('');
  $('reader-scroll').scrollTop = 0;
  $('progress-bar').style.width = '0';
  syncReaderLike();
  syncReaderBookmark();
  $('reader').hidden = false;
  document.body.style.overflow = 'hidden';
  $('reader-close').focus();
}

function closeReader() {
  $('reader').hidden = true;
  document.body.style.overflow = '';
  openPostId = null;
  if (lastFocused) lastFocused.focus();
  render(); // refresh like counts
}

$('reader-close').addEventListener('click', closeReader);
$('reader').addEventListener('click', (e) => { if (e.target === $('reader')) closeReader(); });
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !$('reader').hidden) closeReader();
});

$('reader-scroll').addEventListener('scroll', (e) => {
  const el = e.target;
  const max = el.scrollHeight - el.clientHeight;
  $('progress-bar').style.width = (max > 0 ? el.scrollTop / max * 100 : 100) + '%';
});

function syncReaderLike() {
  const post = POSTS.find((p) => p.id === openPostId);
  if (!post) return;
  const liked = likedPosts.includes(post.id);
  $('reader-likes').textContent = post.likes + (liked ? 1 : 0);
  $('reader-like-btn').classList.toggle('liked', liked);
}
$('reader-like-btn').addEventListener('click', () => {
  if (openPostId === null) return;
  likedPosts = likedPosts.includes(openPostId)
    ? likedPosts.filter((id) => id !== openPostId)
    : [...likedPosts, openPostId];
  store.set('blogLikes', likedPosts);
  syncReaderLike();
});

function syncReaderBookmark() {
  if (openPostId === null) return;
  $('reader-bookmark-btn').textContent =
    bookmarks.includes(openPostId) ? '🔖 Bookmarked' : '🔖 Bookmark';
}
$('reader-bookmark-btn').addEventListener('click', () => {
  if (openPostId !== null) toggleBookmark(openPostId);
});

$('reader-share-btn').addEventListener('click', async () => {
  const post = POSTS.find((p) => p.id === openPostId);
  const url = `${location.origin}${location.pathname}#post-${openPostId}`;
  try {
    await navigator.clipboard.writeText(url);
    showToast(`🔗 Link copied for "${post.title}"`);
  } catch {
    showToast('⚠ Copy failed — copy the URL from the address bar');
  }
});

// Deep link: #post-3 opens that article
const deepLink = location.hash.match(/^#post-(\d+)$/);
if (deepLink) openReader(Number(deepLink[1]));

// ---------- Newsletter ----------
$('newsletter-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const email = $('newsletter-email').value.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    $('newsletter-msg').textContent = '⚠ Please enter a valid email address.';
    return;
  }
  store.set('blogNewsletter', email);
  $('newsletter-msg').textContent = `✅ Subscribed! Welcome aboard, ${email}`;
  e.target.reset();
});

// ---------- Dark mode + init ----------
function setTheme(dark) {
  document.body.classList.toggle('dark-mode', dark);
  $('theme-toggle').textContent = dark ? '☀' : '🌙';
}
const savedTheme = store.get('blogDarkMode', null);
setTheme(savedTheme === true ||
  (savedTheme === null && window.matchMedia('(prefers-color-scheme: dark)').matches));
$('theme-toggle').addEventListener('click', () => {
  const dark = !document.body.classList.contains('dark-mode');
  store.set('blogDarkMode', dark);
  setTheme(dark);
});

$('about-stats').textContent =
  `${POSTS.length} articles · ${CATEGORIES.length - 1} categories · ` +
  `${POSTS.reduce((sum, p) => sum + p.likes, 0)} total likes`;
render();
