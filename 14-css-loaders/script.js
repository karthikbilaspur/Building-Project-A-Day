const toggleButton = document.getElementById('toggle-button');
const message = document.getElementById('loader-message');
document.getElementById('year').textContent = new Date().getFullYear();

toggleButton.addEventListener('click', () => {
  const paused = document.body.classList.toggle('paused');
  toggleButton.textContent = paused ? 'Play All' : 'Pause All';
  message.textContent = paused ? 'All loaders paused.' : 'All loaders playing.';
});

const url = encodeURIComponent(location.href);
const text = encodeURIComponent(document.title);
document.getElementById('share-facebook').href = `https://www.facebook.com/sharer/sharer.php?u=${url}`;
document.getElementById('share-x').href = `https://twitter.com/intent/tweet?url=${url}&text=${text}`;
document.getElementById('share-linkedin').href = `https://www.linkedin.com/sharing/share-offsite/?url=${url}`;
document.getElementById('share-whatsapp').href = `https://wa.me/?text=${text}%20${url}`;