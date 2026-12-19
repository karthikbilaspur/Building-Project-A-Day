const preloader = document.getElementById('preloader');
const replayButton = document.getElementById('replay-button');
const message = document.getElementById('preloader-message');
document.getElementById('year').textContent = new Date().getFullYear();

function hidePreloader(delay = 2500) {
  document.body.classList.remove('preloader-hidden');
  preloader.classList.remove('hide');

  setTimeout(() => {
    preloader.classList.add('hide');
    document.body.classList.add('preloader-hidden');
    message.textContent = 'Preloader hidden. Page is ready.';
  }, delay);
}

replayButton.addEventListener('click', () => {
  message.textContent = '';
  hidePreloader(2500);
});

// First load
hidePreloader(2500);

const url = encodeURIComponent(location.href);
const text = encodeURIComponent(document.title);
document.getElementById('share-facebook').href = `https://www.facebook.com/sharer/sharer.php?u=${url}`;
document.getElementById('share-x').href = `https://twitter.com/intent/tweet?url=${url}&text=${text}`;
document.getElementById('share-linkedin').href = `https://www.linkedin.com/sharing/share-offsite/?url=${url}`;
document.getElementById('share-whatsapp').href = `https://wa.me/?text=${text}%20${url}`;