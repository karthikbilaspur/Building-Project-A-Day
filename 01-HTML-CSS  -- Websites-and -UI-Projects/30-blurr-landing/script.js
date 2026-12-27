const modal = document.getElementById('learn-modal');

// Learn More opens the features modal
document.querySelector('.learn-more-btn').addEventListener('click', () => {
    modal.style.display = 'block';
    console.log('Learn more button clicked!');
});

function closeModal() { modal.style.display = 'none'; }
document.querySelector('.close').addEventListener('click', closeModal);
window.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
});
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
});

// Notify-me form (demo - saves to localStorage)
document.getElementById('notify-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('notify-email').value.trim();
    localStorage.setItem('soko-notify-email', email);
    document.getElementById('notify-msg').textContent = `✅ You're on the list, ${email}!`;
    console.log(`Notify signup: ${email}`);
    e.target.reset();
});

// Social links
document.querySelectorAll('.social-links a').forEach(link => {
    link.addEventListener('click', () => {
        console.log(`Social link clicked: ${link.title}`);
    });
});