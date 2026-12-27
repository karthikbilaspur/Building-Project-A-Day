const textEl=document.getElementById('text');
const speedEl=document.getElementById('speed');
const resetBtn=document.getElementById('reset-btn');
const nextQuoteBtn=document.getElementById('next-quote-btn');
const pausePlayBtn=document.getElementById('pause-play-btn');
const srStatus=document.getElementById('sr-status');
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;

const originalQuotes=[
 'The only way to do great work is to love what you do.',
 'Believe you can and you\'re halfway there.',
 'The future belongs to those who believe in the beauty of their dreams.',
 'It does not matter how slowly you go as long as you do not stop.',
 'Success is not final, failure is not fatal: it is the courage to continue that counts.'
];

let shuffled=[],quoteIndex=0,currentText='',idx=0,timer=null,paused=false,finished=false;
let speed=300;

function shuffle(a){
  for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}
  return a;
}
function reshuffle(){
  const last=shuffled[shuffled.length-1];
  shuffled=shuffle([...originalQuotes]);
  // avoid the same quote twice in a row across reshuffles
  if(shuffled.length>1&&shuffled[0]===last)[shuffled[0],shuffled[1]]=[shuffled[1],shuffled[0]];
  quoteIndex=0;
}
function setPaused(v){
  paused=v;
  pausePlayBtn.textContent=paused?'Play':'Pause';
  pausePlayBtn.setAttribute('aria-pressed',String(paused));
  document.body.classList.toggle('paused',paused);
}
function writeText(){
  if(paused)return;
  idx++;
  textEl.textContent=currentText.slice(0,idx);
  if(idx>=currentText.length){
    finished=true;
    srStatus.textContent=currentText; // announce once, not per character
    setPaused(true); // button now reads Play = next quote
    return;
  }
  timer=setTimeout(writeText,speed);
}
function startQuote(){
  clearTimeout(timer);
  if(quoteIndex>=shuffled.length)reshuffle();
  currentText=shuffled[quoteIndex];
  idx=0;finished=false;
  setPaused(false);
  if(reducedMotion){ // show instantly, no typing
    idx=currentText.length;
    textEl.textContent=currentText;
    finished=true;srStatus.textContent=currentText;setPaused(true);
    return;
  }
  textEl.textContent='';
  writeText();
}
function applySpeed(){
  const v=Math.min(10,Math.max(1,parseInt(speedEl.value,10)||1));
  speed=300/v;
  return v;
}
// Changing speed only changes the NEXT character delay. It does not restart the quote.
speedEl.addEventListener('input',applySpeed);
speedEl.addEventListener('change',()=>{speedEl.value=applySpeed();});
resetBtn.addEventListener('click',()=>{speedEl.value=1;applySpeed();});
nextQuoteBtn.addEventListener('click',()=>{quoteIndex++;startQuote();});
pausePlayBtn.addEventListener('click',()=>{
  if(finished){quoteIndex++;startQuote();return;}
  setPaused(!paused);
  if(paused)clearTimeout(timer); else writeText();
});
reshuffle();
applySpeed();
startQuote();