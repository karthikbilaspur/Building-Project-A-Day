const projects = [
  'Hybrid Menu',
  'Super Awesome Product',
  'Background Slider',
  'Content Placeholder',
  'Dynamic Image Gallery',
  'Portfolio Website',
  'Simple Blog',
  'Responsive Dashboard',
  'Dynamic Journey',
  'Expanding Cards',
  'FAQ Accordion',
  'Customer Feedback',
  'HTML Form',
  'Hidden Search'
];

const search = document.getElementById('search');
const searchBtn = document.getElementById('search-btn');
const input = document.getElementById('search-input');
const results = document.getElementById('results');
const resultCount = document.getElementById('result-count');

function render(query = '') {
  const list = projects.filter((project) =>
    project.toLowerCase().includes(query.toLowerCase())
  );

  results.replaceChildren();

  if (list.length === 0) {
    const item = document.createElement('li');
    item.className = 'no-results';
    item.textContent = 'No projects found.';
    results.append(item);
  } else {
    list.forEach((project) => {
      const item = document.createElement('li');
      item.textContent = project;
      results.append(item);
    });
  }

  resultCount.textContent =
    `Showing ${list.length} of ${projects.length} projects`;
}

function openSearch() {
  search.classList.add('active');
  searchBtn.setAttribute('aria-expanded', 'true');
  searchBtn.setAttribute('aria-label', 'Close search');
  input.focus();
}

function closeSearch() {
  search.classList.remove('active');
  searchBtn.setAttribute('aria-expanded', 'false');
  searchBtn.setAttribute('aria-label', 'Open search');
  input.value = '';
  render();
}

searchBtn.addEventListener('click', () => {
  if (search.classList.contains('active')) {
    closeSearch();
  } else {
    openSearch();
  }
});

input.addEventListener('input', () => {
  render(input.value.trim());
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && search.classList.contains('active')) {
    closeSearch();
    searchBtn.focus();
  }

  // Press / anywhere to open search, like many real websites
  if (
    event.key === '/' &&
    !search.classList.contains('active') &&
    document.activeElement.tagName !== 'INPUT'
  ) {
    event.preventDefault();
    openSearch();
  }
});

// Click outside closes it, only when empty so typing is not lost
document.addEventListener('click', (event) => {
  if (
    search.classList.contains('active') &&
    !search.contains(event.target) &&
    !input.value.trim()
  ) {
    closeSearch();
  }
});

render();