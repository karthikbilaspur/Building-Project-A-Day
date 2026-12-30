const products = [
  ['Headphones', 2999, 'Electronics'],
  ['Smart Watch', 4999, 'Electronics'],
  ['Shoes', 2499, 'Fashion'],
  ['T-Shirt', 799, 'Fashion'],
  ['Desk Lamp', 1299, 'Home'],
  ['Coffee Mug', 499, 'Home'],
  ['Speaker', 1999, 'Electronics'],
  ['Backpack', 1599, 'Fashion']
].map((p, i) => ({
  id: i + 1,
  name: p[0],
  price: p[1],
  cat: p[2],
  img: 'https://picsum.photos/id/' + (i + 10) + '/300/200'
}));

let cart = JSON.parse(localStorage.getItem('cart') || '[]');
const $ = id => document.getElementById(id);

function render() {
  let list = products.filter(p =>
    p.name.toLowerCase().includes($('search').value.toLowerCase()) &&
    ($('cat').value === 'All' || p.cat === $('cat').value)
  );

  if ($('sort').value === 'low') list.sort((a, b) => a.price - b.price);
  if ($('sort').value === 'high') list.sort((a, b) => b.price - a.price);

  $('grid').innerHTML = list.length
    ? list.map(p => `
        <div class="card" style="width:240px">
          <img src="${p.img}">
          <h3>${p.name}</h3>
          <p>₹${p.price}</p>
          <button onclick="add(${p.id})">Add to Cart</button>
        </div>
      `).join('')
    : 'No match';

  $('count').textContent = cart.reduce((a, c) => a + c.qty, 0);

  $('cart').innerHTML =
    cart.map(c => `
      <p>${c.name} x${c.qty} ₹${c.price * c.qty}
        <button onclick="rem(${c.id})">Remove</button>
      </p>
    `).join('') +
    `<b>Total ₹${cart.reduce((a, c) => a + c.price * c.qty, 0)}</b>`;
}

window.add = id => {
  let c = cart.find(x => x.id === id);
  c ? c.qty++ : cart.push({ ...products.find(x => x.id === id), qty: 1 });
  localStorage.setItem('cart', JSON.stringify(cart));
  render();
};

window.rem = id => {
  cart = cart.filter(c => c.id !== id);
  localStorage.setItem('cart', JSON.stringify(cart));
  render();
};

['search', 'cat', 'sort'].forEach(id => $(id).oninput = render);
$('cartBtn').onclick = () => $('cart').hidden = !$('cart').hidden;

render();