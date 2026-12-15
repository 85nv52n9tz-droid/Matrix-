'use strict';
window.FirstSignal=(()=>{
 const H=864e5;
 const hqRewards=[[65,25,2],[75,45,3],[95,60,5],[130,90,7],[175,120,9],[250,175,14]];
 const tasks=[
  {id:'virus',hq:1,title:'Build your first squad',goal:25,label:'Collect 25 trained viruses',go:'yard',where:'Virus Labs',reward:[40,25,1]},
  {id:'research',hq:2,title:'Finish two research upgrades',goal:2,label:'Research complete',go:'research',where:'Research',reward:[55,40,2]},
  {id:'gear',hq:2,title:'Upgrade a piece of gear',goal:1,label:'Upgrade any Operator gear',go:'operator',where:'Operator',reward:[50,45,2]},
  {id:'alliance',hq:3,title:'Look around Alliance',goal:1,label:'Open Alliance',go:'alliance',where:'Alliance',reward:[40,30,1]},
  {id:'join',hq:3,title:'Join or found an alliance',goal:1,label:'Optional membership',go:'alliance',where:'Alliance',reward:[65,45,3]},
  {id:'hero',hq:3,title:'Upgrade a Data Unit',goal:1,label:'Raise any Data Unit’s level',go:'heroes',where:'Data Units',reward:[65,45,3]},
  {id:'vip',hq:2,title:'Claim the free VIP check-in',goal:1,label:'No purchase needed',go:'vip',where:'VIP',reward:[35,25,2]},
  {id:'bossVisit',hq:2,title:'Find the World Boss',goal:1,label:'Locate it on the map',go:'boss',where:'World Boss',reward:[35,25,2]},
  {id:'boss',hq:2,title:'Try one World Boss attack',goal:1,label:'Win or lose, a completed attack counts',go:'boss',where:'World Boss',reward:[75,50,4]},
  {id:'nano',hq:3,title:'Try one Nano challenge',goal:1,label:'A single attempt counts',go:'infection',where:'Nano',reward:[70,45,3]}
 ];
 const art={
 virus:'cyberverse-ui/virus-flood.webp',research:'cyberverse-ui/facility-lab.webp',gear:'cyberverse-ui/gear-0.webp',alliance:'alliance/roster.webp',
 join:'alliance/crest.webp',hero:'heroes/atlas.webp',vip:'first-signal/free-vip.webp',bossVisit:'first-signal/world-boss-scan.webp',
 boss:'events/briefings/boss.webp',nano:'first-signal/nano-core.webp'
 };
 const stages=['core','salvage','server','lab','bunks','core'];
 const thumb=(path,cl)=>'<img class="'+cl+'" src="assets/'+path+'" width="40" height="40" alt="" loading="lazy">';
 let api=null,d=null,expanded=false;
 const now=()=>api?.now?.()??Date.now();
 const state=()=>api?.get()?.firstSignal;
 const openAt=(s,t)=>Boolean(s&&!s.closed&&t>=s.start&&t<s.end);
 function start(rank){
  if(!api||state()||rank!==1||!api.get().classId)return false;
  const t=now();api.get().firstSignal={start:t,end:t+H,hq:1,done:{},claimed:{},trainingRule:2};
  api.persist();return true;
 }
 function mark(id,n=1,t=now()){
  const s=state(),spec=tasks.find(x=>x.id===id);
  if(!spec||!openAt(s,t)||s.hq<spec.hq||!Number.isFinite(n)||n<=0)return false;
  const old=s.done[id]||0;s.done[id]=Math.min(spec.goal,old+n);return s.done[id]!==old;
 }
 function migrateTraining(jobs){
  const s=state();if(!s||s.trainingRule===2)return false;
  if((s.done.virus||0)>0)for(const q of jobs){
   if(q.ready&&!q.fromTier&&openAt(s,q.end))q.firstSignalCounted=true;
  }
  s.trainingRule=2;return true;
 }
 function collectViruses(q,t=now()){
  if(!q?.ready||q.fromTier||q.firstSignalCounted)return false;
  if(!mark('virus',q.count,t))return false;
  q.firstSignalCounted=true;return true;
 }
 function level(rank,t=now()){
  const s=state();if(!openAt(s,t))return false;
  s.hq=Math.min(6,Math.max(s.hq,rank));return true;
 }
 function value(s,id){
  if(/^hq[1-6]$/.test(id))return s.hq>=Number(id.slice(2))?hqRewards[Number(id.slice(2))-1]:null;
  const spec=tasks.find(x=>x.id===id);return spec&&(s.done[id]||0)>=spec.goal?spec.reward:null;
 }
 function claim(id){
  const s=state();if(!s||Object.hasOwn(s.claimed,id))return false;
  const reward=value(s,id);if(!reward)return false;
  s.claimed[id]=true;api.give(reward);api.persist();return true;
 }
 function ready(s){
  return [...hqRewards.map((_,i)=>'hq'+(i+1)),...tasks.map(t=>t.id)].filter(id=>!s.claimed[id]&&value(s,id)).length;
 }
 function visible(){return openAt(state(),now());}
 const timeText=s=>{
  if(!openAt(s,now()))return 'Event ended';
  const minutes=Math.max(0,Math.ceil((s.end-now())/60000));
  return Math.floor(minutes/60)+'h '+String(minutes%60).padStart(2,'0')+'m';
 };
 const clock=s=>openAt(s,now())?'<time data-first-signal-clock datetime="'+new Date(s.end).toISOString()+'">'+timeText(s)+'</time>':'<span>Event ended</span>';
 const supply=x=>x[0]+' Parts · '+x[1]+' Data · '+x[2]+' Cells';
 function taskRow(t,s,isOpen){
  const progress=s.done[t.id]||0,done=progress>=t.goal;
  return '<div class="fs-task fs-discovery"><div class="fs-discovery-label">'+thumb(art[t.id],'fs-quest-art')+'<div><b>'+t.title+'</b><small>'+t.label+' · '+progress+'/'+t.goal+'</small></div></div>'+(s.claimed[t.id]?'<span>Claimed</span>':done?'<button data-fs-claim="'+t.id+'">Claim bonus</button>':isOpen?'<button data-fs-go="'+t.go+'" aria-label="Go to '+t.where+'">Go</button>':'<span>Expired</span>')+'</div>';
 }
 function render(){
  const s=state();if(!d||!s)return;
  const live=openAt(s,now()), unlocked=tasks.filter(x=>x.hq<=s.hq),next=unlocked.find(x=>!s.claimed[x.id]&&(s.done[x.id]||0)<x.goal);
  const bonusReady=unlocked.filter(x=>!s.claimed[x.id]&&value(s,x.id));
  const track=hqRewards.map((_,i)=>{const n=i+1;return '<div class="fs-level'+(s.hq>=n?' reached':n===s.hq+1?' up-next':'')+'" aria-label="HQ '+n+(s.hq>=n?' reached':' not reached')+'">'+thumb('cyberverse-ui/facility-'+stages[i]+'.webp','fs-stage-art')+'<span class="fs-stage-level"><small>HQ</small><b>'+n+'</b></span></div>';}).join('');
  const milestones=hqRewards.map((r,i)=>{const n=i+1,id='hq'+n;return s.hq<n||s.claimed[id]?'':'<div class="fs-task"><div><b>HQ '+n+' reward</b><small>'+supply(r)+'</small></div><button data-fs-claim="'+id+'">Claim</button></div>';}).join('');
  d.innerHTML='<div class="fs-body"><header class="fs-top"><span>VICE · NEW OPERATOR ROUTE</span><button data-fs-close aria-label="Close First Signal">Close</button></header><div class="fs-banner"><small>'+clock(s)+'</small><h2 id="firstSignalTitle">First Signal</h2><p>Reach HQ 6. Find your way around at your own pace.</p></div><section class="fs-track" aria-label="HQ milestones">'+track+'</section>'+
   '<section class="fs-section"><div class="fs-title"><b>'+(s.hq>=6?'HQ 6 reached':live?'Next: HQ '+(s.hq+1):'First Signal ended')+'</b>'+(s.hq<6&&live?'<button data-fs-go="hideout">Go to HQ</button>':'')+'</div><small>'+(s.hq>=6?'Main goal complete. Optional rewards are separate.':live?'Upgrade the Kernel Tower to unlock the next milestone.':'Normal upgrades are still available. You keep every reward you earned.')+'</small>'+milestones+'</section>'+
   '<section class="fs-section"><div class="fs-title"><b>Optional discoveries</b><button data-fs-expand aria-expanded="'+expanded+'">'+(expanded?'Show less':'See unlocked')+'</button></div><small>These never block the HQ 6 reward.</small>'+
   (expanded?unlocked.map(x=>taskRow(x,s,live)).join(''):bonusReady.length?taskRow(bonusReady[0],s,live):next&&live?taskRow(next,s,live):'<p>No optional reward waiting.</p>')+'</section></div>';
 }
 function open(dialog){
  if(!visible())return false;d=dialog;expanded=false;render();
  d.onclick=e=>{
   const b=e.target.closest('button');if(!b||b.disabled)return;const k=b.dataset;
   if('fsClose'in k){d.close();api.refresh?.();return;}
   if(k.fsGo){d.close();api.go(k.fsGo);return;}
   if('fsExpand'in k)expanded=!expanded;
   if(k.fsClaim)claim(k.fsClaim);
   render();
  };
  if(!d.open)d.showModal();return true;
 }
 function endEvent(){
  const s=state(),t=now();if(!s||s.closed||t<s.end)return false;
  api.synchronize?.();
  const ids=[...hqRewards.map((_,i)=>'hq'+(i+1)),...tasks.map(x=>x.id)].filter(id=>!s.claimed[id]&&value(s,id));
  const total=[0,0,0];for(const id of ids){s.claimed[id]=true;value(s,id).forEach((n,i)=>total[i]+=n);}
  s.closed=t;s.recapPending=s.hq>=6;s.delivered=total;
  if(ids.length){api.give(total);api.report?.(ids.length);}
  api.persist();return true;
 }
 function recap(dialog){
  const s=state();if(!dialog||!s?.recapPending||document.visibilityState==='hidden'||document.querySelector('dialog[open]'))return;
  const done=tasks.filter(x=>(s.done[x.id]||0)>=x.goal).length;
  const delivered=s.delivered?.some(n=>n>0)?'<p class="fs-recap-loot">Unclaimed rewards delivered<br><b>'+supply(s.delivered)+'</b></p>':'';
  dialog.innerHTML='<div class="fs-recap-body">'+thumb('events/emblems/signal.webp','fs-recap-art')+'<small>PORT MERIDIAN · TRANSMISSION COMPLETE</small><h2 id="firstSignalRecapTitle">First Signal complete</h2><p>Well done, Operator. You reached HQ 6 and completed '+done+' optional '+(done===1?'discovery':'discoveries')+'. There’s more of the city to explore. Good luck out there.</p>'+delivered+'<form method="dialog"><button>Back to the city</button></form></div>';
  dialog.showModal();s.recapPending=false;api.persist();
 }
 function tick(recapDialog){
  const s=state();if(!s)return;
  if(endEvent()&&d?.open)d.close();
  const text=timeText(s);
  document.querySelectorAll('[data-first-signal-clock]').forEach(el=>{if(el.textContent!==text)el.textContent=text;});
  recap(recapDialog);
 }
 return {bind(x){api=x;},start,mark,migrateTraining,collectViruses,level,visible,open,tick};
})();
