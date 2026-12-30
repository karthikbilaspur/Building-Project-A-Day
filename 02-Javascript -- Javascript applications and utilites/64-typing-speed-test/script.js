
const texts=["The quick brown fox jumps over the lazy dog while the sun rises over the quiet village.","JavaScript powers the web with events functions arrays objects and asynchronous code every day.","Practice makes progress and consistent effort beats motivation when learning to code daily."];
let target='',start=null,timer,left=30;const $=id=>document.getElementById(id);
function load(){target=texts[Math.floor(Math.random()*texts.length)];left=+$('timeSel').value;$('timer').textContent=left+'s';$('input').value='';$('result').textContent='';start=null;clearInterval(timer);render('')}
function render(v){$('text').innerHTML=[...target].map((c,i)=>`<span class="${i<v.length?(v[i]===c?'correct':'wrong'):''}">${c}</span>`).join('')}
$('input').oninput=e=>{let v=e.target.value;render(v);if(!start){start=Date.now();timer=setInterval(()=>{left--;$('timer').textContent=left+'s';if(left<=0)finish()},1000)}if(v.length>=target.length)finish()};
function finish(){clearInterval(timer);let v=$('input').value,mins=(Date.now()-start)/60000,correct=[...v].filter((c,i)=>c===target[i]).length,wpm=Math.round((correct/5)/mins)||0,acc=v.length?Math.round(correct/v.length*100):0,best=Math.max(wpm,+(localStorage.getItem('bestWpm')||0));localStorage.setItem('bestWpm',best);$('result').textContent=`WPM: ${wpm} | Accuracy: ${acc}% | Best: ${best}`}
$('restart').onclick=load;$('timeSel').onchange=load;load();
