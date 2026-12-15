'use strict';
window.ViceEventsPreview=(()=>{
 const DAY=86400000, HOUR=3600000, DAY0=Date.UTC(2026,11,14);
 const art={boss:'assets/vice-redesign/ghostlight.webp',salvage:'assets/vice-redesign/salvage.webp',rush:'assets/vice-redesign/signal.webp'};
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
  const s=state();
  if(!save.classId||s.rush)return false;
  // First Signal is written by the existing onboarding flow. Its start also
  // lets fresh headless preview saves enter without enrolling veteran saves.
  const first=Number(save.firstSignal?.start);
  if(!explicit&&(!Number.isFinite(first)||first>n||n-first>=72*HOUR))return false;
  const started=explicit?n:first;
  s.rush={start:started,end:started+72*HOUR,marks:{},supply:false,wave:false};
  persist();return true;
 }
 function refreshRush(n=Date.now()){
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
   name:commandRoster[i]?.name||'Rookie '+(i+1),
   pts:milestones.reduce((sum,m,k)=>sum+(elapsed>=times[k]?m.p:0),0),you:false
  }));
  return [...rivals,{name:save.name||'You',pts:points(r),you:true}].sort((a,b)=>b.pts-a.pts||Number(a.you)-Number(b.you));
 }
 function firstWave(){
  const r=state().rush;
  return Boolean(r&&r.wave);
 }
 const rewardText=values=>values.map((n,i)=>fmt(n)+' '+['Parts','Data','Cells'][i]).join(' · ');
 const eventBtn=(action,label,opts='')=>'<button type="button" data-vxp="'+action+'" '+opts+'>'+label+'</button>';
 const bg=name=>'--vxp-art:url('+art[name]+')';
 const vaultDoor=()=>document.getElementById('vaultMapEntry')?.click();
 function featured(now){
  const ending=week(now)+7*DAY;
  const name=typeof ViceVault.featuredBossName==='function'?ViceVault.featuredBossName(level('core')):'Ghostlight Sentinel';
  return '<article class="vxp-hero" style="'+bg('boss')+'"><span class="vxp-kicker">Weekly boss · Blackout Vault</span><h2>'+esc(name)+'</h2><p>Ends '+date(ending-1)+'</p><div class="vxp-reward"><img alt="" src="assets/blackout-vault/chip-0.webp"><span><small>Featured reward</small><b>Gear chip</b></span></div>'+eventBtn('vault','Open Blackout Vault')+'</article>';
 }
 function salvageSchedule(n,run){
  const starts=n<run.start,target=starts?run.start:run.end;
  const dateLabel=new Intl.DateTimeFormat('en-GB',{weekday:'long',day:'numeric',month:'long',timeZone:'UTC'}).format(target);
  return '<dl class="vxp-schedule"><div class="vxp-schedule-hq"><dt>Requirement</dt><dd>HQ 8 required</dd></div><div class="vxp-schedule-date"><dt>'+(starts?'Starts':'Ends')+'</dt><dd>'+dateLabel+'</dd></div><div class="vxp-schedule-time"><dt>Time</dt><dd>'+time(target)+'</dd></div></dl>';
 }
 function salvageCard(n,at,run){
  const locked=level('core')<8,s=state().salvage[run.start];
  return '<article class="vxp-card"><img alt="" src="'+art.salvage+'"><div><span class="vxp-kicker vxp-gold">Solo operation · 2 days</span><h3>Salvage Run</h3>'+salvageSchedule(n,run)+(s?.route?'<small>Route complete</small>':'')+'<small>Scout a downed convoy. Choose safe supplies or a guarded chassis recovery.</small>'+(locked?'<p class="vxp-locked">Unlocks at HQ 8</p>':'')+eventBtn('salvage',locked||n<run.start?'Operation briefing':'Open operation')+'</div></article>';
 }
 function rushCard(n){
  const r=state().rush;
  if(!r)return '';
  if(n>=r.end&&r.supply&&r.wave)return '';
  const rank=ladder(r,n).findIndex(x=>x.you)+1;
  return '<article class="vxp-card"><img alt="" src="'+art.rush+'"><div><span class="vxp-kicker">Rookie competition · 72 hours</span><h3>Signal Rush</h3><p>'+(n<r.end?'Ends '+date(r.end)+' · '+time(r.end):'Entry closed · results ready')+'</p><small>Rank '+rank+' · '+points(r)+' points · Simulated rookies</small>'+eventBtn('rush',n<r.end?'View standings':'View results')+'</div></article>';
 }
 function calendar(n){
  const base=day(n), at=base+selected*DAY, run=runAt(n),r=state().rush;
  const days=Array.from({length:4},(_,i)=>base+i*DAY);
  const strip=(a,b,label,more='')=>{
   const first=days.findIndex(t=>active(t,a,b));
   if(first<0)return '';
   const count=days.slice(first).filter(t=>active(t,a,b)).length;
   return '<div class="vxp-strip '+more+'" style="grid-column:'+(first+1)+' / span '+count+'">'+label+'</div>';
  };
  const old=Object.keys(eventSeries).filter(id=>id!=='foundry').map(id=>eventWindow(id,at)).filter(q=>active(at,q.start,q.end));
  const oldList=old.map(q=>'<button type="button" data-event-open="'+q.id+'" data-event-start="'+q.start+'" data-event-date="'+at+'" class="vxp-legacy"><img alt="" loading="lazy" src="assets/events/briefings/'+q.id+'.webp"><span><b>'+esc(eventSeries[q.id].title)+'</b><small>'+date(q.start)+' – '+date(q.end-1)+'</small></span></button>').join('');
  return '<section class="vxp-calendar"><div class="vxp-heading"><h2>Next four days</h2><small>UTC</small></div><div class="vxp-grid" aria-label="Event days">'+days.map((t,i)=>eventBtn('day'+i,i===0?'Today':i===1?'Tomorrow':date(t).split(' ')[0], 'aria-pressed="'+(i===selected)+'" aria-label="'+(i===0?'Today, ':'')+date(t)+'"')).join('')+
  strip(week(n),week(n)+7*DAY,'Blackout Vault')+strip(run.start,run.end,'Salvage Run','vxp-gold')+(r?strip(r.start,r.end,'Signal Rush','vxp-cyan'):'')+'</div></section>'+
  '<section class="vxp-agenda"><div class="vxp-heading"><h2>'+(selected===0?'Today &amp; upcoming':date(at))+'</h2></div>'+
  ((selected===0||active(at,run.start,run.end))?salvageCard(n,at,run):'')+
  ((selected===0||r&&active(at,r.start,r.end))?rushCard(n):'')+
  (oldList?'<details class="vxp-extra"><summary>More scheduled operations · '+old.length+'</summary><div>'+oldList+'</div></details>':'')+'</section>';
 }
 function renderRush(n){
  const r=state().rush;
  if(!r)return '';
  const ranks=ladder(r,n), rank=ranks.findIndex(x=>x.you)+1, eligible=points(r)>=25,done=n>=r.end;
  return '<section class="vxp-detail" aria-label="Signal Rush">'+eventBtn('back','‹ Events')+'<article class="vxp-hero vxp-rush" style="'+bg('rush')+'"><span class="vxp-kicker">Rookie competition · 72 hours</span><h2>Signal Rush</h2><p>'+(done?'Results locked':'Ends '+date(r.end)+' · '+time(r.end))+'</p><p>One entry. Score each milestone once.</p></article><article class="vxp-box"><h3>Your milestones</h3><ul>'+milestones.map(m=>'<li>'+esc(m.name)+' <b>'+(r.marks[m.id]?'Done · ':'+')+m.p+' pts</b></li>').join('')+'</ul></article>'+
   '<article class="vxp-box"><h3>Rookie standings</h3><p>Same milestones, same 72-hour window. Other operators shown are simulated.</p><ol>'+ranks.map(x=>'<li'+(x.you?' class="vxp-you"':'')+'>'+esc(x.name)+(x.you?' · You':' · Simulated')+' <b>'+x.pts+'</b></li>').join('')+'</ol></article>'+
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
 let selected=0, detail='',oldRender=renderEvents;
 renderEvents=function(){
  if(eventView!=='calendar')return oldRender();
  const now=Date.now();eventRenderKey=eventScreenStamp(now);
  refreshRush(now);
  return '<section class="vxp-events" aria-label="Events">'+
   (detail==='rush'?renderRush(now):detail==='salvage'?renderSalvage(now):featured(now)+calendar(now)+'<footer class="vxp-reward-footer"><button data-event-view="results" type="button">Past event rewards</button></footer>')+'</section>';
 };
 const originalOpen=openMainTab;
 openMainTab=function(next){if(next==='events'){selected=0;detail='';}return originalOpen(next);};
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
 document.addEventListener('click',e=>{
  const b=e.target.closest('[data-vxp]');
  if(!b||b.disabled||screen!=='events')return;
  const a=b.dataset.vxp,n=Date.now();
  if(a==='vault'){vaultDoor();return;}
  if(a==='rush'||a==='salvage'){detail=a;document.getElementById('deck').scrollTop=0;}
  if(a==='back'){detail='';document.getElementById('deck').scrollTop=0;}
  if(/^day[0-3]$/.test(a))selected=Number(a[3]);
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
 setInterval(()=>{const changed=refreshRush();if(changed&&screen==='events'&&eventView==='calendar')render();},4000);
 return {hasFirstWave:firstWave,snapshot:()=>structuredClone(state()),calendar,runAt,ladder};
})();
