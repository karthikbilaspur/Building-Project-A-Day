const menuButtons=document.querySelectorAll('.menu-button');
const dropdownToggles=document.querySelectorAll('.dropdown-toggle');

function closeDropdowns(except=null){
  dropdownToggles.forEach(t=>{
    const menu=t.closest('.dropdown')?.querySelector('.dropdown-menu');
    if(menu && menu!==except){menu.classList.remove('show');t.setAttribute('aria-expanded','false');}
  });
}
menuButtons.forEach(button=>{
  button.addEventListener('click',()=>{
    const target=document.getElementById(button.getAttribute('aria-controls'));
    if(!target)return;
    const willOpen=!target.classList.contains('show');
    // close others: only one collapse open at a time
    menuButtons.forEach(b=>{
      document.getElementById(b.getAttribute('aria-controls'))?.classList.remove('show');
      b.setAttribute('aria-expanded','false');
    });
    target.classList.toggle('show',willOpen);
    button.setAttribute('aria-expanded',String(willOpen));
  });
});
dropdownToggles.forEach(toggle=>{
  toggle.addEventListener('click',e=>{
    e.stopPropagation();
    const menu=toggle.closest('.dropdown')?.querySelector('.dropdown-menu');
    if(!menu)return;
    const willOpen=!menu.classList.contains('show');
    closeDropdowns(menu);
    menu.classList.toggle('show',willOpen);
    toggle.setAttribute('aria-expanded',String(willOpen));
  });
});
document.addEventListener('click',()=>closeDropdowns());
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeDropdowns();});