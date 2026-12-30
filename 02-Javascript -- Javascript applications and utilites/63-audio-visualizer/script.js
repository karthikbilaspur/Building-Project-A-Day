
const cv=document.getElementById('cv'),ctx=cv.getContext('2d');let actx,analyser,src,osc;
function setup(){if(actx)return;actx=new AudioContext();analyser=actx.createAnalyser();analyser.fftSize=256;analyser.connect(actx.destination);draw()}
function draw(){requestAnimationFrame(draw);if(!analyser)return;let data=new Uint8Array(analyser.frequencyBinCount);analyser.getByteFrequencyData(data);ctx.fillStyle='#020617';ctx.fillRect(0,0,cv.width,cv.height);ctx.fillStyle=document.getElementById('theme').value;let w=cv.width/data.length;data.forEach((v,i)=>ctx.fillRect(i*w,cv.height-v*1.3,w-2,v*1.3))}
document.getElementById('file').onchange=e=>{setup();let a=document.getElementById('audio');a.src=URL.createObjectURL(e.target.files[0]);if(!src){src=actx.createMediaElementSource(a);src.connect(analyser)}a.play()};
document.getElementById('tone').onclick=()=>{setup();osc=actx.createOscillator();osc.frequency.value=440;osc.connect(analyser);osc.start()};
document.getElementById('stop').onclick=()=>{osc?.stop();document.getElementById('audio').pause()};
