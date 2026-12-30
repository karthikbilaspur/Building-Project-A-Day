const $ = (id) => document.getElementById(id);
const gallery = $('gallery');
const PAGE_SIZE = 12;
const MAX_PAGES = 10;

let page = 1;
let loading = false;
let ended = false;
let photos = [];       // { id, author }
let lightboxIndex = -1;

function setStatus(message = '', isError = false) {
  $('status').textContent = message;
  $('status').className = `status${isError ? ' error' : ''}`;
}

function updateCount() {
  const q = $('search').value.trim().toLowerCase();
  const visible = photos.filter((p) => matches(p, q)).length;
  $('count').textContent = q
    ? `${visible} of ${photos.length} loaded match`
    : `${photos.length} photos loaded`;
  if (q && visible === 0 && photos.length) {
    setStatus('No loaded photos match. Scroll to load more, or clear the filter.');
  } else if (!loading && !ended) {
    setStatus('');
  }
}

function matches(photo, q) {
  return !q || String(photo.id).includes(q) || photo.author.toLowerCase().includes(q);
}

function showSkeletons() {
  for (let i = 0; i < PAGE_SIZE; i++) {
    const d = document.createElement('div');
    d.className = 'card skeleton';
    d.innerHTML = '<div class="shimmer"></div><p></p>';
    gallery.appendChild(d);
  }
}

function removeSkeletons() {
  gallery.querySelectorAll('.skeleton').forEach((el) => el.remove());
}

function addCard(photo) {
  const card = document.createElement('div');
  card.className = 'card';
  card.dataset.id = photo.id;
  card.dataset.author = photo.author.toLowerCase();
  card.tabIndex = 0;
  card.setAttribute('role', 'button');
  card.setAttribute('aria-label', `Open photo ${photo.id} by ${photo.author}`);

  const img = document.createElement('img');
  img.loading = 'lazy';
  img.alt = `Photo ${photo.id} by ${photo.author}`;
  img.src = `https://picsum.photos/id/${photo.id}/600/400`;
  img.addEventListener('error', () => {
    img.src = `https://picsum.photos/seed/${photo.id}/600/400`; // fallback, never broken
  }, { once: true });

  const caption = document.createElement('p');
  const strong = document.createElement('b');
  strong.textContent = `Photo ${photo.id}`;
  const author = document.createElement('span');
  author.className = 'author';
  author.textContent = ` · ${photo.author}`;
  caption.append(strong, author);

  card.append(img, caption);
  const open = () => openLightbox(photos.indexOf(photo));
  card.addEventListener('click', open);
  card.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
  });

  const q = $('search').value.trim().toLowerCase();
  if (!matches(photo, q)) card.style.display = 'none';
  gallery.appendChild(card);
}

async function load() {
  if (loading || ended) return;
  loading = true;
  $('retry').hidden = true;
  setStatus('Loading...');
  showSkeletons();

  try {
    const res = await fetch(`https://picsum.photos/v2/list?page=${page}&limit=${PAGE_SIZE}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();

    removeSkeletons();
    data.forEach((item) => {
      const photo = { id: item.id, author: item.author };
      photos.push(photo);
      addCard(photo);
    });

    page++;
    if (data.length < PAGE_SIZE || page > MAX_PAGES) {
      ended = true;
      setStatus("You've reached the end 🎉");
      observer.disconnect();
    } else {
      setStatus('');
    }
  } catch {
    removeSkeletons();
    setStatus('Failed to load photos. Check your connection.', true);
    $('retry').hidden = false;
  } finally {
    loading = false;
    updateCount();
  }
}

$('retry').addEventListener('click', load);

const observer = new IntersectionObserver(
  (entries) => { if (entries[0].isIntersecting) load(); },
  { rootMargin: '400px' } // start loading before the user hits the bottom
);
observer.observe($('sentinel'));

// Debounced filter over loaded photos (id + author)
let debounce;
$('search').addEventListener('input', (e) => {
  clearTimeout(debounce);
  debounce = setTimeout(() => {
    const q = e.target.value.trim().toLowerCase();
    [...gallery.children].forEach((card) => {
      if (!card.dataset.id) return;
      const hit = card.dataset.id.includes(q) || card.dataset.author.includes(q);
      card.style.display = hit ? '' : 'none';
    });
    updateCount();
  }, 250);
});

// Back to top, only after scrolling
window.addEventListener('scroll', () => {
  $('top').hidden = window.scrollY < 600;
}, { passive: true });
$('top').addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

// Lightbox
function openLightbox(index) {
  if (index < 0) return;
  lightboxIndex = index;
  const photo = photos[index];
  $('lb-img').src = `https://picsum.photos/id/${photo.id}/1200/800`;
  $('lb-img').alt = `Photo ${photo.id} by ${photo.author}`;
  $('lb-caption').textContent = `Photo ${photo.id} · ${photo.author} · ${index + 1} / ${photos.length}`;
  $('lightbox').hidden = false;
  document.body.style.overflow = 'hidden';
  $('lb-close').focus();
}

function closeLightbox() {
  $('lightbox').hidden = true;
  document.body.style.overflow = '';
}

function stepLightbox(dir) {
  const next = lightboxIndex + dir;
  if (next >= 0 && next < photos.length) openLightbox(next);
}

$('lb-close').addEventListener('click', closeLightbox);
$('lb-prev').addEventListener('click', () => stepLightbox(-1));
$('lb-next').addEventListener('click', () => stepLightbox(1));
$('lightbox').addEventListener('click', (e) => {
  if (e.target === $('lightbox')) closeLightbox();
});
document.addEventListener('keydown', (e) => {
  if ($('lightbox').hidden) return;
  if (e.key === 'Escape') closeLightbox();
  if (e.key === 'ArrowLeft') stepLightbox(-1);
  if (e.key === 'ArrowRight') stepLightbox(1);
});

load();