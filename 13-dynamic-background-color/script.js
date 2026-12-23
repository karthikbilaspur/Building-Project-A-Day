const bgColorElement = document.getElementById('bg-color');
const changeColorButton = document.getElementById('change-color');
const copyColorButton = document.getElementById('copy-color');
const colorCode = document.getElementById('color-code');
const message = document.getElementById('color-message');
document.getElementById('year').textContent = new Date().getFullYear();

const getRandomColor = () => {
  const letters = '0123456789ABCDEF';
  let color = '#';
  for (let i = 0; i < 6; i++) {
    color += letters[Math.floor(Math.random() * 16)];
  }
  return color;
};

const setRandomBackgroundColor = () => {
  const randomColor = getRandomColor();
  bgColorElement.style.backgroundImage = 'none';
  bgColorElement.style.backgroundColor = randomColor;
  colorCode.textContent = randomColor;
  message.textContent = '';
};

changeColorButton.addEventListener('click', setRandomBackgroundColor);

copyColorButton.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(colorCode.textContent);
    message.textContent = `Copied ${colorCode.textContent} to clipboard.`;
  } catch {
    message.textContent = 'Copy failed. Copy the hex code manually.';
  }
});

setRandomBackgroundColor();

const url = encodeURIComponent(location.href);
const text = encodeURIComponent(document.title);
document.getElementById('share-facebook').href = `https://www.facebook.com/sharer/sharer.php?u=${url}`;
document.getElementById('share-x').href = `https://twitter.com/intent/tweet?url=${url}&text=${text}`;
document.getElementById('share-linkedin').href = `https://www.linkedin.com/sharing/share-offsite/?url=${url}`;
document.getElementById('share-whatsapp').href = `https://wa.me/?text=${text}%20${url}`;