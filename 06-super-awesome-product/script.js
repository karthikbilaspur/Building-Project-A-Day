const toggleButton=document.getElementById('toggle');
const mainNav=document.getElementById('main-nav');
const navMenu=document.getElementById('nav-menu');
let isNavOpen=false;
function setNav(open,{focusToggle=false}={}){
  isNavOpen=open;
  mainNav.classList.toggle('active',open);
  toggleButton.setAttribute('aria-expanded',String(open));
  toggleButton.setAttribute('aria-label',(open?'Close':'Open')+' product navigation menu');
  navMenu.inert=!open; // closed links unreachable by keyboard/AT, no tabindex juggling
  if(focusToggle)toggleButton.focus();
}
setNav(false);
toggleButton.addEventListener('click',()=>setNav(!isNavOpen));
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&isNavOpen)setNav(false,{focusToggle:true});
});
document.addEventListener('click',e=>{
  if(isNavOpen&&!mainNav.contains(e.target))setNav(false);
});
// Native anchor jump keeps URL hash + back button working; CSS handles smooth scroll.
navMenu.addEventListener('click',e=>{
  if(e.target.closest('a'))setNav(false);
});
document.getElementById('year').textContent=new Date().getFullYear();