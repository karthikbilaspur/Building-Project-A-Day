const C1 = '01-HTML-CSS  -- Websites-and -UI-Projects';
const C2 = '02-Javascript -- Javascript applications and utilites';
const C3 = '03-API-Projects -- API and  data-driven Projects';
const C4 = '04-Games -- Browser games and puzzles';
const C5 = '05-Tools-Utilities -- Interactive Tools';
const C6 = '06- AI-Projects -- AI Related Projects';
const C7 = '07-Advance-Projects -- Advanced Browser Technologies';
const C8 = '08-Animations-Effects -- CSS and Javascript animations';
const C9 = '09-React -- React Project';

// Project path helper
const P = (category, name) => ({
    path: `${category}/${name}`
});

// ==================================================
// PROJECT COLLECTION
// ==================================================

const PROJECTS = [

    // 01. HTML & CSS — Websites and UI Projects
    P(C1, '01-hybrid-menu'),
    P(C1, '02-super-awesome-product'),
    P(C1, '03-background-slider'),
    P(C1, '04-content-placeholder'),
    P(C1, '05-aetherium-showcase'),
    P(C1, '06-image-gallery'),
    P(C1, '07-portfolio-website'),
    P(C1, '08-simple-blog'),
    P(C1, '09-responsive-dashboard'),
    P(C1, '10-dynamic-journey'),
    P(C1, '11-expanding-cards'),
    P(C1, '12-faq-accordian'),
    P(C1, '13-feedback'),
    P(C1, '14-html-form'),
    P(C1, '15-hidden-search'),
    P(C1, '16-frame-photo-gallery'),
    P(C1, '17-index'),
    P(C1, '18-mobile-tab-navigation'),
    P(C1, '19-navigation-menu'),
    P(C1, '20-profile-page'),
    P(C1, '21-random-webpage'),
    P(C1, '22-single-page'),
    P(C1, '23-split-landing-page'),
    P(C1, '24-sticky-navigation-bar'),
    P(C1, '25-tabbed-demo'),
    P(C1, '26-testimonial-box-switcher'),
    P(C1, '27-theme-display'),
    P(C1, '28-verification-page'),
    P(C1, '29-search-bar'),
    P(C1, '30-blurr-landing'),
    P(C1, '31-product-landing-page'),
    P(C1, '32-blog-website'),
    P(C1, '33-receipe-website'),
    P(C1, '34-crowd-funding'),
    P(C1, '35-product-comparison'),
    P(C1, '36-ecommerce-website'),
    P(C1, '37-enhanced-website-restuarant'),
    P(C1, '38-employer-profile'),
    P(C1, '39-demo-tours-and-travels'),
    P(C1, '40-nba-website-demo-with-dropdowns'),
    P(C1, '41-responsive-navbar'),
    P(C1, '42-photo-gallery'),

    // 02. JavaScript — Applications and Utilities
    P(C2, '43-piano'),
    P(C2, '44-inspirational-quote-typer'),
    P(C2, '45-dynamic-background-color'),
    P(C2, '46-custom-range'),
    P(C2, '47-drag-and-drop'),
    P(C2, '48-drawing-app'),
    P(C2, '49-event-keycodes'),
    P(C2, '50-form-validation'),
    P(C2, '51-calculator-vanilla'),
    P(C2, '52-gradient-generator'),
    P(C2, '53-incrementing-counter'),
    P(C2, '54-animated-countdown'),
    P(C2, '55-countdown-timer'),
    P(C2, '56-language-translator'),
    P(C2, '57-notes-app'),
    P(C2, '58-drink-water'),
    P(C2, '59-password-generator'),
    P(C2, '60-pomodoro-timer'),
    P(C2, '61-project-starter'),
    P(C2, '62-expression-calculator'),
    P(C2, '63-audio-visualizer'),
    P(C2, '64-typing-speed-test'),
    P(C2, '65-image-filter-editor'),
    P(C2, '66-expense-tracker'),
    P(C2, '67-infinite-scroll-gallery'),
    P(C2, '68-multi-step-form'),
    P(C2, '69-markdown-editor'),
    P(C2, '70-weather-dashboard'),
    P(C2, '71-recipe-finder'),
    P(C2, '72-habit-tracker'),
    P(C2, '73-product-filter-store'),

    // 03. API Projects — API and Data-Driven Projects
    P(C3, '74-movie-app'),
    P(C3, '75-news-website'),
    P(C3, '76-currency-converter'),
    P(C3, '77-multi-utility'),
    P(C3, '78-solar-system-explorer'),

    // 04. Games — Browser Games and Puzzles
    P(C4, '79-insect-catch-match'),
    P(C4, '80-memory-game'),
    P(C4, '81-snake-game'),
    P(C4, '82-coin-collection'),
    P(C4, '83-rock-paper-scissors'),
    P(C4, '84-stacking-game'),
    P(C4, '85-simon-says'),
    P(C4, '86-tic-tac-toe'),
    P(C4, '87-hangman'),
    P(C4, '88-minesweeper'),
    P(C4, '89-space-invaders'),
    P(C4, '90-match-3-game'),
    P(C4, '91-checkers'),
    P(C4, '92-tetris'),
    P(C4, '93-maze-labyrinth'),
    P(C4, '94-guess-the-number'),
    P(C4, '95-quiz-game'),
    P(C4, '96-breakout-brick-breaker'),
    P(C4, '97-pong-game'),
    

    // 05. Tools & Utilities — Interactive Tools
    P(C5, '98-chatbot'),
    P(C5, '99-chatbot-interface'),

    // 06. AI Projects — AI-Related Projects
    P(C6, '100-ai-rock-paper-scissors'),
    P(C6, '101-ai-snake-game'),
    P(C6, '102-ai-chess'),

    // 07. Advanced Projects — Advanced Browser Technologies
    P(C7, '103-worker-pool-advance'),
    P(C7, '104-worker-pool'),
    P(C7, '105-websocket'),
    P(C7, '106-websocket-chat'),
    P(C7, '107-web-workers'),
    P(C7, '108-websocket-crypto-ticker'),
    P(C7, '109-websocket-live-cursors'),

    // 08. Animations & Effects — CSS and JavaScript Animations
    P(C8, '110-dynamic-vertical-slider'),
    P(C8, '111-hoverboard'),
    P(C8, '112-kinetic-loader'),
    P(C8, '113-progress-steps'),
    P(C8, '114-rotating-navigation-animation'),
    P(C8, '115-scroll-animations'),
    P(C8, '116-rotating-navigation'),
    P(C8, '117-3d-boxes-background'),
    P(C8, '118-animated-example'),
    P(C8, '119-css-loaders'),
    P(C8, '120-css-preloader'),
    P(C8, '121-double-click-heart'),

    // 09. React Projects
    P(C9, '122-react-app')
];

