const PROJECTS = [
  { folder: '01-3d-boxes-background', title: '3D Boxes Background' },
  { folder: '02-hybrid-menu', title: 'Hybrid Menu' },
  { folder: '03-aetherium-showcase', title: 'Aetherium Showcase' },
  { folder: '04-animated-countdown', title: 'Animated Countdown' },
  { folder: '05-inspirational-quote-typer', title: 'Inspirational Quote Typer' },
  { folder: '06-super-awesome-product', title: 'Super Awesome Product' },
  { folder: '07-background-slider', title: 'Background Slider' },
  { folder: '08-button-ripple-effect', title: 'Button Ripple Effect' },
  { folder: '09-chatbot-interface', title: 'Chatbot Interface' },
  { folder: '10-content-placeholder', title: 'Content Placeholder' },
  { folder: '11-countdown-timer', title: 'Countdown Timer' },
  { folder: '12-animated-example', title: 'Animated Example' },
  { folder: '13-dynamic-background-color', title: 'Dynamic Background Color' },
  { folder: '14-css-loaders', title: 'Css Loaders' },
  { folder: '15-css-preloader', title: 'Css Preloader' },
  { folder: '16-coin-collection', title: 'Coin Collection' },
  { folder: '17-image-gallery', title: 'Image Gallery' },
  { folder: '18-portfolio-website', title: 'Portfolio Website' },
  { folder: '19-simple-blog', title: 'Simple Blog' },
  { folder: '20-responsive-dashboard', title: 'Responsive Dashboard' },
  { folder: '21-custom-range', title: 'Custom Range' },
  { folder: '22-double-click-heart', title: 'Double Click Heart' },
  { folder: '23-dynamic-vertical-slider', title: 'Dynamic Vertical Slider' },
  { folder: '24-drag-and-drop', title: 'Drag And Drop' },
  { folder: '25-drawing-app', title: 'Drawing App' },
];

(function () {
  // 1. script data-project, 2. body data-project, 3. folder from URL
  let current =
    document.currentScript?.dataset.project ||
    document.body?.dataset.project;

  if (!current) {
    const parts = location.pathname.split('/').filter(Boolean);
    current = decodeURIComponent(parts[parts.length - 2] || '');
  }

  const i = PROJECTS.findIndex(p => p.folder === current);
  if (i === -1) {
    console.warn('[nav.js] Not found:', current);
    return;
  }

  const prev = PROJECTS[i - 1];
  const next = PROJECTS[i + 1];

  const nav = document.createElement('nav');
  nav.className = 'project-nav';
  nav.innerHTML = `
    ${prev ? `<a class="nav-btn" href="../${prev.folder}/index.html">← ${prev.title}</a>` : '<span class="nav-btn disabled">← Previous</span>'}
    <a class="nav-btn" href="../index.html">All Projects</a>
    ${next ? `<a class="nav-btn" href="../${next.folder}/index.html">${next.title} →</a>` : '<span class="nav-btn disabled">Next →</span>'}
  `;

  document.body.prepend(nav);
})();