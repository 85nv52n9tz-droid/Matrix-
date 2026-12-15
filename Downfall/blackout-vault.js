'use strict';
window.ViceVault=(()=>{
 const key='vice-current-blackout-vault-v1', slots=['Helmet','Shoulders','Chestplate','Gauntlet','Utility belt','Knee guards'];
 const bosses=['Blackout Sentinel','Blackout Enforcer','Blackout Warden','Blackout Colossus','Blackout Sovereign','Blackout Apex'];
 const brackets=[[1,3],[4,5],[6,10],[11,15],[16,19],[20,20]], label=i=>'HQ '+(brackets[i][0]===brackets[i][1]?brackets[i][0]:brackets[i].join('–'));
 const payouts=[[5,4,3,1],[8,7,6,3],[13,11,10,8],[19,17,15,12],[25,23,21,17],[30,28,26,21]];
 const variants=['Blackout','Ghostlight','Nullwave','Glassfire'];
 const bossName=i=>bosses[i].replace('Blackout',variants[(S.week-1)%variants.length]);
 const rivals=['Echo Grid','Nova Relay','Static Seven','Ion Shade','Night Signal'];
 const dayMs=86400000,weekAnchor=Date.UTC(2026,0,5);
 function schedule(now=Date.now()){
  const span=Math.floor((now-weekAnchor)/dayMs),week=Math.floor(span/7)+1,day=(span%7+7)%7+1;
  return {week,day};
 }
 const fresh=()=>({day:1,best:{},used:{},pieces:[],bracket:null,entryHq:null,chip:false,slot:null,items:{},fitted:{},week:1,claimed:false,vaultOpen:false,last:null,rewardRules:2,payout:null,veteranClaimed:false,itemBonus:{},fittedBonus:{},calendar:false,archives:[]});
 let S=fresh(), dialog,game,active=null,notice='',pendingSlot=null,rewardWeek=null;
 try{
  const old=JSON.parse(localStorage.getItem(key));
  if(old&&Number.isInteger(old.day)){
   if(old.best){S={...S,...old};if(old.rewardRules!==2&&old.bracket!==null)S.bracket=old.entryHq?Math.max(0,brackets.findIndex(([a,b])=>old.entryHq>=a&&old.entryHq<=b)):[0,1,2,3,4][old.bracket]??0;S.rewardRules=2;}
   else if(Array.isArray(old.wins))S={...S,day:Math.max(1,Math.min(7,old.day)),pieces:[...new Set(old.wins)],bracket:Math.max(0,brackets.findIndex((_,i)=>label(i)===old.bracket))};
  }
 }catch{}
 if(S.chip&&S.slot!==null&&!Object.keys(S.items).length){S.items[S.slot]=1;S.fitted[S.slot]=1;S.claimed=true;}
 const persist=()=>{try{localStorage.setItem(key,JSON.stringify(S));}catch{}};
 function alignCalendar(at=Date.now()){
  const c=schedule(at);
  if(!S.calendar){Object.assign(S,c,{calendar:true});persist();return;}
  if(c.week<S.week||(c.week===S.week&&c.day<=S.day))return;
  if(c.week===S.week){S.day=c.day;persist();return;}
  const archives=(S.archives||[]).filter(r=>r.week>=c.week-4);
  if(S.bracket!==null&&S.pieces.length>=5){
   const rank=ranked(S.bracket,true).findIndex(row=>row.you)+1;
   if(!S.claimed)archives.push({week:S.week,rank,bonus:payouts[S.bracket][Math.min(rank-1,3)],claimed:false});
   if(rank>0&&variants[(S.week-1)%variants.length]==='Ghostlight')
    window.dispatchEvent?.(new CustomEvent('vice:ghostlight-settled',{detail:{week:S.week,rank}}));
  }
  S={...fresh(),...c,calendar:true,archives,items:S.items,fitted:S.fitted,itemBonus:S.itemBonus,fittedBonus:S.fittedBonus};
  pendingSlot=null;rewardWeek=null;active=null;persist();
 }
 const archive=()=>S.archives.find(r=>r.week===rewardWeek&&!r.claimed);
 const archiveList=()=>S.archives.filter(r=>!r.claimed).map(r=>'<button data-vault-week="'+r.week+'">Claim week '+r.week+' chip · +'+r.bonus+'%</button>').join('');

 const band=hq=>Math.max(0,brackets.findIndex(([a,b])=>hq>=a&&hq<=b));
 const fmt=n=>Math.round(n||0).toLocaleString('en-GB');
 const eligible=day=>!S.payout&&(day===S.day?(S.used[day]||0)<3:day===S.day-1&&day>0&&!S.pieces.includes(day)&&!S.best[day]);
 const sum=()=>Object.values(S.best).reduce((a,b)=>a+b,0);
 const statNames=['squad power','virus protection','loot and mining yield','scan range','HQ production','march speed'];
 const legacyPct=t=>Math.min(100,25+15*(t-1));
 const itemPct=i=>S.itemBonus[i]??(S.items[i]?legacyPct(S.items[i]):0);
 const fittedPct=i=>S.fittedBonus[i]??(S.fitted[i]?legacyPct(S.fitted[i]):0);
 const multiplier=i=>1+fittedPct(i)/100;
 const chipArt=(i,cl='vault-chip-icon')=>'<img class="'+cl+'" src="assets/blackout-vault/'+(i===null?'event':'chip-'+i)+'.webp" alt="" aria-hidden="true">'+'';
 const lockShapes=[
  '8 29 22 13 52 13 62 30 55 54 22 54 8 39',
  '63 13 101 13 111 29 103 54 62 54 70 29',
  '112 13 136 13 150 5 164 13 188 13 194 31 186 54 165 54 150 61 136 54 111 54 117 30',
  '197 13 236 13 229 29 238 54 194 54 201 31',
  '247 13 277 13 292 29 292 39 278 54 247 54 238 29'
 ];
 const lockArt=n=>'<svg class="vault-lockart'+(n===5?' is-complete':'')+'" viewBox="0 0 300 65" role="img" aria-label="'+n+' of 5 lock fragments recovered"><path class="vault-circuit-rail" d="M10 34H290 M29 60H126 M174 60H271"/>'+lockShapes.map((d,i)=>'<g class="vault-fragment'+(i<n?' is-lit':'')+'" style="--fragment-color:'+['#45dcff','#6ee3d1','#ffcf79','#7da7ff','#d68fff'][i]+'"><polygon points="'+d+'"/><text x="'+[35,85,150,216,263][i]+'" y="36">'+(i<n?'0'+(i+1):'·')+'</text></g>').join('')+'</svg>';
 const damageScan=p=>{
  const landed=p.hits.slice(0,p.n).reduce((a,b)=>a+b,0);
  return '<div class="vault-scan'+(p.n===3?' is-done':'')+'"><div class="vault-row"><span class="vault-status">DAMAGE REGISTERED</span><span class="vault-scan-count">'+p.n+' / 3 hits</span></div><strong class="vault-damage-total">'+fmt(landed)+'</strong><div class="vault-signal-meter" role="progressbar" aria-label="Run progress" aria-valuemin="0" aria-valuemax="3" aria-valuenow="'+p.n+'">'+p.hits.map((_,i)=>'<i class="'+(i<p.n?'is-spent':'')+'" aria-hidden="true"></i>').join('')+'</div><div class="vault-hits">'+p.hits.map((h,i)=>'<div class="vault-hit'+(i<p.n?' is-landed':'')+'"><small>Hit 0'+(i+1)+'</small><b>'+(i<p.n?'+'+fmt(h):'—')+'</b></div>').join('')+'</div></div>';
 };
 const cache=[300,150,60];
 const veteran=hq=>hq>=20&&slots.every((_,i)=>itemPct(i)>=payouts.at(-1)[0]);
 const itemLabel=(i,t)=>'Blackout Core Mk '+t+' · '+slots[i];
 function score(x,i,day,attempt){
  const base=x.virusPower*165, gear=(x.gear*95+x.module*48), research=1+x.research*.045;
  const hitFactor=1+((((day*37+attempt*23+i*13)%15)-7)/100);
  const total=Math.max(3,Math.round((base+gear)*research*x.operator*hitFactor));
  const first=Math.round(total*.29),second=Math.round(total*.33);
  return {total,hits:[first,second,total-first-second],base,gear,research};
 }
 function attack(day,practice=false){
  alignCalendar();
  if(active||(!practice&&!eligible(day)))return;
  const x=game.snapshot();if(!x.ready||!x.virusPower)return;
  const current=band(x.hq),master=veteran(x.hq);
  if(master&&!practice)return;
  if(practice&&!master&&(S.bracket===null||current<=S.bracket))return;
  if(!practice&&S.bracket===null){S.bracket=current;S.entryHq=x.hq;}
  const before=S.best[day]||0,i=practice?current:S.bracket,k=(S.used[day]||0)+1;
  if(x.hq>brackets[i][1]){const cap=brackets[i][1];x.virusPower*=cap/x.hq;x.gear*=cap/x.hq;x.research=Math.min(x.research,cap);}
  const s=score(x,i,day,k);
  if(!practice){
   S.used[day]=k;S.best[day]=Math.max(before,s.total);
   if(!S.pieces.includes(day))S.pieces.push(day);
   S.last={day,total:s.total,gain:Math.max(0,s.total-before),before};
   persist();
  }
  active={...s,day,practice,master,n:0,gain:Math.max(0,s.total-before),before};
  notice='';render();
  const run=active;
  const tick=()=>{if(active!==run)return;run.n++;
   if(run.n===3&&run.master&&!S.veteranClaimed&&typeof game.reward==='function'){
    S.veteranClaimed=true;persist();game.reward(cache);notice='Veteran Cache earned: 300 Parts, 150 Data and 60 Cells.';
   }
   if(dialog.open)render();if(run.n<3)setTimeout(tick,430);
  };
  setTimeout(tick,380);
 }
 function ranked(i,end=false){
  const days=end?7:Math.max(1,S.day-1),ref=[10800,24000,55000,105000,170000,240000][i];
  const rows=rivals.map((n,k)=>({n,total:Math.round(ref*(.55+k*.21)*(days+(S.day>1?(k%3)*.22:0)))}));
  rows.push({n:'You',total:sum(),you:true});rows.sort((a,b)=>b.total-a.total);return rows;
 }
 function leaderboard(i){const rows=ranked(i,!!S.payout),[first,second,third,floor]=payouts[i];
  return '<section class="vault-card"><h3>Weekly bracket</h3><small>Simulated rivals · Best score from each day adds to your total. These local ranks award one chip, no purchases. 1st '+first+'% · 2nd '+second+'% · 3rd '+third+'% · 4th and below '+floor+'% with a complete puzzle.</small><table><thead><tr><th>Rank</th><th>Operator</th><th>Damage</th></tr></thead><tbody>'+rows.map((r,k)=>'<tr><td>'+(k+1)+'</td><td>'+(r.you?'<strong>You</strong>':r.n)+'</td><td>'+fmt(r.total)+'</td></tr>').join('')+'</tbody></table></section>';
 }
 function canClaim(i){const r=archive();return Boolean(r&&Number.isInteger(i)&&i>=0&&i<slots.length&&r.bonus>itemPct(i));}
 function confirmChoice(i){const r=archive();return '<section class="vault-card" aria-label="Confirm Vault chip"><div class="vault-chip-heading">'+chipArt(i,'vault-chip-detail')+'<div><h3>Claim '+slots[i]+' chip?</h3><small>+'+r.bonus+'% to this gear’s '+statNames[i]+' bonus</small></div></div><p>This uses your one Vault claim for that week and puts the chip in Inventory.</p>'+(S.items[i]?'<small>The fitted chip won’t change until you equip this one.</small>':'')+'<div class="vault-row"><button data-cancel-drop>Choose another</button><button class="vault-hot" data-confirm-drop>Confirm claim</button></div></section>';}
 function rewardOptions(){const r=archive();if(canClaim(pendingSlot))return confirmChoice(pendingSlot);return slots.map((n,i)=>{
  const t=(S.items[i]||0)+1,p=r.bonus,stronger=p>itemPct(i);
  return '<button class="vault-drop" data-drop="'+i+'" '+(stronger?'':'disabled')+'>'+chipArt(i)+(stronger?((t===1?'New · ':'Upgrade · ')+n+' · +'+p+'% '+statNames[i]):n+' · current chip is as strong or stronger')+'</button>';}).join('');}
 function render(){
  alignCalendar();
  const x=game.snapshot(), master=veteran(x.hq),i=master?band(x.hq):S.bracket??band(x.hq), can=x.ready>0, remaining=3-(S.used[S.day]||0), last=S.last, p=active;
  const catchup=S.day>1&&eligible(S.day-1), pieces=Math.min(5,S.pieces.length),r=archive();
  if(r){
   dialog.innerHTML='<div class="vault-body"><header class="vault-banner"><h2 id="vaultTitle">Vault reward · Week '+r.week+'</h2><p>Final rank #'+r.rank+' · +'+r.bonus+'% chip</p></header>'+(notice?'<p role="status">'+notice+'</p>':'')+'<section class="vault-card"><h3>Choose your gear slot</h3><div class="vault-row">'+rewardOptions()+'</div></section><button data-reward-back>Back to current week</button><button data-exit>Close</button></div>';
   return;
  }
  const prize=(pieces===5?'<small>Puzzle complete. Your chip becomes claimable after the weekly reset.</small>':'<small>Five pieces qualify you for the Vault chip, no matter your rank.</small>')+archiveList();
  const hitPanel=p?'<section class="vault-card"><h3>'+(p.practice?'Practice run':'Damage report')+'</h3>'+damageScan(p)+(p.n===3?'<small>'+(p.practice?'Practice only · no score or piece':p.gain&&p.before?'New best · +'+fmt(p.gain)+' damage':p.gain?'New daily best':'Daily best unchanged')+'</small><small>Virus base '+fmt(p.base)+' · gear and module base +'+fmt(p.gear)+' · research ×'+p.research.toFixed(2)+'</small><button class="vault-hot" data-done>Back to event</button>':'')+'</section>':'';
  if(master){
   dialog.innerHTML='<div class="vault-body"><div class="vault-row"><span class="vault-status">VICE / BLACKOUT VAULT</span><button data-exit aria-label="Close Blackout Vault">Close</button></div><header class="vault-banner"><small>Week '+S.week+' · Day '+S.day+' of 7 · HQ 20</small><h2 id="vaultTitle">Set complete</h2><p>Ranked rewards finished</p></header>'+(notice?'<p role="status">'+notice+'</p>':'')+(p?hitPanel:'<section class="vault-card"><h3>Veteran Cache</h3><p>'+(S.veteranClaimed?'Cache received this week. Further practice runs give no loot.':'Complete your first unranked run this week for a small resource cache.')+'</p><small>No ranking points, puzzle pieces or chips.</small>'+(can?'<button class="vault-hot" data-practice>Practice against '+bossName(i)+'</button>':'<button data-train>Train a virus</button>')+'</section>')+(archiveList()?'<section class="vault-card">'+archiveList()+'</section>':'')+'</div>';
   return;
  }
  dialog.innerHTML='<div class="vault-body"><div class="vault-row"><span class="vault-status">VICE / BLACKOUT VAULT</span><button data-exit aria-label="Close Blackout Vault">Close</button></div><header class="vault-banner"><small>Week '+S.week+' · Day '+S.day+' of 7 · '+label(i)+(S.bracket===null?' · locks on first scored attack':' · locked for the week')+'</small><h2 id="vaultTitle">'+bossName(i)+'</h2><p>Blackout Vault · Weekly damage contest</p></header><section class="vault-card"><div class="vault-row"><b>Weekly puzzle</b><strong>'+pieces+' / 5</strong></div>'+lockArt(pieces)+'</section>'+
   (notice?'<p role="status">'+notice+'</p>':'')+(p?hitPanel:'<section class="vault-card"><div class="vault-row"><b>'+remaining+' of 3 attacks left today</b><small>'+x.ready+' deployable '+(x.ready===1?'virus':'viruses')+'</small></div><small>Today’s best: '+fmt(S.best[S.day])+' · Weekly total: '+fmt(sum())+'</small>'+(last?'<small>Last run: '+fmt(last.total)+' damage'+(last.gain&&last.before?' · +'+fmt(last.gain)+' improvement':'')+'</small>':'')+(can?'<button class="vault-hot" data-attack="'+S.day+'" '+(remaining?'':'disabled')+'>Attack today’s boss</button>':'<button data-train>Train your first virus</button>')+(catchup?'<button data-attack="'+(S.day-1)+'" '+(can?'':'disabled')+'>Catch up yesterday · 1 extra attempt</button>':'')+(S.bracket!==null&&band(x.hq)>S.bracket?'<button data-practice '+(can?'':'disabled')+'>Practice '+bossName(band(x.hq))+'</button>':'')+'</section><section class="vault-card"><h3>Vault reward</h3>'+prize+'</section>'+leaderboard(i)+'<small>Daily reset: midnight UTC. Weekly ranks settle Monday at midnight UTC.</small>')+'</div>';
 }
 function equip(i){
  const t=S.items[i];if(!Number.isInteger(i)||i<0||i>=slots.length||!t||S.fitted[i]===t)return '';
  S.fitted[i]=t;S.fittedBonus[i]=itemPct(i);persist();return itemLabel(i,t)+' fitted · +'+fittedPct(i)+'% to that gear’s '+statNames[i]+' bonus';
 }
 function unequip(i){if(!S.fitted[i])return '';delete S.fitted[i];delete S.fittedBonus[i];persist();return 'Blackout Core returned to Inventory';}
 function click(e){
  const b=e.target.closest('button');if(!b||b.disabled)return;
  const d=b.dataset;alignCalendar();
  if('exit'in d){pendingSlot=null;dialog.close();return;}
  if('train'in d){dialog.close();game.train();return;}
  if('gear'in d){dialog.close();game.gear();return;}
  if('items'in d){dialog.close();game.items();return;}
  if('attack'in d){attack(Number(d.attack));return;}
  if('practice'in d){attack(S.day,true);return;}
  if('done'in d&&active?.n===3)active=null;
  if('vaultWeek'in d){rewardWeek=Number(d.vaultWeek);pendingSlot=null;notice='';}
  if('rewardBack'in d){rewardWeek=null;pendingSlot=null;notice='';}
  if('drop'in d){const i=Number(d.drop);if(canClaim(i))pendingSlot=i;render();dialog.querySelector?.('[data-cancel-drop]')?.focus();return;}
  if('cancelDrop'in d){const i=pendingSlot;pendingSlot=null;render();dialog.querySelector?.('[data-drop="'+i+'"]')?.focus();return;}
  if('confirmDrop'in d&&canClaim(pendingSlot)){
   const i=pendingSlot,r=archive();pendingSlot=null;const oldFit=fittedPct(i);
   if(S.fitted[i])S.fittedBonus[i]=oldFit;
   S.items[i]=(S.items[i]||0)+1;S.itemBonus[i]=r.bonus;r.claimed=true;rewardWeek=null;
   notice=itemLabel(i,S.items[i])+' added to Inventory. Fit it when you’re ready.';persist();
  }
  render();
 }
 const installButton=i=>S.fitted[i]===S.items[i]?'<small>Fitted</small><button data-vault-unfit="'+i+'">Remove chip</button>':'<button data-vault-equip="'+i+'">'+(S.fitted[i]?'Fit replacement':'Fit chip')+'</button>';
 const slotBadge=i=>{
  const owned=S.items[i], fitted=S.fitted[i];
  const label=fitted?(owned>fitted?'Mk '+fitted+' · Upgrade ready':'Mk '+fitted+' fitted'):owned?'Chip ready':'Chip slot';
  return '<small class="vault-slot-chip'+(owned?' has-chip':'')+'">'+label+'</small>';
 };
 const gearToggle=i=>{
  const owned=S.items[i],fitted=S.fitted[i];
  if(!owned)return '';
  const active=fitted===owned;
  const action=active?'Remove':fitted?'Fit replacement':'Fit';
  const tooltip=action+' '+itemLabel(i,owned)+' · +'+itemPct(i)+'% to gear '+statNames[i];
  return '<button class="vault-gear-toggle" type="button" data-vault-'+(active?'unfit':'equip')+'="'+i+'" aria-pressed="'+active+'" aria-label="'+tooltip+'" title="'+tooltip+'">'+chipArt(i,'vault-toggle-icon')+'</button>';
 };
 const gearSlot=i=>S.items[i]?'<section class="vault-gear-card"><div class="vault-chip-heading">'+chipArt(i,'vault-chip-detail')+'<b>'+itemLabel(i,S.items[i])+'</b></div><p>+ '+itemPct(i)+'% to this gear’s '+statNames[i]+' bonus</p>'+installButton(i)+'</section>':'<section class="vault-gear-card"><div class="vault-chip-heading">'+chipArt(i,'vault-chip-detail')+'<div><b>'+slots[i]+' chip slot</b><br><small>No chip in Inventory · Vault chips boost '+statNames[i]+'.</small></div></div></section>';
 const gearBanner=()=>Object.keys(S.items).length?'<section class="vault-gear-card"><b>Blackout attachments</b><p>Fitted: '+Object.keys(S.fitted).length+' of 6 · Boost existing gear bonuses</p></section>':'';
 const spareSlots=()=>Object.keys(S.items).map(Number).filter(i=>S.items[i]!==S.fitted[i]);
 const inventory=()=>spareSlots().length?'<section class="vault-gear-card"><h3>Items · Blackout loot</h3>'+spareSlots().map(i=>'<div class="vault-inv-row"><div class="vault-chip-heading">'+chipArt(i,'vault-chip-detail')+'<div><b>'+itemLabel(i,S.items[i])+'</b><small>+'+itemPct(i)+'% to this gear’s '+statNames[i]+' bonus'+(S.fitted[i]&&S.fitted[i]!==S.items[i]?' · Mk '+S.fitted[i]+' still fitted':'')+'</small></div></div>'+installButton(i)+'</div>').join('')+'</section>':'';
 function featuredBossName(hq){
  const {week}=schedule(),i=S.calendar&&S.week===week&&S.bracket!==null?S.bracket:band(hq);
  return bosses[i].replace('Blackout',variants[(week-1)%variants.length]);
 }
 return {featuredBossName,open(el,api){dialog=el;game=api;pendingSlot=null;rewardWeek=null;dialog.onclick=click;render();if(!dialog.open)dialog.showModal();},gearSlot,gearToggle,gearBanner,equip,inventory,multiplier,slotBadge,unequip};
})();
