const C1='01-HTML-CSS  -- Websites-and -UI-Projects',C2='02-Javascript -- Javascript applications and utilites',
C3='03-API-Projects -- API and  data-driven Projects',C4='04-Games -- Browser games and puzzles',
C5='05-Tools-Utilities -- Interactive Tools',C6='06- AI-Projects -- AI Related Projects',
C7='07-Advance-Projects -- Advanced Browser Technologies',C8='08-Animations-Effects -- CSS and Javascript animations',
C9='09-React -- React Project';
const P=(c,n)=>({path:`${c}/${n}`});
const PROJECTS=[
P(C1,'01-hybrid-menu'),P(C1,'02-super-awesome-product'),P(C1,'03-background-slider'),P(C1,'04-content-placeholder'),P(C1,'05-aetherium-showcase'),P(C1,'06-image-gallery'),P(C1,'07-portfolio-website'),P(C1,'08-simple-blog'),P(C1,'09-responsive-dashboard'),P(C1,'10-dynamic-journey'),P(C1,'11-expanding-cards'),P(C1,'12-faq-accordian'),P(C1,'13-feedback'),P(C1,'14-html-form'),P(C1,'15-hidden-search'),P(C1,'16-frame-photo-gallery'),P(C1,'17-index'),P(C1,'18-mobile-tab-navigation'),P(C1,'19-navigation-menu'),P(C1,'20-profile-page'),P(C1,'21-random-webpage'),P(C1,'22-single-page'),P(C1,'23-split-landing-page'),P(C1,'24-sticky-navigation-bar'),P(C1,'25-tabbed-demo'),P(C1,'26-testimonial-box-switcher'),P(C1,'27-theme-display'),P(C1,'28-verification-page'),P(C1,'29-search-bar'),P(C1,'30-blurr-landing'),P(C1,'31-product-landing-page'),P(C1,'32-blog-website'),P(C1,'33-receipe-website'),P(C1,'34-crowd-funding'),P(C1,'35-product-comparison'),P(C1,'36-ecommerce-website'),P(C1,'37-enhanced-website-restuarant'),P(C1,'38-employer-profile'),P(C1,'39-demo-tours-and-travels'),P(C1,'40-nba-website-demo-with-dropdowns'),P(C1,'41-responsive-navbar'),P(C1,'42-photo-gallery'),
P(C2,'43-piano'),P(C2,'44-inspirational-quote-typer'),P(C2,'45-dynamic-background-color'),P(C2,'46-custom-range'),P(C2,'47-drag-and-drop'),P(C2,'48-drawing-app'),P(C2,'49-event-keycodes'),P(C2,'50-form-validation'),P(C2,'51-calculator-vanilla'),P(C2,'52-gradient-generator'),P(C2,'53-incrementing-counter'),P(C2,'54-animated-countdown'),P(C2,'55-countdown-timer'),P(C2,'56-language-translator'),P(C2,'57-notesapp'),P(C2,'58-drink-water'),P(C2,'59-password-generator'),P(C2,'60-pomodoro-timer'),P(C2,'61-project-stater'),P(C2,'62-scitenfic-calculator'),P(C2,'63-sound'),P(C2,'64-timer'),P(C2,'65-image-filter'),P(C2,'66-boilerplate'),P(C2,'67-Infinite-scrolling'),P(C2,'68-multi-step-form'),P(C2,'69-markdown-editor'),P(C2,'70-weather-dashboard'),P(C2,'71-recipe-finder'),P(C2,'72-habit-tracker'),P(C2,'73-product-filter-store'),
P(C3,'74-movie-app'),P(C3,'75-newsfeed'),P(C3,'76-pokedex'),P(C3,'77-weather-app'),P(C3,'78-weather-application'),
P(C4,'79-insect-catch-match'),P(C4,'80-memory-game'),P(C4,'81-snake'),P(C4,'82-coin-collection'),P(C4,'83-insect-game'),P(C4,'84-rock-paper-scissors'),P(C4,'85-simon-says'),P(C4,'86-tic-tac-toe-website'),P(C4,'87-hangman'),P(C4,'88-memory-match'),P(C4,'89-space-invaders'),P(C4,'90-match-3-game'),P(C4,'91-chinese-checkers'),P(C4,'92-tetris'),P(C4,'93-ladyrith'),P(C4,'94-guess-the-number'),P(C4,'95-quiz-app'),P(C4,'96-pixel-battle'),P(C4,'97-tic-tac-toe'),
P(C5,'98-chatbot'),P(C5,'99-chatbot-interface'),
P(C6,'100-ai-rock-paper-scissors'),P(C6,'101-ai-snake-game'),P(C6,'102-ai-chess'),
P(C7,'103-worker-pool-advance'),P(C7,'104-worker-pool'),P(C7,'105-websocket'),P(C7,'106-websocket-chat'),P(C7,'107-web-workers'),P(C7,'108-websocket-crypto-ticker'),P(C7,'109-websocket-live-cursors'),
P(C8,'110-dynamic-vertical-slider'),P(C8,'111-hoverboard'),P(C8,'112-kinetic-loader'),P(C8,'113-progress-steps'),P(C8,'114-rotating-navigation-animation'),P(C8,'115-scroll-animations'),P(C8,'116-rotating-navigation'),P(C8,'117-3d-boxes-background'),P(C8,'118-animated-example'),P(C8,'119-css-loaders'),P(C8,'120-css-preloader'),P(C8,'121-double-click-heart'),
P(C9,'122-react-app')
];
window.PROJECTS=PROJECTS;

