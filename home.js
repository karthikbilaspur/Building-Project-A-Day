const grid=document.getElementById('grid'),search=document.getElementById('search'),
filters=document.getElementById('filters'),empty=document.getElementById('empty'),
resultCount=document.getElementById('result-count'),stats=document.getElementById('stats');
let activeCategory='All';
const projects=(window.PROJECTS||[]).map((p,i)=>{
  const parts=p.path.split('/'),folder=parts[parts.length-1];
  const category=parts[0].replace(/^\d+-\s*/,'').split('--')[0].trim().replace(/-/g,' ');
  const title=folder.replace(/^\d+-/,'').replace(/-/g,' ').replace(/\b\w/g,c=>c.toUpperCase());
  return{num:i+1,title,category,href:p.path+'/index.html',thumb:p.path+'/preview.jpg'};
});
const categories=['All',...new Set(projects.map(p=>p.category))];
stats.textContent=`${projects.length} Projects • ${categories.length-1} Categories`;
categories.forEach(cat=>{
  const b=document.createElement('button');
  b.className='filter-btn'+(cat==='All'?' active':'');b.textContent=cat;
  b.onclick=()=>{activeCategory=cat;document.querySelectorAll('.filter-btn').forEach(x=>x.classList.toggle('active',x===b));render();};
  filters.appendChild(b);
});
function render(){
  const q=search.value.trim().toLowerCase();
  const list=projects.filter(p=>(activeCategory==='All'||p.category===activeCategory)&&
    (p.title+' '+p.category+' '+p.num).toLowerCase().includes(q));
  grid.innerHTML=list.map(p=>`<a class="card" href="${encodeURI(p.href)}">
    <div class="card-thumb"><img src="${encodeURI(p.thumb)}" alt="${p.title}" loading="lazy" onerror="this.remove()"><span>${String(p.num).padStart(3,'0')}</span></div>
    <span class="card-num">${String(p.num).padStart(3,'0')} / ${projects.length}</span>
    <h2>${p.title}</h2><span class="card-cat">${p.category}</span><br>
    <span class="card-open">Open Project →</span></a>`).join('');
  resultCount.textContent=`Showing ${list.length} of ${projects.length} projects`;
  empty.hidden=list.length!==0;
}
search.addEventListener('input',render);render();