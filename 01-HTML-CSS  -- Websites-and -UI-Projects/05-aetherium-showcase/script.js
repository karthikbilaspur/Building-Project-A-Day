
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
document.getElementById('current-year').textContent = new Date().getFullYear();

/* Typing */
const messages=['Unveiling the Future of Interaction.','Experience the Unseen, Touch the Untouchable.','Innovation Reimagined. Redefining Possibilities.','Your Next-Gen Journey Starts Here.'];
const typeEl=document.getElementById('auto-text-effect');
if(!reducedMotion){
  let mi=0,ci=messages[0].length,deleting=true;
  (function type(){
    const msg=messages[mi];
    ci+=deleting?-1:1;
    typeEl.textContent=msg.slice(0,ci);
    let speed=deleting?40:85;
    if(!deleting&&ci===msg.length){speed=2000;deleting=true;}
    else if(deleting&&ci===0){deleting=false;mi=(mi+1)%messages.length;speed=450;}
    setTimeout(type,speed);
  })();
}

/* Countdown: fixed launch date, not +14 days from every refresh */
const target=new Date('2027-02-01T00:00:00');
const cdEl=document.getElementById('animated-countdown');
const units={};
['Days','Hours','Minutes','Seconds'].forEach(label=>{
  const d=document.createElement('div');d.className='countdown-unit';
  d.innerHTML=`<div class="countdown-value"><span class="current-value">00</span><span class="next-value">00</span></div><div class="countdown-label">${label}</div>`;
  cdEl.appendChild(d);units[label.toLowerCase()]=d;
});
function setUnit(name,val){
  const u=units[name],cur=u.querySelector('.current-value'),nxt=u.querySelector('.next-value'),box=u.querySelector('.countdown-value');
  const f=String(val).padStart(2,'0');
  if(cur.textContent===f)return;
  nxt.textContent=f;box.classList.add('flip');
  setTimeout(()=>{cur.textContent=f;box.classList.remove('flip');},460);
}
function tick(){
  const diff=target-Date.now();
  if(diff<=0){cdEl.innerHTML='<span class="countdown-complete-message">Launch Initiated! Access Granted.</span>';clearInterval(timer);return;}
  setUnit('days',Math.floor(diff/864e5));
  setUnit('hours',Math.floor(diff/36e5)%24);
  setUnit('minutes',Math.floor(diff/6e4)%60);
  setUnit('seconds',Math.floor(diff/1e3)%60);
}
const timer=setInterval(tick,1000);tick();

/* Three.js: procedural device, no external .gltf needed */
const container=document.getElementById('three-d-box');
const scene=new THREE.Scene();
const camera=new THREE.PerspectiveCamera(50,1,0.1,100);camera.position.set(0,0.6,4.2);
const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));
renderer.toneMapping=THREE.ACESFilmicToneMapping;
container.appendChild(renderer.domElement);
const composer=new EffectComposer(renderer);
composer.addPass(new RenderPass(scene,camera));
const bloom=new UnrealBloomPass(new THREE.Vector2(1,1),0.75,0.5,0.2);
composer.addPass(bloom);composer.addPass(new OutputPass());
const pmrem=new THREE.PMREMGenerator(renderer);
scene.environment=pmrem.fromScene(new RoomEnvironment(),0.04).texture;
scene.add(new THREE.AmbientLight(0xffffff,0.6));
const key=new THREE.DirectionalLight(0xffffff,1.4);key.position.set(4,6,5);scene.add(key);

const device=new THREE.Group();
const body=new THREE.Mesh(
  new THREE.BoxGeometry(1.25,1.25,1.25),
  new THREE.MeshStandardMaterial({color:0x1a1a2e,metalness:0.85,roughness:0.25})
);
device.add(body);
const core=new THREE.Mesh(
  new THREE.IcosahedronGeometry(0.42,1),
  new THREE.MeshStandardMaterial({color:0x062a2a,emissive:0x00ffff,emissiveIntensity:2.2,metalness:0.2,roughness:0.2})
);
device.add(core);
[0xe94560,0x00ffff].forEach((color,i)=>{
  const ring=new THREE.Mesh(
    new THREE.TorusGeometry(1.05+i*0.22,0.025,16,120),
    new THREE.MeshStandardMaterial({color:0x111111,emissive:color,emissiveIntensity:1.6})
  );
  ring.rotation.x=Math.PI/2.4+i*0.7;ring.rotation.y=i*0.8;device.add(ring);
});
scene.add(device);

const controls=new OrbitControls(camera,renderer.domElement);
controls.enableDamping=true;controls.enablePan=false;controls.minDistance=2.4;controls.maxDistance=6;

function resize(){
  const w=container.clientWidth||300,h=container.clientHeight||400;
  camera.aspect=w/h;camera.updateProjectionMatrix();
  renderer.setSize(w,h);composer.setSize(w,h);
}
new ResizeObserver(resize).observe(container);resize();

