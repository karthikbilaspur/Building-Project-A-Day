const card = document.getElementById('card');
const header = document.getElementById('header');
const title = document.getElementById('title');
const excerpt = document.getElementById('excerpt');
const profileImg = document.getElementById('profile_img');
const nameEl = document.getElementById('name');
const dateEl = document.getElementById('date');
const statusEl = document.getElementById('status');
const loadMoreBtn = document.getElementById('load-more-btn');
const themeToggleBtn = document.getElementById('theme-toggle-btn');

// KEEP your original two lines here:
// const FALLBACK_HEADER_IMG = 'data:image/svg+xml,[STRIPPED]
// const FALLBACK_PROFILE_IMG = 'data:image/svg+xml,[STRIPPED]

let isLoading = false;

function syncThemeButton() {
  const isDark = document.documentElement.classList.contains('dark-mode');
  themeToggleBtn.setAttribute('aria-pressed', String(isDark));
  themeToggleBtn.textContent = isDark ? 'Light Mode' : 'Dark Mode';
}

try {
  if (localStorage.getItem('theme') === 'dark') {
    document.documentElement.classList.add('dark-mode');
  }
} catch {}

themeToggleBtn.addEventListener('click', () => {
  const isDark = document.documentElement.classList.toggle('dark-mode');

  try {
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
  } catch {}

  syncThemeButton();
});

syncThemeButton();

function showLoadingState() {
  card.classList.add('loading');
  card.setAttribute('aria-busy', 'true');
  statusEl.textContent = 'Loading content';

  header.replaceChildren();
  title.textContent = '';

  excerpt.replaceChildren(
    ...[80, 90, 70].map((width) => {
      const span = document.createElement('span');
      span.className = 'animated-bg animated-bg-text';
      span.style.width = `${width}%`;
      return span;
    })
  );

  profileImg.replaceChildren();
  nameEl.textContent = '';
  dateEl.textContent = '';

  loadMoreBtn.disabled = true;
  loadMoreBtn.classList.add('loading');
}

function hideLoadingState() {
  card.classList.remove('loading');
  card.setAttribute('aria-busy', 'false');
  loadMoreBtn.disabled = false;
  loadMoreBtn.classList.remove('loading');
}

async function fetchJson(url) {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Request failed: ${response.status} ${url}`);
  }

  return response.json();
}

function makeImage(src, alt, fallback) {
  const img = document.createElement('img');
  img.src = src;
  img.alt = alt;

  img.addEventListener(
    'error',
    () => {
      if (img.src !== fallback) {
        img.src = fallback;
      }
    },
    { once: true }
  );

  return img;
}

function capitalise(text) {
  return text ? text.charAt(0).toUpperCase() + text.slice(1) : '';
}

async function getData() {
  if (isLoading) return;

  isLoading = true;
  showLoadingState();

  try {
    const postId = Math.floor(Math.random() * 100) + 1;

    const [postData] = await Promise.all([
      fetchJson(`https://jsonplaceholder.typicode.com/posts/${postId}`),
      new Promise((resolve) => setTimeout(resolve, 1200)),
    ]);

    const [author, randomUser] = await Promise.all([
      fetchJson(
        `https://jsonplaceholder.typicode.com/users/${postData.userId}`
      ),
      fetchJson('https://randomuser.me/api/?inc=picture&noinfo').catch(
        () => null
      ),
    ]);

    const profileImageUrl =
      randomUser?.results?.[0]?.picture?.thumbnail || FALLBACK_PROFILE_IMG;

    header.replaceChildren(
      makeImage(
        `https://picsum.photos/seed/post-${postId}/700/400`,
        '',
        FALLBACK_HEADER_IMG
      )
    );

    title.textContent = capitalise(postData.title);

    const firstLine = postData.body.replace(/\s+/g, ' ').trim();

    excerpt.textContent =
      firstLine.length > 120
        ? `${firstLine.slice(0, 117).trimEnd()}...`
        : firstLine;

    profileImg.replaceChildren(
      makeImage(profileImageUrl, '', FALLBACK_PROFILE_IMG)
    );

    nameEl.textContent = author.name;
    dateEl.textContent = `@${author.username}`;
    statusEl.textContent = 'New content loaded';
  } catch (error) {
    console.error('Failed to fetch data:', error);

    header.replaceChildren(
      makeImage(FALLBACK_HEADER_IMG, '', FALLBACK_HEADER_IMG)
    );
    title.textContent = 'Error Loading Content';
    excerpt.textContent =
      'Could not fetch data. Please check your connection and try again.';
    profileImg.replaceChildren(
      makeImage(FALLBACK_PROFILE_IMG, '', FALLBACK_PROFILE_IMG)
    );
    nameEl.textContent = 'System';
    dateEl.textContent = 'Demo data unavailable';
    statusEl.textContent = 'Failed to load content';
  } finally {
    hideLoadingState();
    isLoading = false;
  }
}

loadMoreBtn.addEventListener('click', getData);

getData();