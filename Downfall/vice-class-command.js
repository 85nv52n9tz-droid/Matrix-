(() => {
 'use strict';
 const bestFor={
  breaker:'First clears and early fights',
  warden:'Fighting often without running through your squad',
  runner:'Fast supply runs and last-minute reinforcements',
  salvager:'Stockpiling supplies for HQ upgrades',
  architect:'Preparing for Prestige and growing your base',
  seer:'Finding gear and scanning more often',
  custodian:'Holding alliance positions under pressure',
  forger:'Upgrading gear and construction for less',
  broker:'Making routine victories pay more',
  medic:'Boosting supplies from event rewards'
 };
 const progression=window.ViceClassProgression;
 const {perks,value,format,queueSpeed}=window.ViceClassPerks;
 const vipTag=c=>progression.routes[c.id].kind==='vip'?' data-class-vip-tier="'+progression.routes[c.id].level+'"':'';
 const primary=(id,rank)=>{const x=perks[id][0];return x.label+' · '+format(value(id,x.key,rank),x.unit);};
 const portrait=c=>'assets/vice-classes/'+(c.id==='runner'?'ghost-runner':c.id)+'.webp';
 const image=(c,cls='',eager=false)=>'<img class="'+cls+'" src="'+portrait(c)+'" alt="" '+(eager?'':'loading="lazy" ')+'decoding="async">';
 const timer=ms=>'<time data-class-clock="'+ms+'">…</time>';
 const state=(c,m)=>m.loadout.ids.includes(c.id)?'Active':m.owned.includes(c.id)?!m.slotted.includes(c.id)?'Benched · Rank '+m.rank(c.id):progression.routes[c.id].kind==='vip'?'VIP standby':'Rank '+m.rank(c.id):m.gate(c.id).label;
 const pendingCount=m=>m.draft?.filter((id,i)=>id!==m.slotted[i]).length||0;
 function pendingActions(m,inPreview=false){
  const count=pendingCount(m);
  if(!count)return '';
  return '<div class="cc-pending-swaps"><div><b>'+count+' '+(count===1?'swap':'swaps')+' selected</b><small>No changes until you apply.</small></div><div class="cc-pending-buttons">'+
   '<button type="button" class="cc-apply-swap" data-apply-hq-draft '+(m.hqSwapCooldown?'disabled':'')+'>Apply '+(count===1?'swap':count+' swaps')+'</button>'+
   (inPreview?'<button type="button" data-cc-close>Choose another operator</button>':'<button type="button" data-discard-hq-draft>Clear</button>')+'</div></div>';
 }
 const banner=()=>'<section class="cc-banner op-command-banner"><img class="op-command-art" src="assets/vice-classes/command.webp" alt="" decoding="async"><div><small>VICE / OPERATOR NETWORK</small><h2>Operator Command</h2><p>Manage your roster, equipment and field stats.</p></div></section>';
 function home(m){
  const slots=Array.from({length:3},(_,i)=>{
   const c=m.classes.find(v=>v.id===m.slotted[i]);
   if(c)return '<button type="button" data-inspect-class="'+c.id+'">'+image(c)+'<span><b>'+c.name+'</b><small>'+state(c,m)+'</small></span></button>';
   const open=i<m.slots;
   return '<button type="button" '+(open?'data-class-roster':'data-class-prism')+'><span class="cc-slot-icon" aria-hidden="true">'+(open?'+':'◇')+'</span><span><b>Slot '+(i+1)+'</b><small>'+(open?'Choose operator':m.slotOffer(i+1).label)+'</small></span></button>';
  }).join('');
  const roster=[...m.classes].sort((a,b)=>Object.keys(progression.routes).indexOf(a.id)-Object.keys(progression.routes).indexOf(b.id)).map(c=>'<button type="button" class="cc-card"'+vipTag(c)+' style="--cc-class:'+c.color+'" data-inspect-class="'+c.id+'">'+image(c,'cc-card-art',true)+(progression.routes[c.id].kind==='vip'?'<span class="cc-vip-crest">VIP '+progression.routes[c.id].level+'</span>':'')+(progression.routes[c.id].kind==='vip'&&!m.owned.includes(c.id)?'':'<span class="cc-card-status '+(m.loadout.ids.includes(c.id)?'cc-current':'')+'">'+state(c,m)+'</span>')+'<span class="cc-card-copy"><small>'+c.role+'</small><strong>'+c.name+'</strong><span>'+primary(c.id,m.rank(c.id))+'</span></span></button>').join('');
  const activeHQ=m.loadout.hq.filter(id=>id!==m.current.id).map(id=>m.classes.find(c=>c.id===id)?.name).filter(Boolean);
  const vipPanel=m.vipClass?'<section class="cc-active cc-active-vip" aria-label="Paired VIP operator">'+image(m.vipClass,'',true)+'<div><small>Paired VIP operator</small><strong>'+m.vipClass.name+'</strong><span>Rank '+m.rank(m.vipClass.id)+' · VIP '+progression.routes[m.vipClass.id].level+'</span></div><div class="cc-switch"><b>'+(m.vipCooldown?'Next VIP switch':'VIP switch ready')+'</b>'+(m.vipCooldown?timer(m.vipSwitchAt):'<small>Switches instantly</small>')+'</div></section>':
   '<section class="cc-vip-empty"><b>VIP slot</b><small>A licensed VIP operator runs alongside your HQ operators. One at a time.</small></section>';
  return '<div class="cc-command">'+
   '<section class="cc-active" aria-label="Current operator">'+image(m.current,'',true)+'<div><small>Operator lead</small><strong>'+m.current.name+'</strong><span>Rank '+m.rank(m.current.id)+' · '+m.current.role+'</span></div><div class="cc-switch"><b>'+'HQ swap'+'</b>'+(m.hqSwapCooldown?timer(m.hqSwapAt):'<small>Ready</small>')+'</div></section>'+(activeHQ.length?'<p class="cc-active-hq"><b>Also active:</b> '+activeHQ.join(' · ')+'</p>':'')+vipPanel+
   '<section aria-labelledby="cc-slots-title"><div class="cc-section-head"><h3 id="cc-slots-title">Operator slots</h3><small>'+m.slotted.length+' / '+m.slots+' equipped</small></div><div class="cc-slots">'+slots+'</div>'+pendingActions(m)+'</section>'+
   '<section id="ccRoster" aria-labelledby="cc-roster-title"><div class="cc-section-head"><h3 id="cc-roster-title">Operator roster</h3><small>'+m.classes.length+' specialities</small></div><p class="cc-intro">Five operators unlock through HQ, three through VIP, and two are reserved for future events. All equipped HQ operators grant their bonuses together. Only one VIP operator can be active. Tap an operator to preview it.</p><div class="cc-roster">'+roster+'</div></section></div>';
 }
 function detail(c,m){
  const kind=progression.routes[c.id].kind,vipCandidate=kind==='vip',other=vipCandidate?m.vipClass:kind==='event'&&progression.routes[m.current.id].kind==='event'?m.current:null;
  const otherId=other?.id,otherRank=otherId?m.rank(otherId):1;
  const owned=m.owned.includes(c.id),slotted=m.slotted.includes(c.id),current=m.loadout.ids.includes(c.id),rank=m.rank(c.id),effects=perks[c.id],active=perks[otherId]||[];
  const gate=m.gate(c.id),progress=m.progress(c.id),max=progression.MAX,cooldown=vipCandidate?m.vipCooldown:m.cooldown,switchAt=vipCandidate?m.vipSwitchAt:m.switchAt;
  const lead=c.id===m.current.id;
  const keys=[...new Set([...effects,...(!current?active:[])].map(row=>row.key))];
  const rows=keys.map(key=>{
   const pos=effects.findIndex(row=>row.key===key),row=effects[pos]||active.find(x=>x.key===key);
   const v=value(c.id,key,rank),a=value(otherId,key,otherRank);
   const role=pos===0?'Specialty':pos===1?(c.id==='architect'?'Supporting bonus · Campus operations':'Supporting bonus'):pos>=2?(c.id==='medic'?'Training bonus':c.id==='architect'?'Campus operations':'VIP bonus'):'Current operator only';
   return '<div data-perk-role="'+pos+'"'+(!current?' data-delta="'+(v>a?'gain':v<a?'loss':'same')+'"':'')+'><dt><small>'+role+'</small>'+row.label+'</dt><dd>'+(!current?'<span>'+format(a,row.unit)+'</span><span class="cc-arrow" aria-hidden="true">→</span>':'')+'<strong>'+format(v,row.unit)+'</strong></dd></div>';
  }).join('');
  const seats=progression.seats[c.id]||[],oldSeats=progression.seats[otherId]||[];
  const vipLevel=id=>Math.max(m.vip,progression.routes[id]?.level||0);
  const utilityKeys=[...new Set([...seats,...(!current?oldSeats:[])])];
  const utilities=utilityKeys.map(key=>{
   const offered=seats.includes(key),prior=oldSeats.includes(key);
   const delta=offered===prior?'same':offered?'gain':'loss';
   return '<div data-delta="'+delta+'"><dt><small>VIP utility</small>'+progression.seatLabels[key]+'</dt><dd>'+(!current?'<span>'+(prior?'+1':'None')+'</span><span aria-hidden="true">→</span>':'')+'<strong>'+(offered?'+1':'None')+'</strong></dd></div>';
  }).join('');
  const timers=['research','build'].map(kind=>{
   const v=queueSpeed(c.id,kind,vipLevel(c.id),rank);
   const prev=current?0:queueSpeed(otherId,kind,m.vip,otherRank);
   if(!v&&!prev)return '';
   return '<div data-delta="'+(v===prev?'same':v>prev?'gain':'loss')+'"><dt><small>VIP timer boost</small>Less '+(kind==='build'?'construction':'research')+' time</dt><dd>'+(!current?'<span>'+format(prev)+'</span><span aria-hidden="true">→</span>':'')+'<strong>'+format(v)+'</strong></dd></div>';
  }).join('');
  const leadButton=!lead&&kind==='hq'?'<button type="button" class="cc-main-action" data-select-class="'+c.id+'" '+(m.cooldown?'disabled':'')+'>Set as Operator lead</button>':'';
  const command=current?'<p class="cc-gate">'+(vipCandidate?'This is your active VIP operator. Only one VIP can give bonuses.':kind==='hq'?'This operator already grants its bonuses alongside your other HQ operators.':'This is your active event operator.')+'</p>'+leadButton:
   slotted?'<button type="button" class="cc-main-action" data-select-class="'+c.id+'" '+(cooldown?'disabled':'')+'>'+(vipCandidate?(other?'Switch VIP to ':'Activate VIP '):'Activate ')+c.name+'</button><p class="cc-gate">'+(cooldown?'Switch available in '+timer(switchAt)+'.':vipCandidate?(other?'Replaces '+other.name+'. Your HQ bonuses stay active.':'Adds this VIP’s bonuses alongside your HQ operators.'):'Changes your Operator lead.')+'</p>':
   !gate.allowed?'<p class="cc-gate cc-unlock-info">'+gate.reason+'</p>'+(gate.kind==='vip'?'<button type="button" class="cc-main-action" data-class-vip>View VIP</button>':''):
   m.slots>m.slotted.length?'<button type="button" class="cc-main-action" data-enlist-class="'+c.id+'">Use open slot</button><p class="cc-gate">HQ bonuses activate when equipped; only one VIP can grant bonuses.</p>':
   kind==='hq'||kind==='event'||owned?'':
   m.slots<3?'<button type="button" class="cc-main-action" data-class-prism>View operator slots</button><p class="cc-gate">No open slot. Slot '+(m.slots+1)+': '+m.slotOffer(m.slots+1).label+'.</p>':
   '<p class="cc-gate">All three slots are filled. You can preview this operator, but cannot license it.</p>';
  const swapReady=kind==='hq'?!m.hqSwapCooldown:!cooldown;
  const readyAt=kind==='hq'?m.hqSwapAt:switchAt;
  const swaps=!slotted&&gate.allowed&&(kind==='hq'||kind==='event'||owned)&&m.slotted.length?
   '<section class="cc-swap-list" aria-label="Swap into a slot"><h3>Swap into a slot</h3><p class="cc-gate">'+(swapReady?'Replaced operators keep their rank.':'Swap ready in '+timer(readyAt)+'.')+'</p>'+
    m.slotted.map((id,i)=>{
     const current=m.classes.find(x=>x.id===id),pending=m.draft?.[i],selected=kind==='hq'&&pending===c.id&&pending!==id;
     const occupied=m.draft?.includes(c.id)&&!selected;
     const tag=kind==='hq'?'data-stage-hq-swap':'data-swap-class-slot';
     return '<button type="button" class="cc-swap-card" '+tag+'="'+i+':'+c.id+'" aria-label="Swap into slot '+(i+1)+' · '+current.name+'" '+(!swapReady||occupied?'disabled':'')+(kind==='hq'?' aria-pressed="'+Boolean(selected)+'"':'')+'><span class="cc-swap-number">Slot '+(i+1)+'</span><span class="cc-swap-copy"><strong>'+current.name+'</strong><small>'+(selected?'Selected · '+c.name:pending&&pending!==id?'Pending · '+m.classes.find(x=>x.id===pending).name:'Replace this class')+'</small></span></button>';
    }).join('')+((kind==='hq')?pendingActions(m,true):'')+'</section>':'';
  const packet=m.medicProgress;
  const packetTracker=c.id==='medic'&&packet?'<section class="cc-medic-progress"><small>Patch Protocol · Recruitment</small>'+
    (packet.unlocked||owned?'<strong>Recruited</strong>':packet.endgame?'<strong>HQ30 · Ready to recruit</strong>':
    '<strong>'+Math.min(packet.shards,packet.needed)+' / '+packet.needed+' Medic shards</strong><progress aria-label="Medic shards" value="'+Math.min(packet.shards,packet.needed)+'" max="'+packet.needed+'"></progress><span>'+Math.min(packet.editions,packet.editionsNeeded)+' / '+packet.editionsNeeded+' editions · '+packet.editionSpins+' spins each</span>')+
    '<span>Wheel tokens buy spins; shards recruit. Bonuses apply while Packet Medic is active. Only ordinary supplies are boosted.</span>'+
    (packet.canPlay?'<button type="button" data-cc-patch>Open Patch Protocol</button>':'<span>Wheel opens at HQ'+packet.entryHQ+'</span>')+'</section>':'';
  const capped=rank>=progress.cap;
  const upgrade=owned?'<button type="button" class="cc-upgrade" data-class-rank="'+c.id+'" '+(rank>=max||capped||!m.afford(c.id)?'disabled':'')+'>'+(rank>=max?'Max rank':capped?'Rank '+(rank+1)+' at HQ '+progress.nextHQ:'Upgrade to Rank '+(rank+1)+' · '+m.cost(c.id))+'</button>':'';
  return '<div class="cc-file"'+vipTag(c)+' style="--cc-class:'+c.color+'"><div class="cc-file-hero">'+image(c,'cc-file-art'+(c.id==='runner'?'':' cc-file-square'),true)+'<div class="cc-file-title"><small>'+c.role+' · '+(owned?'Rank '+rank+' / '+max:gate.label+' · Rank 1 preview')+'</small><h2 id="ccFileTitle">'+c.name+'</h2><span>'+c.power+'</span></div><button type="button" class="cc-close" data-cc-close aria-label="Close operator preview" autofocus>×</button></div>'+
   '<div class="cc-file-body"><section class="cc-purpose"><small>Best for</small><b>'+bestFor[c.id]+'</b></section>'+packetTracker+'<h3>'+(current?'Operator bonuses':other?'Compared with '+other.name:vipCandidate?'Bonuses added by pairing':'Operator bonuses')+'</h3>'+
   (!current?'<p class="cc-intro">'+(other?'Current slot first, then '+c.name:'Preview with '+m.current.name)+'. '+(vipCandidate?'Your HQ operators stay active.':'This operator grants its bonuses while equipped. A swap replaces only the chosen slot.')+'</p>':'')+
   '<dl class="cc-effects">'+rows+utilities+timers+'</dl>'+(!current?'<p class="cc-gate">Operator bonuses only. Odds shown in pp are percentage points.</p>':'')+'<div class="cc-dossier-actions">'+command+swaps+upgrade+'</div></div></div>';
 }
 window.ViceClassCommand=Object.freeze({banner,home,detail,portraitPath:portrait,briefArt:c=>image(c,'full-class',true)});
})();
