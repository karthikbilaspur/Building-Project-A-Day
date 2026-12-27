const counter=document.getElementById('counter');
const nums=[...document.querySelectorAll('.num')];
const finalMessage=document.getElementById('final-message');
const replayButton=document.getElementById('replay-button');
const pauseButton=document.getElementById('pause-button');
const timeEl=document.getElementById('time-remaining');
const srStatus=document.getElementById('sr-status');

// ONE timer drives everything: the big number and "time remaining" can never disagree.
let index=0, timer=null, paused=false;

function show(i){
  nums.forEach((n,j)=>{
    n.classList.toggle('in',j===i);
    n.classList.toggle('out',j<i);
  });
  timeEl.textContent=nums[i].textContent;
  srStatus.textContent=`${nums[i].textContent}`;
}
function finish(){
  stop();
  counter.hidden=true;
  finalMessage.hidden=false;
  srStatus.textContent='GO!';
  replayButton.focus();
}
function tick(){
  index++;
  if(index>=nums.length){finish();return;}
  show(index);
}
function start(){
  stop(); // never stack intervals
  timer=setInterval(tick,1000);
}
function stop(){ if(timer){clearInterval(timer);timer=null;} }

function reset(){
  index=0;paused=false;
  pauseButton.textContent='Pause';
  pauseButton.setAttribute('aria-pressed','false');
  counter.hidden=false;
  finalMessage.hidden=true;
  show(0);
  start();
}
pauseButton.addEventListener('click',()=>{
  paused=!paused;
  pauseButton.textContent=paused?'Resume':'Pause';
  pauseButton.setAttribute('aria-pressed',String(paused));
  document.body.classList.toggle('paused',paused); // also freezes the CSS pulse
  if(paused)stop(); else start();
});
replayButton.addEventListener('click',reset);
reset();