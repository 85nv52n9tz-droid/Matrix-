/* VICE local campaign: rotating district work and a rare, timed convoy. */
'use strict';
window.ViceDistrictContracts=(()=>{
 const DAY=86400000,HOUR=3600000,WEEK=7*DAY,MON=Date.UTC(2026,0,5);
 const utc=new Intl.DateTimeFormat('en-GB',{weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',timeZone:'UTC',hourCycle:'h23'});
 const groups={
  recon:{label:['Relay Recon','Trace the Signal','Listen at the Relay'],step:'Complete the target scan.',color:'#69e8e0',reward:[65,90,4]},
  intercept:{label:['Patrol Intercept','Stop the Courier','Break the Patrol'],step:'Win an assault and bring the squad home.',color:'#ff947f',reward:[160,95,10]},
  salvage:{label:['Depot Salvage','Abandoned Cache','Recover the Stockpile'],step:'Mine the site and return the haul.',color:'#ffc374',reward:[140,75,7]}
 };
 const kinds=Object.keys(groups),dayAt=t=>Math.floor(t/DAY),phase=t=>Math.floor((t-MON)/WEEK);
 const esc=s=>htmlText(String(s??''));
 const districtName=n=>sectorLabel(sectorIndex(n.x,n.y));
 const date=t=>utc.format(t)+' UTC';
 const cost=p=>p.map((v,i)=>num(v)+' '+['Parts','Data','Cells'][i]).join(' · ');
 const art=(id,cls='')=>'<img class="'+cls+'" src="assets/district-command/'+id+'.webp" alt="" width="64" height="64" decoding="async">';
 const tabs=[
  {id:'contracts',name:'Daily Contracts',kicker:'DISTRICT NETWORK / DAILY DISPATCH',deck:'Scout signals, intercept patrols and recover supplies.',icon:'dossier'},
  {id:'relay',name:'Relay Circuit',kicker:'DISTRICT NETWORK / SIGNAL SURVEY',deck:'Trace three relays in order on the World Map.',icon:'relay'},
  {id:'convoy',name:'Ghost Convoy',kicker:'DISTRICT NETWORK / RARE SIGNAL',deck:'Read the signal, then choose to escort or intercept.',icon:'convoy'}
 ].filter(item=>item.id!=='relay'||!(globalThis.ViceCalendarRotation?.enabled===false));
 const state=()=>{
  const s=save.districtWorks??={days:{},convoys:{},nav:'contracts'};
  s.days??={};s.convoys??={};return s;
 };
 const dayRow=d=>state().days[d]??={};
 const clampTo=(n,a,b)=>Math.max(a,Math.min(b,n));
 function candidates(kind) {
  return nodes.filter(n=>{
   if(!n.id||layerOf(n)!=='city'||n.boss||n.rally||n.base||n.ally||n.pvpEnemy||soloAccessReason(n)||locked(n))return false;
   if(save.marches.some(m=>m.id===n.id))return false;
   if(kind==='salvage')return !!n.stock&&!gatherSiteDepleted(n)&&soloGatherVisible(n);
   if(kind==='intercept')return !n.stock&&!n.facility&&!soloPatrolCleared(n)&&!n.scanOnly&&(!n.npc||save.discovered.includes(n.id));
   return !n.scanOnly&&(!n.npc||save.discovered.includes(n.id))&&soloGatherVisible(n)&&(!n.stock||!gatherSiteDepleted(n))&&!soloPatrolCleared(n);
  }).sort((a,b)=>Number(!!targetScan(nodeScanKey(a)))-Number(!!targetScan(nodeScanKey(b)))||
   Math.hypot(a.x-player.x,a.y-player.y)-Math.hypot(b.x-player.x,b.y-player.y)||String(a.id).localeCompare(String(b.id)));
 }
 function offer(kind,d){
  const list=candidates(kind);if(!list.length)return null;
  return list[((d*37+kinds.indexOf(kind)*11)>>>0)%Math.min(5,list.length)];
 }
 function stage(kind,t=Date.now()){
  const d=dayAt(t),row=state().days[d]?.[kind],n=(row&&siteById(row.id))||offer(kind,d);
  const tier=row?.hq||level('core'),mult=1+Math.max(0,tier-1)*.23;
  return {d,row,n,tier,pack:row?.pack||groups[kind].reward.map(v=>Math.floor(v*mult)),
   title:groups[kind].label[(d+kinds.indexOf(kind))%3]};
 }
 function locate(node,brief){
  if(!node)return;
  dialog.close();
  if(mapLayer!=='city')changeMapLayer('city');
  focusNode(node);
  if(brief)openLocation(node);
 }
 function assign(kind){
  const {d,row,n,tier,pack}=stage(kind);
  if(!n||row?.done)return;
  if(!row)dayRow(d)[kind]={id:n.id,hq:tier,pack,start:Date.now()};
  persist();locate(n,true);
 }
 function swapOffer(kind){
  const {d,row,n,tier,pack}=stage(kind);if(!row||row.done||save.marches.some(m=>m.id===row.id))return;
  const next=candidates(kind).find(p=>p.id!==n?.id);
  if(!next){notice('No spare accessible sites for this contract.');return;}
  dayRow(d)[kind]={id:next.id,hq:tier,pack,start:Date.now()};persist();paint();
 }
 function stamp(kind,node,completed,started=completed){
  if(!node||!Number.isFinite(completed))return false;
  const today=dayAt(completed);
  for(const d of [today,today-1]){
   const entry=state().days[d]?.[kind];
   if(!entry||entry.id!==node.id||entry.done||started<entry.start||dayAt(started)!==d)continue;
   entry.done=completed;
   notice('District contract complete. Claim it from the map.','loot');
   return true;
  }
  return false;
 }
 function claim(d,kind){
  const r=state().days[d]?.[kind];
  if(!r||!r.done||r.claimed||!Array.isArray(r.pack)||r.pack.length!==3)return;
  r.claimed=Date.now();give(r.pack);persist();sync();paint();
 }
 function windows(t){
  if(globalThis.ViceConvoyRehearsal&&Number.isFinite(save.convoyRehearsalStarted)){
   const duration=8*HOUR,base=save.convoyRehearsalStarted,start=base+Math.max(0,Math.floor((t-base)/duration))*duration;
   return {start,end:start+duration};
  }
  const starts=[MON+phase(t)*WEEK,MON+(phase(t)+1)*WEEK].flatMap(w=>[w+2*DAY,w+6*DAY+16*HOUR]);
  return starts.map(start=>({start,end:start+8*HOUR})).find(v=>t<v.end);
 }
 function convoyInfo(t=Date.now()){
  const w=windows(t), all=state().convoys;
  const older=Object.entries(all).find(([,s])=>s.status==='moving');
  const key=older?.[0]||String(w.start),s=all[key],start=Number(key);
  return {key,s,start,end:start+8*HOUR,open:start<=t&&t<start+8*HOUR,locked:level('core')<4,w};
 }
 function convoyNode(info){
  if(info.s?.id)return siteById(info.s.id);
  const list=candidates('recon').filter(n=>!n.stock);
  if(!list.length)return candidates('salvage')[0]||null;
  return list[Math.floor(info.start/DAY)%Math.min(6,list.length)];
 }
 function squad(){
  let remaining=squadLimit(),attack=0,count=0;const rows=[],totals={};
  for(const virus of [...bots].filter(virusUnlocked).sort((a,b)=>virusFieldStat(b,'power')-virusFieldStat(a,'power'))){
   const stock=readyVirusTiers(virus);
   for(let tier=3;tier>=1&&remaining>0;tier--){
    const take=Math.min(remaining,stock[tier-1]||0);if(!take)continue;
    attack+=virusFieldStat(virus,'power',tier)*take;count+=take;remaining-=take;
    rows.push({id:virus.id,tier,count:take});totals[virus.id]=(totals[virus.id]||0)+take;
   }
  }
  return {rows,totals,count,power:Math.floor((attack+assaultFlat(activeModule()))*assaultFactor()*attackBoostFactor())};
 }
 const odds=(q,defense)=>Math.round(clampTo(48+(q.power/Math.max(1,defense)-1)*42,12,95));
 const INTERCEPT_PACK=[380,235,20];
 function scoutConvoy(){
  const t=Date.now(),i=convoyInfo(t),n=convoyNode(i);
  if(globalThis.ViceContractsHubEnabled||!n||i.locked||!i.open||i.s)return;
  state().convoys[i.key]={id:n.id,status:'scouting',hq:level('core'),defense:Math.round(24+level('core')*15+level('core')**1.58*2),until:t+targetScanSeconds()*1000};
  persist();paint();
 }
 function launchConvoy(choice){
  if(globalThis.ViceContractsHubEnabled||!['escort','intercept'].includes(choice))return;
  const t=Date.now(),i=convoyInfo(t),s=i.s,n=convoyNode(i),q=squad();
  if(i.locked||!i.open||!s||s.status!=='scouted'||!n||!q.count||marchPoolFull('attack')||save.marches.some(m=>m.id===n.id))return;
  const defense=s.defense;
  const win=choice==='escort'||Math.random()*100<odds(q,defense);
  const losses=choice==='escort'?0:win?Math.floor(q.count*.09):Math.max(1,Math.ceil(q.count*.23));
  const survivors=tierVirusLosses(q.rows,losses,[]);
  const route=itinerary(n),leg=marchTravelTime(Math.max(1,route.length)*1.35),arrive=t+leg;
  const work=choice==='escort'?4500:7500, depart=arrive+work,end=depart+leg;
  const pack=(choice==='escort'?[170,105,9]:win?INTERCEPT_PACK:[0,0,0]).map(v=>Math.floor(v*(1+Math.max(0,s.hq-4)*.19)));
  const chassis=choice==='intercept'&&win?(findTargets()[0]||null):null;
  for(const r of q.rows)changeReadyVirusTier(bots.find(b=>b.id===r.id),r.tier,-r.count);
  save.marches.push({...route,id:n.id,pool:'attack',layer:'city',skin:nextMarchSkin(),bots:q.totals,
   tierSent:q.rows,tierSurvivors:survivors,survivors:Object.fromEntries(bots.map(b=>[b.id,survivors.filter(r=>r.id===b.id).reduce((a,r)=>a+r.count,0)])),
   power:q.power,enemyDefense:defense,win,losses,start:t,arrive,depart,end,districtConvoy:i.key});
  Object.assign(s,{status:'moving',end,choice,win,losses,pack,chassis});
  save.peakMarches=Math.max(save.peakMarches||0,save.marches.length);
  persist();sync();paint();
  notice('Squad dispatched to the Ghost Convoy.','attack');
 }
 function settle(m,node,done){
  if(m.districtConvoy){
   // The ordinary march return has already restored surviving virus tiers.
   const s=state().convoys[m.districtConvoy];
   if(!s||s.status!=='moving')return true;
   s.status='resolved';s.end=m.end;
   const eligible=s.chassis&&findTargets().some(x=>x.i===s.chassis.i&&x.mk===s.chassis.mk);
   if(eligible){const {i,mk}=s.chassis;save.chassisInventory[i].push(mk);save.foundMk[i]=Math.max(save.foundMk[i]||1,mk);}
   give(s.pack);
   const title=s.choice==='escort'?'Ghost Convoy escorted':s.win?'Ghost Convoy intercepted':'Ghost Convoy escaped';
   s.summary=title+' · '+s.losses+' viruses lost · '+cost(s.pack)+(eligible?' · Recovered '+chassisName(s.chassis.i,s.chassis.mk)+' '+mkNames[s.chassis.mk]:s.win&&s.choice==='intercept'?' · No eligible chassis to recover':'')+'.';
   incoming(title,s.summary,null,'District Contracts');done.push(title);return true;
  }
  if(!globalThis.ViceContractsHubEnabled&&node&&layerOf(node)==='city'&&!m.reinforce){
   if(m.haul)stamp('salvage',node,m.end,m.start);
   else if(m.win)stamp('intercept',node,m.end,m.start);
  }
  return false;
 }
 let tab='contracts',dialog,button,pins=[],last='';
 const btn=(action,label,attrs='')=>'<button type="button" data-district-action="'+action+'" '+attrs+'>'+label+'</button>';
 function contracts(t){
  const old=Object.entries(state().days).filter(([d])=>Number(d)!==dayAt(t)).flatMap(([d,row])=>kinds.filter(kind=>row[kind]?.done&&!row[kind]?.claimed).map(kind=>[d,kind,row[kind]]));
  let complete=0,ready=0;
  const cards=kinds.map(kind=>{
   const {n,row,pack,d,title}=stage(kind,t),meta=groups[kind], inFlight=!!row&&save.marches.some(m=>m.id===row.id);
   const status=row?.claimed?'claimed':row?.done?'ready':inFlight?'enroute':row?'assigned':'available';
   if(row?.done||row?.claimed)complete++;
   if(status==='ready')ready++;
   const names={claimed:'Claimed',ready:'Ready to claim',enroute:'Squad en route',assigned:'Assigned',available:'Available'};
   return '<article class="vdc-job" data-job-kind="'+kind+'" data-job-state="'+status+'" style="--job-ink:'+meta.color+'"><div class="vdc-job-copy"><div class="vdc-job-meta"><small>'+kind.toUpperCase()+'</small><span>'+names[status]+'</span></div><h3>'+esc(title)+'</h3><p>'+esc(meta.step)+'</p>'+
    (n?'<p class="vdc-target">'+esc(n.name)+' · '+esc(districtName(n))+'</p>':'<p>No accessible sites. Scan near your HQ or unlock another district.</p>')+
    '<p class="vdc-reward"><strong>Reward</strong> '+cost(pack)+'</p></div><footer>'+
    (row?.claimed?'<span>Deposited</span>':row?.done?btn('claim','Claim rewards','data-kind="'+kind+'" data-day="'+d+'" class="vdc-claim"'):
    n?btn('assign',row?'Return to target':'Locate and assign','data-kind="'+kind+'"')+(row&&!inFlight?btn('rotate','Choose another site','data-kind="'+kind+'" class="vdc-secondary"'):''):btn('searchMap','Scan the map','class="vdc-secondary"'))+'</footer></article>';
  }).join('');
  const progress='<div class="vdc-contract-progress"><div><b>'+complete+' / '+kinds.length+' complete</b><small>'+(ready?ready+' ready to claim':'Resets at 00:00 UTC')+'</small></div><progress max="'+kinds.length+'" value="'+complete+'" aria-label="Daily contracts completed"></progress></div>';
  return progress+'<div class="vdc-cards">'+cards+'</div>'+(old.length?'<details class="vdc-archive"><summary>Unclaimed from earlier days <b>'+old.length+'</b></summary>'+old.map(([d,k,row])=>'<div class="vdc-past-row"><div><b>'+esc(groups[k].label[(Number(d)+kinds.indexOf(k))%3])+'</b><small>'+cost(row.pack)+'</small></div>'+btn('claim','Claim','data-kind="'+k+'" data-day="'+d+'" class="vdc-claim"')+'</div>').join('')+'</details>':'');
 }
 function convoy(t){
  const i=convoyInfo(t),s=i.s,n=convoyNode(i),q=squad();
  if(i.locked)return '<article class="vdc-result"><b>Unlocks at HQ 4</b><p>'+(i.open?'Current window closes: '+date(i.w.end):'Next window: '+date(i.w.start))+'</p></article>';
  if(s?.status==='moving')return s.end<=t?'<article class="vdc-result"><b>Finalizing return</b></article>':'<article class="vdc-result"><b>Squad en route</b><p>Returns in <time data-clock="'+s.end+'">'+clockText(Math.max(0,s.end-t))+'</time>.</p></article>';
  if(s?.status==='resolved')return '<article class="vdc-result"><b>Operation complete</b><p>'+esc(s.summary)+'</p><p>One result per window.</p></article>';
  if(!i.open)return '<article class="vdc-result"><b>Quiet airwaves</b><p>Next window: '+date(i.w.start)+' to '+date(i.w.end)+'.</p></article>';
  if(!n)return '<article class="vdc-result"><b>No accessible route</b><p>Open a district to reach the convoy before '+date(i.end)+'.</p></article>';
  const where='<p class="vdc-result vdc-route">'+esc(n.name)+' · '+esc(districtName(n))+' '+btn('convoyMap','Locate on map','class="vdc-secondary"')+'</p>';
  if(!s)return where+'<article class="vdc-result"><b>Unidentified convoy</b><p>Closes '+date(i.end)+'.</p>'+btn('convoyScout','Scout signal · '+targetScanSeconds()+'s')+'</article>';
  if(s.status==='scouting')return where+'<article class="vdc-result"><b>Reading the signal</b><p><time data-clock="'+s.until+'">'+clockText(Math.max(0,s.until-t))+'</time></p></article>';
  const busy=marchPoolFull('attack')||save.marches.some(m=>m.id===n.id);
  const scale=1+Math.max(0,s.hq-4)*.19,pay=pack=>cost(pack.map(v=>Math.floor(v*scale)));
  return where+'<div class="vdc-cards"><article class="vdc-result"><h3>Escort</h3><p>Guaranteed supplies, no losses. '+pay([170,105,9])+'.</p>'+btn('escort','Dispatch escort',!q.count||busy?'disabled':'')+'</article>'+
   '<article class="vdc-result"><h3>Intercept</h3><p>'+q.count+' ready · '+(q.count?odds(q,s.defense)+'% chance':'No squad available')+' · Firewall '+s.defense+'.</p><p>Win: '+pay(INTERCEPT_PACK)+' and '+(findTargets().length?'a chassis is available':'no eligible chassis right now')+'. Units lost: '+Math.floor(q.count*.09)+' on a win, '+Math.max(1,Math.ceil(q.count*.23))+' on a loss.</p>'+btn('intercept','Dispatch intercept',!q.count||busy?'disabled':'')+'</article></div>'+(busy?'<p class="vdc-hint">Free an attack slot and wait for any squad at this site to return.</p>':'')+(!q.count?'<p class="vdc-hint">Train a squad before dispatching.</p>':'');
 }
 function rewardCounts(){
  const contracts=Object.values(save.districtWorks?.days||{}).reduce((total,row)=>total+kinds.filter(k=>row?.[k]?.done&&!row[k]?.claimed).length,0);
  return {contracts,relay:Number(Boolean(window.ViceRelaySurvey?.claimable())),convoy:0};
 }
 function paintRewardBadges(){
  const ready=rewardCounts(),total=ready.contracts+ready.relay;
  button.dataset.ready=String(total>0);
  button.setAttribute('aria-label',total?'Daily Contracts · '+total+' '+(total===1?'reward':'rewards')+' ready':'Daily Contracts');
  const map=document.getElementById('navDistrictReady'),mapButton=map?.closest?.('button');
  if(map){map.hidden=!total;if(mapButton)mapButton.setAttribute('aria-label',total?'Map · District rewards ready':'Map');}
  if(dialog?.open)dialog.querySelectorAll('[data-vdc-tab]').forEach(b=>{
   const count=ready[b.dataset.vdcTab]||0,indicator=b.querySelector?.('.vdc-tab-ready');
   if(indicator){indicator.hidden=!count;indicator.textContent=count>9?'9+':String(count);}
   const info=tabs.find(x=>x.id===b.dataset.vdcTab);
   if(info)b.setAttribute('aria-label',info.name+(count?' · '+count+' '+(count===1?'reward':'rewards')+' ready':''));
  });
  return total;
 }
 function paint(){
  if(!dialog?.open)return;
  const t=Date.now(),html=tab==='convoy'?convoy(t):tab==='relay'?(window.ViceRelaySurvey?.html(t)||''):contracts(t);
  if(dialog.dataset.active!==tab||!last){
   const info=tabs.find(x=>x.id===tab);
   dialog.dataset.active=tab;
   dialog.querySelector('.vdc-title').textContent=info.name;
   dialog.querySelector('.vdc-header-kicker').textContent=info.kicker;
   dialog.querySelector('.vdc-header-deck').textContent=info.deck;
   dialog.querySelectorAll('[data-vdc-tab]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.vdcTab===tab)));
  }
  paintRewardBadges();
  const body=dialog.querySelector('.vdc-body');
  if(last!==html){
   const selected=body.contains(document.activeElement)?document.activeElement:null;
   const saved=selected?.matches('button')?{...selected.dataset}:null;
   const archive=body.querySelector('.vdc-archive')?.open;
   body.innerHTML=html;last=html;
   if(archive&&body.querySelector('.vdc-archive'))body.querySelector('.vdc-archive').open=true;
   if(saved)Array.from(body.querySelectorAll('button')).find(b=>Object.entries(saved).every(([k,v])=>b.dataset[k]===v)&&!b.disabled)?.focus({preventScroll:true});
  }
 }
 function open(request){
  if(mapLayer!=='city'||!save.classId)return;
  if(globalThis.ViceContractsHubEnabled){window.ViceContractsHub?.open();return;}
  if(tabs.some(item=>item.id===request))tab=request;
  if(!tabs.some(item=>item.id===tab))tab='contracts';
  if(!dialog){
   dialog=document.createElement('dialog');dialog.id='vdcDialog';dialog.setAttribute('aria-labelledby','vdcTitle');
   dialog.innerHTML='<header class="vdc-head"><div class="vdc-hero-art" aria-hidden="true"><img alt="" src="assets/district-command/command-outpaint.webp" width="1440" height="480"></div><div class="vdc-header-text"><small class="vdc-header-kicker"></small><h2 class="vdc-title" id="vdcTitle">Daily Contracts</h2><p class="vdc-header-deck"></p></div><form method="dialog"><button aria-label="Close district operations" autofocus>×</button></form></header><div role="group" class="vdc-tabs" aria-label="District operations">'+tabs.map(item=>'<button type="button" data-vdc-tab="'+item.id+'" aria-pressed="false">'+art(item.icon)+'<span>'+item.name+'</span><i class="vdc-tab-ready" hidden aria-hidden="true"></i></button>').join('')+'</div><div class="vdc-body"></div>';
   document.body.append(dialog);
   dialog.addEventListener('click',event=>{
    const target=event.target.closest('button');if(!target||target.disabled)return;
    if(target.dataset.vdcTab){if(tabs.some(item=>item.id===target.dataset.vdcTab)&&tab!==target.dataset.vdcTab){tab=target.dataset.vdcTab;last='';paint();dialog.querySelector('.vdc-body').scrollTop=0;}return;}
    const {districtAction:a,kind,day}=target.dataset;
    if(a?.startsWith('relay-')&&window.ViceRelaySurvey?.action(a.slice(6),locate,paint))return;
    if(a==='assign'&&groups[kind])assign(kind);
    if(a==='rotate'&&groups[kind])swapOffer(kind);
    if(a==='claim'&&groups[kind])claim(Number(day),kind);
    if(a==='searchMap'){dialog.close();scan();return;}
    if(a==='convoyScout')scoutConvoy();
    if(a==='convoyMap')locate(convoyNode(convoyInfo()),false);
    if(a==='escort'||a==='intercept')launchConvoy(a);
   });
  }
  if(!dialog.open){dialog.querySelector('.vdc-body').scrollTop=0;dialog.showModal();}
  last='';paint();
 }
 function recoverExpiredConvoys(t){
  let changed=false;
  for(const [key,row] of Object.entries(state().convoys)){
   if(row?.status!=='moving'||!Number.isFinite(row.end)||row.end>t||!Array.isArray(row.pack)||row.pack.length!==3)continue;
   if(save.marches.some(m=>String(m.districtConvoy)===key)||String(save.sortie?.districtConvoy)===key)continue;
   // The ordinary return path may already have restored this orphan's squad.
   // Settle the saved event outcome without adding any surviving viruses twice.
   if(settle({districtConvoy:key,end:row.end},null,[]))changed=true;
  }
  if(changed)persist();
  return changed;
 }
 function tick(){
  const t=Date.now();recoverExpiredConvoys(t);
  if(globalThis.ViceContractsHubEnabled){pins=[];button.hidden=screen!=='map'||mapLayer!=='city'||!save.classId;return;}
  const i=convoyInfo(t);
  if(i.s?.status==='scouting'&&i.s.until<=t){i.s.status='scouted';persist();}
  const d=dayAt(t),s=state();
  pins=kinds.flatMap(k=>{const r=s.days[d]?.[k];return r&&!r.done?[[r.id,groups[k].color,false]]:[];});
  const n=i.open&&!i.locked&&i.s?.status!=='resolved'?convoyNode(i):null;
  if(n)pins.push([n.id,'#c79aff',true]);
  const relay=window.ViceRelaySurvey?.target();if(relay)pins.push([relay.id,'#86f7ef',true]);
  button.hidden=screen!=='map'||mapLayer!=='city'||!save.classId;
  const claimable=paintRewardBadges();
  if(dialog?.open){
   const signature=[d,i.key,i.s?.status,i.open,save.marches.length,Math.floor(t/5000),claimable].join('/');
   if(dialog.dataset.stamp!==signature){dialog.dataset.stamp=signature;paint();}
  }
 }
 function marker(g,node,p,size){
  const pin=pins.find(p=>p[0]===node.id);if(!pin)return;
  const x=p.x+Math.min(13,size*.28),y=p.y-Math.min(18,size*.62),r=pin[2]?5.5:4.5;
  g.save();g.fillStyle='#122237';g.strokeStyle=pin[1];g.lineWidth=1.5;
  g.beginPath();g.moveTo(x,y-r);g.lineTo(x+r,y);g.lineTo(x,y+r);g.lineTo(x-r,y);g.closePath();g.fill();g.stroke();g.restore();
 }
 button=document.createElement('button');button.id='vdcMapEntry';button.type='button';button.hidden=true;
 const navTitle=globalThis.ViceContractsHubEnabled?'Contracts':'Daily Contracts';button.setAttribute('aria-label',navTitle);button.title=navTitle;
 button.innerHTML=art('dispatch-beacon','vdc-map-icon')+'<span class="vdc-map-ready" aria-hidden="true"></span>';button.onclick=()=>{const ready=rewardCounts();open(!ready.contracts&&ready.relay?'relay':'contracts');};
 document.getElementById('vaultMapEntry').after(button);
 setInterval(tick,850);tick();
 return {scan:(node,t)=>!globalThis.ViceContractsHubEnabled&&stamp('recon',node,t),settle,marker,open,windows,rewardCounts:()=>globalThis.ViceContractsHubEnabled?{contracts:0,relay:0,convoy:0}:rewardCounts()};
})();
