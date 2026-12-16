/* Live rotation guidance for the private VICE Events preview. No score/reward writes. */
(()=>{
 'use strict';
 const routes={
  construction:['HQ','hideout','Start a building upgrade to earn the listed points.'],
  research:['Research','research','Points arrive when a research project finishes.'],
  training:['Virus Labs','yard','Each newly compiled virus counts when training finishes, before collection.'],
  equip:['Operator gear','operator','Upgrade an equipped Operator gear slot. Fitting a different chassis does not itself count.'],
  scan:['World Map','world','Use the district scan to reveal nearby targets.'],
  recon:['World Map','world','Scout a previously unscanned solo target. Rescanning the same target does not count.'],
  gather:['World Map','world','Mine a Crypto reserve, then wait for the march to return.'],
  ore:['World Map','world','For every 100 resources extracted in a solo mining run, earn this many points when it returns.'],
  assault:['World Map','world','Win a solo infiltration. A loss does not count.'],
  facility:['Held facilities','holdings','Collect a payout from a facility you already hold.'],
  heroTrain:['Data Units','heroes','Raise the level of a recruited Data Unit.'],
  heroGear:['Data Units','heroes','Upgrade a Data Unit’s hardware, rather than the Operator’s gear.'],
  swap:['ASIC Miner Rack','wallet','Open the Miner wallet and exchange 10 Crypto.'],
  tool:['World Map','world','Recover a new hacking tool from an eligible solo target.'],
  boss:['World Map','world','Defeat an undefeated solo campaign boss.'],
  prismWin:['World Map','world','Win against a solo patrol that was refreshed with Prism.']
 };
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const today=t=>Math.floor(t/eventDay);
 const active=(round,n)=>n>=round.start&&n<round.end;
 function availability(id){
  const hq=level('core');
  if(id==='research'&&level('lab')<1)return {ready:false,note:'Build a Compiler Lab before starting research.',where:'HQ',dest:'hideout'};
  if(id==='swap'){
   if(level('salvage')<1)return {ready:false,note:'Build the ASIC Miner Rack to unlock its wallet.',where:'HQ',dest:'hideout'};
   const stock=cryptoBalance();
   if(stock<10)return {ready:false,note:'You have '+stock+' / 10 Crypto. Mine a reserve first.',where:'World Map',dest:'world'};
  }
  if(id==='facility'&&!Object.keys(save.holdings||{}).length)return {ready:false,note:'Capture a solo facility before collecting its payout.',where:'World Map',dest:'world'};
  if(id==='prismWin'&&!Object.keys(save.soloRefreshes||{}).length)return {ready:false,note:'No refreshed patrol is active. Refresh an eligible patrol with Prism to attempt this objective.',where:'World Map',dest:'world'};
  // At HQ 1, teach navigation toward noncombat actions before recommending a raid.
  if(['boss','assault','ore','gather'].includes(id)&&hq<2&&typeof botTotals==='function'&&botTotals(save.bots||{})===0)
   return {ready:false,note:'Train and collect a virus squad first.',where:'Virus Labs',dest:'yard'};
  return {ready:true,note:routes[id][2],where:routes[id][0],dest:routes[id][1]};
 }
 function plan(n,scope=null){
  const buckets=new Map();
  const records=save.circuitSeries||{};
  const ids=scope?[scope]:Object.keys(eventSeries);
  for(const id of ids){
   if(id==='foundry'||!Object.hasOwn(eventSeries,id))continue;
   const round=eventWindow(id,n),cfg=eventSeries[id],entry=records[round.key];
   if(!active(round,n))continue;
   if(!scope&&(entry?.points||0)>=cfg.goal.at(-1))continue;
   for(const [action,rate] of Object.entries(eventObjectives(id,n).points)){
    if(!Object.hasOwn(routes,action)||!Number.isFinite(rate)||rate<=0)continue;
    if(!buckets.has(action))buckets.set(action,{action,...availability(action),cards:[]});
    buckets.get(action).cards.push({id,title:cfg.title,rate});
   }
  }
  return [...buckets.values()].sort((a,b)=>Number(b.ready)-Number(a.ready)||
   b.cards.length-a.cards.length||Math.max(...b.cards.map(x=>x.rate))-Math.max(...a.cards.map(x=>x.rate)));
 }
 function rows(tasks){
  return tasks.map(task=>'<article class="vfe-route"><div><h3>'+esc(eventActionLabels[task.action])+'</h3><p>'+esc(task.note)+'</p>'+
   '<ul aria-label="Individual event point rates">'+task.cards.map(card=>'<li>'+esc(card.title)+' <b>+'+card.rate+' pts</b></li>').join('')+'</ul></div>'+
   '<button type="button" data-vfe-go="'+task.action+'">'+(task.ready?'Open ':'Go to ')+esc(task.where)+'</button></article>').join('');
 }
 function section(n,scope=null){
  const tasks=plan(n,scope).slice(0,scope?4:2);
  if(!tasks.length)return '';
  return '<section class="vfe-plan" aria-label="'+(scope?'Field routes for today':'Today’s field plan')+'"><header><div><small>ACTIVE NOW · UTC</small><h2>'+(scope?'Where to do this':'Today’s field plan')+'</h2></div><span>Changes at 00:00 UTC</span></header>'+
   (!scope?'<p>When events share a task, the same action counts toward each one at its own rate.</p>':'')+rows(tasks)+'</section>';
 }
 const source=renderEvents;
 renderEvents=function(){
  const html=source(),now=Date.now();
  // Keep the Vault header, calendar, selected day and rules intact.
  if(eventView==='calendar'&&html.includes('class="vxp-calendar"'))return html.replace('<footer class="vxp-reward-footer">',section(now)+'<footer class="vxp-reward-footer">');
  // A future date should never show today's CTA under its briefing.
  if(eventView!=='rewards'||eventFocus!==null&&today(eventFocus)!==today(now))return html;
  const round=eventSelectedRound(now);
  if(!active(round,now))return html;
  return html.replace(/<section class="event-panel (event-plan|event-objectives)">/,m=>section(now,round.id)+m);
 };
 document.addEventListener('click',e=>{
  const button=e.target.closest('[data-vfe-go]');
  if(!button||button.disabled||screen!=='events')return;
  const id=button.dataset.vfeGo;
  if(!Object.hasOwn(routes,id))return;
  const dest=availability(id).dest;
  closeNavGroup();
  if(dest==='world'){
   openMainTab('map');
   if(mapLayer!=='city')changeMapLayer('city');
  }else if(dest==='holdings'){
   openMainTab('signals');nodeView='holdings';render();
  }else if(dest==='wallet'){
   openMainTab('hideout');facilitySelected='salvage';render();
  }else openMainTab(dest);
 });
 window.ViceFieldEvents={plan,availability};
})();
