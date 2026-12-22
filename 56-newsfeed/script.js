// Static-site contact form feedback (the original PHP mail endpoint is not included).
const form=document.getElementById('contact-form');
if(form) form.addEventListener('submit',event=>{event.preventDefault();let notice=document.getElementById('form-status');if(!notice){notice=document.createElement('p');notice.id='form-status';form.appendChild(notice)}notice.textContent='Thanks! Your message has been captured in this demo; connect a form service to deliver it.';form.reset();});
