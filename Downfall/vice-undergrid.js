/* Side story. No timer, ranking, or requirements for the main campaign. */
(function(root){
'use strict';
const rooms=[
 {signal:'Its shield is raised. Direct fire won’t reach it.',answer:'flank',hit:'Your squad slipped past its shield.'},
 {signal:'It’s sweeping the platform. Wait out the sweep behind cover.',answer:'cover',hit:'Your squad held position and caught it off balance.'},
 {signal:'The casing is open. This is your chance to strike.',answer:'strike',hit:'Your squad shut down the exposed power cell.'}
];
const choices=[['flank','Flank the shield'],['cover','Take cover'],['strike','Strike the power cell']];
const payouts={salvage:{glass:3,cores:0},guardian:{glass:2,cores:1}};
function create(api){
 const unlocked=()=>api.unlocked();
 const state=()=>api.player().undergridStation??={step:'arrival',round:0,integrity:2,feedback:''};
 function act(action){
  if(!unlocked())return false;
  const s=state();
  if(s.completed)return false;
  const save=()=>{api.persist();return true;};
  if(action==='scout'&&s.step==='arrival'){s.step='scouted';return save();}
  if(action==='guardian'&&s.step==='scouted'&&api.ready()){
   s.step='guardian';s.round=0;s.integrity=2;s.feedback='Your squad enters the station.';return save();
  }
  let result;
  if(action==='salvage'&&s.step==='scouted')result='salvage';
  else if(s.step==='guardian'&&choices.some(([id])=>id===action)){
   const phase=rooms[s.round];
   if(!phase)return false;
   if(phase.answer===action){s.round++;s.feedback=phase.hit;if(s.round===rooms.length)result='guardian';}
   else {s.integrity--;s.feedback='The guardian forced your squad back.';if(s.integrity<=0){s.step='scouted';s.feedback='Your squad withdrew safely. Retry or take the salvage route.';}}
  }else return false;
  if(result){s.completed=result;s.step='complete';api.grant(payouts[result]);}
  return save();
 }
 function render(){
  if(!unlocked())return '';
  const s=state(),btn=(action,label,disabled=false)=>'<button type="button" data-undergrid-action="'+action+'" '+(disabled?'disabled':'')+'>'+label+'</button>';
  const head='<header class="ug-scene"><div><small>OBSIDIAN · OPTIONAL SIDE MISSION</small><h2 id="undergridTitle">The Undergrid</h2><p>Station 09 · Beneath the seawall</p></div><form method="dialog"><button aria-label="Close Undergrid">×</button></form></header>';
  let body;
  if(s.completed){
   const p=payouts[s.completed];
   body='<p class="ug-kicker">STATION CLEARED · '+(s.completed==='salvage'?'SALVAGE ROUTE':'GUARDIAN ROUTE')+'</p><h3>'+(s.completed==='salvage'?'The maintenance cache is yours':'The guardian falls silent')+'</h3><p>'+p.glass+' Nullglass'+(p.cores?' and '+p.cores+' Prism Core':'')+' added to your supplies. This mission pays once per save.</p>';
  }else if(s.step==='arrival'){
   body='<h3>One signal beneath the harbour</h3><p>A sealed maintenance station is still drawing power. Scout the platform to see what’s inside.</p>'+btn('scout','Scout Station 09');
  }else if(s.step==='scouted'){
   body=(s.feedback?'<p role="status">'+s.feedback+'</p>':'')+'<h3>Two ways in</h3><p>The service hatch bypasses the guardian. Or face it and recover a Prism Core from its power cell. Pick one reward; there’s no deadline.</p><div class="ug-actions">'+btn('salvage','Salvage the cache · 3 Nullglass')+btn('guardian','Face the guardian · 2 Nullglass + 1 Prism Core',!api.ready())+'</div>'+(!api.ready()?'<p>Have at least one virus ready to face the guardian.</p>':'');
  }else{
   body='<small class="ug-kicker">GUARDIAN · '+s.round+' / 3 OPENINGS USED · '+s.integrity+' / 2 INTEGRITY</small><h3>Read the guardian</h3><p><strong>'+rooms[s.round].signal+'</strong></p><p role="status">'+s.feedback+'</p><p>Your squad and cargo are safe if you withdraw.</p><div class="ug-actions">'+choices.map(([id,label])=>btn(id,label)).join('')+'</div>';
  }
  return head+'<div class="ug-body">'+body+'</div>';
 }
 return {act,render,unlocked};
}
if(typeof module!=='undefined'&&module.exports){module.exports={create};return;}
function install(api){
 const mission=create(api),dialog=document.getElementById('undergridDialog');
 if(!dialog)return null;
 document.addEventListener('click',e=>{
  if(!e.target.closest('[data-undergrid-open]')||!mission.unlocked())return;
  dialog.innerHTML=mission.render();if(!dialog.open)dialog.showModal();
 });
 dialog.addEventListener('click',e=>{
  const choice=e.target.closest('[data-undergrid-action]');if(!choice||choice.disabled||!mission.act(choice.dataset.undergridAction))return;
  dialog.innerHTML=mission.render();dialog.querySelector('.ug-body button:not([disabled]),button[aria-label="Close Undergrid"]')?.focus({preventScroll:true});
 });
 return mission;
}
root.ViceUndergrid=Object.freeze({install});
})(globalThis);