// Make project collection globally accessible
window.PROJECTS = PROJECTS;

// ==================================================
// GLOBAL NAVIGATION & UI
// ==================================================

(function () {

    // --------------------------------------------------
    // Configuration
    // --------------------------------------------------

    const isHome = document.body?.dataset.page === 'home';
    const rootPrefix = isHome ? '' : '../../';

    const titleOf = project =>
        project.path
            .split('/')
            .pop()
            .replace(/^\d+-/, '')
            .replace(/-/g, ' ')
            .replace(/\b\w/g, char => char.toUpperCase());

    const urlOf = project =>
        '../../' + encodeURI(project.path) + '/index.html';

    // --------------------------------------------------
    // Favicon
    // --------------------------------------------------

    if (!document.querySelector('link[rel="icon"]')) {

        const icon = document.createElement('link');

        icon.rel = 'icon';
        icon.type = 'image/svg+xml';
        icon.href = rootPrefix + 'favicon.svg';

        document.head.appendChild(icon);
    }

    // --------------------------------------------------
    // Home Page Title
    // --------------------------------------------------

    if (isHome) {
        document.title = 'Building Project A Day | V.Karthik';
    }

    // --------------------------------------------------
    // Project Navigation
    // --------------------------------------------------

    if (!isHome) {

        const here = decodeURIComponent(location.pathname);

        const i = PROJECTS.findIndex(project =>
            here.includes('/' + project.path.split('/').pop() + '/')
        );

        if (i !== -1) {

            document.title =
                `${String(i + 1).padStart(2, '0')} ${titleOf(PROJECTS[i])} | V.Karthik`;

            const prev = PROJECTS[i - 1];
            const next = PROJECTS[i + 1];

            const nav = document.createElement('nav');

            nav.className = 'project-nav';

            nav.innerHTML = `
                <a class="pnav-btn pnav-home"
                   href="../../index.html"
                   title="Home (H)">
                    ⌂ Home
                </a>

                ${prev
                    ? `<a class="pnav-btn pnav-prev"
                          href="${urlOf(prev)}">
                          ← ${titleOf(prev)}
                       </a>`
                    : `<span class="pnav-btn pnav-prev disabled">
                          ← Previous
                       </span>`
                }

                <div class="pnav-current">
                    ${titleOf(PROJECTS[i])}
                    <small>${i + 1} / ${PROJECTS.length}</small>
                </div>

                ${next
                    ? `<a class="pnav-btn pnav-next"
                          href="${urlOf(next)}">
                          ${titleOf(next)} →
                       </a>`
                    : `<span class="pnav-btn pnav-next disabled">
                          Next →
                       </span>`
                }
            `;

            document.body.prepend(nav);
        }
    }

    // --------------------------------------------------
    // Global Footer
    // --------------------------------------------------

    if (!document.getElementById('site-footer')) {

        const footer = document.createElement('footer');

        footer.id = 'site-footer';

        footer.textContent =
            `© ${new Date().getFullYear()} V.Karthik. All Rights Reserved.`;

        document.body.appendChild(footer);
    }

    // --------------------------------------------------
    // Back to Top Button
    // --------------------------------------------------

    if (!document.getElementById('back-to-top')) {

        const button = document.createElement('button');

        button.id = 'back-to-top';
        button.textContent = '↑';
        button.title = 'Back to top';

        button.onclick = () => {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        };

        document.body.appendChild(button);

        addEventListener('scroll', () => {
            button.classList.toggle('show', scrollY > 400);
        }, {
            passive: true
        });
    }

    // --------------------------------------------------
    // Keyboard Shortcuts
    // --------------------------------------------------

    document.addEventListener('keydown', event => {

        const activeTag = document.activeElement?.tagName;

        // Ignore shortcuts while typing
        if (
            activeTag === 'INPUT' ||
            activeTag === 'TEXTAREA' ||
            activeTag === 'SELECT' ||
            document.activeElement?.isContentEditable
        ) {
            return;
        }

        // Ignore browser/system shortcuts
        if (event.ctrlKey || event.metaKey || event.altKey) {
            return;
        }

        // Previous project
        if (event.key === 'ArrowLeft') {
            document.querySelector('.pnav-prev:not(.disabled)')?.click();
        }

        // Next project
        else if (event.key === 'ArrowRight') {
            document.querySelector('.pnav-next:not(.disabled)')?.click();
        }

        // Home page
        else if (event.key.toLowerCase() === 'h' && !isHome) {
            location.href = '../../index.html';
        }

    });

})();