const projects = [
  ['06-super-awesome-product', 'Super Awesome Product', 'Product landing page'],
  ['07-background-slider', 'Background Slider', 'Image background slider'],
  ['08-button-ripple-effect', 'Button Ripple Effect', 'Material ripple on click'],
  ['09-chatbot-interface', 'Chatbot Interface', 'Chat UI'],
  ['10-content-placeholder', 'Content Placeholder', 'Skeleton loading cards'],
  ['11-countdown-timer', 'Dynamic Countdown Timer', 'Saved countdowns and notifications'],
  ['12-animated-example', 'Animated Example', 'CSS transition controls'],
  ['13-dynamic-background-color', 'Dynamic Background Color', 'Random color generator'],
  ['14-css-loaders', 'CSS Loaders', 'Eight pure CSS loaders'],
  ['15-enhanced-preloader', 'Enhanced Preloader', 'SVG gradient preloader'],
  ['16-coin-collector', 'Coin Collector', 'Keyboard coin game'],
  ['17-dynamic-image-gallery', 'Dynamic Image Gallery', 'Load more gallery with lightbox']
];

const grid = document.getElementById('project-grid');
const toggle = document.getElementById('toggle-button');
const msg = document.getElementById('message');
const searchInput = document.getElementById('search');
const scrollBtn = document.getElementById('scroll-btn');
const yearEl = document.getElementById('year');

function render(query = '') {
  const list = projects.filter((project) =>
    (project[1] + project[2]).toLowerCase().includes(query.toLowerCase())
  );

  grid.innerHTML = list
    .map(
      (project) => `
        <article class="project-card">
          <img
            src="https://picsum.photos/seed/${project[0]}/600/300"
            alt="${project[1]}"
            loading="lazy"
          >
          <h3>${project[1]}</h3>
          <p>${project[2]}</p>
          <a href="../${project[0]}/index.html">Open Project</a>
        </article>
      `
    )
    .join('');

  msg.textContent = list.length
    ? `Showing ${list.length} projects.`
    : 'No projects found.';
}

function setView(isList) {
  grid.classList.toggle('list-view', isList);
  toggle.textContent = isList ? 'Toggle Grid' : 'Toggle List';
  localStorage.setItem('portfolio-view', isList ? 'list' : 'grid');
}

toggle.addEventListener('click', () => {
  setView(!grid.classList.contains('list-view'));
});

searchInput.addEventListener('input', (event) => {
  render(event.target.value);
});

scrollBtn.addEventListener('click', () => {
  document
    .getElementById('projects')
    .scrollIntoView({ behavior: 'smooth' });
});

render();
setView(localStorage.getItem('portfolio-view') === 'list');

if (yearEl) {
  yearEl.textContent = new Date().getFullYear();
}