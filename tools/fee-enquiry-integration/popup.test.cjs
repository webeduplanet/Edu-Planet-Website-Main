const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const script=fs.readFileSync(require('node:path').join(__dirname,'../publish-focused/reviewed-source/enrolment.js'),'utf8');
async function browser(reply,options={}){
 const ids=['fees-dialog','fee-grade-select','inclusions-grade-empty','fee-aftercare-benefit','fee-discounts','fee-grade-heading','fee-grade-empty','fee-next-actions','fee-scholarship-offer'];
 const nodes=Object.fromEntries(ids.map(id=>[id,{id,open:false,hidden:false,value:'',listeners:{},addEventListener(t,fn){this.listeners[t]=fn;},showModal(){this.open=true;},close(){this.open=false;this.listeners.close?.();}}]));
 const select=nodes['fee-grade-select'];select.options=[{value:'',textContent:'Select a grade',dataset:{}},...['RR','R'].map(value=>({value,textContent:'Grade '+value,dataset:{feeGroup:'0'}})),{value:'1',textContent:'Grade 1',dataset:{feeGroup:'1'}},{value:'2',textContent:'Grade 2',dataset:{feeGroup:'1'}},{value:'12',textContent:'Grade 12',dataset:{feeGroup:'6'}}];
 Object.defineProperty(select,'selectedIndex',{get(){return this.options.findIndex(option=>option.value===this.value);}});
 const session=new Map(options.savedGrade?[['eduplanet-fee-grade',options.savedGrade]]:[]);
 const nav={classList:{contains(){return Boolean(options.menuOpen);},remove(){options.menuOpen=false;}}};
 const toggle={setAttribute(){},focus(){this.focused=true;}};
 const calls=[],fees={addEventListener(t,fn){this[t]=fn;}};
 const panels=['','0','6','0','6'].map(feeGroupPanel=>({dataset:{feeGroupPanel}}));
 await vm.runInNewContext(script,{document:{querySelector:selector=>selector==='.nav-toggle'?toggle:null,getElementById:id=>id==='site-nav'?nav:nodes[id]||null,querySelectorAll:selector=>selector==='[data-open-fees]'?[fees]:selector==='[data-fee-group-panel]'?panels:[]},location:{href:'http://127.0.0.1:8001/early-years.html'},sessionStorage:{getItem:key=>session.get(key),setItem:(key,value)=>session.set(key,value)},URL,
 fetch:async(url,args)=>{calls.push({url,args});assert.equal(url,'enrolment-config.json');return {ok:!options.offline,json:async()=>({links:{}})};}});
 return {nodes,calls,toggle,session,panels,openFees:()=>fees.click()};
}
test('fees open directly without collecting or transmitting contact details, even if config is unavailable',async()=>{const b=await browser(()=>{throw Error('Unexpected submission');},{offline:true});b.openFees();assert.equal(b.nodes['fees-dialog'].open,true);assert.equal(b.calls.length,1);assert.equal(b.calls[0].url,'enrolment-config.json');});
test('closing and reopening fees retains the chosen grade',async()=>{const b=await browser();b.nodes['fee-grade-select'].value='12';b.nodes['fee-grade-select'].listeners.change();b.openFees();b.nodes['fees-dialog'].close();b.openFees();assert.equal(b.nodes['fee-grade-select'].value,'12');assert.equal(b.nodes['fee-next-actions'].hidden,false);assert.equal(b.session.get('eduplanet-fee-grade'),'12');});
test('previously selected grade is restored within the browser session',async()=>{const b=await browser(undefined,{savedGrade:'12'});assert.equal(b.nodes['fee-grade-select'].value,'12');assert.equal(b.nodes['fee-next-actions'].hidden,false);});
test('opening fees from mobile navigation closes the menu and restores focus to its toggle',async()=>{const b=await browser(undefined,{menuOpen:true});b.openFees();b.nodes['fees-dialog'].close();assert.equal(b.toggle.focused,true);});
test('discounts show general rates until a grade is selected and collapse when the popup closes',async()=>{
 const b=await browser();
 const select=b.nodes['fee-grade-select'], discounts=b.nodes['fee-discounts'];
 const panelVisibility=()=>b.panels.map(panel=>!panel.hidden);
 assert.deepEqual(panelVisibility(),[true,false,false,false,false]);
 b.openFees();
 discounts.open=true;
 select.value='12';
 select.listeners.change();
 assert.deepEqual(panelVisibility(),[false,false,true,false,true]);
 select.value='';
 select.listeners.change();
 assert.deepEqual(panelVisibility(),[true,false,false,false,false]);
 b.nodes['fees-dialog'].close();
 assert.equal(discounts.open,false);
});
test('fee popup actions stay visible before and after grade selection',async()=>{
 const b=await browser();
 const select=b.nodes['fee-grade-select'], actions=b.nodes['fee-next-actions'];
 b.openFees();
 for(const grade of ['','12','']){
  select.value=grade;
  select.listeners.change();
  assert.equal(actions.hidden,false);
 }
});

test('Grade RR restores its matching Grade R fees and free aftercare',async()=>{
 const b=await browser(undefined,{savedGrade:'RR'}),select=b.nodes['fee-grade-select'];
 assert.equal(select.value,'RR');
 assert.equal(b.nodes['fee-grade-heading'].textContent,'Monthly fees for Grade RR');
 const rrPanels=b.panels.map(panel=>!panel.hidden);
 for(const grade of ['R','RR']){
  select.value=grade;select.listeners.change();
  assert.deepEqual(b.panels.map(panel=>!panel.hidden),rrPanels);
  assert.equal(b.nodes['fee-aftercare-benefit'].hidden,false);
 }
 b.openFees();b.nodes['fees-dialog'].close();b.openFees();
 assert.equal(select.value,'RR');assert.equal(b.session.get('eduplanet-fee-grade'),'RR');
});
test('free aftercare applies only to Grades RR, R and 1',async()=>{
 const b=await browser(),select=b.nodes['fee-grade-select'];
 for(const grade of ['RR','R','1','2','12','']){
  select.value=grade;select.listeners.change();
  assert.equal(b.nodes['fee-aftercare-benefit'].hidden,!['RR','R','1',''].includes(grade));
 }
});
