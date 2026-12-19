const projects=[
["06-super-awesome-product","Super Awesome Product","Product landing page"],
["07-background-slider","Background Slider","Image background slider"],
["08-button-ripple-effect","Button Ripple Effect","Material ripple on click"],
["09-chatbot-interface","Chatbot Interface","Chat UI"],
["10-content-placeholder","Content Placeholder","Skeleton loading cards"],
["11-countdown-timer","Dynamic Countdown Timer","Saved countdowns and notifications"],
["12-animated-example","Animated Example","CSS transition controls"],
["13-dynamic-background-color","Dynamic Background Color","Random color generator"],
["14-css-loaders","CSS Loaders","Eight pure CSS loaders"],
["15-enhanced-preloader","Enhanced Preloader","SVG gradient preloader"],
["16-coin-collector","Coin Collector","Keyboard coin game"],
["17-dynamic-image-gallery","Dynamic Image Gallery","Load more gallery with lightbox"]];
const grid=document.getElementById('project-grid'),toggle=document.getElementById('toggle-button'),msg=document.getElementById('message');
function render(q=''){const list=projects.filter(p=>(p[1]+p[2]).toLowerCase().includes(q.toLowerCase()));
grid.innerHTML=list.map(p=>`<article class="project-card"><img src="https://picsum.photos/seed/${p[0]}/600/300" alt="${p[1]}" loading="lazy">
<h3>${p[1]}</h3><p>${p[2]}</p><a href="../${p[0]}/index.html">Open Project</a></article>`).join('');
msg.textContent=list.length?`Showing ${list.length} projects.`:'No projects found.';}
function setView(list){grid.classList.toggle('list-view',list);toggle.textContent=list?'Toggle Grid':'Toggle List';localStorage.setItem('portfolio-view',list?'list':'grid');}
toggle.addEventListener('click',()=>setView(!grid.classList.contains('list-view')));
document.getElementById('search').addEventListener('input',e=>render(e.target.value));
document.getElementById('scroll-btn').addEventListener('click',()=>document.getElementById('projects').scrollIntoView({behavior:'smooth'}));
render();setView(localStorage.getItem('portfolio-view')==='list');
document.getElementById('year').textContent=new Date().getFullYear();
const u=encodeURIComponent(location.href),t=encodeURIComponent(document.title);
shareLink('share-facebook',`https://www.facebook.com/sharer/sharer.php?u=${u}`);
shareLink('share-x',`https://twitter.com/intent/tweet?url=${u}&text=${t}`);
shareLink('share-linkedin',`https://www.linkedin.com/sharing/share-offsite/?url=${u}`);
shareLink('share-whatsapp',`https://wa.me/?text=${t}%20${u}`);
function shareLink(id,href){document.getElementById(id).href=href;}