let visible=true;
new IntersectionObserver(e=>visible=e[0].isIntersecting).observe(container);
(function animate(){
  requestAnimationFrame(animate);
  if(!visible||document.hidden)return;
  if(!reducedMotion){device.rotation.y+=0.006;core.rotation.x+=0.01;core.rotation.y+=0.013;}
  controls.update();composer.render();
})();

/* Dropdown */
const options=[
 {label:'Standard Edition (Pre-order)',value:'standard'},
 {label:'Deluxe Edition (Limited)',value:'deluxe'},
 {label:'Collector\'s Edition (Exclusive)',value:'collector'},
 {label:'Developer Kit (Coming Soon)',value:'dev-kit'},
];
const toggle=document.getElementById('dropdown-toggle'),list=document.getElementById('dropdown-list'),
      selectedText=document.getElementById('selected-option-text'),wrap=document.getElementById('dropdown-menu-container');
let selected=null,open=false,focused=-1;
options.forEach((opt,i)=>{
  const li=document.createElement('li');
  li.className='dropdown-item';li.textContent=opt.label;li.tabIndex=-1;
  li.setAttribute('role','option');li.setAttribute('aria-selected','false');li.dataset.index=i;
  li.addEventListener('click',()=>select(opt));
  li.addEventListener('mouseenter',()=>setFocus(i));
  list.appendChild(li);
});
function setFocus(i){
  focused=i;
  [...list.children].forEach((el,j)=>el.classList.toggle('focused',j===i));
  list.children[i]?.focus();
}
function setOpen(v){
  open=v;list.hidden=!v;toggle.classList.toggle('active',v);toggle.setAttribute('aria-expanded',String(v));
  if(v)setFocus(Math.max(0,options.findIndex(o=>o.value===selected)));
  else toggle.focus();
}
function select(opt){
  selected=opt.value;selectedText.textContent=opt.label;selectedText.dataset.text=opt.label;
  [...list.children].forEach((el,j)=>{el.classList.toggle('selected',options[j].value===selected);el.setAttribute('aria-selected',String(options[j].value===selected));});
  selectedText.classList.add('glitch-effect');setTimeout(()=>selectedText.classList.remove('glitch-effect'),600);
  setOpen(false);
}
toggle.addEventListener('click',e=>{e.stopPropagation();setOpen(!open);});
document.addEventListener('click',e=>{if(open&&!wrap.contains(e.target))setOpen(false);});
wrap.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&open){setOpen(false);}
  else if(e.key==='ArrowDown'||e.key==='ArrowUp'){
    e.preventDefault();
    if(!open){setOpen(true);return;}
    setFocus((focused+(e.key==='ArrowDown'?1:-1)+options.length)%options.length);
  }else if(e.key==='Enter'&&open&&focused>=0&&document.activeElement!==toggle){
    e.preventDefault();select(options[focused]);
  }
});
document.getElementById('cta-button').addEventListener('click',()=>{
  const msg=document.getElementById('cta-message');
  msg.textContent=selected?`Pre-order noted: ${options.find(o=>o.value===selected).label}.`:'Please choose an edition first.';
  if(!selected)setOpen(true);
});

/* Accordion */
const items=[
 ['Revolutionary Core Technology','<p>At the heart lies the <strong>Quasar Engine</strong>, a proprietary AI chip delivering unparalleled processing speed and adaptive performance.</p>'],
 ['Immersive Holographic Interface','<ul><li><strong>True 3D Visualization</strong></li><li><strong>Intuitive Gesture Control</strong></li><li><strong>Dynamic Spatial Audio</strong></li></ul>'],
 ['Sustainable Power & Design','<p>Crafted from recycled aerospace-grade alloys, powered by a <strong>Kinetic Energy Harvester</strong> for weeks of battery life.</p>'],
 ['Connectivity & Ecosystem','<p><strong>Hyper-Wifi 7</strong> and seamless smart-home integration with a growing app ecosystem.</p>'],
];
const acc=document.getElementById('accordion-container');
items.forEach(([title,content],i)=>{
  const item=document.createElement('div');item.className='accordion-item';
  item.innerHTML=`<button type="button" class="accordion-header" aria-expanded="false" aria-controls="acc-${i}"><span>${title}</span><span class="accordion-icon">+</span></button>
  <div id="acc-${i}" class="accordion-content-wrapper"><div class="accordion-inner"><div class="accordion-content">${content}</div></div></div>`;
  const btn=item.querySelector('.accordion-header'),panel=item.querySelector('.accordion-content-wrapper'),icon=item.querySelector('.accordion-icon');
  btn.addEventListener('click',()=>{
    const willOpen=!panel.classList.contains('open');
    panel.classList.toggle('open',willOpen);
    btn.classList.toggle('open',willOpen);
    btn.setAttribute('aria-expanded',String(willOpen));
    icon.textContent=willOpen?'−':'+';
    panel.inert=!willOpen;
  });
  panel.inert=true;
  acc.appendChild(item);
});
