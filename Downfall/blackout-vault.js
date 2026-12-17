'use strict';
window.ViceVault=(()=>{
 const key='vice-current-blackout-vault-v1', slots=['Helmet','Shoulders','Chestplate','Gauntlet','Utility belt','Knee guards'];
 const bosses=['Blackout Sentinel','Blackout Enforcer','Blackout Warden','Blackout Colossus','Blackout Sovereign','Blackout Apex'];
 const brackets=[[1,3],[4,5],[6,10],[11,15],[16,19],[20,30]], label=i=>'HQ '+(brackets[i][0]===brackets[i][1]?brackets[i][0]:brackets[i].join('–'));
 const payouts=[[5,4,3,1],[8,7,6,3],[13,11,10,8],[19,17,15,12],[25,23,21,17],[30,28,26,21]];
 const variants=['Blackout','Ghostlight','Nullwave','Glassfire'];
 const themes=[
  {id:'blackout',art:'week-blackout.webp',copy:'The foundry has gone dark. Something is still keeping it warm.'},
  {id:'ghostlight',art:'dispatch-ghostlight.webp',copy:'Trace the green signal beneath the city. Don’t let it trace you back.'},
  {id:'nullwave',art:'week-nullwave.webp',copy:'A cold front wipes every relay clean. Your squad is the last signal left.'},
  {id:'glassfire',art:'week-glassfire.webp',copy:'The glass reactor is running hot. Get in before its light gives you away.'}
 ];
 const previewEnabled=false;
 let previewOffset=null,previewBand=null;
 const rotationFor=week=>((week-1)%variants.length+variants.length)%variants.length;
 const edition=(week,i)=>({...themes[rotationFor(week)],title:bosses[i].replace('Blackout',variants[rotationFor(week)]),week,bracket:label(i),end:weekAnchor+week*7*dayMs});
 const bossName=i=>edition(S.week,i).title;
 const rivals=['Mara','Leon','Inez','Reva','Ezra'];
 const dayMs=86400000,weekAnchor=Date.UTC(2026,0,5);
 const simAccount=()=>typeof save==='object'?save:null;
 function schedule(now=Date.now()){
  const span=Math.floor((now-weekAnchor)/dayMs),week=Math.floor(span/7)+1,day=(span%7+7)%7+1;
  return {week,day};
 }
 const fresh=()=>({day:1,best:{},used:{},pieces:[],bracket:null,entryHq:null,chip:false,slot:null,items:{},fitted:{},week:1,claimed:false,vaultOpen:false,last:null,rewardRules:2,payout:null,veteranClaimed:false,itemBonus:{},fittedBonus:{},calendar:false,archives:[],chapterArchives:[]});
 let S=fresh(), dialog,game,active=null,notice='',pendingSlot=null,rewardWeek=null,ladderTimer=null;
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
  if(!S.calendar){
   const previous={week:S.week,day:S.day,best:S.best,used:S.used,pieces:S.pieces,claimed:S.claimed};
   const archives=[];
   if(!S.claimed&&S.pieces.length>=5&&S.payout?.bonus>0)archives.push({week:-1,rank:S.payout.rank,bonus:S.payout.bonus,claimed:false});
   S={...fresh(),...c,calendar:true,archives,legacyRehearsal:previous,items:S.items,fitted:S.fitted,itemBonus:S.itemBonus,fittedBonus:S.fittedBonus,veteranClaimed:false};
   persist();return;
  }
  if(c.week<S.week||(c.week===S.week&&c.day<=S.day))return;
  if(c.week===S.week){S.day=c.day;persist();return;}
  const archives=(S.archives||[]).filter(r=>!r.claimed||r.week>=c.week-4);
  const chapterArchives=(S.chapterArchives||[]).filter(r=>r.week>=c.week-16);
  if(S.bracket!==null&&S.pieces.length>=5){
   const rank=ranked(S.bracket,true).findIndex(row=>row.you)+1;
   if(rank===1)globalThis.VicePlayerHub?.recordEventWin?.('vault:'+S.week);
   if(S.entryHq>=11&&rank>0)chapterArchives.push({week:S.week,entryHq:S.entryHq,rank});
   if(!S.claimed)archives.push({week:S.week,entryHq:S.entryHq,rank,bonus:payouts[S.bracket][Math.min(rank-1,3)],claimed:false});
   if(rank>0&&variants[(S.week-1)%variants.length]==='Ghostlight')
    window.dispatchEvent?.(new CustomEvent('vice:ghostlight-settled',{detail:{week:S.week,rank}}));
  }
  S={...fresh(),...c,calendar:true,archives,chapterArchives,legacyRehearsal:S.legacyRehearsal,items:S.items,fitted:S.fitted,itemBonus:S.itemBonus,fittedBonus:S.fittedBonus};
  pendingSlot=null;rewardWeek=null;active=null;persist();
 }
 const archive=()=>S.archives.find(r=>r.week===rewardWeek&&!r.claimed);
 const archiveList=()=>globalThis.ViceEventRewardMail?"":S.archives.filter(r=>!r.claimed).map(r=>'<button data-vault-week="'+r.week+'">'+(r.week===-1?'Previous preview reward':'Claim week '+r.week+' module')+' · +'+r.bonus+'%</button>').join('');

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
 const lockArt=(n,theme)=>'<div class="vault-lockart vault-fragment-art" role="img" aria-label="'+n+' of 5 lock fragments recovered">'+Array.from({length:5},(_,i)=>{
  const day=i+1;
  return '<figure class="vault-art-fragment'+(i<n?' is-lit':'')+'" aria-hidden="true"><span><img width="96" height="96" decoding="async" src="assets/blackout-vault/fragments/'+theme+'-'+day+'.webp" alt=""></span><figcaption>Day '+day+'</figcaption></figure>';
 }).join('')+'</div>';
 const damageScan=p=>{
  const landed=p.hits.slice(0,p.n).reduce((a,b)=>a+b,0);
  return '<div class="vault-scan'+(p.n===3?' is-done':'')+'"><div class="vault-row"><span class="vault-status">DAMAGE REGISTERED</span><span class="vault-scan-count">'+p.n+' / 3 hits</span></div><strong class="vault-damage-total">'+fmt(landed)+'</strong><div class="vault-signal-meter" role="progressbar" aria-label="Run progress" aria-valuemin="0" aria-valuemax="3" aria-valuenow="'+p.n+'">'+p.hits.map((_,i)=>'<i class="'+(i<p.n?'is-spent':'')+'" aria-hidden="true"></i>').join('')+'</div><div class="vault-hits">'+p.hits.map((h,i)=>'<div class="vault-hit'+(i<p.n?' is-landed':'')+'"><small>Hit 0'+(i+1)+'</small><b>'+(i<p.n?'+'+fmt(h):'—')+'</b></div>').join('')+'</div></div>';
 };
 const cache=[300,150,60];
 const veteran=hq=>hq>=20&&slots.every((_,i)=>itemPct(i)>=payouts.at(-1)[0]);
 const itemLabel=(i,t)=>'Blackout Module Mk '+t+' · '+slots[i];
 function score(x,i,day,attempt){
  const base=x.virusPower*165, gear=(x.gear*95+x.module*48), research=1+x.research*.045;
  const hitFactor=1+((((day*37+attempt*23+i*13)%15)-7)/100);
  const firewall=[1,1.04,1.09,1.14,1.21,1.30][i];
  const total=Math.max(3,Math.round((base+gear)*research*x.operator*hitFactor/firewall));
  const first=Math.round(total*.29),second=Math.round(total*.33);
  return {total,hits:[first,second,total-first-second],base,gear,research,firewall};
 }
 function attack(day,practice=false,rehearsal=false){
  alignCalendar();
  if(active||(!practice&&!eligible(day)))return;
  const x={...game.snapshot()};if(!x.ready||!x.virusPower)return;
  const current=band(x.hq),master=veteran(x.hq);
  if(master&&!practice)return;
  if(practice&&!rehearsal&&!master&&(S.bracket===null||current<=S.bracket))return;
  if(!practice&&S.bracket===null){S.bracket=current;S.entryHq=x.hq;if(simAccount()?.simulatedWorld&&window.ViceSimPlayers)S.rosterRules=1;}
  const before=S.best[day]||0,i=practice?current:S.bracket,k=(S.used[day]||0)+1;
  if(x.hq>brackets[i][1]){const cap=brackets[i][1];x.virusPower*=cap/x.hq;x.gear*=cap/x.hq;x.research=Math.min(x.research,cap);}
  const s=score(x,i,day,k);
  if(!practice){
   S.used[day]=k;S.best[day]=Math.max(before,s.total);
   if(!S.pieces.includes(day))S.pieces.push(day);
   S.last={day,total:s.total,gain:Math.max(0,s.total-before),before};
   persist();
  }
  active={...s,day,practice,master:master&&!rehearsal,n:0,gain:Math.max(0,s.total-before),before};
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
 function ranked(i,end=false,at=Date.now()){
  const days=end?7:S.day,ref=[10800,24000,55000,105000,170000,240000][i],account=simAccount(),sim=window.ViceSimPlayers;
  const start=weekAnchor+(S.week-1)*dayMs*7;
  const useShared=Boolean(sim&&account&&(S.bracket===null||S.rosterRules===1));
  const rows=useShared?sim.vault(account,S.week,start,...brackets[i],end?start+7*dayMs:at,ref).map(p=>({...p,n:p.name,total:p.score})):
   rivals.map((n,k)=>({n,name:n,total:Math.round(ref*(.55+k*.21)*days)}));
  rows.push({n:'You',name:'You',total:sum(),you:true});rows.sort((a,b)=>b.total-a.total||Number(Boolean(a.you))-Number(Boolean(b.you)));return rows;
 }
 const ladderStamp=rows=>rows.map(r=>(r.id||r.n)+':'+r.total).join('|');
 function ladderMarkup(rows){
  return globalThis.VicePodium.render(rows.map((r,k)=>podiumOperator(r,{rank:k+1,score:fmt(r.total),detail:r.you?'You':r.hq?'Simulated · HQ '+r.hq:'Simulated'})),{title:'Weekly bracket',metric:'Damage',variant:'eclipse'});
 }
 function leaderboard(i){const rows=ranked(i,!!S.payout),[first,second,third,floor]=payouts[i];
  return '<section class="vault-card">'+sectionHeading('CITY SIMULATION','Weekly bracket')+'<small>Simulated rivals · Best score from each day adds to your total. These local ranks award one module, no purchases. 1st '+first+'% · 2nd '+second+'% · 3rd '+third+'% · 4th and below '+floor+'% with a complete puzzle.</small><div data-vault-live-ladder="'+i+'" data-rival-stamp="'+ladderStamp(rows)+'">'+ladderMarkup(rows)+'</div></section>';
 }
 function refreshLadder(){
  if(!dialog?.open||previewOffset!==null||active||rewardWeek!==null||document.hidden||schedule().week!==S.week)return;
  const panel=dialog.querySelector('[data-vault-live-ladder]');
  if(!panel||panel.contains(document.activeElement))return;
  const rows=ranked(Number(panel.dataset.vaultLiveLadder),!!S.payout),stamp=ladderStamp(rows);
  if(stamp!==panel.dataset.rivalStamp){panel.dataset.rivalStamp=stamp;panel.innerHTML=ladderMarkup(rows);}
 }
 function canClaim(i){const r=archive();return Boolean(r&&Number.isInteger(i)&&i>=0&&i<slots.length&&r.bonus>itemPct(i));}
 function confirmChoice(i){const r=archive();return '<section class="vault-card" aria-label="Confirm Vault module"><div class="vault-chip-heading">'+chipArt(i,'vault-chip-detail')+'<div><h3>Claim '+slots[i]+' module?</h3><small>+'+r.bonus+'% to this gear’s '+statNames[i]+' bonus</small></div></div><p>This uses your one Vault claim for that week and puts the module in Inventory.</p>'+(S.items[i]?'<small>The fitted module won’t change until you equip this one.</small>':'')+'<div class="vault-row"><button data-cancel-drop>Choose another</button><button class="vault-hot" data-confirm-drop>Confirm claim</button></div></section>';}
 function rewardOptions(){const r=archive();if(canClaim(pendingSlot))return confirmChoice(pendingSlot);return slots.map((n,i)=>{
  const t=(S.items[i]||0)+1,p=r.bonus,stronger=p>itemPct(i);
  return '<button class="vault-drop" data-drop="'+i+'" '+(stronger?'':'disabled')+'>'+chipArt(i)+(stronger?((t===1?'New · ':'Upgrade · ')+n+' · +'+p+'% '+statNames[i]):n+' · current chip is as strong or stronger')+'</button>';}).join('');}
 const dossier=(title,kicker,copy,status='')=>'<header class="vault-dossier event-place-card"><div class="vault-dossier-inner"><h2 id="vaultTitle">'+title+'</h2><span class="vault-dossier-kicker">'+kicker+'</span><div class="vault-dossier-summary">'+status+'<p>'+copy+'</p></div>'+'</div></header>';
 const closeButton='<button class="vault-close event-place-close" data-exit aria-label="Close Blackout Vault">×</button>';
 const dossierWrap=(hero,sections)=>closeButton+'<div class="vault-body">'+hero+sections+'</div>';
 function featuredWeek(hq,at=Date.now()){
  const {week}=schedule(at),index=S.calendar&&S.week===week&&S.bracket!==null?S.bracket:band(hq);
  return {...edition(week+(previewOffset??0),previewBand??index),preview:previewOffset!==null,previewEnabled,offset:previewOffset??0};
 }
 const tryWeeks=()=>previewEnabled?'<button type="button" data-vault-preview-week="1">Preview other weeks</button>':'';
 function renderEditionPreview(){
  const x=game.snapshot(),theme=featuredWeek(x.hq),positions=brackets.map((_,i)=>'<option value="'+i+'"'+(label(i)===theme.bracket?' selected':'')+'>'+label(i)+'</option>').join('');
  dialog.dataset.vaultTheme=theme.id;
  dialog.innerHTML=dossierWrap(dossier(theme.title,'BLACKOUT VAULT / WEEKLY BOSS',theme.copy,'<div class="vault-dossier-meta"><span>'+theme.bracket+'</span><span>Week '+theme.week+'</span><span>Design preview</span></div>'),
   '<section class="vault-card vault-preview-panel">'+sectionHeading('DESIGN PREVIEW · NO PROGRESS CHANGES','Explore the weekly rotation')+
   '<div class="vault-preview-controls"><button type="button" data-vault-preview-week="-1" aria-label="Previous week">‹ Previous</button><button type="button" data-vault-preview-week="1" aria-label="Next week">Next week ›</button></div>'+
   '<label>Difficulty bracket <select data-vault-preview-bracket>'+positions+'</select></label><button type="button" data-vault-preview-live>Return to current week</button></section>'+
   '<section class="vault-card vault-puzzle-panel">'+sectionHeading('QUALIFY / FIVE FRAGMENTS','Weekly puzzle')+lockArt(3,theme.id)+'<small>Example only. Previewing a week doesn’t award fragments.</small></section>');
 }
 function previewWeek(step){
  if(!previewEnabled||![1,-1].includes(step))return false;
  // Positive/demo offset wraps through four styles; real UTC and progress stay untouched.
  previewOffset=((previewOffset??0)+step+themes.length)%themes.length;
  return true;
 }
 function updatePreviewCard(){
  if(typeof CustomEvent==='function')window.dispatchEvent?.(new CustomEvent('vice:vault-edition-preview'));
 }
 const sectionHeading=(label,title)=>'<header class="vault-panel-head"><small>'+label+'</small><h3>'+title+'</h3></header>';
 const indicator=(label,value)=>'<div><span>'+label+'</span><strong>'+value+'</strong></div>';
 function render(){
  if(previewOffset!==null){renderEditionPreview();return;}
  alignCalendar();
  const x=game.snapshot(),master=veteran(x.hq),i=master?band(x.hq):S.bracket??band(x.hq),can=x.ready>0,remaining=3-(S.used[S.day]||0),last=S.last,p=active;
  if(dialog.dataset)dialog.dataset.vaultTheme=edition(S.week,i).id;
  const catchup=S.day>1&&eligible(S.day-1),pieces=Math.min(5,S.pieces.length),r=archive();
  const archives=archiveList(),ready=globalThis.ViceEventRewardMail?0:claimReady();
  const report=notice?'<p class="vault-notice" role="status">'+notice+'</p>':'';
  if(r){
   dialog.innerHTML=dossierWrap(dossier('Vault reward','COLLECTION / BLACKOUT VAULT','Final rank #'+r.rank+' · +'+r.bonus+'% module','<small>'+(r.week===-1?'Previous preview':'Week '+r.week)+'</small>'),
    report+'<section class="vault-card">'+sectionHeading('REWARD LOCKER','Choose your gear slot')+'<div class="vault-row">'+rewardOptions()+'</div></section><button type="button" class="vault-return" data-reward-back>‹ Back to current week</button>');
   return;
  }
  const hitPanel=p?'<section class="vault-card">'+sectionHeading('SIGNAL TELEMETRY',p.practice?'Practice run':'Damage report')+damageScan(p)+(p.n===3?'<small>'+(p.practice?'Practice only · no score or piece':p.gain&&p.before?'New best · +'+fmt(p.gain)+' damage':p.gain?'New daily best':'Daily best unchanged')+'</small><small>Virus base '+fmt(p.base)+' · gear and module base +'+fmt(p.gear)+' · research ×'+p.research.toFixed(2)+' · bracket resistance ×'+p.firewall.toFixed(2)+'</small><button class="vault-hot" data-done>Back to event</button>':'')+'</section>':'';
  const badge=ready?'<span class="vault-claim-pip">'+ready+' reward'+(ready===1?'':'s')+' ready</span>':'';
  if(master){
   dialog.innerHTML=dossierWrap(dossier(bossName(i),'BLACKOUT VAULT / WEEKLY BOSS','Set complete · ranked rewards finished','<small>Week '+S.week+' · Day '+S.day+' of 7 · HQ 20</small>'),report+tryWeeks()+
    (p?hitPanel:'<section class="vault-card">'+sectionHeading('VETERAN ACCESS','Veteran Cache')+'<p>'+(S.veteranClaimed?'Cache received this week. Further practice runs give no loot.':'Complete your first unranked run this week for a small resource cache.')+'</p><small>No ranking points, puzzle pieces or modules.</small>'+(can?'<button class="vault-hot" data-practice>Practice against '+bossName(i)+'</button>':'<button data-train>Train a virus</button>')+'</section>')+
    (archives?'<section class="vault-card">'+sectionHeading('VAULT ARCHIVE','Past rewards')+badge+archives+'</section>':''));
   return;
  }
  const status='<div class="vault-dossier-meta"><span>Day '+S.day+' / 7</span><span>'+label(i)+'</span><span>Week '+S.week+'</span></div>';
  const puzzle='<section class="vault-card vault-puzzle-panel">'+sectionHeading('QUALIFY / FIVE FRAGMENTS','Weekly puzzle')+lockArt(pieces,edition(S.week,i).id)+'<small>'+(pieces===5?'Puzzle complete. Your module becomes claimable after the weekly reset.':'Five pieces qualify you for the Vault module, no matter your rank.')+'</small></section>';
  const actions='<section class="vault-card vault-action-panel">'+sectionHeading('DEPLOY / WORLD BOSS','Today’s operations')+'<p>'+x.ready+' deployable '+(x.ready===1?'virus':'viruses')+' · '+(S.bracket===null?'Bracket locks on your first scored attack.':'Bracket locked for this week.')+'</p>'+
    (last?'<small>Last run: '+fmt(last.total)+' damage'+(last.gain&&last.before?' · +'+fmt(last.gain)+' improvement':'')+'</small>':'')+
    (can?'<button class="vault-hot" data-attack="'+S.day+'" '+(remaining?'':'disabled')+'>Attack today’s boss</button>':'<button data-train>Train your first virus</button>')+'<div class="vault-action-secondary">'+
    (can?'<button data-rehearsal>Rehearse · no rewards</button>':'')+(catchup?'<button data-attack="'+(S.day-1)+'" '+(can?'':'disabled')+'>Catch up yesterday · 1 extra attempt</button>':'')+
    (S.bracket!==null&&band(x.hq)>S.bracket?'<button data-practice '+(can?'':'disabled')+'>Practice '+bossName(band(x.hq))+'</button>':'')+'</div></section>';
  const reward='<section class="vault-card vault-rewards">'+sectionHeading('EARN / GEAR MODULES','Vault reward')+'<div class="vault-reward-heading">'+chipArt(0,'vault-reward-emblem')+'<div><strong>Blackout Module</strong><small>'+(globalThis.ViceEventRewardMail?'Earned modules arrive as vouchers in Items after reset. Mail lets you know.':'Choose its gear slot when your reward is ready.')+'</small></div>'+badge+'</div>'+archives+'</section>';
  dialog.innerHTML=dossierWrap(dossier(bossName(i),'BLACKOUT VAULT / WEEKLY BOSS',edition(S.week,i).copy,status),
   '<section class="vault-telemetry" aria-label="Event statistics">'+indicator('Puzzle pieces',pieces+' / 5')+indicator('Attacks left',remaining+' / 3')+indicator('Weekly damage',fmt(sum()))+'</section>'+
   report+tryWeeks()+(p?hitPanel:actions)+puzzle+reward+leaderboard(i)+'<footer class="vault-reset">Daily reset at 00:00 UTC. Weekly ranks settle Monday at 00:00 UTC.</footer>');
 }
 function equip(i){
  const t=S.items[i];if(!Number.isInteger(i)||i<0||i>=slots.length||!t||S.fitted[i]===t)return '';
  S.fitted[i]=t;S.fittedBonus[i]=itemPct(i);persist();return itemLabel(i,t)+' fitted · +'+fittedPct(i)+'% to that gear’s '+statNames[i]+' bonus';
 }
 function unequip(i){if(!S.fitted[i])return '';delete S.fitted[i];delete S.fittedBonus[i];persist();return 'Blackout module returned to Inventory';}
 function click(e){
  const b=e.target.closest('button');if(!b||b.disabled)return;
  const d=b.dataset;
  if('exit'in d){pendingSlot=null;dialog.close();return;}
  if('vaultPreviewWeek'in d&&previewWeek(Number(d.vaultPreviewWeek))){render();updatePreviewCard();dialog.querySelector?.('[data-vault-preview-week="'+d.vaultPreviewWeek+'"]')?.focus?.();return;}
  if('vaultPreviewLive'in d&&previewEnabled){previewOffset=null;previewBand=null;render();updatePreviewCard();return;}
  if(previewOffset!==null)return;
  alignCalendar();
  if('train'in d){dialog.close();game.train();return;}
  if('gear'in d){dialog.close();game.gear();return;}
  if('items'in d){dialog.close();game.items();return;}
  if('attack'in d){attack(Number(d.attack));return;}
  if('practice'in d){attack(S.day,true);return;}
  if('rehearsal'in d){attack(S.day,true,true);return;}
  if('done'in d&&active?.n===3)active=null;
  if('vaultWeek'in d){rewardWeek=Number(d.vaultWeek);pendingSlot=null;notice='';}
  if('rewardBack'in d){rewardWeek=null;pendingSlot=null;notice='';}
  if('drop'in d){const i=Number(d.drop);if(canClaim(i))pendingSlot=i;render();dialog.querySelector?.('[data-cancel-drop]')?.focus();return;}
  if('cancelDrop'in d){const i=pendingSlot;pendingSlot=null;render();dialog.querySelector?.('[data-drop="'+i+'"]')?.focus();return;}
  if('confirmDrop'in d&&canClaim(pendingSlot)){
   const i=pendingSlot,r=archive();pendingSlot=null;const oldFit=fittedPct(i);
   if(S.fitted[i])S.fittedBonus[i]=oldFit;
   S.items[i]=(S.items[i]||0)+1;S.itemBonus[i]=r.bonus;r.claimed=true;rewardWeek=null;
   notice=itemLabel(i,S.items[i])+' added to Inventory. Fit it when you’re ready.';persist();if(globalThis.ViceEventRewardMail)globalThis.syncEventRewardMail?.();game.refreshItems?.();
  }
  render();
 }
 const installButton=i=>S.fitted[i]===S.items[i]?'<small>Fitted</small><button data-vault-unfit="'+i+'">Remove module</button>':'<button data-vault-equip="'+i+'">'+(S.fitted[i]?'Fit replacement':'Fit module')+'</button>';
 const slotBadge=i=>{
  const owned=S.items[i], fitted=S.fitted[i];
  const label=(fitted||owned)?'Blackout Module Mk '+(fitted||owned):'Module slot';
  const status=fitted?(owned>fitted?'Upgrade ready':''):owned?'Ready to fit':'';
  return '<small class="vault-slot-chip'+(owned?' has-chip':'')+'" data-fitted="'+Boolean(fitted)+'"><span>'+label+'</span>'+(status?'<span class="vault-slot-state">'+status+'</span>':'')+'</small>';
 };
 const gearToggle=i=>{
  const owned=S.items[i],fitted=S.fitted[i];
  if(!owned)return '';
  const active=fitted===owned;
  const action=active?'Remove':fitted?'Fit replacement':'Fit';
  const tooltip=action+' '+itemLabel(i,owned)+' · +'+itemPct(i)+'% to gear '+statNames[i];
  return '<button class="vault-gear-toggle" type="button" data-vault-'+(active?'unfit':'equip')+'="'+i+'" aria-pressed="'+active+'" aria-label="'+tooltip+'" title="'+tooltip+'">'+chipArt(i,'vault-toggle-icon')+'</button>';
 };
 const gearSlot=i=>S.items[i]?'<section class="vault-gear-card"><div class="vault-chip-heading">'+chipArt(i,'vault-chip-detail')+'<b>'+itemLabel(i,S.items[i])+'</b></div><p>+ '+itemPct(i)+'% to this gear’s '+statNames[i]+' bonus</p>'+installButton(i)+'</section>':'<section class="vault-gear-card"><div class="vault-chip-heading">'+chipArt(i,'vault-chip-detail')+'<div><b>'+slots[i]+' module slot</b><br><small>No module in Inventory · Vault modules boost '+statNames[i]+'.</small></div></div></section>';
 const gearBanner=()=>Object.keys(S.items).length?'<section class="vault-gear-card"><b>Blackout modules</b><p>Fitted: '+Object.keys(S.fitted).length+' of 6 · Boost existing gear bonuses</p></section>':'';
 const spareSlots=()=>Object.keys(S.items).map(Number).filter(i=>S.items[i]!==S.fitted[i]);
 const fittedInventory=()=>spareSlots().length?'<section class="vault-gear-card"><h3>Items · Blackout loot</h3>'+spareSlots().map(i=>'<div class="vault-inv-row"><div class="vault-chip-heading">'+chipArt(i,'vault-chip-detail')+'<div><b>'+itemLabel(i,S.items[i])+'</b><small>+'+itemPct(i)+'% to this gear’s '+statNames[i]+' bonus'+(S.fitted[i]&&S.fitted[i]!==S.items[i]?' · Mk '+S.fitted[i]+' still fitted':'')+'</small></div></div>'+installButton(i)+'</div>').join('')+'</section>':'';
 function inventory(){
  const vouchers=globalThis.ViceEventRewardMail?mailRewards():[];
  const list=vouchers.map(({week,rank,bonus})=>'<article class="vault-inv-row vault-voucher"><div class="vault-chip-heading">'+chipArt(null,'vault-chip-detail')+'<div><b>Blackout Module Voucher</b><small>'+(week===-1?'Previous preview':'Week '+week)+' · Rank #'+rank+' · +'+bonus+'%</small></div></div><button type="button" data-vault-voucher="'+week+'">Choose gear slot</button></article>').join('');
  return (list?'<section class="vault-gear-card vault-voucher-list" aria-label="Blackout Module Vouchers"><h3>Blackout Module Vouchers</h3><p>Redeem one per reward. You can choose a slot after a new week starts.</p>'+list+'</section>':'')+fittedInventory();
 }
 function modulesCollection(){
  const owned=slots.map((_,i)=>i).filter(i=>S.items[i]);
  const rows=owned.map(i=>{
   const fitted=S.fitted[i],rank=S.items[i],replacement=!!fitted&&fitted!==rank;
   const status=fitted===rank?'Fitted':replacement?'Mk '+fitted+' fitted · replacement ready':'In Inventory';
   const fix=installButton(i);
   return '<article class="vault-module"><div class="vault-chip-heading">'+chipArt(i,'vault-chip-detail')+'<div><h3>'+itemLabel(i,rank)+'</h3><small>+'+itemPct(i)+'% to this gear’s '+statNames[i]+' bonus</small><small class="vault-module-status">'+status+'</small></div></div><div class="vault-module-actions">'+fix+'<button type="button" data-rig="'+i+'">View '+slots[i]+'</button></div></article>';
  }).join('');
  return '<section class="vault-gear-card vault-modules" aria-label="Blackout Vault modules"><header><small>OPERATOR MODULES</small><h2>Blackout Vault</h2><p>Fit each earned module to its matching gear slot. Its bonus applies to that piece only.</p></header>'+
   (owned.length?'<p>'+owned.length+' of '+slots.length+' gear slots have a module</p>'+rows:'<p>No modules earned yet. Complete Vault runs, collect puzzle pieces and claim a gear module.</p><button type="button" data-vault-inventory>Open Blackout Vault</button>')+'</section>';
 }
 function mailRewards(at=Date.now()){
  alignCalendar(at);
  return S.archives.filter(r=>!r.claimed&&slots.some((_,i)=>r.bonus>itemPct(i))).map(({week,rank,bonus})=>({week,rank,bonus}));
 }
 function chapterMailRewards(at=Date.now()){
  alignCalendar(at);
  const chapter=globalThis.ViceChapterRewards;
  return (S.chapterArchives||[]).filter(r=>r.week>0&&r.entryHq>=11&&r.rank>0).map(r=>({week:r.week,...chapter?.bonus(r.entryHq,'vault',r.rank)})).filter(r=>r.nullglass||r.helixCrystal);
 }
 function claimReady(at=Date.now()){
  if(globalThis.ViceEventRewardMail)return 0;
  const upgradable=bonus=>Number.isFinite(bonus)&&slots.some((_,i)=>bonus>itemPct(i));
  if(!S.calendar)return Number(!S.claimed&&S.pieces.length>=5&&upgradable(S.payout?.bonus));
  const archived=(S.archives||[]).filter(r=>!r.claimed&&upgradable(r.bonus)).length;
  if(S.claimed||S.bracket===null||!payouts[S.bracket]||S.pieces.length<5||schedule(at).week<=S.week)return archived;
  const place=ranked(S.bracket,true).findIndex(r=>r.you)+1;
  return archived+Number(place>0&&upgradable(payouts[S.bracket][Math.min(place-1,3)]));
 }
 function featuredBossName(hq){return featuredWeek(hq).title;}
 return {featuredBossName,featuredWeek,previewWeek,claimReady,mailRewards,chapterMailRewards,mailClaimed:week=>S.archives.some(r=>r.week===week&&r.claimed),open(el,api,mailWeek=null){dialog=el;game=api;pendingSlot=null;rewardWeek=null;
  if(Number.isInteger(mailWeek)&&globalThis.ViceEventRewardMail){previewOffset=null;previewBand=null;alignCalendar();rewardWeek=mailWeek;}
  dialog.onclick=click;
  dialog.onchange=e=>{if(!previewEnabled||previewOffset===null||!e.target.matches?.('[data-vault-preview-bracket]'))return;const i=Number(e.target.value);if(!Number.isInteger(i)||i<0||i>=brackets.length)return;previewBand=i;render();updatePreviewCard();dialog.querySelector?.('[data-vault-preview-bracket]')?.focus?.();};render();if(!dialog.open)dialog.showModal();clearInterval(ladderTimer);ladderTimer=setInterval(refreshLadder,14000);el.addEventListener?.('close',()=>{clearInterval(ladderTimer);ladderTimer=null;},{once:true});},gearSlot,gearToggle,gearBanner,equip,inventory,modulesCollection,multiplier,slotBadge,unequip};
})();
