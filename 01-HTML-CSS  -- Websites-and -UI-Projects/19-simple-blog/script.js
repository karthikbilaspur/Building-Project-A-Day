const posts=[
["Getting Started with CSS Grid","John Doe","2026-01-01","CSS"],
["JavaScript DOM Basics","Jane Doe","2026-01-15","JavaScript"],
["Flexbox vs Grid","John Doe","2026-02-02","CSS"],
["LocalStorage Explained","Priya Sharma","2026-02-20","JavaScript"],
["Responsive Design Tips","Jane Doe","2026-03-05","Design"],
["Building a Coin Game","V.Karthik","2026-03-18","JavaScript"]];
let category='All';const body=document.getElementById('posts-body'),msg=document.getElementById('message');
function render(){const q=document.getElementById('search').value.toLowerCase();
const list=posts.filter(p=>(category==='All'||p[3]===category)&&(p[0]+p[1]).toLowerCase().includes(q));
body.innerHTML=list.map(p=>`<tr><td><a href="#">${p[0]}</a></td><td>${p[1]}</td><td>${p[2]}</td><td>${p[3]}</td></tr>`).join('');
msg.textContent=list.length?`Showing ${list.length} posts.`:'No posts found.';}
const cats=['All',...new Set(posts.map(p=>p[3]))];
document.getElementById('categories').innerHTML=cats.map(c=>`<li><button type="button" data-cat="${c}">${c}</button></li>`).join('');
document.getElementById('categories').addEventListener('click',e=>{if(e.target.dataset.cat){category=e.target.dataset.cat;render();}});
document.getElementById('search').addEventListener('input',render);
document.getElementById('search-form').addEventListener('submit',e=>{e.preventDefault();render();});
render();
document.getElementById('year').textContent=new Date().getFullYear();
const u=encodeURIComponent(location.href),t=encodeURIComponent(document.title);
shareLink('share-facebook',`https://www.facebook.com/sharer/sharer.php?u=${u}`);
shareLink('share-x',`https://twitter.com/intent/tweet?url=${u}&text=${t}`);
shareLink('share-linkedin',`https://www.linkedin.com/sharing/share-offsite/?url=${u}`);
shareLink('share-whatsapp',`https://wa.me/?text=${t}%20${u}`);
function shareLink(id,href){document.getElementById(id).href=href;}
