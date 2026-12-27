const toggle=document.getElementById('toggle-button');
function setDark(on){document.body.classList.toggle('dark-mode',on);toggle.textContent=on?'Toggle Light Mode':'Toggle Dark Mode';localStorage.setItem('darkMode',on);}
toggle.addEventListener('click',()=>setDark(!document.body.classList.contains('dark-mode')));
setDark(localStorage.getItem('darkMode')==='true');
document.getElementById('accordion-toggle').addEventListener('click',()=>document.getElementById('accordion-content').classList.toggle('hidden'));
document.getElementById('font-size-btn').addEventListener('click',()=>document.body.classList.toggle('large-font'));
document.getElementById('back-to-top').addEventListener('click',()=>window.scrollTo({top:0,behavior:'smooth'}));
document.getElementById('year').textContent=new Date().getFullYear();
const u=encodeURIComponent(location.href),t=encodeURIComponent(document.title);
shareLink('share-facebook',`https://www.facebook.com/sharer/sharer.php?u=${u}`);
shareLink('share-x',`https://twitter.com/intent/tweet?url=${u}&text=${t}`);
shareLink('share-linkedin',`https://www.linkedin.com/sharing/share-offsite/?url=${u}`);
shareLink('share-whatsapp',`https://wa.me/?text=${t}%20${u}`);
function shareLink(id,href){document.getElementById(id).href=href;}
