const posts = [
  ['Getting Started with CSS Grid', 'John Doe', '2026-01-01', 'CSS'],
  ['JavaScript DOM Basics', 'Jane Doe', '2026-01-15', 'JavaScript'],
  ['Flexbox vs Grid', 'John Doe', '2026-02-02', 'CSS'],
  ['LocalStorage Explained', 'Priya Sharma', '2026-02-20', 'JavaScript'],
  ['Responsive Design Tips', 'Jane Doe', '2026-03-05', 'Design'],
  ['Building a Coin Game', 'V.Karthik', '2026-03-18', 'JavaScript']
];

let category = 'All';

const postsBody = document.getElementById('posts-body');
const message = document.getElementById('message');
const searchInput = document.getElementById('search');
const searchForm = document.getElementById('search-form');
const categoriesEl = document.getElementById('categories');

function render() {
  const query = searchInput.value.toLowerCase();

  const list = posts.filter((post) => {
    const matchesCategory = category === 'All' || post[3] === category;
    const matchesSearch = (post[0] + post[1])
      .toLowerCase()
      .includes(query);

    return matchesCategory && matchesSearch;
  });

  postsBody.innerHTML = list
    .map(
      (post) => `
        <tr>
          <td><a href="#">${post[0]}</a></td>
          <td>${post[1]}</td>
          <td>${post[2]}</td>
          <td>${post[3]}</td>
        </tr>
      `
    )
    .join('');

  message.textContent = list.length
    ? `Showing ${list.length} posts.`
    : 'No posts found.';
}

const categories = ['All', ...new Set(posts.map((post) => post[3]))];

categoriesEl.innerHTML = categories
  .map(
    (cat) => `
      <li>
        <button type="button" data-cat="${cat}">${cat}</button>
      </li>
    `
  )
  .join('');

categoriesEl.addEventListener('click', (event) => {
  if (event.target.dataset.cat) {
    category = event.target.dataset.cat;
    render();
  }
});

searchInput.addEventListener('input', render);

searchForm.addEventListener('submit', (event) => {
  event.preventDefault();
  render();
});

render();