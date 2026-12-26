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
  { folder: '14-css-loaders', title: 'CSS Loaders' },
  { folder: '15-css-preloader', title: 'CSS Preloader' },
  { folder: '16-coin-collection', title: 'Coin Collection' },
  { folder: '17-image-gallery', title: 'Image Gallery' },
  { folder: '18-portfolio-website', title: 'Portfolio Website' },
  { folder: '19-simple-blog', title: 'Simple Blog' },
  { folder: '20-responsive-dashboard', title: 'Responsive Dashboard' },
  { folder: '21-custom-range', title: 'Custom Range' },
  { folder: '22-double-click-heart', title: 'Double Click Heart' },
  { folder: '23-dynamic-vertical-slider', title: 'Dynamic Vertical Slider' },
  { folder: '24-drag-and-drop', title: 'Drag and Drop' },
  { folder: '25-drawing-app', title: 'Drawing App' },
  { folder: '26-drink-water', title: 'Drink Water' },
  { folder: '27-dynamic-journey', title: 'Dynamic Journey' },
  { folder: '28-ecommerce-website', title: 'Ecommerce Website' },
  { folder: '29-event-keycodes', title: 'Event Keycodes' },
  { folder: '30-expanding-cards', title: 'Expanding Cards' },
  { folder: '31-faq-accordian', title: 'FAQ Accordion' },
  { folder: '32-feedback', title: 'Feedback' },
  { folder: '33-html-form', title: 'HTML Form' },
  { folder: '34-form-validation', title: 'Form Validation' },
  { folder: '35-form-wave', title: 'Form Wave' },
  { folder: '36-expense-tracker', title: 'Expense Tracker' },
  { folder: '37-gradient-generator', title: 'Gradient Generator' },
  { folder: '38-guess-the-number', title: 'Guess the Number' },
  { folder: '39-hidden-search', title: 'Hidden Search' },
  { folder: '40-hoverboard', title: 'Hoverboard' },
  { folder: '41-frame-photo-gallery', title: 'Frame Photo Gallery' },
  { folder: '42-incrementing-counter', title: 'Incrementing Counter' },
  { folder: '43-index', title: 'Index' },
  { folder: '44-insert-catch-match', title: 'Insert Catch Match' },
  { folder: '45-kinetic-loader', title: 'Kinetic Loader' },
  { folder: '46-ladyrith', title: 'Ladyrith' },
  { folder: '47-language-translator', title: 'Language Translator' },
  { folder: '48-memory-game', title: 'Memory Game' },
  { folder: '49-mobile-tab-navigation', title: 'Mobile Tab Navigation' },
  { folder: '50-movie-app', title: 'Movie App' },
  { folder: '51-calculator-vanilla', title: 'Calculator Vanilla' },
  { folder: '52-password-generator', title: 'Password Generator' },
  { folder: '53-quiz-app', title: 'Quiz App' },
  { folder: '54-react-app', title: 'React App' },
  { folder: '55-navigation-menu', title: 'Navigation Menu' },
  { folder: '56-newsfeed', title: 'NewsFeed' },
  { folder: '57-notesapp', title: 'Notes App' },
  { folder: '58-password-generator', title: 'Password Generator' },
  { folder: '59-pixel-battle', title: 'Pixel Battle' },
  { folder: '60-pokedex', title: 'Pokedex' },
  { folder: '61-pomodoro-timer', title: 'Pomodoro Timer' },
  { folder: '62-profile-page', title: 'Profile Page' },
  { folder: '63-progress-steps', title: 'Progress Steps' },
  { folder: '64-project-stater', title: 'Project Starter' },
  { folder: '65-quiz-app', title: 'Quiz App' },
  { folder: '66-random-webpage', title: 'Random Webpage' },
  { folder: '67-insect-game', title: 'Insect Game' },
  { folder: '68-rock-paper-scissors', title: 'Rock Paper Scissors' },
  { folder: '69-rotating-navigation-animation', title: 'Rotating Navigation Animation' },
  { folder: '70-scitenfic-calculator', title: 'Scientific Calculator' },
  { folder: '71-scroll-animations', title: 'Scroll Animations' },
  { folder: '72-simon-says', title: 'Simon Says' },
  { folder: '73-single-page', title: 'Single Page' },
  { folder: '74-snake', title: 'Snake' },
  { folder: '75-sound', title: 'Sound' },
  { folder: '76-split-landing-page', title: 'Split Landing Page' },
  { folder: '77-sticky-navigation-bar', title: 'Sticky Navigation Bar' },
  { folder: '78-tabbed-demo', title: 'Tabbed Content Demo' },
  { folder: '79-testimonial-box-switcher', title: 'Testimonial Box Switcher' },
  { folder: '80-theme-display', title: 'Theme Display' },
  { folder: '81-tic-tac-toe', title: 'Tic Tac Toe' },
  { folder: '82-timer', title: 'Timer' },
  { folder: '83-verification-page', title: 'Verification Page' },
  { folder: '84-websocket', title: 'WebSocket' },
  { folder: '85-websocket-chat', title: 'WebSocket Chat' },
  { folder: '86-web-workers', title: 'Web Workers' },
  { folder: '87-image-filter', title: 'Image Filter' },
  { folder: '88-websocket-crypto-ticker', title: 'WebSocket Crypto Ticker' },
  { folder: '89-websocket-live-cursors', title: 'WebSocket Live Cursors' },
  { folder: '90-worker-pool-advance', title: 'Worker Pool Advance' },
  { folder: '91-worker-pool', title: 'Worker Pool' },
  { folder: '92-boilerplate', title: 'Boilerplate' },
  { folder: '93-expanding-cards', title: 'Expanding Cards' },
  { folder: '94-progress-steps', title: 'Progress Steps' },
  { folder: '95-rotating-navigation', title: 'Rotating Navigation' },
  { folder: '96-search-bar', title: 'Search Bar' },
  { folder: '97-blurr-landing', title: 'Blur Landing' },
  { folder: '98-infinite-scrolling', title: 'Infinite Scrolling' },
  { folder: '99-product-landing-page', title: 'Product Landing Page' },
  { folder: '100-formwave', title: 'Form Wave' },
  { folder: '101-soundbound', title: 'SoundBound' },
  { folder: '102-calculator', title: 'Calculator' },
  { folder: '103-ecommerce-website', title: 'Ecommerce Website' },
  { folder: '104-todo-list', title: 'ToDo List' },
  { folder: '105-weather-app', title: 'Weather App' },
  { folder: '106-quiz-app', title: 'Quiz App' },
  { folder: '107-chatbot', title: 'ChatBot' },
  { folder: '108-blog-website', title: 'Blog Website' },
  { folder: '109-receipe-website', title: 'Recipe Website' },
  { folder: '110-crowd-funding', title: 'Crowd Funding' },
  { folder: '111-mood-journal', title: 'Mood Journal' },
  { folder: '112-tic-tac-toe-website', title: 'Tic Tac Toe Website' },
  { folder: '113-product-comparison', title: 'Product Comparison' },
  { folder: '114-ai-rock-paper-scissors', title: 'AI Rock Paper Scissors' },
  { folder: '115-ai-snake-game', title: 'AI Snake Game' },
  { folder: '116-ai-chess', title: 'AI Chess' },
  { folder: '117-sudoku-solver', title: 'Sudoku Solver' },
  { folder: '118-hangaman', title: 'Hangman' },
  { folder: '119-memory-match', title: 'Memory Match' },
  { folder: '120-space-invaders', title: 'Space Invaders' },
  { folder: '121-match-3-game', title: 'Match 3 Game' },
  { folder: '122-chinese-checkers', title: 'Chinese Checkers' },
  { folder: '123-tetris', title: 'Tetris' },
  { folder: '124-scientific-calculator', title: 'Scientific Calculator' },
  { folder: '125-weather-application', title: 'Weather Application' },
  { folder: '126-ecommerce-website', title: 'Ecommerce Website' },
  { folder: '127-enhanced-website-restuarant', title: 'Enhanced Website Restaurant' },
  { folder: '128-portfolio', title: 'Portfolio' },
  { folder: '129-demo-tours-and-travels', title: 'Demo Tours and Travels' },
  { folder: '130-【entity-nba¦canonical_name=NBA】-website-demo-with-dropdowns', title: '【entity-NBA¦canonical_name=NBA】 Website Demo with Dropdowns' },
  { folder: '131-responsive-navbar', title: 'Responsive Navbar' },
  { folder: '132-piano', title: 'Piano' },
  { folder: '133-photo-gallery', title: 'Photo Gallery' },
  { folder: '134-split-landing-page', title: 'Split Landing Page' },
];

