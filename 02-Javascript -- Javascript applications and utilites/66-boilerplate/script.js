// Explore Menu button - smooth scroll to menu
document.querySelector('.explore-menu-btn').addEventListener('click', () => {
    document.querySelector('#menu').scrollIntoView({ behavior: 'smooth' });
});

// Add to Cart buttons
document.querySelectorAll('.add-to-cart-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const item = btn.closest('.menu-item').querySelector('h3').textContent;
        alert(`${item} added to cart!`);
        console.log(`Added to cart: ${item}`);
    });
});

// Contact form
document.querySelector('#contact-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.querySelector('#contact-form input[type="text"]').value;
    const email = document.querySelector('#contact-form input[type="email"]').value;
    const message = document.querySelector('#contact-form textarea').value;
    console.log(`Contact form submitted with name: ${name}, email: ${email}, and message: ${message}`);
    alert('Message sent successfully!');
    e.target.reset();
});

// Reservation form
document.querySelector('#reservation-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const date = document.querySelector('#reservation-form input[type="date"]').value;
    const time = document.querySelector('#reservation-form input[type="time"]').value;
    const guests = document.querySelector('#reservation-form input[type="number"]').value;
    console.log(`Reservation made for ${date} at ${time} for ${guests} guests.`);
    alert(`Reservation confirmed for ${date} at ${time} for ${guests} guests.`);
    e.target.reset();
});

// Login form
document.querySelector('#login-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.querySelector('#login-form input[type="email"]').value;
    console.log(`Login attempted with email: ${email}`);
    alert('Login successful! (Demo)');
    e.target.reset();
});

// Toggle to Register form
document.querySelector('#register-btn').addEventListener('click', () => {
    document.querySelector('#login-form').style.display = 'none';
    document.querySelector('#register-form').style.display = 'flex';
});

// Toggle back to Login form
document.querySelector('#login-btn').addEventListener('click', () => {
    document.querySelector('#register-form').style.display = 'none';
    document.querySelector('#login-form').style.display = 'flex';
});

// Register form
document.querySelector('#register-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.querySelector('#register-form input[type="text"]').value;
    const email = document.querySelector('#register-form input[type="email"]').value;
    console.log(`Registration attempted with name: ${name}, email: ${email}`);
    alert('Registration successful! (Demo)');
    e.target.reset();
});