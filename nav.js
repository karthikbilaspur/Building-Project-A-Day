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
];

(function buildNav() {
  const current = document.currentScript.dataset.project;
  const i = PROJECTS.findIndex(x => x.folder === current);
  if (i === -1) return;

  const prev = PROJECTS[i - 1];
  const next = PROJECTS[i + 1];

  const nav = document.createElement('nav');
  nav.className = 'project-nav';
  nav.setAttribute('aria-label', 'Project navigation');
  nav.innerHTML = `
    ${prev
      ? `<a class="nav-btn" href="../${prev.folder}/index.html" title="${prev.title}">← Previous</a>`
      : '<span class="nav-btn disabled" aria-disabled="true">← Previous</span>'}
    <a class="nav-btn nav-home" href="../index.html">All Projects</a>
    ${next
      ? `<a class="nav-btn" href="../${next.folder}/index.html" title="${next.title}">Next →</a>`
      : '<span class="nav-btn disabled" aria-disabled="true">Next →</span>'}`;

  document.body.prepend(nav);
})();