const loadMoreButton = document.getElementById('loadMoreBtn');
const gallery = document.getElementById('imageGallery');
const countEl = document.getElementById('gallery-count');
const message = document.getElementById('gallery-message');
const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightbox-img');
const lightboxCaption = document.getElementById('lightbox-caption');
document.getElementById('year').textContent = new Date().getFullYear();

// No local image1.jpeg files needed. Replace src with your own files if you have them.
const allImages = Array.from({ length: 12 }, (_, i) => ({
  src: `https://picsum.photos/seed/gallery-${i + 1}/800/500`,
  alt: `Gallery image ${i + 1}`
}));

const imagesPerLoad = 3;
let currentImageIndex = 0;

function updateCount() {
  countEl.textContent = `Showing ${currentImageIndex} of ${allImages.length} images`;
  if (currentImageIndex >= allImages.length) {
    loadMoreButton.classList.add('hidden');
    message.textContent = 'All images have been loaded.';
  }
}

function addImages(count) {
  for (let i = 0; i < count && currentImageIndex < allImages.length; i++) {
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
    item.addEventListener('click', () => {
      lightboxImg.src = src;
      lightboxImg.alt = alt;
      lightboxCaption.textContent = alt;
      lightbox.classList.remove('hidden');
    });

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

document.getElementById('lightbox-close').addEventListener('click', () => {
  lightbox.classList.add('hidden');
});
lightbox.addEventListener('click', (e) => {
  if (e.target === lightbox) lightbox.classList.add('hidden');
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') lightbox.classList.add('hidden');
});

// Initial load: first 3 images
addImages(3);

const url = encodeURIComponent(location.href);
const text = encodeURIComponent(document.title);
document.getElementById('share-facebook').href = `https://www.facebook.com/sharer/sharer.php?u=${url}`;
document.getElementById('share-x').href = `https://twitter.com/intent/tweet?url=${url}&text=${text}`;
document.getElementById('share-linkedin').href = `https://www.linkedin.com/sharing/share-offsite/?url=${url}`;
document.getElementById('share-whatsapp').href = `https://wa.me/?text=${text}%20${url}`;