// Sharing is ready without a form; copying never submits or stores a referral.
(function(){'use strict';
for(const share of document.querySelectorAll('[data-referral-share]')){
 const button=share.querySelector('[data-copy-referral]'),message=share.querySelector('[data-referral-message]'),status=share.querySelector('[data-referral-status]'),fallback=share.querySelector('[data-referral-fallback]');
 if(!button||!message||!status)continue;
 if(fallback)fallback.hidden=true;
 button.hidden=false;
 button.addEventListener('click',async()=>{
  button.disabled=true;status.textContent='';
  try{
   if(!navigator.clipboard?.writeText)throw new Error('Copy unavailable');
   await navigator.clipboard.writeText(message.value);
   if(fallback)fallback.hidden=true;
   status.textContent='Message copied. Paste it into WhatsApp or another message.';
  }catch{
   if(fallback)fallback.hidden=false;
   message.focus();message.select();
   status.textContent=fallback?'Copy the message below, then send it to the family.':'Copy the message above, then send it to the family.';
  }finally{button.disabled=false;}
 });
}
})();

(async function(){'use strict';
const dialog=document.getElementById('fees-dialog'),gradeSelect=document.getElementById('fee-grade-select');
const whatsappLink=document.querySelector('[data-fees-whatsapp]'),whatsappDefault=whatsappLink?.href;
let config;
const ready=fetch('enrolment-config.json',{cache:'no-store'}).then(r=>{if(!r.ok)throw new Error();return r.json();}).then(data=>config=data).catch(()=>null);
function updateFeeGrade(){
 const option=gradeSelect.options[gradeSelect.selectedIndex],group=option?.dataset.feeGroup??'';
 for(const panel of document.querySelectorAll('[data-fee-group-panel]'))panel.hidden=panel.dataset.feeGroupPanel!==group;
 const heading=document.getElementById('fee-grade-heading');heading.hidden=!group;heading.textContent=group?'Monthly fees for '+option.textContent:'';
 document.getElementById('fee-grade-empty').hidden=Boolean(group);
 document.getElementById('fee-aftercare-benefit').hidden=Boolean(group)&&!['RR','R','1'].includes(gradeSelect.value);
 for(const panel of document.querySelectorAll('[data-inclusions-grade]'))panel.hidden=panel.dataset.inclusionsGrade!==gradeSelect.value;
 // Reuse the selected breakdown total so its estimate and the fee summary agree.
 const inclusionsValue=document.querySelector('#fee-inclusions [data-inclusions-grade="'+gradeSelect.value+'"] .inclusions-value-total dd')?.textContent;
 for(const label of document.querySelectorAll('[data-inclusions-value]'))label.textContent=inclusionsValue?'(Valued at '+inclusionsValue+')':'';
 document.getElementById('inclusions-grade-empty').hidden=Boolean(group);
 // Keep the HTML enquiry as a fallback; use the selected grade only in the fee popup.
 if(whatsappLink){
  const destination=new URL(whatsappDefault);
  if(group)destination.searchParams.set('text',"Hello EduPlanet, I'm interested in "+option.textContent+" for 2027. Please could you assist with enrolment?");
  whatsappLink.href=destination.href;
 }

}
gradeSelect.addEventListener('change',()=>{updateFeeGrade();try{sessionStorage.setItem('eduplanet-fee-grade',gradeSelect.value);}catch{}});
try{const saved=sessionStorage.getItem('eduplanet-fee-grade');if(saved&&['RR','R',...Array.from({length:12},(_,i)=>String(i+1))].includes(saved))gradeSelect.value=saved;}catch{}
updateFeeGrade();
let feesFromMenu=false;
function openFees(event){
 event?.preventDefault();
 const nav=document.getElementById('site-nav'),toggle=document.querySelector('.nav-toggle');
 feesFromMenu=Boolean(nav?.classList.contains('is-open'));
 if(feesFromMenu){nav.classList.remove('is-open');toggle?.setAttribute('aria-expanded','false');}
 if(!dialog.open)dialog.showModal();
}
for(const button of document.querySelectorAll('[data-open-fees]'))button.addEventListener('click',openFees);
if(new URL(location.href).searchParams.get('view')==='fees')openFees();
for(const link of document.querySelectorAll('[data-fees-apply]'))link.addEventListener('click',()=>dialog.close());
dialog.addEventListener('close',()=>{
 document.getElementById('fee-discounts').open=false;
 if(feesFromMenu){document.querySelector('.nav-toggle')?.focus();feesFromMenu=false;}
});
await ready;if(!config)return;
const deadline=document.getElementById('deadline-notice'),late=document.getElementById('late-application-notice');if(deadline)deadline.textContent=config.deadlineNotice;if(late)late.textContent=config.lateApplicationNotice;
// Every action has a usable HTML fallback; only replace it when an approved URL exists.
for(const [key,selector,label] of [['VISIT_CALENDAR_URL','[data-appointment]','Make an appointment'],['APPLICATION_PDF_URL','[data-application-pdf]','Download the PDF form'],['SCHOLARSHIP_FORM_URL','[data-scholarship-form]','Register interest']]){
 let destination;try{
  const value=config.links?.[key];if(typeof value!=='string'||!value.trim())continue;
  const parsed=key==='APPLICATION_PDF_URL'?new URL(value,location.href):new URL(value);
  if(parsed.protocol==='https:'||(key==='APPLICATION_PDF_URL'&&parsed.protocol==='http:'&&parsed.origin===new URL(location.href).origin))destination=parsed.href;
 }catch{}
 if(destination)for(const control of document.querySelectorAll(selector)){
  let link=control;
  if(control.tagName==='BUTTON'){link=document.createElement('a');link.className=control.className;link.textContent=label;control.replaceWith(link);}
  link.href=destination;if(link.textContent==='Request an appointment'||key==='APPLICATION_PDF_URL')link.textContent=label;
 }
}
})();
