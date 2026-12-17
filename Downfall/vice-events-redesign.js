'use strict';
window.ViceEventsPreview=(()=>{
 const rotationPaused=()=>globalThis.ViceCalendarRotation?.enabled===false;
 const DAY=86400000, HOUR=3600000, DAY0=Date.UTC(2026,11,14);
 const art={boss:'assets/vice-redesign/ghostlight.webp',salvage:'assets/vice-redesign/salvage.webp',rush:'assets/vice-redesign/signal.webp',eclipse:'assets/blackglass-eclipse/hero.webp'};
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const fmt=n=>new Intl.NumberFormat('en-GB').format(n);
 const day=n=>Math.floor(n/DAY)*DAY;
 const date=n=>new Intl.DateTimeFormat('en-GB',{weekday:'short',day:'numeric',month:'short',timeZone:'UTC'}).format(n);
 const time=n=>new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',timeZone:'UTC',hour12:false}).format(n)+' UTC';
 const week=n=>day(n)-((new Date(n).getUTCDay()+6)%7)*DAY;
 const state=()=>save.eventsRedesign??={v:1,salvage:{},rush:null};
 const nextRun=n=>DAY0+(Math.floor((n-DAY0)/7/DAY)*7+2)*DAY;
 const runAt=n=>{
  let start=nextRun(n);
  if(n>=start+2*DAY)start+=7*DAY;
  return {start,end:start+2*DAY};
 };
 const inWindow=(n,a,b)=>a<=n&&n<b;
 const active=(n,a,b)=>a < n+DAY&&n<b;
 const milestones=[
  {id:'hq2',name:'Reach HQ 2',p:15,when:()=>level('core')>=2},
  {id:'hq3',name:'Reach HQ 3',p:25,when:()=>level('core')>=3},
  {id:'hq4',name:'Reach HQ 4',p:40,when:()=>level('core')>=4},
  {id:'research',name:'Finish two research upgrades',p:20,when:()=>researchSum()>=2},
  {id:'district',name:'Defeat a World Map district boss',p:35,when:()=>nodes.some(n=>layerOf(n)==='city'&&n.boss&&Boolean(save.cleared[n.id]))}
 ];
 function begin(n=Date.now(),explicit=false){
  if(rotationPaused())return false;
  const s=state();
  if(!save.classId||s.rush)return false;
  // First Signal is written by the existing onboarding flow. Its start also
  // lets fresh headless preview saves enter without enrolling veteran saves.
  const first=Number(save.firstSignal?.start);
  if(!explicit&&(!Number.isFinite(first)||first>n||n-first>=72*HOUR))return false;
  const started=explicit?n:first;
  const sim=globalThis.ViceSimPlayers?.roster(save,started)?.slice(0,8);
  s.rush={start:started,end:started+72*HOUR,marks:{},supply:false,wave:false,
   ...(sim?.length===8?{rivals:sim.map(({id,name,portrait})=>({id,name,portrait}))}:{})};
  persist();return true;
 }
 function refreshRush(n=Date.now()){
  if(rotationPaused())return false;
  begin(n);
  const r=state().rush;
  if(!r||!inWindow(n,r.start,r.end))return false;
  let changed=false;
  for(const m of milestones)if(!r.marks[m.id]&&m.when()){r.marks[m.id]=n;changed=true;}
  if(changed)persist();
  return changed;
 }
 const points=r=>milestones.reduce((sum,m)=>sum+(r.marks[m.id]?m.p:0),0);
 const rivalTimes=[
  [3,10,33,17,47],[2,14,58,29,66],[6,26,67,37,90],[5,23,85,45,71],
  [10,30,90,31,95],[12,39,96,45,95],[13,60,100,71,96],[19,51,95,69,96]
 ];
 function ladder(r,n){
  const elapsed=Math.max(0,Math.min(72,(n-r.start)/HOUR));
  const rivals=rivalTimes.map((times,i)=>({
   name:r.rivals?.[i]?.name||commandRoster[i]?.name||'Rookie '+(i+1),
   identitySeed:r.rivals?.[i]?.id,portrait:r.rivals?.[i]?.portrait,
   pts:milestones.reduce((sum,m,k)=>sum+(elapsed>=times[k]?m.p:0),0),
   reached:r.start+Math.max(0,...times.filter(t=>elapsed>=t))*HOUR,you:false
  }));
  const stamps=milestones.map(m=>r.marks[m.id]).filter(Boolean);
  const reached=stamps.every(t=>Number.isFinite(t)&&t>=r.start&&t<=r.end)
   ?Math.max(r.start,...stamps):Infinity;
  return [...rivals,{name:save.name||'You',pts:points(r),reached,you:true}].sort((a,b)=>
   b.pts-a.pts||a.reached-b.reached||Number(a.you)-Number(b.you));
 }
 function firstWave(){
  const r=state().rush;
  return Boolean(r&&r.wave);
 }
 const rewardText=values=>values.map((n,i)=>fmt(n)+' '+['Parts','Data','Cells'][i]).join(' · ');
 const eventBtn=(action,label,opts='')=>'<button type="button" data-vxp="'+action+'" '+opts+'>'+label+'</button>';
 const badge=(n,plain=false)=>n?'<span class="vx-claim'+(plain?' vx-claim-compact':'')+'" aria-label="'+n+' reward'+(n===1?'':'s')+' ready"><i aria-hidden="true"></i>'+n+(plain?'':' ready')+'</span>':'';
 const eventClaimMark=(n,theme)=>n?'<span class="vx-event-claim-mark" data-claim-theme="'+theme+'" aria-label="'+n+' reward'+(n===1?'':'s')+' ready to claim"><i aria-hidden="true"></i><b>'+n+'</b></span>':'';
 const claimReady=n=>{
  if(rotationPaused())return {rush:0,salvage:0};
  const run=runAt(n),salvage=save.eventsRedesign?.salvage?.[run.start],r=save.eventsRedesign?.rush;
  const p=r?points(r):0;
  const rush=Number(Boolean(r&&!r.supply&&p>=25))+Number(Boolean(r&&!r.wave&&n>=r.end&&p>0&&ladder(r,n).findIndex(row=>row.you)<3));
  return {rush,salvage:Number(Boolean(level('core')>=8&&inWindow(n,run.start,run.end)&&salvage?.scouted&&!salvage.route))};
 };
 const bg=name=>'--vxp-art:url('+art[name]+')';
 const vaultDoor=()=>document.getElementById('vaultMapEntry')?.click();
 function specialRibbon(title,note=''){
  return '<div class="pp-lock-band vx-state-ribbon"><span class="pp-lock-text"><strong><span aria-hidden="true" class="pp-no-entry-glyph"></span>'+esc(title)+'</strong>'+(note?'<small>'+esc(note)+'</small>':'')+'</span></div>';
 }
 window.ViceSpecialRibbon=specialRibbon;
 const specialOrder=cards=>{
  const available=[],unavailable=[];
  for(const card of cards)if(card)(/^<article\b[^>]*\bdata-vx-inactive="true"/.test(card)?unavailable:available).push(card);
  return available.join('')+unavailable.join('');
 };
 function specialEvents(n){
  const hq=level('core'), snapshot=eventClaimSnapshot(n),ready=snapshot.special,dest=snapshot.destinations||{};
  const edition=globalThis.ViceVault?.featuredWeek?.(hq,n);
  const ending=edition?.end??(week(n)+7*DAY);
  const boss=edition?.title??globalThis.ViceVault?.featuredBossName?.(hq)??'Ghostlight Sentinel';
  const bossTitle=esc(boss).replace(' ','<br> ');
  const eclipse=globalThis.ViceEclipse?.status?.();
  const eclipseStatus=!eclipse?.unlocked?'Unlocks at HQ 5':eclipse.active?'Scoring ends '+date(eclipse.end):'Claim week · ends '+date(eclipse.next);
  const vault='<article class="vxp-signature vx-special-vault" '+(edition?'data-vault-theme="'+edition.id+'"':'style="'+bg('boss')+'"')+'><div class="vx-signature-copy"><span class="vx-kicker">BLACKOUT VAULT · WEEKLY BOSS</span><h2>'+bossTitle+'</h2><p>'+esc(edition?.copy??'Record your best daily damage and earn a gear module.')+'</p><span class="vx-status">'+(edition?.preview?'Design preview · Week '+edition.week:'Resets '+date(ending)+' · 00:00 UTC')+'</span><div class="vx-preview-tools">'+eventBtn('vault',(edition?.preview?'Open preview':'Open Blackout Vault')+eventClaimMark(edition?.preview?0:ready.vault,'vault'))+(dest.vaultItems?eventBtn('claim-vault-items','Voucher in Items'+eventClaimMark(dest.vaultItems,'vault')):'')+(dest.vaultMail?eventBtn('claim-mail-vault','Rewards in Mail'+eventClaimMark(dest.vaultMail,'vault')):'')+(edition?.previewEnabled?eventBtn('vault-next','Next week ›'):'')+'</div></div></article>';
  const eclipseInactive=eclipse&&(!eclipse.unlocked||!eclipse.active);
  const eclipseCard=eclipse?'<article class="vxp-signature vx-special-eclipse'+(eclipseInactive?' vx-inactive-event':'')+'"'+(eclipseInactive?' data-vx-inactive="true"':'')+' style="'+bg('eclipse')+'"><div class="vx-signature-copy"><span class="vx-kicker">FLAGSHIP EVENT · EVERY OTHER WEEK</span><h2 class="eclipse-wordmark"><img src="assets/blackglass-eclipse/wordmark.webp" alt="Blackglass Eclipse" decoding="async"></h2>'+(eclipseInactive?'':'<p>Earn exclusive skins, avatars and an Operator through the reward vault.</p><span class="vx-status">'+eclipseStatus+'</span>')+'<div class="vx-special-actions">'+(eclipse.unlocked?'<button type="button" data-eclipse="open">'+(eclipse.active?'Open Eclipse':'View results')+eventClaimMark(ready.eclipse,'eclipse')+'</button>':'<button type="button" disabled>Access Denied</button>')+(dest.eclipseMail?eventBtn('claim-mail-eclipse','Rewards in Mail'+eventClaimMark(dest.eclipseMail,'eclipse')):'')+'</div></div>'+(eclipseInactive?specialRibbon(eclipse.unlocked?'Scoring ended':'Unlocks at HQ5',eclipse.unlocked?'Next edition '+date(eclipse.next):'Return when your HQ is ready'):'')+'</article>':'';
  return '<section class="vx-specials" aria-label="Special Events">'+specialOrder([vault,eclipseCard,globalThis.ViceSignalSiegeEvent?.card(),globalThis.ViceMosaicEvent?.card(),globalThis.VicePatchEvent?.card()])+'</section>';
 }
 function salvageSchedule(n,run){
  const starts=n<run.start,target=starts?run.start:run.end;
  const dateLabel=new Intl.DateTimeFormat('en-GB',{weekday:'long',day:'numeric',month:'long',timeZone:'UTC'}).format(target);
  return '<dl class="vxp-schedule"><div class="vxp-schedule-hq"><dt>Requirement</dt><dd>HQ 8 required</dd></div><div class="vxp-schedule-date"><dt>'+(starts?'Starts':'Ends')+'</dt><dd>'+dateLabel+'</dd></div><div class="vxp-schedule-time"><dt>Time</dt><dd>'+time(target)+'</dd></div></dl>';
 }
 function briefDate(n){
  const d=new Date(n);return {short:new Intl.DateTimeFormat('en-GB',{weekday:'short',timeZone:'UTC'}).format(d),number:d.getUTCDate(),month:new Intl.DateTimeFormat('en-GB',{month:'short',timeZone:'UTC'}).format(d)};
 }
 function briefButton(attr,title,copy,symbol,src='',ready=0){
  return '<button type="button" class="vx-event-row" '+attr+'>'+(src?'<img src="'+src+'" alt="" loading="lazy" decoding="async">':'<span class="vx-row-symbol" aria-hidden="true">'+esc(symbol)+'</span>')+'<span><b>'+esc(title)+'</b><small>'+esc(copy)+'</small></span>'+badge(ready,true)+'<i aria-hidden="true">›</i></button>';
 }
 function calendar(n){
  if(rotationPaused()){
   const rewards=eventClaimSnapshot(n);
   if(globalThis.ViceContractsHubEnabled)return '<div class="vx-calendar-stack">'+(globalThis.ViceWeeklyCalendar?.calendar(save,n,level('core'),rewards.destinations)||'')+'<section class="vx-other" aria-label="Current events"><div class="vxp-box"><h3>Contracts</h3><p>Daily, Weekly and Monthly goals for your HQ.</p>'+eventBtn('contracts','Open Contracts'+eventClaimMark(rewards.contracts,'contracts'))+'</div></section></div>';
   const convoy=globalThis.ViceEventIntel?.card(n,false)||'';
   const winter=globalThis.ViceWinterSignalEnabled===false?'':(window.viceWinter?.card()||'');
   const field=rewards.extra.field?briefButton('data-vxp="claim-field"','District Daily Contracts','Completed Field Dispatches','◇','',rewards.extra.field):'';
   return '<div class="vx-calendar-stack"><section class="vx-other" aria-label="Current events">'+convoy+winter+field+'</section></div>';
  }
  const base=day(n),at=base+selected*DAY,run=runAt(n),r=state().rush,days=Array.from({length:7},(_,i)=>base+i*DAY);
  const rewards=eventClaimSnapshot(n);
  const recentRush=r&&n>=r.end&&!(r.supply&&r.wave);
  const normal=t=>Object.keys(eventSeries).map(id=>eventWindow(id,t)).filter(q=>active(t,q.start,q.end));
  const count=t=>normal(t).length+Number(active(t,run.start,run.end))+Number(Boolean(r&&active(t,r.start,r.end)));
  const specialCount=1+Number(Boolean(globalThis.ViceEclipse?.enabled));
  const weekday=days.map((t,i)=>{
   const b=briefDate(t),q=count(t),ready=i===0?Object.values(rewards.byRound).reduce((a,b)=>a+b,0)+rewards.extra.rush+rewards.extra.salvage:0;
   return eventBtn('day'+i,'<span>'+(i===0?'Today':b.short)+'</span><strong>'+b.number+'</strong><i aria-hidden="true" '+(!q?'hidden':'')+'></i>','aria-pressed="'+(i===selected)+'" '+(ready?'data-ready="true" ':'')+'aria-label="'+(i===0?'Today, ':'')+date(t)+' · '+q+' scheduled operations'+(ready?' · '+ready+' ready to claim':'')+'"');
  }).join('');
  // Highlight claimable / in-progress play without changing any event windows.
  const rows=normal(at).map(q=>{
   const config=eventSeries[q.id],live=q.start<=n&&n<q.end;
   const entry=save.circuitSeries?.[q.key],ready=live?(rewards.byRound[q.key]||0):0;
   const period=ready?'Reward ready · ends '+date(q.end-1):live?'Live · ends '+date(q.end-1):n<q.start?'Starts '+date(q.start):'Ended '+date(q.end-1);
   return {ready,priority:ready?0:live&&entry?.points>0?2:q.id==='daily'?3:4,deadline:q.end,html:briefButton('data-event-open="'+q.id+'" data-event-start="'+q.start+'" data-event-date="'+at+'"',config.title,period,'','assets/events/briefings/'+q.id+'.webp',ready)};
  });
  if(active(at,run.start,run.end)||(selected===0&&rewards.extra.salvage)){
   const locked=level('core')<8,done=state().salvage[run.start]?.route;
   const title=locked?'HQ 8 required':done?'Route complete':n<run.start?'Starts '+date(run.start):'Live · ends '+date(run.end-1);
   const ready=rewards.extra.salvage;
   rows.push({ready,priority:ready?0:locked||done?7:5,deadline:run.end,html:briefButton('data-vxp="salvage"','Salvage Run',ready?'Safe haul ready':title,'',art.salvage,ready)});
  }
  if(r&&(active(at,r.start,r.end)||(selected===0&&(recentRush||rewards.extra.rush)))){
   const ready=rewards.extra.rush;
   rows.push({ready,priority:ready?0:1,deadline:r.end,html:briefButton('data-vxp="rush"','Signal Rush',n<r.end?'Rookie standings · ends '+date(r.end):'Results and claims','',art.rush,ready)});
  }
  rows.sort((a,b)=>a.priority-b.priority||a.deadline-b.deadline);
  const shortlist=rows.slice(0,2).map(r=>r.html).join(''),rest=rows.slice(2).map(r=>r.html).join('');
  const tucked=rows.slice(2).reduce((acc,r)=>acc+(r.ready||0),0);
  const expansion=rest?'<details class="vx-more-events" data-vxp-more '+(agendaExpanded?'open':'')+'><summary>All scheduled events <span>'+rows.length+'</span>'+badge(tucked)+'</summary><div class="vx-event-list">'+rest+'</div></details>':'';
  const convoy=selected===0?(globalThis.ViceEventIntel?.card(n,false)||''):'';
  const winter=(selected===0||rewards.extra.winter)?(window.viceWinter?.card()||''):'';
  const prestige=(selected===0||rewards.extra.prestige)?(globalThis.VicePrestigeRotation?.card(n)||''):'';
  const extra=(html,title,note,id='',ready=0)=>html?'<details class="vx-extra" '+(id?'data-vxp-extra="'+id+'" '+(expandedExtra.has(id)?'open':''):'')+'><summary><span><b>'+title+'</b><small>'+note+'</small></span>'+badge(ready)+'<i aria-hidden="true">›</i></summary>'+html+'</details>':'';
  const entryBanner=(attr,kind,title,caption,ready)=>'<button type="button" class="vx-entry-banner vx-entry-'+kind+'" '+attr+'><span><b>'+title+'</b><small>'+caption+'</small></span>'+badge(ready)+'<i aria-hidden="true">›</i></button>';
  const specials=entryBanner('data-vxp="special"','special','Special Events',globalThis.ViceSignalSiegeEvent?'Rotating boss battles, class wheels and special challenges':specialCount===2?'Blackout Vault &amp; Blackglass Eclipse':'Blackout Vault weekly boss',rewards.specialCount);
  const archive=entryBanner('data-event-view="results"','archive','Past Event Rewards','Claim prizes from completed events',rewards.past);
  const field=rewards.extra.field?briefButton('data-vxp="claim-field"','District Daily Contracts','Completed Field Dispatches','◇','',rewards.extra.field):'';
  const relay=rewards.extra.relay?briefButton('data-vxp="claim-relay"','Relay Circuit','Completed relay route','◇','',rewards.extra.relay):'';
  return '<div class="vx-calendar-stack">'+specials+'<section class="vxp-calendar vx-calendar"><header class="vx-calendar-head"><div><small class="vx-kicker">OPERATIONS CALENDAR</small><h2>'+briefDate(base).month+' '+new Date(base).getUTCFullYear()+'</h2></div><span>UTC</span></header><div class="vx-days" role="group" aria-label="Select an event date">'+weekday+'</div>'+
   '<section class="vx-agenda" aria-label="Scheduled events"><header><h3>'+date(at)+'</h3><span>'+count(at)+' scheduled</span></header><div class="vx-event-list">'+(shortlist||'<p>No operations scheduled for this date.</p>')+'</div>'+expansion+'</section></section>'+
   '<section class="vx-other" aria-label="Other event entries">'+archive+field+relay+extra(convoy,'Ghost Convoy','World Map operation','convoy')+extra(winter,'Winter Signal','Seasonal missions and HQ skin','winter',rewards.extra.winter)+extra(prestige,'Obsidian Rotation','Weekly Prestige objectives','prestige',rewards.extra.prestige)+'</section></div>';
 }
 function renderRush(n){
  const r=state().rush;
  if(!r)return '';
  const ranks=ladder(r,n), rank=ranks.findIndex(x=>x.you)+1, eligible=points(r)>=25,done=n>=r.end;
  return '<section class="vxp-detail" aria-label="Signal Rush">'+eventBtn('back','‹ Events')+'<article class="vxp-hero vxp-rush" style="'+bg('rush')+'"><span class="vxp-kicker">Rookie competition · 72 hours</span><h2>Signal Rush</h2><p>'+(done?'Results locked':'Ends '+date(r.end)+' · '+time(r.end))+'</p><p>One entry. Score each milestone once.</p></article><article class="vxp-box"><h3>Your milestones</h3><ul>'+milestones.map(m=>'<li>'+esc(m.name)+' <b>'+(r.marks[m.id]?'Done · ':'+')+m.p+' pts</b></li>').join('')+'</ul></article>'+
   '<article class="vxp-box"><h3>Rookie standings</h3><p>Same milestones, same 72-hour window. Other operators shown are simulated.</p>'+VicePodium.render(ranks.map((x,i)=>podiumOperator(x,{rank:i+1,score:x.pts,detail:x.you?'You':'Simulated'})),{title:'Rookie standings',metric:'Points'})+'</article>'+
   '<article class="vxp-box"><h3>Rewards</h3><p><b>Rookie supplies</b> · earn 25 points</p>'+(r.supply?'<p>Supply reward claimed</p>':eventBtn('supplies','Claim rookie supplies',eligible?'':'disabled'))+'<p><b>First Wave</b> · finish in the top three. Permanent cosmetic profile badge.</p>'+
   (r.wave?'<p>First Wave earned.</p>':eventBtn('wave','Claim First Wave',done&&rank<=3&&points(r)>0?'':'disabled'))+'</article></section>';
 }
 const squad=()=>{
  let room=squadLimit(),power=0;const entries=[];
  for(const virus of [...bots].reverse()){
   const stock=readyVirusTiers(virus);
   for(let tier=3;tier>0&&room>0;tier--){
    const count=Math.min(room,stock[tier-1]||0);
    if(count){entries.push({virus,tier,count});power+=count*virusFieldStat(virus,'power',tier);room-=count;}
   }
  }
  return {entries,count:squadLimit()-room,power:Math.floor(power*assaultFactor())};
 };
 const defense=300;
 const winChance=s=>Math.max(15,Math.min(95,Math.round(50+(s.power/defense-1)*45)));
 function renderSalvage(n){
  const run=runAt(n),s=state().salvage[run.start],sq=squad(),live=inWindow(n,run.start,run.end),locked=level('core')<8;
  return '<section class="vxp-detail" aria-label="Salvage Run">'+eventBtn('back','‹ Events')+'<article class="vxp-hero" style="'+bg('salvage')+'"><span class="vxp-kicker vxp-gold">Solo operation · 2 days</span><h2>Salvage Run</h2>'+salvageSchedule(n,run)+'<p>Scout here in the briefing once the operation opens. There is no convoy marker to find on the World Map. One haul per operation.</p></article>'+
  (!live||locked?'':s?.route?'<article class="vxp-box" role="status"><h3>Operation resolved</h3><p>'+esc(s.report)+'</p></article>':!s?.scouted?'<article class="vxp-box"><h3>Convoy signal received</h3><p>Verify what survived before choosing your route.</p>'+eventBtn('scout','Scout the convoy')+'</article>':
  '<article class="vxp-box"><h3>Open cargo</h3><p>Guaranteed '+rewardText([450,320,30])+'. No squad losses.</p>'+eventBtn('safe','Take the safe haul')+'</article><article class="vxp-box"><h3>Guarded transport</h3><p>Winning pays '+rewardText([620,420,34])+' and recovers an eligible chassis if you are missing one.</p><p>'+(sq.count?sq.count+' viruses ready · '+winChance(sq)+'% win chance. Lose up to 2 units on a failed raid.':'Train a virus squad to attempt this route.')+'</p>'+eventBtn('guarded','Attempt chassis recovery',sq.count?'':'disabled')+'</article>')+'</section>';
 }
 let selected=0, detail='',tab='calendar',agendaExpanded=false,oldRender=renderEvents;
 const expandedExtra=new Set();
 const top=()=>{const deck=document.getElementById('deck');if(deck)deck.scrollTop=0;};
 function back(){
  if(detail){const focus=detail;detail='';top();render();if(focus.startsWith('circuit-'))document.querySelector('[data-vxp="'+focus+'"]')?.focus({preventScroll:true});return true;}
  if(tab==='special'){tab='calendar';top();render();return true;}
  return false;
 }
 renderEvents=function(){
  if(eventView!=='calendar')return oldRender();
  const now=Date.now();refreshRush(now);eventRenderKey=eventScreenStamp(now);
  if(detail.startsWith('circuit-')&&globalThis.ViceWeeklyCalendar){
   const w=globalThis.ViceWeeklyCalendar.week(circuitWeek).find(q=>'circuit-'+q.id===detail);
   requestAnimationFrame(circuitBoard);
   return globalThis.ViceWeeklyCalendar.detail(save,w,now,level('core'),eventClaimSnapshot(now).destinations);
  }
  if(detail==='rush'||detail==='salvage')return '<section class="vxp-events" aria-label="Events">'+(detail==='rush'?renderRush(now):renderSalvage(now))+'</section>';
  const r=eventClaimSnapshot(now);
  const viewTab=(id,label,ready)=>eventBtn(id,'<span class="vx-tab-title">'+label+'</span>'+badge(ready,true),'class="vx-tab vx-tab-'+id+'" aria-pressed="'+(tab===id)+'"');
  const navigation='<div class="vx-sticky">'+eventBtn('exit','‹','class="vx-back" aria-label="Back"')+'<div class="vx-nav" role="group" aria-label="Events views">'+viewTab('calendar','Calendar',r.calendar)+viewTab('special','Special Events',r.specialCount)+'</div></div>';
  return '<section class="vxp-events vx-hub" aria-label="Events">'+navigation+(tab==='special'?specialEvents(now):calendar(now))+'</section>';
 };
 let circuitWeek=0,circuitPaint='';
 function circuitBoard(){
  if(screen!=='events'||!detail.startsWith('circuit-'))return;
  const target=document.querySelector('[data-wc-leader]');
  if(!target)return;
  const model=globalThis.ViceWeeklyCalendar,now=Date.now();
  const w=model.week(circuitWeek).find(q=>'circuit-'+q.id===detail);
  const standings=model.rankings(save,w,now,level('core'),save.name);
  const mine=standings.find(row=>row.you),top=standings.slice(0,10);
  const identity=row=>podiumOperator(row,{rank:row.rank,score:fmt(row.points),detail:row.you?'You':'HQ '+row.hq});
  const snapshot=JSON.stringify([w.key,top.map(r=>[r.id,r.points,r.rank,r.name]),mine?.rank,mine?.points]);
  if(target.innerHTML&&circuitPaint===snapshot)return;
  circuitPaint=snapshot;
  const safePodium=new Set(top.filter(r=>r.rank<=3).map(r=>r.rank)).size===top.filter(r=>r.rank<=3).length;
  const row=r=>'<li'+(r.you?' class="wc-me"':'')+'><b>#'+r.rank+'</b><span>'+esc(r.name)+'</span><strong>'+fmt(r.points)+' pts</strong></li>';
  target.innerHTML=!standings.length?'<p>No scores posted yet.</p>':safePodium&&globalThis.VicePodium?
   VicePodium.render(top.map(identity),{title:w.name+' rankings',metric:'Points',mine:mine?identity(mine):undefined}):
   '<ol class="wc-rows" aria-label="Rankings">'+top.map(row).join('')+'</ol>'+(mine&&!top.includes(mine)?'<ol class="wc-rows" aria-label="Your rank">'+row(mine)+'</ol>':'');
 }
 setInterval(circuitBoard,4000);
 const originalOpen=openMainTab;
 openMainTab=function(next){if(next==='events'){if(typeof syncEventRewardMail==='function')syncEventRewardMail();const ready=eventClaimSnapshot();selected=0;detail='';tab=((typeof weeklySiegeEventsLanding!=='undefined'&&weeklySiegeEventsLanding)||ready.specialCount>0&&!ready.calendar)?'special':'calendar';agendaExpanded=false;}return originalOpen(next);};
 const originalStart=FirstSignal.start;
 FirstSignal.start=function(rank){const result=originalStart(rank);if(result)begin(Date.now(),true);return result;};
 function resolveRun(route,n){
  const run=runAt(n),slot=state().salvage[run.start];
  if(level('core')<8||!inWindow(n,run.start,run.end)||!slot?.scouted||slot.route)return;
  let pack=[450,320,30],note='';
  if(route==='guarded'){
   const sq=squad();if(!sq.count)return;
   const won=Math.random()*100<winChance(sq);
   if(!won){
    let remaining=Math.min(2,sq.count);
    for(const p of [...sq.entries].reverse()){const take=Math.min(p.count,remaining);if(take)changeReadyVirusTier(p.virus,p.tier,-take);remaining-=take;if(!remaining)break;}
    pack=[0,0,0];note='The guards drove the squad off. '+Math.min(2,sq.count)+' viruses lost.';
   }else{
    pack=[620,420,34];
    const options=findTargets();
    const target=options.find(x=>hqRequirements(level('core')+1)?.slots?.includes(x.i))||options[0];
    note='Guarded convoy secured · '+rewardText(pack)+'.';
    if(target){
     save.chassisInventory[target.i].push(target.mk);
     save.foundMk[target.i]=Math.max(save.foundMk[target.i]||1,target.mk);
     const name=chassisName(target.i,target.mk)+' '+mkNames[target.mk];
     note+=' Chassis recovered: '+name+'.';
     incoming('Salvage Run · '+name,'Recovered from the guarded convoy. Equip it from Profile → Gear Finds.',null,'Equipment');
    }else note+=' All eligible chassis are already owned.';
   }
  }else note='Safe haul recovered · '+rewardText(pack)+'.';
  slot.route=route;slot.report=note;give(pack);persist();
 }
 window.addEventListener?.('vice:vault-edition-preview',()=>{if(screen==='events'&&eventView==='calendar'&&tab==='special')render();});
 document.addEventListener('toggle',e=>{
  if(!e.target.isConnected)return;
  if(e.target.matches?.('[data-vxp-more]'))agendaExpanded=e.target.open;
  const id=e.target.dataset?.vxpExtra;
  if(id){if(e.target.open)expandedExtra.add(id);else expandedExtra.delete(id);}
 },true);
 document.addEventListener('click',e=>{
  const b=e.target.closest('[data-vxp]');
  if(!b||b.disabled||screen!=='events')return;
  const a=b.dataset.vxp,n=Date.now();
  if(a==='exit'){goGameBack();return;}
  if(a.startsWith('claim-mail-')){openEventMail(a.slice(11),b.dataset.rewardKey||'');return;}
  if(a==='claim-vault-items'){openMainTab('inventory');return;}
  if(a==='vault'){vaultDoor();return;}
  if(a==='circuit-map'){openMainTab('map');if(mapLayer!=='city')changeMapLayer('city');return;}
  if(/^circuit-(recon|combat|mining)$/.test(a)&&globalThis.ViceWeeklyCalendar){circuitWeek=n;detail=a;top();render();document.querySelector('.wc-detail [data-vxp="back"]')?.focus({preventScroll:true});return;}
  if(a==='back'&&detail.startsWith('circuit-')){back();return;}
  if(a==='contracts'&&globalThis.ViceContractsHub){globalThis.ViceContractsHub.open();return;}
  if(rotationPaused()&&(/^(day[0-6]|rush|salvage|scout|safe|guarded|supplies|wave|claim-relay)$/.test(a)))return;
  if(a==='vault-next'){if(globalThis.ViceVault?.previewWeek?.(1)){render();document.querySelector('[data-vxp="vault-next"]')?.focus({preventScroll:true});}return;}
  if((a==='claim-field'||a==='claim-relay')&&globalThis.ViceDistrictContracts){
   openMainTab('map');if(mapLayer!=='city')changeMapLayer('city');
   globalThis.ViceDistrictContracts.open(a==='claim-relay'?'relay':'contracts');return;
  }
  if(a==='calendar'||a==='special'){tab=a;detail='';top();render();document.querySelector('.vx-nav [data-vxp="'+a+'"]')?.focus({preventScroll:true});return;}
  if(a==='rush'||a==='salvage'){detail=a;document.getElementById('deck').scrollTop=0;}
  if(a==='back'){detail='';document.getElementById('deck').scrollTop=0;}
  if(/^day[0-6]$/.test(a)){selected=Number(a[3]);agendaExpanded=false;render();document.querySelector('.vx-days [data-vxp="'+a+'"]')?.focus({preventScroll:true});return;}
  if(a==='scout'){
   const run=runAt(n);
   if(level('core')>=8&&inWindow(n,run.start,run.end)){state().salvage[run.start]??={scouted:true};persist();}
  }
  if(a==='safe'||a==='guarded')resolveRun(a,n);
  const r=state().rush;
  if(a==='supplies'&&r&&!r.supply&&points(r)>=25){r.supply=true;give([180,120,8]);persist();}
  if(a==='wave'&&r&&!r.wave&&n>=r.end&&points(r)>0&&ladder(r,n).findIndex(x=>x.you)<3){
   r.wave=true;persist();window.dispatchEvent(new CustomEvent('vice:first-wave-earned'));
  }
  render();
 });
 let claimPaint='';
 setInterval(()=>{
  const refreshed=refreshRush();
  if(screen!=='events'||eventView!=='calendar'||detail)return;
  const r=eventClaimSnapshot(),shade=JSON.stringify([r.special,r.calendar,r.destinations,r.contracts]);
  if(refreshed||shade!==claimPaint){claimPaint=shade;render();}
 },4000);
 const retiredMail=n=>{
  const r=save.eventsRedesign?.rush;if(!r)return [];
  const mail=[];
  if(!r.supply&&points(r)>=25)mail.push({key:'rush:'+r.start+':supply',title:'Signal Rush · Rookie supplies',body:'Earned milestone reward.',reward:[180,120,10]});
  if(!r.wave&&n>=r.end&&points(r)>0&&ladder(r,r.end).findIndex(row=>row.you)<3)mail.push({key:'rush:'+r.start+':wave',title:'Signal Rush · First Wave',body:'Your earned First Wave badge.',attachment:{kind:'first-wave'}});
  return mail;
 };
 return {hasFirstWave:firstWave,retiredMail,snapshot:()=>structuredClone(state()),calendar,runAt,ladder,back,claimReady};
})();
