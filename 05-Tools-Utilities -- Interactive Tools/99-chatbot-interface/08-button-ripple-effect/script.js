const buttons = document.querySelectorAll('.ripple');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

buttons.forEach((button) => {
  button.addEventListener('click', (e) => {
    if (reduceMotion.matches) return;

    const rect = button.getBoundingClientRect();

    // e.detail === 0 means keyboard (Enter/Space): clientX/Y are 0,
    // so ripple from the center instead of the top-left corner
    const xInside = e.detail === 0 ? rect.width / 2 : e.clientX - rect.left;
    const yInside = e.detail === 0 ? rect.height / 2 : e.clientY - rect.top;

    const circle = document.createElement('span');
    circle.className = 'circle';
    circle.setAttribute('aria-hidden', 'true');

    // Size it to actually cover the button, even from a corner click
    const diameter = Math.max(rect.width, rect.height) * 2;
    circle.style.width = `${diameter}px`;
    circle.style.height = `${diameter}px`;
    circle.style.left = `${xInside}px`;
    circle.style.top = `${yInside}px`;

    button.appendChild(circle);
    circle.addEventListener('animationend', () => circle.remove(), { once: true });
  });
});