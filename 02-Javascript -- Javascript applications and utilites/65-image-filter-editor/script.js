
const cv=document.getElementById('cv'),ctx=cv.getContext('2d');let img=new Image();img.crossOrigin='anonymous';img.src='https://picsum.photos/800/500';
let f={brightness:100,contrast:100,saturate:100,blur:0,grayscale:0,sepia:0,'hue-rotate':0};
const box=document.getElementById('sliders');
Object.keys(f).forEach(k=>{let l=document.createElement('label');l.innerHTML=`${k}<input type=range id="${k}" min="0" max="${k==='blur'?10:k==='hue-rotate'?360:200}" value="${f[k]}">`;box.appendChild(l);l.querySelector('input').oninput=e=>{f[k]=e.target.value;draw()}});
function draw(){ctx.filter=`brightness(${f.brightness}%) contrast(${f.contrast}%) saturate(${f.saturate}%) blur(${f.blur}px) grayscale(${f.grayscale}%) sepia(${f.sepia}%) hue-rotate(${f['hue-rotate']}deg)`;ctx.drawImage(img,0,0,cv.width,cv.height)}
img.onload=draw;
document.getElementById('file').onchange=e=>{img=new Image();img.onload=draw;img.src=URL.createObjectURL(e.target.files[0])};
document.querySelectorAll('[data-preset]').forEach(b=>b.onclick=()=>{let p=b.dataset.preset;f={brightness:100,contrast:100,saturate:100,blur:0,grayscale:p==='bw'?100:0,sepia:p==='vintage'?70:0,'hue-rotate':0};Object.keys(f).forEach(k=>document.getElementById(k).value=f[k]);draw()});
document.getElementById('reset').onclick=()=>document.querySelector('[data-preset=normal]').click();
document.getElementById('download').onclick=()=>{let a=document.createElement('a');a.download='filtered.png';a.href=cv.toDataURL();a.click()};
