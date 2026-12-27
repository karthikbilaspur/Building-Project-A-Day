const loadMoreButton = document.getElementById('loadMoreBtn');
const gallery = document.getElementById('imageGallery');
const countEl = document.getElementById('gallery-count');
const message = document.getElementById('gallery-message');
const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightbox-img');
const lightboxCaption = document.getElementById('lightbox-caption');
const lightboxClose = document.getElementById('lightbox-close');

const allImages = Array.from({ length: 12 }, (_, i) => ({
  src: `https://picsum.photos/seed/gallery-${i + 1}/800/500`,
  alt: `Gallery image ${i + 1}`
}));

const imagesPerLoad = 3;
let currentImageIndex = 0;

function updateCount() {
  countEl.textContent =
    `Showing ${currentImageIndex} of ${allImages.length} images`;

  if (currentImageIndex >= allImages.length) {
    loadMoreButton.classList.add('hidden');
    message.textContent = 'All images have been loaded.';
  }
}

function openLightbox(src, alt) {
  lightboxImg.src = src;
  lightboxImg.alt = alt;
  lightboxCaption.textContent = alt;
  lightbox.classList.remove('hidden');
}

function closeLightbox() {
  lightbox.classList.add('hidden');
  lightboxImg.src = '';
}

function addImages(count) {
  for (
    let i = 0;
    i < count && currentImageIndex < allImages.length;
    i++
  ) {
    const { src, alt } = allImages[currentImageIndex];

    const item = document.createElement('figure');
    item.className = 'gallery-item';

    const img = document.createElement('img');
    img.src = src;
    img.alt = alt;
    img.loading = 'lazy';

    const caption = document.createElement('figcaption');
    caption.textContent = alt;

    item.append(img, caption);
    item.addEventListener('click', () => openLightbox(src, alt));

    gallery.appendChild(item);
    currentImageIndex++;
  }

  updateCount();
}

loadMoreButton.addEventListener('click', () => {
  loadMoreButton.disabled = true;
  loadMoreButton.textContent = 'Loading...';

  setTimeout(() => {
    addImages(imagesPerLoad);
    loadMoreButton.disabled = false;
    loadMoreButton.textContent = 'Load More';
  }, 500);
});

lightboxClose.addEventListener('click', closeLightbox);

lightbox.addEventListener('click', (event) => {
  if (event.target === lightbox) {
    closeLightbox();
  }
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    closeLightbox();
  }
});

// Initial load: first 3 images
addImages(3);