(function () {
  const script = document.currentScript;
  const author = script?.dataset.author || 'KarthikCodingSolutions';

  // Resolve the current project from data-project ("126" or full folder),
  // falling back to the folder name in the URL.
  let current = script?.dataset.project || document.body?.dataset.project;

  if (!current) {
    const parts = location.pathname.split('/').filter(Boolean);
    if (/\.html?$/i.test(parts[parts.length - 1] || '')) parts.pop();
    current = decodeURIComponent(parts[parts.length - 1] || '');
  }

  const index = PROJECTS.findIndex(
    (project) =>
      project.folder === current || project.folder.startsWith(current + '-')
  );

  // --- Top Nav: Previous / All Projects / Next ---
  if (index === -1) {
    console.warn('[nav.js] Project not found:', current);
  } else if (!document.querySelector('.project-nav')) {
    const prev = PROJECTS[index - 1];
    const next = PROJECTS[index + 1];

    const nav = document.createElement('nav');
    nav.className = 'project-nav';
    nav.setAttribute('aria-label', 'Project navigation');
    nav.innerHTML = `
      ${prev
        ? `<a class="nav-btn" href="../${prev.folder}/index.html">← ${prev.title}</a>`
        : '<span class="nav-btn disabled">← Previous</span>'}
      <a class="nav-btn" href="../index.html">All Projects</a>
      ${next
        ? `<a class="nav-btn" href="../${next.folder}/index.html">${next.title} →</a>`
        : '<span class="nav-btn disabled">Next →</span>'}
    `;

    document.body.prepend(nav);
  }

  // --- Footer: copyright + sharing ---
  if (document.querySelector('.proj-footer')) return;

  const footer = document.createElement('footer');
  footer.className = 'proj-footer';
  footer.innerHTML = `
    <p class="proj-copyright"></p>
    <div class="proj-share-box">
      <span>Share:</span>
      <button type="button" class="proj-share-btn" data-share="native">Share</button>
      <a class="proj-share-btn" data-share="x" target="_blank" rel="noopener noreferrer">X</a>
      <a class="proj-share-btn" data-share="linkedin" target="_blank" rel="noopener noreferrer">LinkedIn</a>
      <a class="proj-share-btn" data-share="whatsapp" target="_blank" rel="noopener noreferrer">WhatsApp</a>
      <a class="proj-share-btn" data-share="facebook" target="_blank" rel="noopener noreferrer">Facebook</a>
      <button type="button" class="proj-share-btn" data-share="copy">Copy Link</button>
    </div>
  `;

  // textContent, not innerHTML, so the author name can never inject markup
  footer.querySelector('.proj-copyright').textContent =
    `© ${new Date().getFullYear()} ${author}. All rights reserved.`;

  document.body.appendChild(footer);
  document.body.classList.add('has-proj-footer');

  const shareTitle = document.title;
  const shareText = `Check out this project: ${shareTitle}`;
  const shareUrl = window.location.href;
  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedText = encodeURIComponent(shareText);

  const shareLinks = {
    x: `https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}`,
    linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
    whatsapp: `https://wa.me/?text=${encodedText}%20${encodedUrl}`,
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
  };

  async function copyLink(button, restoreText) {
    try {
      await navigator.clipboard.writeText(shareUrl);
      button.textContent = 'Copied!';
    } catch {
      button.textContent = 'Copy failed';
    }
    setTimeout(() => (button.textContent = restoreText), 2000);
  }

  footer.querySelectorAll('[data-share]').forEach((element) => {
    const type = element.dataset.share;
    if (shareLinks[type]) element.href = shareLinks[type];

    element.addEventListener('click', async () => {
      if (type === 'native') {
        if (navigator.share) {
          try {
            await navigator.share({
              title: shareTitle,
              text: shareText,
              url: shareUrl,
            });
          } catch {
            // User cancelled the share sheet; nothing to do.
          }
        } else {
          await copyLink(element, 'Share');
        }
      }

      if (type === 'copy') {
        await copyLink(element, 'Copy Link');
      }
    });
  });
})();