(function(){
  const isHome=document.body?.dataset.page==='home';
  const rootPrefix=isHome?'':'../../';
  const titleOf=p=>p.path.split('/').pop().replace(/^\d+-/,'').replace(/-/g,' ').replace(/\b\w/g,c=>c.toUpperCase());
  const urlOf=p=>'../../'+encodeURI(p.path)+'/index.html';

  if(!document.querySelector('link[rel="icon"]')){
    const icon=document.createElement('link');
    icon.rel='icon';icon.type='image/svg+xml';icon.href=rootPrefix+'favicon.svg';
    document.head.appendChild(icon);
  }
  if(isHome)document.title='Building Project A Day | V.Karthik';

  if(!isHome){
    const here=decodeURIComponent(location.pathname);
    const i=PROJECTS.findIndex(p=>here.includes('/'+p.path.split('/').pop()+'/'));
    if(i!==-1){
      document.title=`${String(i+1).padStart(2,'0')} ${titleOf(PROJECTS[i])} | V.Karthik`;
      const prev=PROJECTS[i-1],next=PROJECTS[i+1];
      const nav=document.createElement('nav');nav.className='project-nav';
      nav.innerHTML=`
        <a class="pnav-btn pnav-home" href="../../index.html" title="Home (H)">⌂ Home</a>
        ${prev?`<a class="pnav-btn pnav-prev" href="${urlOf(prev)}">← ${titleOf(prev)}</a>`:`<span class="pnav-btn pnav-prev disabled">← Previous</span>`}
        <div class="pnav-current">${titleOf(PROJECTS[i])}<small>${i+1} / ${PROJECTS.length}</small></div>
        ${next?`<a class="pnav-btn pnav-next" href="${urlOf(next)}">${titleOf(next)} →</a>`:`<span class="pnav-btn pnav-next disabled">Next →</span>`}`;
      document.body.prepend(nav);
    }
  }

  if(!document.getElementById('site-footer')){
    const f=document.createElement('footer');f.id='site-footer';
    f.textContent=`© ${new Date().getFullYear()} V.Karthik. All Rights Reserved.`;
    document.body.appendChild(f);
  }

  if(!document.getElementById('back-to-top')){
    const b=document.createElement('button');
    b.id='back-to-top';b.textContent='↑';b.title='Back to top';
    b.onclick=()=>window.scrollTo({top:0,behavior:'smooth'});
    document.body.appendChild(b);
    addEventListener('scroll',()=>b.classList.toggle('show',scrollY>400),{passive:true});
  }

  document.addEventListener('keydown',e=>{
    const t=document.activeElement?.tagName;
    if(t==='INPUT'||t==='TEXTAREA'||t==='SELECT'||document.activeElement?.isContentEditable)return;
    if(e.ctrlKey||e.metaKey||e.altKey)return;
    if(e.key==='ArrowLeft')document.querySelector('.pnav-prev:not(.disabled)')?.click();
    else if(e.key==='ArrowRight')document.querySelector('.pnav-next:not(.disabled)')?.click();
    else if(e.key.toLowerCase()==='h'&&!isHome)location.href='../../index.html';
  });
})();