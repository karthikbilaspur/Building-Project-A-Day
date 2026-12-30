
let page=1,loading=false;const g=document.getElementById('gallery');
async function load(){if(loading||page>10)return;loading=true;document.getElementById('status').textContent='Loading...';
 await new Promise(r=>setTimeout(r,600));
 for(let i=0;i<12;i++){let id=(page-1)*12+i+1;let d=document.createElement('div');d.className='card';d.dataset.id=id;d.innerHTML=`<img loading="lazy" src="https://picsum.photos/id/${id}/300/200"><p>Photo ${id}</p>`;g.appendChild(d)}
 page++;loading=false;document.getElementById('status').textContent=page>10?"You've reached the end":''}
new IntersectionObserver(e=>{if(e[0].isIntersecting)load()}).observe(document.getElementById('sentinel'));
let deb;document.getElementById('search').oninput=e=>{clearTimeout(deb);deb=setTimeout(()=>{let q=e.target.value;[...g.children].forEach(c=>c.style.display=c.dataset.id.includes(q)?'':'none')},300)};
document.getElementById('top').onclick=()=>scrollTo({top:0,behavior:'smooth'});load();
