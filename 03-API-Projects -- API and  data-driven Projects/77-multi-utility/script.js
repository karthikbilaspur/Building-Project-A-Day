(() => {
"use strict";
const $=s=>document.querySelector(s);
const I18N={
en:{language:"Language",title:"Everyday tools, one page.",instructions:"Pick a tool, enter a value, and press convert. Every result is saved in your local history below.",now:"Current timestamp",unit:"Unit Converter",value:"Value",type:"Type",convert:"Convert",timestamp:"Timestamp Converter",tsInput:"Unix timestamp (seconds or ms)",dateInput:"Or pick a date & time",toTs:"Date → Timestamp",text:"Text Tools",yourText:"Your text",count:"Count",gen:"Generators",passLen:"Password length",genPass:"Generate password",range:"Random number up to",genNum:"Generate number",history:"Local History",historyNote:"Saved only in this browser (localStorage). Nothing is uploaded.",clear:"Clear history",words:"words",chars:"characters",invalid:"Enter a valid value."},
hi:{language:"भाषा",title:"रोज़ के औज़ार, एक पेज।",instructions:"औज़ार चुनें, मूल्य लिखें और बदलें दबाएँ। हर परिणाम नीचे आपके स्थानीय इतिहास में सहेजा जाता है।",now:"वर्तमान टाइमस्टैम्प",unit:"इकाई परिवर्तक",value:"मूल्य",type:"प्रकार",convert:"बदलें",timestamp:"टाइमस्टैम्प परिवर्तक",tsInput:"यूनिक्स टाइमस्टैम्प (सेकंड या ms)",dateInput:"या तारीख व समय चुनें",toTs:"तारीख → टाइमस्टैम्प",text:"टेक्स्ट औज़ार",yourText:"आपका टेक्स्ट",count:"गिनें",gen:"जनरेटर",passLen:"पासवर्ड लंबाई",genPass:"पासवर्ड बनाएँ",range:"इस तक यादृच्छिक संख्या",genNum:"संख्या बनाएँ",history:"स्थानीय इतिहास",historyNote:"केवल इस ब्राउज़र में सहेजा गया (localStorage)। कुछ अपलोड नहीं होता।",clear:"इतिहास साफ़ करें",words:"शब्द",chars:"अक्षर",invalid:"सही मूल्य लिखें।"},
kn:{language:"ಭಾಷೆ",title:"ದೈನಂದಿನ ಸಾಧನಗಳು, ಒಂದು ಪುಟ.",instructions:"ಸಾಧನ ಆಯ್ಕೆಮಾಡಿ, ಮೌಲ್ಯ ನಮೂದಿಸಿ, ಪರಿವರ್ತಿಸಿ ಒತ್ತಿ. ಪ್ರತಿ ಫಲಿತಾಂಶ ಕೆಳಗಿನ ಸ್ಥಳೀಯ ಇತಿಹಾಸದಲ್ಲಿ ಉಳಿಯುತ್ತದೆ.",now:"ಪ್ರಸ್ತುತ ಟೈಮ್‌ಸ್ಟ್ಯಾಂಪ್",unit:"ಘಟಕ ಪರಿವರ್ತಕ",value:"ಮೌಲ್ಯ",type:"ಪ್ರಕಾರ",convert:"ಪರಿವರ್ತಿಸಿ",timestamp:"ಟೈಮ್‌ಸ್ಟ್ಯಾಂಪ್ ಪರಿವರ್ತಕ",tsInput:"ಯುನಿಕ್ಸ್ ಟೈಮ್‌ಸ್ಟ್ಯಾಂಪ್ (ಸೆಕೆಂಡ್ ಅಥವಾ ms)",dateInput:"ಅಥವಾ ದಿನಾಂಕ ಮತ್ತು ಸಮಯ ಆಯ್ಕೆಮಾಡಿ",toTs:"ದಿನಾಂಕ → ಟೈಮ್‌ಸ್ಟ್ಯಾಂಪ್",text:"ಪಠ್ಯ ಸಾಧನಗಳು",yourText:"ನಿಮ್ಮ ಪಠ್ಯ",count:"ಎಣಿಸಿ",gen:"ಜನರೇಟರ್‌ಗಳು",passLen:"ಪಾಸ್‌ವರ್ಡ್ ಉದ್ದ",genPass:"ಪಾಸ್‌ವರ್ಡ್ ರಚಿಸಿ",range:"ಇಲ್ಲಿಯವರೆಗೆ ಯಾದೃಚ್ಛಿಕ ಸಂಖ್ಯೆ",genNum:"ಸಂಖ್ಯೆ ರಚಿಸಿ",history:"ಸ್ಥಳೀಯ ಇತಿಹಾಸ",historyNote:"ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಮಾತ್ರ ಉಳಿಸಲಾಗಿದೆ (localStorage). ಏನೂ ಅಪ್‌ಲೋಡ್ ಆಗುವುದಿಲ್ಲ.",clear:"ಇತಿಹಾಸ ಅಳಿಸಿ",words:"ಪದಗಳು",chars:"ಅಕ್ಷರಗಳು",invalid:"ಸರಿಯಾದ ಮೌಲ್ಯ ನಮೂದಿಸಿ."},
mr:{language:"भाषा",title:"रोजची साधने, एक पान.",instructions:"साधन निवडा, मूल्य टाका आणि बदला दाबा. प्रत्येक निकाल खालील स्थानिक इतिहासात जतन होतो.",now:"सध्याचा टाइमस्टॅम्प",unit:"एकक परिवर्तक",value:"मूल्य",type:"प्रकार",convert:"बदला",timestamp:"टाइमस्टॅम्प परिवर्तक",tsInput:"युनिक्स टाइमस्टॅम्प (सेकंद किंवा ms)",dateInput:"किंवा तारीख व वेळ निवडा",toTs:"तारीख → टाइमस्टॅम्प",text:"मजकूर साधने",yourText:"तुमचा मजकूर",count:"मोजा",gen:"जनरेटर",passLen:"पासवर्ड लांबी",genPass:"पासवर्ड तयार करा",range:"यापर्यंत यादृच्छिक संख्या",genNum:"संख्या तयार करा",history:"स्थानिक इतिहास",historyNote:"फक्त या ब्राउझरमध्ये जतन (localStorage). काहीही अपलोड होत नाही.",clear:"इतिहास साफ करा",words:"शब्द",chars:"अक्षरे",invalid:"योग्य मूल्य टाका."}};
let lang=localStorage.getItem("util-lang")||"en";
const t=k=>I18N[lang][k]||I18N.en[k];
$("#lang").value=lang;
function applyLang(){document.documentElement.lang=lang;document.querySelectorAll("[data-i18n]").forEach(n=>n.textContent=t(n.dataset.i18n));localStorage.setItem("util-lang",lang)}
$("#lang").addEventListener("change",e=>{lang=e.target.value;applyLang()});

const tick=()=>{$("#nowTs").textContent=Math.floor(Date.now()/1000)};
tick();setInterval(tick,1000);
$("#copyNow").onclick=()=>navigator.clipboard?.writeText($("#nowTs").textContent);

function log(tool,result){
  const h=JSON.parse(localStorage.getItem("util-history")||"[]");
  h.unshift({tool,result,at:Date.now()});
  localStorage.setItem("util-history",JSON.stringify(h.slice(0,30)));renderHistory();
}
function renderHistory(){
  const h=JSON.parse(localStorage.getItem("util-history")||"[]");
  $("#history").replaceChildren(...h.map(x=>{const li=document.createElement("li");
    const b=document.createElement("b");b.textContent=x.tool+": ";
    li.append(b,document.createTextNode(`${x.result} · ${new Date(x.at).toLocaleString()}`));return li}));
}
$("#clearHistory").onclick=()=>{localStorage.removeItem("util-history");renderHistory()};

const UNITS={"km-mi":[v=>v*0.621371,"km","mi"],"mi-km":[v=>v*1.60934,"mi","km"],
"kg-lb":[v=>v*2.20462,"kg","lb"],"lb-kg":[v=>v*0.453592,"lb","kg"],
"c-f":[v=>v*9/5+32,"°C","°F"],"f-c":[v=>(v-32)*5/9,"°F","°C"],
"mb-gb":[v=>v/1024,"MB","GB"],"gb-mb":[v=>v*1024,"GB","MB"]};

const tools={
unit(){const v=parseFloat($("#uVal").value);if(isNaN(v))return $("#uOut").textContent=t("invalid");
  const[fn,a,b]=UNITS[$("#uType").value];const r=`${v} ${a} = ${fn(v).toLocaleString(undefined,{maximumFractionDigits:4})} ${b}`;
  $("#uOut").textContent=r;log("Unit",r)},
ts(){let v=parseFloat($("#tsVal").value);if(isNaN(v))return $("#tsOut").textContent=t("invalid");
  if(Math.abs(v)<1e12)v*=1000;const d=new Date(v);
  const r=`${d.toLocaleString()} · ISO: ${d.toISOString()}`;$("#tsOut").textContent=r;log("Timestamp",r)},
date(){const v=$("#dateVal").value;if(!v)return $("#tsOut").textContent=t("invalid");
  const ms=new Date(v).getTime();const r=`${Math.floor(ms/1000)} s · ${ms} ms`;
  $("#tsOut").textContent=r;log("Date→Timestamp",r)},
count(){const s=$("#txt").value;const w=s.trim()?s.trim().split(/\s+/).length:0;
  const r=`${w} ${t("words")} · ${s.length} ${t("chars")}`;$("#txtOut").textContent=r;log("Text",r)},
upper(){$("#txt").value=$("#txt").value.toUpperCase()},
lower(){$("#txt").value=$("#txt").value.toLowerCase()},
title(){$("#txt").value=$("#txt").value.toLowerCase().replace(/\b\w/g,c=>c.toUpperCase())},
password(){const len=Math.min(64,Math.max(6,+$("#passLen").value||16));
  const chars="ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%&*";
  const arr=new Uint32Array(len);crypto.getRandomValues(arr);
  const p=[...arr].map(n=>chars[n%chars.length]).join("");
  $("#genOut").textContent=p;log("Password","•".repeat(len)+" (hidden)")},
random(){const max=Math.max(2,+$("#randMax").value||100);
  const r=String(1+Math.floor(Math.random()*max));$("#genOut").textContent=r;log("Random",r)}
};
document.addEventListener("click",e=>{const b=e.target.closest("[data-tool]");if(b)tools[b.dataset.tool]?.()});
applyLang();renderHistory();
})();
