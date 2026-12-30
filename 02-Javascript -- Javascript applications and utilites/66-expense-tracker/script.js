
let tx=JSON.parse(localStorage.getItem('tx')||'[]'),chart;const $=id=>document.getElementById(id);
function save(){localStorage.setItem('tx',JSON.stringify(tx));render()}
function render(){let bal=tx.reduce((a,t)=>a+t.amount,0),inc=tx.filter(t=>t.amount>0).reduce((a,t)=>a+t.amount,0),exp=tx.filter(t=>t.amount<0).reduce((a,t)=>a+t.amount,0);
 $('balance').textContent='Balance: ₹'+bal;$('summary').textContent=`Income: ₹${inc} | Expense: ₹${exp}`;
 $('list').innerHTML='';tx.forEach((t,i)=>{let d=document.createElement('div');d.className='card';d.innerHTML=`<b>${t.title}</b><br>${t.cat}<br>₹${t.amount}<br><button>Delete</button>`;d.querySelector('button').onclick=()=>{tx.splice(i,1);save()};$('list').appendChild(d)});
 let cats={};tx.filter(t=>t.amount<0).forEach(t=>cats[t.cat]=(cats[t.cat]||0)-t.amount);
 chart?.destroy();if(window.Chart)chart=new Chart($('chart'),{type:'doughnut',data:{labels:Object.keys(cats),datasets:[{data:Object.values(cats)}]}})}
$('add').onclick=()=>{if(!$('title').value||!$('amount').value)return alert('Fill title and amount');tx.unshift({title:$('title').value,amount:+$('amount').value,cat:$('cat').value,date:new Date().toISOString()});save()};
$('csv').onclick=()=>{let csv='title,amount,category,date\n'+tx.map(t=>[t.title,t.amount,t.cat,t.date].join(',')).join('\n');let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='expenses.csv';a.click()};render();
