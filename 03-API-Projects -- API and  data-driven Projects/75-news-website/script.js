(() => {
"use strict";
const $=s=>document.querySelector(s);
const ARTICLES=[
{id:1,cat:"Tech",tags:["ai","students","tools"],title:"AI Tools Are Changing How Students Build Projects",desc:"From code assistants to design generators, students are shipping projects faster than ever.",body:"Artificial intelligence tools have moved from novelty to daily workflow. Developers now use them to scaffold projects, debug errors, and write documentation, while still reviewing every line themselves. The winners are not those who copy blindly, but those who learn to ask better questions and verify the output.",date:"2026-12-24",reads:9820,img:"https://picsum.photos/seed/tech1/800/450"},
{id:2,cat:"Tech",tags:["javascript","beginners","web"],title:"JavaScript in 2026: What Beginners Should Learn First",desc:"DOM, fetch, modules and async code remain the core skills every web developer needs.",body:"Frameworks change every year, but the fundamentals do not. Mastering DOM manipulation, events, fetch, localStorage and async/await lets you build real apps in vanilla JavaScript and makes any framework easier later.",date:"2026-12-23",reads:7410,img:"https://picsum.photos/seed/tech2/800/450"},
{id:3,cat:"Sports",tags:["cricket","final"],title:"Last-Over Thriller Seals Dramatic Win",desc:"A boundary off the final ball completed one of the closest finishes of the season.",body:"Needing 14 from the last over, the batting side held its nerve. Two wickets fell, the crowd rose, and a clean strike over long-on sealed a famous victory with one ball to spare.",date:"2026-12-24",reads:12540,img:"https://picsum.photos/seed/sport1/800/450"},
{id:4,cat:"Sports",tags:["athletics","trials"],title:"Young Athletes Shine at National Trials",desc:"Personal bests tumbled across sprint and field events on the opening day.",body:"The next generation announced itself loudly. Three national junior records fell, and selectors now face difficult but welcome choices ahead of the international season.",date:"2026-12-21",reads:4320,img:"https://picsum.photos/seed/sport2/800/450"},
{id:5,cat:"Business",tags:["startups","products"],title:"Startups Bet Big on Small, Focused Products",desc:"Founders are trading bloated platforms for single-purpose tools users love.",body:"Investors are rewarding focus. Small teams building one excellent feature, charging early, and growing through word of mouth are outperforming larger rivals with far bigger budgets.",date:"2026-12-22",reads:6180,img:"https://picsum.photos/seed/biz1/800/450"},
{id:6,cat:"Business",tags:["remote work","offices"],title:"Remote Work Reshapes City Office Markets",desc:"Hybrid schedules continue to change where and how companies rent space.",body:"Office demand has not disappeared, it has moved. Companies want smaller, better spaces near transport, while older buildings are being converted into homes and co-working hubs.",date:"2026-12-20",reads:3890,img:"https://picsum.photos/seed/biz2/800/450"},
{id:7,cat:"Science",tags:["space","telescope","galaxy"],title:"New Telescope Captures Clearest View Yet of Distant Galaxy",desc:"Astronomers say the images could rewrite models of early star formation.",body:"The new observatory resolved individual star clusters in a galaxy billions of light years away. Researchers say the data challenges current theories about how quickly the first galaxies grew.",date:"2026-12-23",reads:8640,img:"https://picsum.photos/seed/sci1/800/450"},
{id:8,cat:"Science",tags:["ocean","species"],title:"Ocean Expedition Discovers Dozens of New Species",desc:"Deep-sea cameras recorded creatures never seen alive before.",body:"Two kilometres below the surface, researchers filmed glowing fish, giant sponges and a previously unknown octopus. The findings underline how little of the deep ocean has been explored.",date:"2026-12-19",reads:5920,img:"https://picsum.photos/seed/sci2/800/450"},
{id:9,cat:"Entertainment",tags:["cinema","streaming"],title:"Streaming Hits Drive a New Wave of Regional Cinema",desc:"Local-language films are finding global audiences without big budgets.",body:"Subtitles removed the language barrier. Regional stories with strong writing now travel worldwide, and platforms are commissioning more of them than ever before.",date:"2026-12-22",reads:7110,img:"https://picsum.photos/seed/ent1/800/450"}];

const store={get(k,f){try{const v=JSON.parse(localStorage.getItem(k));return v??f}catch{return f}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
let category="All",visible=6,currentId=null;
let saved=new Set(store.get("news-saved",[]));
const extraReads=store.get("news-reads",{});
ARTICLES.forEach(a=>a.reads+=extraReads[a.id]||0);
const fmt=d=>new Date(d+"T00:00:00").toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"});
const readTime=a=>Math.max(1,Math.ceil(a.body.split(/\s+/).length/200));
const el=(t,c,text)=>{const n=document.createElement(t);if(c)n.className=c;if(text!=null)n.textContent=text;return n};

$("#year").textContent=new Date().getFullYear();
$("#today").textContent=new Date().toLocaleDateString("en-IN",{weekday:"long",day:"numeric",month:"long",year:"numeric"});

// Ticker: two identical spans so translateX(-50%) loops seamlessly
const tickerSpan=()=>{const s=el("span","ticker-span");ARTICLES.slice(0,5).forEach(a=>{s.append(document.createTextNode(a.title+"  •  "))});return s};
$("#tickerTrack").append(tickerSpan(),tickerSpan());

const syncTheme=()=>{$("#themeBtn").textContent=document.documentElement.dataset.theme==="dark"?"☀":"🌙"};
syncTheme();
$("#themeBtn").addEventListener("click",()=>{
  const next=document.documentElement.dataset.theme==="dark"?"light":"dark";
  document.documentElement.dataset.theme=next;
  try{localStorage.setItem("news-theme",next)}catch{}
  syncTheme();
});
$("#menuBtn").addEventListener("click",e=>{
  e.currentTarget.setAttribute("aria-expanded",String($("#mainNav").classList.toggle("show")));
});
$("#mainNav").addEventListener("click",e=>{
  const a=e.target.closest("a");if(!a)return;
  document.querySelectorAll("#mainNav a").forEach(x=>x.classList.toggle("active",x===a));
  $("#mainNav").classList.remove("show");$("#menuBtn").setAttribute("aria-expanded","false");
});

const categories=["All",...new Set(ARTICLES.map(a=>a.cat))];
categories.forEach(c=>{
  const b=el("button",c==="All"?"active":"",c);b.type="button";b.dataset.cat=c;
  b.setAttribute("aria-pressed",String(c==="All"));$("#cats").append(b);
});
$("#cats").addEventListener("click",e=>{
  const btn=e.target.closest("[data-cat]");if(!btn)return;
  category=btn.dataset.cat;visible=6;
  document.querySelectorAll("#cats button").forEach(b=>{b.classList.toggle("active",b===btn);b.setAttribute("aria-pressed",String(b===btn))});
  render();
});

function getFiltered(){
  const q=$("#search").value.trim().toLowerCase();
  const list=ARTICLES.filter(a=>(category==="All"||a.cat===category)
    &&(!$("#savedOnly").checked||saved.has(a.id))
    &&(!q||[a.title,a.desc,a.cat,...a.tags].join(" ").toLowerCase().includes(q)));
  const sort=$("#sort").value;
  return list.sort((a,b)=>sort==="read"?b.reads-a.reads:sort==="old"?a.date.localeCompare(b.date):b.date.localeCompare(a.date)||b.reads-a.reads);
}

function card(a,featured=false){
  const art=el("article","news-card"+(featured?" featured":""));
  const img=el("img");img.src=a.img;img.alt="";img.loading="lazy";img.decoding="async";
  img.addEventListener("error",()=>img.remove(),{once:true});
  const body=el("div","card-body");
  if(featured)body.append(el("span","badge hot","🔥 Most read"));
  body.append(el("span","badge",a.cat),el(featured?"h3":"h3","",a.title),el("p","",a.desc),
    el("span","meta",`📅 ${fmt(a.date)} · 👁 ${a.reads.toLocaleString("en-IN")} reads · ⏱ ${readTime(a)} min`));
  const actions=el("div","card-actions");
  const read=el("button","read","Read More");read.type="button";read.dataset.read=a.id;
  const save=el("button",saved.has(a.id)?"saved":"",saved.has(a.id)?"★ Saved":"☆ Save");
  save.type="button";save.dataset.save=a.id;save.setAttribute("aria-pressed",String(saved.has(a.id)));
  save.setAttribute("aria-label",`Bookmark: ${a.title}`);
  actions.append(read,save);body.append(actions);art.append(img,body);
  return art;
}

function render(){
  const list=getFiltered();
  const isDefault=category==="All"&&!$("#search").value.trim()&&!$("#savedOnly").checked&&$("#sort").value==="new";
  const featured=isDefault?[...ARTICLES].sort((a,b)=>b.reads-a.reads)[0]:null;
  const gridList=featured?list.filter(a=>a.id!==featured.id):list;
  $("#statTotal").textContent=ARTICLES.length;
  $("#statSaved").textContent=saved.size;
  $("#statCats").textContent=categories.length-1;
  $("#resultTitle").textContent=`${category==="All"?"Latest":category} News (${list.length})`;
  $("#empty").hidden=list.length>0;
  $("#loadMore").hidden=visible>=gridList.length;
  $("#featured").replaceChildren(...(featured?[card(featured,true)]:[]));
  const frag=document.createDocumentFragment();
  gridList.slice(0,visible).forEach(a=>frag.append(card(a)));
  $("#grid").replaceChildren(frag);
}

function toggleSave(id){
  saved.has(id)?saved.delete(id):saved.add(id);
  store.set("news-saved",[...saved]);render();syncReaderSave();
}
function syncReaderSave(){
  if(currentId==null)return;
  $("#rSave").textContent=saved.has(currentId)?"★ Saved":"☆ Save";
}
document.addEventListener("click",e=>{
  const saveBtn=e.target.closest("[data-save]"),readBtn=e.target.closest("[data-read]");
  if(saveBtn)toggleSave(+saveBtn.dataset.save);
  if(readBtn){
    const a=ARTICLES.find(x=>x.id===+readBtn.dataset.read);if(!a)return;
    currentId=a.id;a.reads++;extraReads[a.id]=(extraReads[a.id]||0)+1;store.set("news-reads",extraReads);
    $("#rCat").textContent=a.cat;$("#rTitle").textContent=a.title;
    $("#rMeta").textContent=`${fmt(a.date)} · ${a.reads.toLocaleString("en-IN")} reads · ${readTime(a)} min read · ${a.tags.map(t=>"#"+t).join(" ")}`;
    $("#rImg").src=a.img;$("#rBody").textContent=a.body;syncReaderSave();
    $("#reader").showModal();render();
  }
});
$("#rSave").addEventListener("click",()=>{if(currentId!=null)toggleSave(currentId)});
$("#closeReader").addEventListener("click",()=>$("#reader").close());
$("#reader").addEventListener("click",e=>{if(e.target===e.currentTarget)e.currentTarget.close()});

let debounce;
$("#search").addEventListener("input",()=>{clearTimeout(debounce);debounce=setTimeout(()=>{visible=6;render()},150)});
["sort","savedOnly"].forEach(id=>$("#"+id).addEventListener("change",()=>{visible=6;render()}));
$("#loadMore").addEventListener("click",()=>{visible+=6;render()});

$("#contact-form").addEventListener("submit",e=>{
  e.preventDefault();
  const form=e.currentTarget,status=$("#form-status");
  if(!form.checkValidity()){
    status.textContent="⚠ Please fill name, a valid email, and a message of 10+ characters.";
    status.className="error";form.reportValidity();return;
  }
  status.textContent=`✅ Thanks ${form.elements.name.value.trim()}! Message captured in this demo; connect a form service to deliver it.`;
  status.className="success";form.reset();
});

let ticking=false;
addEventListener("scroll",()=>{
  if(ticking)return;ticking=true;
  requestAnimationFrame(()=>{$("#topBtn").classList.toggle("show",scrollY>500);ticking=false});
},{passive:true});
$("#topBtn").addEventListener("click",()=>scrollTo({top:0,behavior:"smooth"}));

render();
})();
