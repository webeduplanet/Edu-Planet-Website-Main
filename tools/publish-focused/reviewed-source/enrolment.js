// Prepare a personalised invitation in this page; nothing is stored or submitted.
(function(){'use strict';
for(const share of document.querySelectorAll('[data-referral-share]')){
 const button=share.querySelector('[data-copy-referral]'),message=share.querySelector('[data-referral-message]'),status=share.querySelector('[data-referral-status]');
 const name=share.querySelector('[data-referral-name]'),mobile=share.querySelector('[data-referral-mobile]'),fields=share.querySelector('[data-referral-fields]');
 if(!button||!message||!status||!name||!mobile||!fields)continue;
 const template=message.value;
 function updatePreview(){
  const sender=name.value.trim(),phone=mobile.value.trim(),digits=phone.replace(/\D/g,'');
  name.setCustomValidity(sender?'':'Enter your name.');
  mobile.setCustomValidity(phone&&(!/^[+\d\s().-]+$/u.test(phone)||digits.length<10||digits.length>15)?'Enter a mobile number with 10 to 15 digits.':'');
  message.value=template.replace(/\[your name\]|\[your mobile number\]/g,token=>token==='[your name]'?(sender||token):(phone||token));
 }
 for(const field of [name,mobile])field.addEventListener('input',()=>{updatePreview();status.textContent='';});
 fields.hidden=false;button.hidden=false;
 for(const opener of document.querySelectorAll('[data-open-referral-composer]'))opener.hidden=false;
 updatePreview();
 button.addEventListener('click',async()=>{
  updatePreview();
  if(!name.reportValidity()||!mobile.reportValidity())return;
  button.disabled=true;status.textContent='';
  try{
   if(!navigator.clipboard?.writeText)throw new Error('Copy unavailable');
   await navigator.clipboard.writeText(message.value);
   status.textContent='Invitation copied. Paste it into a message to the family.';
  }catch{
   message.focus();message.select();
   status.textContent='Copy the message above, then paste it into a message to the family.';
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
