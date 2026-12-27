const modal = document.getElementById('menu-item-modal');
let currentItem = null;

function setStep(step) {
    document.querySelectorAll('.progress-step').forEach((el, i) => {
        el.classList.toggle('done', i + 1 < step);
        el.classList.toggle('active', i + 1 === step);
    });
}

document.querySelector('.explore-menu-btn').addEventListener('click', () => {
    document.querySelector('#menu').scrollIntoView({ behavior: 'smooth' });
});

function addToCart(name, priceText) {
    const price = parseFloat(priceText.replace('$', ''));
    document.querySelector('.empty-cart')?.remove();

    const cartItem = document.createElement('div');
    cartItem.classList.add('cart-item');
    cartItem.dataset.price = price;
    cartItem.innerHTML = `
        <h3>${name}</h3>
        <span class="price">$${price.toFixed(2)}</span>
        <button class="remove-from-cart">Remove</button>
    `;
    document.querySelector('.cart-items').appendChild(cartItem);
    updateCartTotal();
    setStep(2);
}

function updateCartTotal() {
    const items = document.querySelectorAll('.cart-item');
    let total = 0;
    items.forEach(item => total += parseFloat(item.dataset.price));
    document.querySelector('.cart-total').textContent = `Total: $${total.toFixed(2)}`;
    document.getElementById('cart-count').textContent = `(${items.length})`;
    if (items.length === 0) {
        document.querySelector('.cart-items').innerHTML = '<p class="empty-cart">Your cart is empty.</p>';
        setStep(1);
    }
}

document.querySelectorAll('.menu-item').forEach((menuItem) => {
    const name = menuItem.querySelector('.card-header h3').textContent;
    const price = menuItem.querySelector('.card-header .price').textContent;
    const description = menuItem.querySelector('.card-content p').textContent;
    const ingredients = menuItem.dataset.ingredients || '';

    // Update fields individually - never innerHTML the whole modal
    menuItem.querySelector('.view-more').addEventListener('click', () => {
        currentItem = { name, price };
        document.getElementById('modal-title').textContent = name;
        document.getElementById('modal-description').textContent = description;
        document.getElementById('modal-ingredients').textContent = ingredients;
        document.getElementById('modal-price').textContent = `Price: ${price}`;
        modal.style.display = 'block';
    });

    menuItem.querySelector('.add-to-cart').addEventListener('click', () => addToCart(name, price));

    menuItem.querySelector('.favorite').addEventListener('click', (e) => {
        e.currentTarget.classList.toggle('favorited');
    });
});

document.querySelector('.add-to-cart-modal').addEventListener('click', () => {
    if (!currentItem) return;
    addToCart(currentItem.name, currentItem.price);
    modal.style.display = 'none';
});

document.querySelector('.close').addEventListener('click', () => modal.style.display = 'none');
window.addEventListener('click', (e) => {
    if (e.target === modal) modal.style.display = 'none';
});

// Event delegation - works for cart items added later
document.addEventListener('click', (event) => {
    if (event.target.classList.contains('remove-from-cart')) {
        event.target.closest('.cart-item').remove();
        updateCartTotal();
    }
});

document.querySelector('.checkout').addEventListener('click', () => {
    if (document.querySelectorAll('.cart-item').length === 0) {
        alert('Your cart is empty!');
        return;
    }
    setStep(3);
    document.querySelector('#progress-steps').scrollIntoView({ behavior: 'smooth' });
    setTimeout(() => {
        setStep(4);
        alert('Checkout successful! Order confirmed.');
        document.querySelector('.cart-items').innerHTML = '';
        updateCartTotal();
    }, 800);
});