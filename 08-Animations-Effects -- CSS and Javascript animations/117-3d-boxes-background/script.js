const boxesContainer = document.getElementById('boxes-container');
const toggleButton = document.getElementById('toggle-button');

toggleButton.addEventListener('click', () => {
  const isBig = boxesContainer.classList.toggle('big');
  toggleButton.setAttribute('aria-pressed', String(isBig));
});

function createBoxes() {
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
      const box = document.createElement('div');
      box.classList.add('box');

      // Uses the CSS variable, so resizing --container-size never breaks the slicing
      box.style.backgroundPosition = `calc(var(--box-size) * ${-j}) calc(var(--box-size) * ${-i})`;
      box.style.animationDelay = `${(i * 4 + j) * 0.05}s`;

      boxesContainer.appendChild(box);
    }
  }
}

createBoxes();