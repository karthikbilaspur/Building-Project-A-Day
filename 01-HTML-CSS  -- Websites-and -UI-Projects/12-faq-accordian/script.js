const faqs = document.querySelectorAll('.faq');
const questions = document.querySelectorAll('.faq-question');

function closeFaq(faq) {
  faq.classList.remove('active');
  faq
    .querySelector('.faq-question')
    .setAttribute('aria-expanded', 'false');
}

function openFaq(faq) {
  faq.classList.add('active');
  faq
    .querySelector('.faq-question')
    .setAttribute('aria-expanded', 'true');
}

questions.forEach((question) => {
  question.addEventListener('click', () => {
    const faq = question.closest('.faq');
    const wasActive = faq.classList.contains('active');

    // Close all, like expanding cards: one open at a time
    faqs.forEach(closeFaq);

    // Reopen only if it was closed before the click
    if (!wasActive) {
      openFaq(faq);
    }
  });
});

// Arrow keys move between questions when one is focused
document
  .getElementById('accordion')
  .addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') {
      return;
    }

    const currentIndex = [...questions].indexOf(document.activeElement);

    if (currentIndex === -1) {
      return;
    }

    event.preventDefault();

    const direction = event.key === 'ArrowDown' ? 1 : -1;
    const nextIndex =
      (currentIndex + direction + questions.length) %
      questions.length;

    questions[nextIndex].focus();
  });