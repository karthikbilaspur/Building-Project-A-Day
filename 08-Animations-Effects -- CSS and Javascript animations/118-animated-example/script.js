const animateButton = document.getElementById('animate-button');
const resetButton = document.getElementById('reset-button');
const animationBox = document.querySelector('.animation-box');
const durationInput = document.getElementById('duration');
const durationValue = document.getElementById('duration-value');
const delayInput = document.getElementById('delay');
const delayValue = document.getElementById('delay-value');
const message = document.getElementById('animation-message');
document.getElementById('year').textContent = new Date().getFullYear();

function updateTransition() {
  animationBox.style.transitionDuration = durationInput.value + 's';
  animationBox.style.transitionDelay = delayInput.value + 's';
  durationValue.textContent = durationInput.value + 's';
  delayValue.textContent = delayInput.value + 's';
}
animateButton.addEventListener('click', () => {
  updateTransition();
  const isOn = animationBox.classList.toggle('animate');
  animateButton.textContent = isOn ? 'Reverse' : 'Animate';
  message.textContent = isOn ? 'Animation started.' : 'Animation reversed.';
});
resetButton.addEventListener('click', () => {
  animationBox.classList.remove('animate');
  durationInput.value = 1; delayInput.value = 0;
  animateButton.textContent = 'Animate';
  message.textContent = 'Reset to defaults.';
  updateTransition();
});
durationInput.addEventListener('input', updateTransition);
delayInput.addEventListener('input', updateTransition);
updateTransition();

// Share links
const url = encodeURIComponent(location.href);
const text = encodeURIComponent(document.title);
document.getElementById('share-facebook').href = `https://www.facebook.com/sharer/sharer.php?u=${url}`;
document.getElementById('share-x').href = `https://twitter.com/intent/tweet?url=${url}&text=${text}`;
document.getElementById('share-linkedin').href = `https://www.linkedin.com/sharing/share-offsite/?url=${url}`;
document.getElementById('share-whatsapp').href = `https://wa.me/?text=${text}%20${url}`;
