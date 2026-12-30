
let deg=true,hist=JSON.parse(localStorage.getItem('calcHist')||'[]');const $=id=>document.getElementById(id);
function render(){$('history').innerHTML=hist.map(h=>`<div class=card>${h}</div>`).join('')}
$('deg').onclick=()=>{deg=!deg;$('deg').textContent=deg?'DEG':'RAD'};
$('clear').onclick=()=>{hist=[];localStorage.removeItem('calcHist');render()};
// Safe evaluator: replace functions/constants, whitelist chars, then Function
function evaluate(s){s=s.replace(/π|pi/gi,'Math.PI').replace(/\be\b/g,'Math.E').replace(/sqrt\(/g,'Math.sqrt(').replace(/log\(/g,'Math.log10(').replace(/ln\(/g,'Math.log(').replace(/\^/g,'**');
 for(let f of ['sin','cos','tan']){s=s.replace(new RegExp(f+'\\(([^)]+)\\)','g'),deg?`Math.${f}(($1)*Math.PI/180)`:`Math.${f}($1)`)}
 if(!/^[0-9+\-*/().%\sMathPIEsqrtlogincostan*]+$/.test(s))throw Error('Invalid characters');
 let v=Function('"use strict";return('+s+')')(); if(!isFinite(v))throw Error('Math error'); return Math.round(v*1e10)/1e10}
function calc(){try{let e=$('expr').value.trim(),v=evaluate(e);$('result').textContent='= '+v;hist.unshift(`${e} = ${v}`);hist=hist.slice(0,10);localStorage.setItem('calcHist',JSON.stringify(hist));render()}catch(err){$('result').textContent='Error: '+err.message}}
$('calc').onclick=calc;$('expr').onkeydown=e=>{if(e.key==='Enter')calc()};render();
