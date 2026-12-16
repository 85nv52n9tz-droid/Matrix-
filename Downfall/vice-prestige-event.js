/* Optional local Prestige weekly. Ordinary gameplay is the only source of marks. */
(()=>{
 'use strict';
 const DAY=86400000,WEEK=7*DAY,ANCHOR=Date.UTC(2026,0,5);
 const goal=3,pack=[6000,4500,350],glass=2;
 const lanes=[
  {label:'Fieldwork',hint:'Scan, win an assault, or return from gathering.',ids:['scan','assault','gather']},
  {label:'Infrastructure',hint:'Complete construction or research.',ids:['construction','research']},
  {label:'Readiness',hint:'Finish training, recover gear, or upgrade your rig.',ids:['training','gear','equip']}
 ];
 const week=t=>ANCHOR+Math.floor((t-ANCHOR)/WEEK)*WEEK;
 const day=t=>Math.floor(t/DAY);
 const unlocked=()=>!(globalThis.ViceCalendarRotation?.enabled===false)&&Boolean(save.prestige)&&level('core')>=11;
 const get=t=>save.prestigeRotation?.start===week(t)?save.prestigeRotation:null;
 const carry=t=>{
  const prev=week(t)-WEEK;
  return [save.prestigeRotation,save.prestigeRotationCarry].find(s=>s?.start===prev&&!s.claimed&&done(s))||null;
 };
 const counts=s=>lanes.map((_,i)=>Object.keys(s?.days||{}).filter(d=>s.days[d]&(1<<i)).length);
 const done=s=>counts(s).every(n=>n>=goal);
 const claimReady=(t=Date.now())=>{
  if(!unlocked())return 0;
  const current=get(t);
  return Number(Boolean(current&&!current.claimed&&done(current)))+Number(Boolean(carry(t)));
 };
 function record(id,count,t=Date.now(),eligible=true){
  const now=Date.now(),i=lanes.findIndex(x=>x.ids.includes(id));
  if(!eligible||!unlocked()||i<0||!Number.isFinite(count)||count<=0||!Number.isFinite(t)||t>now||week(t)!==week(now))return false;
  let s=get(now);
  if(s?.claimed)return false;
  if(!s){
   const prior=carry(now);
   if(prior)save.prestigeRotationCarry=prior;
   else delete save.prestigeRotationCarry;
   s=save.prestigeRotation={start:week(now),days:{},claimed:0};
  }
  const key=day(t),bit=1<<i,mask=s.days[key]||0;
  if(mask&bit||counts(s)[i]>=goal)return false;
  s.days[key]=mask|bit;return true;
 }
 function claim(t=Date.now(),previous=false){
  const s=previous?carry(t):get(t);
  if(!unlocked()||!s||s.claimed||!done(s))return false;
  s.claimed=t;give([...pack]);refineryState().balance+=glass;persist();sync();return true;
 }
 const oldDaily=recordDaily;
 recordDaily=function(id,count=1,when=Date.now(),scoreEvent=true){
  const result=oldDaily.apply(this,arguments);
  if(!['construction','research'].includes(id)&&record(id,count,when,scoreEvent))persist();
  return result;
 };
 function card(t){
  if(!unlocked())return '';
  const s=get(t),v=counts(s),complete=done(s),ends=new Date(week(t)+WEEK);
  const reset=new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',timeZone:'UTC'}).format(ends);
  return '<section class="vpe-card" aria-label="Obsidian Rotation"><small>PRESTIGE · WEEKLY</small><h2>Obsidian Rotation</h2><p>Earn one mark per track per UTC day. Complete all three tracks before Monday '+reset+' at 00:00 UTC.</p><ul>'+
   lanes.map((x,i)=>'<li><div><b>'+x.label+'</b><small>'+x.hint+'</small></div><strong>'+Math.min(goal,v[i])+'/'+goal+'</strong></li>').join('')+
   '</ul>'+(carry(t)?'<p>Last week’s completed cache is still available. <button type="button" data-vpe-claim="last">Claim last week</button></p>':'')+'<footer><small>6,000 Parts · 4,500 Data · 350 Cells · 2 Nullglass</small>'+
   (s?.claimed?'<b>Claimed</b>':complete?'<button type="button" data-vpe-claim>Claim weekly cache</button>':'')+'</footer></section>';
 }
 const oldRender=renderEvents;
 renderEvents=function(){
  const html=oldRender.apply(this,arguments);
  if(eventView!=='calendar'||!html.includes('<footer class="vxp-reward-footer">'))return html;
  return html.replace('<footer class="vxp-reward-footer">',card(Date.now())+'<footer class="vxp-reward-footer">');
 };
 document.addEventListener('click',e=>{
  const button=e.target.closest('[data-vpe-claim]');
  if(screen==='events'&&eventView==='calendar'&&button&&!button.disabled&&claim(Date.now(),button.dataset.vpeClaim==='last'))render();
 });
 window.VicePrestigeRotation={card,claimReady,mailRewards:()=>[save.prestigeRotation,save.prestigeRotationCarry].filter(s=>s&&!s.claimed&&done(s)).map(s=>({start:s.start,pack,glass})),completion:(id,when)=>record(id,1,when),status:(t=Date.now())=>({unlocked:unlocked(),counts:counts(get(t)),claimed:Boolean(get(t)?.claimed),reset:week(t)+WEEK})};
})();
