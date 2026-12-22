const faqs = [
 ["What is this project?","A small, accessible FAQ accordion built with HTML, CSS and vanilla JavaScript."],
 ["Can I open more than one answer?","Yes. This version allows multiple answers to remain open at the same time."],
 ["Does it work with a keyboard?","Yes. Each question is a native button, so Enter and Space work automatically."],
 ["Can I add my own questions?","Yes. Add another question-and-answer pair to the faqs array in script.js."],
 ["Does it need a framework?","No. It uses browser APIs only and has no external dependencies."]
];
const root=document.querySelector("#faq");
faqs.forEach(([question,answer],index)=>{
 const item=document.createElement("article"); item.className="faq-item";
 const button=document.createElement("button"); button.className="question"; button.type="button";
 button.id=`question-${index}`; button.setAttribute("aria-expanded","false"); button.setAttribute("aria-controls",`answer-${index}`);
 button.innerHTML=`<span>${question}</span><span class="plus" aria-hidden="true">+</span>`;
 const panel=document.createElement("div"); panel.className="answer"; panel.id=`answer-${index}`; panel.setAttribute("role","region"); panel.setAttribute("aria-labelledby",button.id); panel.hidden=true;
 const text=document.createElement("p"); text.textContent=answer; panel.append(text);
 button.addEventListener("click",()=>{const open=button.getAttribute("aria-expanded")==="true";button.setAttribute("aria-expanded",String(!open));panel.hidden=open;button.querySelector(".plus").textContent=open?"+":"−";});
 item.append(button,panel);root.append(item);
});
