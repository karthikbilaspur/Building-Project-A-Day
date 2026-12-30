(() => {
"use strict";
const $=s=>document.querySelector(s);
const CURR=["INR","USD","EUR","GBP","JPY","AUD","CAD","CHF","CNY","AED","SGD","KRW","BRL","ZAR","NZD","SEK","NOK","DKK","PLN","THB","MYR","IDR","PHP","VND","PKR","BDT","LKR","NPR","QAR","SAR","KWD"];
const I18N={
en:{language:"Language",live:"Live exchange rates",title:"Convert money, anywhere.",instructions:"Enter an amount, choose two currencies, and see the live converted value. Use swap to reverse them.",amount:"Amount",from:"From",to:"To",convert:"Convert",copy:"Copy result",popular:"Popular conversions",history:"Recent conversions",clear:"Clear history",loading:"Fetching live rate…",updated:"Rate date",copied:"Copied!",offline:"Could not fetch live rates. Check your connection."},
hi:{language:"भाषा",live:"लाइव विनिमय दरें",title:"कहीं भी पैसे बदलें।",instructions:"राशि लिखें, दो मुद्राएँ चुनें और लाइव बदला हुआ मूल्य देखें। उलटने के लिए स्वैप दबाएँ।",amount:"राशि",from:"से",to:"में",convert:"बदलें",copy:"परिणाम कॉपी करें",popular:"लोकप्रिय रूपांतरण",history:"हाल के रूपांतरण",clear:"इतिहास साफ़ करें",loading:"लाइव दर लाई जा रही है…",updated:"दर की तारीख",copied:"कॉपी हो गया!",offline:"लाइव दर नहीं मिली। कनेक्शन जाँचें।"},
kn:{language:"ಭಾಷೆ",live:"ಲೈವ್ ವಿನಿಮಯ ದರಗಳು",title:"ಎಲ್ಲೆಡೆ ಹಣ ಪರಿವರ್ತಿಸಿ.",instructions:"ಮೊತ್ತ ನಮೂದಿಸಿ, ಎರಡು ಕರೆನ್ಸಿಗಳನ್ನು ಆಯ್ಕೆಮಾಡಿ ಮತ್ತು ಲೈವ್ ಮೌಲ್ಯ ನೋಡಿ. ಬದಲಾಯಿಸಲು ಸ್ವಾಪ್ ಒತ್ತಿ.",amount:"ಮೊತ್ತ",from:"ಇಂದ",to:"ಗೆ",convert:"ಪರಿವರ್ತಿಸಿ",copy:"ಫಲಿತಾಂಶ ನಕಲಿಸಿ",popular:"ಜನಪ್ರಿಯ ಪರಿವರ್ತನೆಗಳು",history:"ಇತ್ತೀಚಿನ ಪರಿವರ್ತನೆಗಳು",clear:"ಇತಿಹಾಸ ಅಳಿಸಿ",loading:"ಲೈವ್ ದರ ತರಲಾಗುತ್ತಿದೆ…",updated:"ದರದ ದಿನಾಂಕ",copied:"ನಕಲಾಗಿದೆ!",offline:"ಲೈವ್ ದರ ಸಿಗಲಿಲ್ಲ. ಸಂಪರ್ಕ ಪರಿಶೀಲಿಸಿ."},
mr:{language:"भाषा",live:"थेट विनिमय दर",title:"कुठेही पैसे बदला.",instructions:"रक्कम टाका, दोन चलने निवडा आणि थेट बदललेले मूल्य पहा. उलट करण्यासाठी स्वॅप दाबा.",amount:"रक्कम",from:"पासून",to:"कडे",convert:"बदला",copy:"निकाल कॉपी करा",popular:"लोकप्रिय रूपांतरे",history:"अलीकडील रूपांतरे",clear:"इतिहास साफ करा",loading:"थेट दर आणत आहे…",updated:"दराची तारीख",copied:"कॉपी झाले!",offline:"थेट दर मिळाला नाही. कनेक्शन तपासा."}};
let lang=localStorage.getItem("curr-lang")||"en",rates={},base="",lastText="";
const t=k=>I18N[lang][k]||I18N.en[k];
const fmt=(n,c)=>new Intl.NumberFormat(lang==="en"?"en-IN":lang+"-IN",{style:"currency",currency:c,maximumFractionDigits:2}).format(n);
CURR.forEach(c=>{$("#from").add(new Option(c,c));$("#to").add(new Option(c,c))});
$("#from").value="USD";$("#to").value="INR";$("#lang").value=lang;
function applyLang(){document.documentElement.lang=lang;document.querySelectorAll("[data-i18n]").forEach(n=>n.textContent=t(n.dataset.i18n));localStorage.setItem("curr-lang",lang);renderHistory();convert(false)}
$("#lang").addEventListener("change",e=>{lang=e.target.value;applyLang()});
async function loadRates(){
  const from=$("#from").value;if(base===from&&Object.keys(rates).length)return true;
  $("#status").textContent=t("loading");
  try{const r=await fetch(`https://api.frankfurter.app/latest?from=${from}`);if(!r.ok)throw 0;
    const d=await r.json();rates={...d.rates,[from]:1};base=from;
    $("#status").textContent=`${t("updated")}: ${d.date}`;return true;
  }catch{$("#status").textContent=t("offline");return false}
}
async function convert(save=true){
  if(!(await loadRates()))return;
  const amt=parseFloat($("#amount").value)||0,from=$("#from").value,to=$("#to").value;
  const val=amt*(rates[to]||0);
  lastText=`${fmt(amt,from)} = ${fmt(val,to)}`;
  $("#result").textContent=fmt(val,to);
  $("#rate").textContent=`1 ${from} = ${(rates[to]||0).toLocaleString(undefined,{maximumFractionDigits:6})} ${to}`;
  renderPopular();
  if(save&&amt>0){const h=JSON.parse(localStorage.getItem("curr-history")||"[]");h.unshift({text:lastText,at:Date.now()});
    localStorage.setItem("curr-history",JSON.stringify(h.slice(0,10)));renderHistory()}
}
function renderPopular(){
  const pairs=[["USD","INR"],["EUR","INR"],["GBP","INR"],["AED","INR"],["USD","EUR"],["JPY","INR"]];
  $("#popular").replaceChildren(...pairs.map(([f,to])=>{
    const b=document.createElement("button");b.className="tile";b.type="button";
    b.textContent=`100 ${f} → ${to}`;const bold=document.createElement("b");bold.textContent="Tap to convert";b.append(bold);
    b.onclick=()=>{$("#amount").value=100;$("#from").value=f;$("#to").value=to;base="";convert()};return b}));
}
function renderHistory(){
  const h=JSON.parse(localStorage.getItem("curr-history")||"[]");
  $("#history").replaceChildren(...h.map(x=>{const li=document.createElement("li");
    li.textContent=`${x.text} · ${new Date(x.at).toLocaleString()}`;return li}));
}
$("#swap").onclick=()=>{[$("#from").value,$("#to").value]=[$("#to").value,$("#from").value];base="";convert()};
$("#convert").onclick=()=>convert();
["amount","from","to"].forEach(id=>$("#"+id).addEventListener("input",()=>{if(id==="from")base="";convert(false)}));
$("#copy").onclick=async()=>{await navigator.clipboard?.writeText(lastText);$("#status").textContent=t("copied")};
$("#clearHistory").onclick=()=>{localStorage.removeItem("curr-history");renderHistory()};
applyLang();
})();
