/* Signal Siege front end. The event model owns charges, scores, and rewards. */
(()=>{
'use strict';
const dialog=document.getElementById('signalSiegeDialog');
if(!dialog||!window.ViceSignalSiege)return;
let nativeRecord=false;
const model=window.ViceSignalSiege.create({
 player:()=>save,now:()=>Date.now(),hq:()=>level('core'),persist:()=>{if(!nativeRecord)persist();},
 recordPlacement:({start,rank})=>{const hub=window.VicePlayerHub;if(!hub)return false;if(rank===1)hub.recordEventWin('siege:'+start);return true;},
 deliverMilestoneMail:({id,start,deadline,reward,edition:rawEdition})=>{
  const edition=editionFor(rawEdition);
  const rewardKey='signal-siege:'+start+':'+id;
  if(save.mail.some(m=>m.rewardKey===rewardKey))return true;
  const title=prizeName(prizeIds.indexOf(id),edition)||'Milestone reward';
  const summary=award(reward,edition);
  save.mail.unshift({title:edition.name+' · '+title,body:'You earned this milestone reward before '+edition.name+' ended. '+summary+'.',rewardKey,
   reward:[reward.parts||0,reward.data||0,reward.cells||0],
   eventAttachment:{kind:'signal-siege',rewardKey,cores:reward.cores||0,nullglass:save.prestige?(reward.nullglass||0):0,skin:reward.skin||null},
   type:'Event reward',stamp:deadline,read:false});
  return true;
 },
 coreBalance:()=>premiumState().balance,coreDiscount:()=>typeof medicEventCoreDiscount==='function'?medicEventCoreDiscount():0,spendCores:n=>{const wallet=premiumState();if(wallet.balance<n)return false;wallet.balance-=n;return true;},
 grant:(r,source)=>{
  (source==='chest'&&typeof giveEventSupplies==='function'?giveEventSupplies:give)([r.parts||0,r.data||0,r.cells||0]);
  if(r.nullglass&&level('core')>=11&&save.prestige)refineryState().balance+=r.nullglass;
  if(r.cores)premiumState().balance+=r.cores;
  if(r.skin)claimSiegeCosmetic(r.skin);
 }
});
const esc=v=>htmlText(String(v??''));
const number=v=>num(Number(v)||0);
const deadline=new Intl.DateTimeFormat('en-GB',{timeZone:'UTC',weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
const artRoot='assets/events/signal-siege/';
const tile=(id,cls='')=>'<img class="sg-art '+cls+'" src="'+artRoot+'tile-'+id+'.webp" alt="" draggable="false">';
const token=tile('token','sg-token');
const symbol=id=>tile(id,'sg-symbol');
const shotTiming={impact:1480,total:2520,labelEnd:3510};
const motionKey='vice-weekly-siege-animation-v1';
let motionPreference=null;
try{motionPreference=localStorage.getItem(motionKey);}catch{}
const siegeMotionActive=()=>motionPreference==='on'||(motionPreference!=='off'&&!matchEventMotion());
function matchEventMotion(){
 try{return window.matchMedia?window.matchMedia('(prefers-reduced-motion: reduce)').matches:!meridianMotionActive();}catch{return false;}
}
function syncEventMotion(){
 document.documentElement.dataset.eventAnimations=siegeMotionActive()?'on':'off';
 if(dialog.open){dialog.dataset.reactorMotion=siegeMotionActive()?'on':'off';}
}
function setEventMotion(on){
 motionPreference=on?'on':'off';
 try{localStorage.setItem(motionKey,motionPreference);}catch{}
 if(document.documentElement)syncEventMotion();
}
function toggleSiegeMotion(){setEventMotion(!siegeMotionActive());}
window.ViceEventMotion={active:siegeMotionActive,set:setEventMotion,clear:()=>{
 motionPreference=null;
 try{localStorage.removeItem(motionKey);}catch{}
 if(document.documentElement)syncEventMotion();
}};
if(document.documentElement)syncEventMotion();
window.matchMedia?.('(prefers-reduced-motion: reduce)').addEventListener?.('change',()=>{if(document.documentElement)syncEventMotion();});
const prizeIds=['relay','circuit','node','grid','prism-cache','overload','afterglow','overdrive'];
const prizeNames=['Supply Cache','Prism Case','Relay Vault','Grid Vault','Prism Cache','Ember Pulse','Afterglow Cache','Overdrive Cache'];
const milestoneLimit=100;
const EMBER={id:'ember',name:'Signal Siege',skinName:'Ember Pulse',skinKind:'marches'};
const editions={
 frost:{district:'FROSTLINE ARRAY',titles:['Icebound Supplies','Aurora Case','Rime Vault','Glacier Vault','Frost Prism Cache','', 'Snowmelt Cache','Whiteout Cache'],description:'A Frostline HQ citadel with luminous ice fins above a frozen approach.'},
 jade:{district:'JADE RELAY DISTRICT',titles:['Courier Supplies','Verdant Prism Case','Canopy Vault','Jade Grid Vault','Emerald Prism Cache','', 'Greenline Cache','Verdant Overdrive Cache'],description:'A jade-plated courier with a green pulse wake on the World Map.'},
 violet:{district:'VIOLET BLACKSITE',titles:['Blacksite Supplies','Gloam Prism Case','Amethyst Vault','Night Grid Vault','Violet Prism Cache','', 'Twilight Cache','Midnight Cache'],description:'An amethyst-clad HQ bastion with a luminous central beacon.'}
};
const editionFor=edition=>edition&&Object.hasOwn(editions,edition.id)?edition:EMBER;
const prizeName=(i,e)=>i===5?e.skinName:editions[e.id]?.titles[i]||prizeNames[i];
const bannerArt=e=>artRoot+(e.id==='ember'?'harbour-wide.webp':'rotation/'+e.id+'-banner.webp');
const skinArt=e=>artRoot+(e.id==='ember'?'ember-pulse.webp':'rotation/'+e.id+(e.skinKind==='marches'?'-sprite.webp':'-skin.webp'));
const cacheArt=(i,e,claimed=false)=>artRoot+(e.id==='ember'?(claimed?'chest-open-':'cache-'):'rotation/'+e.id+(claimed?'-open-':'-cache-'))+(i<5?i:i===6?3:4)+'.webp';
const skinKind=e=>e.skinKind==='hq'?'HQ Skin':'March Skin';
function titleMark(e){
 const words=e.name.split(' '),last=words.pop();
 return '<span>'+esc(words.join(' '))+'</span> <span>'+esc(last)+'</span>';
}
function chestImage(i,e,claimed=false){
 const src=cacheArt(i,e,claimed);
 const cutout=e.id==='ember'?'':' class="sg-chest-cutout" style="--sg-chest-mask:url('+src.replace('.webp','-mask.svg')+')"';
 return '<img'+cutout+' src="'+src+'" alt="">';
}
function prizeIcon(i,reward,claimed=false,e=EMBER){
 if(reward?.skin)return '<span class="sg-prize-icon sg-skin"><img src="'+skinArt(e)+'" alt=""></span>';
 return '<span class="sg-prize-icon">'+chestImage(i,e,claimed)+'</span>';
}
function sectionBanner(key,label,kicker,note=''){
 return '<div class="sg-section-banner" data-section="'+key+'">'+symbol(key)+'<div><small>'+esc(kicker)+'</small><h3>'+esc(label)+'</h3>'+(note?'<p>'+esc(note)+'</p>':'')+'</div></div>';
}
const modes={board:'Siege',missions:'Missions',rating:'Ranking',prizes:'Prizes',exchange:'Exchange'};
const paths={
 construction:'hideout',research:'research',training:'yard',gather:'map',assault:'map',scan:'map',
 build:'hideout',train:'yard',combat:'map',mining:'map',recon:'map',facility:'signals',contract:'contracts',
 'daily-cache':'missions',rally:'alliance',campaign:'campaign',championship:'championship',refinery:'refinery',gear:'map'
};
function enemy(index){return '<img class="sg-enemy-art" src="'+artRoot+'enemy-'+index+'.webp" alt="" draggable="false">';}
let tab='board',busy=false,impact=null,feedback='',timer=0,impactTimer=0,tailTimer=0;
const award=(r,e=EMBER)=>[
 [r?.parts,'Parts'],[r?.data,'Data'],[r?.cells,'Cells'],[r?.nullglass,'Nullglass'],[r?.cores,'Prism Core',true],[r?.skin?1:0,e.skinName+' skin']
].filter(([value])=>value).map(([value,label,plural])=>number(value)+' '+label+(plural&&value!==1?'s':'')).join(' · ');
const date=t=>t?deadline.format(t)+' UTC':'';
const milestoneText=r=>r?.skin?'March skin':r?.nullglass?number(r.nullglass)+' Nullglass':r?.cores?number(r.cores)+' Core'+(r.cores===1?'':'s'):'Supplies';
function period(s){
 if(s.phase==='active')return 'Ends '+date(s.end);
 if(s.phase==='claim')return 'Claim by '+date(s.claimEnd);
 return 'Next '+date(s.next??s.nextStart??s.start);
}
function readyViews(s){
 return {missions:s.missions.filter(m=>m.ready).length+(s.carry?.filter(m=>m.ready).length||0),prizes:s.milestones.filter(m=>m.ready).length,rating:Number(s.rankReady),exchange:Number(Boolean(s.settlement?.active&&s.settlement.earned>0))};
}
function readyTotal(counts){return Object.values(counts).reduce((a,b)=>a+b,0);}
function siegeClaimMark(n){
 return n?'<span class="vx-event-claim-mark" data-claim-theme="siege" aria-label="'+number(n)+' reward'+(n===1?'':'s')+' ready to claim"><i aria-hidden="true"></i><b>'+number(n)+'</b></span>':'';
}
function card(){
 const s=model.view(),idle=s.phase!=='active';
 const mail=eventMailFor('siege').length,e=editionFor(s.edition);
 return '<article class="vxp-signature vx-signal-siege'+(idle?' vx-inactive-event':'')+'"'+(idle?' data-vx-inactive="true"':'')+' data-siege-edition="'+e.id+'"'+(e.id==='ember'?'':' style="--sg-edition-art:url('+bannerArt(e)+')"')+'><div class="vx-signature-copy"><span class="vx-kicker">'+(e.id==='ember'?'SPECIAL EVENT':'WEEKLY SIEGE')+' · 5 DAYS</span><h2>'+esc(e.name)+'</h2><p>Earn Pulse Charges in missions. Aim at every live target with one pulse.</p><span class="vx-status">'+esc(period(s))+'</span><div class="vx-special-actions"><button type="button" data-siege-open>'+(idle?'View ':'Open ') +esc(e.name)+siegeClaimMark(readyTotal(readyViews(s)))+'</button>'+(mail?'<button type="button" data-vxp="claim-mail-siege">Siege prizes in Mail'+siegeClaimMark(mail)+'</button>':'')+'</div></div>'+(idle?(window.ViceSpecialRibbon?.(s.phase==='claim'?'Attacks ended':'Between editions',period(s))||''):'')+'</article>';
}
function bar(s){
 const e=editionFor(s.edition),ms=s.milestones.filter(m=>m.attacks<=milestoneLimit),top=ms.at(-1)?.attacks||1;
 const next=ms.findIndex(m=>m.attacks>s.spent),step=100/ms.length;
 const from=next>0?ms[next-1].attacks:0;
 const pos=next<0?100-step/2:next===0?(step/2)*s.spent/ms[0].attacks:step*(next-.5+(s.spent-from)/(ms[next].attacks-from));
 return '<section class="sg-track" aria-label="Attack milestone track"><div class="sg-track-head"><b>'+number(s.spent)+' <span>attacks used</span></b><span>'+(next<0?(s.milestones.find(m=>m.attacks>s.spent)?'Overdrive prizes ahead':'All milestones reached'):number(ms[next].attacks-s.spent)+' to next prize')+'</span></div>'+
  '<div class="sg-milestones" style="--steps:'+ms.length+';--progress:'+Math.max(0,Math.min(100,pos))+'%;--last:'+(100-step/2)+'%"><div class="sg-track-line" role="progressbar" aria-label="Attacks towards the final milestone" aria-valuenow="'+Math.min(s.spent,top)+'" aria-valuemin="0" aria-valuemax="'+top+'"></div>'+ms.map((m,i)=>
   '<button type="button" data-siege-milestone="'+esc(m.id)+'" data-state="'+(m.claimed?'claimed':m.ready?'ready':i===next?'next':'locked')+'" aria-label="'+number(m.attacks)+' attacks · '+esc(award(m.reward,e))+(m.ready?' · Ready to claim':m.claimed?' · Claimed':'')+'">'+prizeIcon(i,m.reward,m.claimed,e)+'<i aria-hidden="true"></i><b>'+number(m.attacks)+'</b></button>').join('')+'</div></section>';
}
function board(s){
 const hits=new Map((impact?.hits||[]).map(hit=>[hit.id,hit]));
 const misses=new Set(impact?.missed||[]);
 const plotted=impact?.damagedTargets||s.targets;
 const shots=[];
 const nodes=plotted.map((t,index)=>{
  const ring=Math.floor(index/4),dir=index%4,offset=[17,30,43][ring]||43;
  const x=[50,50+offset,50,50-offset][dir],y=[50-offset,50,50+offset,50][dir];
  const h=hits.get(t.id),state=t.hp<=0?'down':h?'hit':misses.has(t.id)?'evade':'ready',ratio=Math.max(0,Math.min(100,100*t.hp/t.maxHp));
  if(h)shots.push('<span class="sg-strike-bolt" style="--tx:'+x+'%;--ty:'+y+'%;--bearing:'+[-90,0,90,180][dir]+'deg;--fly-wait:'+(shotTiming.impact-[255,330,410][ring])+'ms;--fly-time:'+[255,330,410][ring]+'ms"></span>');
  const hitFx=h?'<span class="sg-impact-fx" aria-hidden="true"><span class="sg-impact-ring"></span><span class="sg-impact-core"></span></span>':'';
  const debris=h?.killed?Array.from({length:7},(_,i)=>'<span class="sg-defeat-fragment" style="--ray:'+(19+i*51)+'deg;--travel:'+(18+(i%3)*6)+'px;--life:'+(460+(i%3)*85)+'ms"></span>').join(''):'';
  return '<div class="sg-node" data-node-state="'+state+'" data-ring="'+ring+'" style="--x:'+x+'%;--y:'+y+'%;--health:'+ratio+'%;--hit-wait:'+shotTiming.impact+'ms;--old-health:'+Math.min(100,100*(t.hp+(h?.damage||0))/t.maxHp)+'%" role="img" aria-label="'+esc(t.name)+' · '+number(t.hp)+' / '+number(t.maxHp)+' HP">'+
   enemy(index)+'<i></i>'+hitFx+(h?.killed?'<span class="sg-defeat-fx" aria-hidden="true"><span class="sg-defeat-flare"></span><span class="sg-defeat-smoke"></span><span class="sg-defeat-spark"></span>'+debris+'</span>':'')+(h&&!h.killed?'<em aria-hidden="true">−'+number(h.damage)+'</em>':misses.has(t.id)?'<em class="sg-evaded" aria-hidden="true">EVADE</em>':'')+'</div>';
 }).join('');
 const can=s.phase==='active'&&s.charges>0&&!busy;
 return '<section class="sg-combat"><div class="sg-combat-head"><span>WAVE '+number(impact?.displayWave||s.wave||1)+'</span><b>'+number(plotted.filter(t=>t.hp>0||hits.has(t.id)).length)+' targets live</b></div>'+
   '<div class="sg-motion-row"><button type="button" class="sg-motion-toggle" role="switch" aria-checked="'+siegeMotionActive()+'" aria-label="Siege animations" data-siege-motion><span aria-hidden="true">✧</span> Animations <i aria-hidden="true"></i></button></div>'+
   '<div class="sg-board-viewport"><div class="sg-board" data-pulsing="'+Boolean(impact)+'"><svg class="sg-array" aria-hidden="true" viewBox="0 0 100 100"><circle r="46" cx="50" cy="50"/><circle r="38" cx="50" cy="50"/><circle r="26" cx="50" cy="50"/><circle r="15" cx="50" cy="50"/><path d="M50 3v94M3 50h94M18 18l64 64m0-64L18 82"/><rect x="13" y="13" width="74" height="74" rx="4" transform="rotate(45 50 50)"/></svg>'+
  '<div class="sg-wave" aria-hidden="true"></div><div class="sg-wave sg-wave-echo" aria-hidden="true"></div><div class="sg-packet" aria-hidden="true">'+token+'</div><div class="sg-burst" aria-hidden="true"></div><div class="sg-channel sg-channel-v" aria-hidden="true"></div><div class="sg-channel sg-channel-h" aria-hidden="true"></div>'+nodes+(shots.length?'<div class="sg-strike-layer" aria-hidden="true">'+shots.join('')+'</div>':'')+'<div class="sg-pulse" aria-hidden="true"><span class="sg-reactor-orbit"><i></i><i></i><i></i></span><span class="sg-reactor-halo"></span><span class="sg-reactor-breath"></span>'+ '<img class="sg-reactor" src="'+artRoot+'reactor-core-v15.webp" alt="" draggable="false">'+'</div></div></div>'+
  '<div class="sg-board-actions"><div><strong>'+token+' '+number(s.charges)+'</strong><small>Pulse Charges</small></div><button type="button" data-siege-attack '+(can?'':'disabled')+'>'+symbol('board')+'<span>Launch Pulse<small>1 charge</small></span></button></div>'+
  '<p class="sg-feedback" role="status">'+esc(feedback||(s.phase!=='active'?'The attack window is closed.':s.charges?'One charge targets every live enemy. Some can evade.':'Earn charges in Missions.'))+'</p>'+'</section>';
}
function missions(s){
 function action(m,carry){
  const href=paths[m.kind||m.id]||paths[m.activity];
  if(m.claimed)return '<span class="sg-tag">All claimed</span>';
  if(m.capped)return '<span class="sg-tag">Daily cap</span>';
  if(m.id==='refinery'&&!save.prestige)return '<span class="sg-tag">HQ 11+</span>';
  if(m.ready)return '<button type="button" data-siege-claim="'+esc(m.id)+'"'+(carry?' data-siege-day="'+m.day+'"':'')+'>Claim</button>';
  return href&&s.phase==='active'?'<div class="sg-mission-actions"><button type="button" data-siege-go="'+href+'">Go</button></div>':'';
 }
 function row(m,carry=false){
  const tier=m.tierCount>1?'<span class="sg-tier-label">'+(m.claimed?'Complete':'Tier '+number(m.tier)+' / '+number(m.tierCount))+'</span>':'';
  const progress=Math.min(100,100*Number(m.progress||0)/Math.max(1,Number(m.goal)||1));
  const dots=m.tierCount>1?'<span class="sg-tier-dots" aria-hidden="true">'+Array.from({length:m.tierCount},(_,i)=>'<i data-done="'+(i<(m.tiersClaimed||0))+'"></i>').join('')+'</span>':'';
  const chargeDetails=number(m.capped?(m.tierCharges||m.charges):m.charges)+' '+((m.capped?(m.tierCharges||m.charges):m.charges)===1?'charge':'charges');
  const details=carry?'Day '+m.day+' · '+chargeDetails:m.claimed?'Daily mission complete':(m.ready&&m.progress<m.goal?'Ready from earlier progress':number(m.progress)+' / '+number(m.goal)+(m.id==='gather'?' resources returned':''))+' · '+chargeDetails;
  return '<article data-mission="'+esc(m.id)+'" data-ready="'+Boolean(m.ready)+'"><span class="sg-list-icon">'+symbol(m.id)+'</span><div class="sg-mission-copy"><div class="sg-mission-title"><b>'+esc(m.label)+'</b>'+tier+'</div><small>'+details+(m.focus?' · Daily focus':'')+'</small>'+
   (!carry&&!m.claimed?'<div class="sg-mission-progress"><progress value="'+Math.max(0,progress)+'" max="100" aria-label="'+esc(m.label)+' progress"></progress>'+dots+'</div>':'')+'</div>'+action(m,carry)+'</article>';
 }
 const groups=[['HQ & operator',['construction','research','training','refinery','gear']],['World Map & alliance',['gather','assault','scan','recon','facility','rally']],['Ops & progression',['contract','daily-cache','campaign','championship']]];
 const today=s.missions.length>6?groups.map(([title,ids])=>'<h4 class="sg-mission-group">'+esc(title)+'</h4><div class="sg-list">'+s.missions.filter(m=>ids.includes(m.id)).map(m=>row(m)).join('')+'</div>').join(''):'<div class="sg-list">'+s.missions.map(m=>row(m)).join('')+'</div>';
 const cap=Number.isFinite(s.earnedToday)?'<div class="sg-daily-cap"><b>'+number(s.earnedToday)+' / '+number(s.earnedLimit)+' charges earned today</b><small>'+(s.earnedRemaining>0?number(s.earnedRemaining)+' more available · Pick any qualifying missions':'Daily cap reached · Resets at 00:00 UTC')+'</small></div>':'';
 return '<section class="sg-panel sg-missions">'+sectionBanner('missions','Field missions','DAILY OPERATIONS','Choose your own route. Claim a tier to reveal the next.')+cap+today+(s.carry?.length?'<h3>Unclaimed earlier missions</h3><div class="sg-list">'+s.carry.map(m=>row(m,true)).join('')+'</div>':'')+'<p>Missions reset at 00:00 UTC.</p></section>';
}
const podiumPlace=['First place','Second place','Third place'];
function podiumScene(rank){
 return '<div class="sg-podium-scene"><img src="'+artRoot+'podium-'+rank+'.webp" alt=""></div>';
}
function rankingScore(spent,cls){
 return '<span class="'+cls+'"><strong>'+number(spent)+'</strong><small>Attacks</small></span>';
}
function ranks(s){
 const rows=s.leaderboard,me=rows.find(l=>l.player),third=rows.slice(0,3);
 const bracket=s.bracket?.label||(s.bracket?(typeof s.bracket==='object'?(Array.isArray(s.bracket)?'HQ '+s.bracket.join('–'):'HQ '+s.bracket.min+'–'+s.bracket.max):s.bracket):'');
 const higher=me&&rows.find(r=>r.rank===me.rank-1),gap=higher?Math.max(1,higher.spent-me.spent+1):0;
 const leader=Math.max(1,...rows.map(l=>l.spent));
 const challengerRows=rows.slice(3).map(l=>{
  const progress=100*l.spent/leader,band=l.rank<=10?'vanguard':l.rank<=20?'frontline':'field';
  return '<article class="sg-rival" data-band="'+band+'" data-siege-player="'+Boolean(l.player)+'"><span class="sg-rival-place" aria-label="Place '+l.rank+'">'+number(l.rank)+'</span><div class="sg-rival-name"><b>'+esc(l.name)+'</b>'+(l.player?'<small>Your score</small>':'')+'<span class="sg-rival-meter" aria-hidden="true" style="--standing:'+progress+'%"></span></div>'+rankingScore(l.spent,'sg-rival-score')+'</article>';
 }).join('');
 return '<section class="sg-panel sg-ranking">'+sectionBanner('rating','Siege standings',editionFor(s.edition).name.toUpperCase(),(bracket?bracket+' · ':'')+'Simulated rivals · Ranked by attacks used')+
 '<div class="sg-podium">'+[third[1],third[0],third[2]].filter(Boolean).map(l=>'<article data-place="'+l.rank+'" aria-label="'+podiumPlace[l.rank-1]+': '+esc(l.name)+'"><div class="sg-podium-portrait">'+podiumScene(l.rank)+'</div><div class="sg-podium-result"><b>'+esc(l.name)+'</b>'+rankingScore(l.spent,'sg-podium-score')+'</div></article>').join('')+'</div>'+
 (me?'<div class="sg-own-rank"><b>#'+number(me.rank)+' · Your standing</b><span>'+number(me.spent)+' attacks'+(gap?' · '+number(gap)+' to pass #'+higher.rank:'')+'</span></div>':'')+
 (s.rankReward?'<p>'+(s.phase==='claim'?'Placement reward: ':'Projected placement reward: ')+esc(award(s.rankReward))+'</p>':'')+(s.rankReady?'<button type="button" data-siege-rank>Claim placement reward</button>':'')+
 '<h4>Challengers</h4><div class="sg-list sg-challengers">'+challengerRows+'</div></section>';
}
function prizes(s){
 const e=editionFor(s.edition);
 function entry(m,i){
  const skin=m.reward?.skin;
  return '<article data-siege-prize-row="'+esc(m.id)+'" data-reward-claimed="'+Boolean(m.claimed)+'">'+prizeIcon(i,m.reward,m.claimed,e)+'<div><b>'+esc(prizeName(i,e)||milestoneText(m.reward))+'</b><small>'+esc(award(m.reward,e))+'</small></div>'+(skin?'<button type="button" data-siege-milestone="'+esc(m.id)+'">Preview</button>':m.ready?'<button type="button" data-siege-milestone="'+esc(m.id)+'">Claim</button>':'<span class="sg-tag">'+(m.claimed?'Claimed':'Locked')+'</span>')+'</article>';
 }
 const core=s.milestones.filter(m=>m.attacks<=milestoneLimit),extra=s.milestones.filter(m=>m.attacks>milestoneLimit);
 return '<section class="sg-panel sg-prizes">'+sectionBanner('prizes','Siege rewards','ATTACK MILESTONES','Every charge spent moves the prize track forward.')+'<div class="sg-list sg-prize-list">'+core.map(entry).join('')+'</div>'+
 (extra.length?'<div class="sg-overdrive"><small>AFTER '+esc(e.skinName.toUpperCase())+'</small><h4>Overdrive rewards</h4><p>Keep playing: bonus caches unlock at '+extra.map(m=>number(m.attacks)).join(' and ')+' attacks. Defeated targets give more supplies in Overdrive.</p></div><div class="sg-list sg-prize-list">'+extra.map((m,i)=>entry(m,core.length+i)).join('')+'</div>':'')+'</section>';
}
function leftoverExchange(s){
 const x=s.settlement||{};
 const amount=number(x.earned||0),canCore=x.active&&x.coreAvailable>0,canSupply=x.active&&x.earned>0;
 const coreSpend=Number(x.coreCost||5)*Number(x.coreAvailable||0);
 return '<section class="sg-panel sg-exchange sg-settlement">'+sectionBanner('exchange','Redeem leftover charges','END-OF-EVENT EXCHANGE','Claim by '+date(s.claimEnd))+
 '<div class="sg-settlement-wallet">'+token+'<div><b>'+amount+' mission-earned charges left</b><small>These won’t carry into the next weekly Siege.</small></div></div>'+
 '<article><div><b>Prism Cores</b><small>'+number(x.coreCost||5)+' charges per Core · '+number(x.coresRedeemed||0)+' of '+number(x.coreCap||2)+' redeemed this event</small></div><button type="button" data-siege-redeem="cores" '+(canCore?'':'disabled')+'>'+(canCore?'Use '+number(coreSpend)+' for '+number(x.coreAvailable)+' Core'+(x.coreAvailable===1?'':'s'):'Not available')+'</button></article>'+
 '<article><div><b>Supplies</b><small>'+esc(award(x.suppliesPerCharge||{}))+' per charge</small></div><button type="button" data-siege-redeem="supplies" '+(canSupply?'':'disabled')+'>'+(canSupply?'Use all '+amount+' charges':'Not available')+'</button></article>'+
 '<p>'+(x.excluded?'Bought or practice-granted charges aren’t eligible. ':'')+'Only mission-earned charges count. No Nullglass is awarded here.</p></section>';
}
function exchange(s){
 if(s.phase==='claim'&&s.settlement)return leftoverExchange(s);
 const x=s.exchange,enabled=x.active&&x.remaining>0&&x.cores>=x.cost;
 const note=!x.active?'The exchange is closed.':x.remaining<1?'Daily exchange limit reached.':x.cores<x.cost?'You need '+number(x.cost-x.cores)+' more Prism Core'+(x.cost-x.cores===1?'':'s')+'.':'Use earned Prism Cores to top up.';
 return '<section class="sg-panel sg-exchange">'+sectionBanner('exchange','Pulse Exchange','LIMITED DAILY TOP-UP')+
  '<div class="sg-exchange-trade"><div>'+symbol('exchange')+'<b>'+number(x.cost)+' Prism Cores</b><small>You spend</small></div><span aria-hidden="true">⇄</span><div>'+token+'<b>1 Pulse Charge</b><small>You receive</small></div></div>'+
  '<div class="sg-exchange-state"><span><b>'+number(x.cores)+'</b> Prism Cores available</span><span><b>'+x.remaining+' / '+x.limit+'</b> exchanges left today</span></div>'+
  '<button type="button" data-siege-exchange '+(enabled?'':'disabled')+'>Exchange '+number(x.cost)+' Cores</button><p>'+esc(note)+(x.discount?' · Active Packet Medic: 25% off over consecutive purchases.':'')+' Resets at 00:00 UTC. Missions alone can reach the final prize. When attacks close, unused mission-earned charges can be redeemed here.</p>'+'</section>';
}
function render(focus){
 if(!dialog.open)return;
 if(dialog.querySelector('.sg-skin-preview[open],.sg-wave-recap[open]'))return;
 dialog.dataset.reactorMotion=siegeMotionActive()?'on':'off';
 const s=model.view(),e=editionFor(s.edition),scroll=dialog.scrollTop||0;
 dialog.dataset.siegeEdition=e.id;
 dialog.dataset.siegeView=tab;
 dialog.innerHTML='<article class="sg-shell"><div class="sg-head"><img class="sg-harbour-banner" src="'+bannerArt(e)+'" alt=""><div class="sg-heading-copy"><small>'+(editions[e.id]?.district||'PORT MERIDIAN')+' · '+(s.phase==='active'?'DAY '+number(s.day||1)+' / 5':'SPECIAL EVENT')+'</small><h2 id="signalSiegeTitle">'+titleMark(e)+'</h2><p>'+esc(period(s))+'</p></div><form method="dialog"><button aria-label="Close '+esc(e.name)+'">×</button></form></div>'+
  bar(s)+'<div class="sg-tabs" role="group" aria-label="'+esc(e.name)+' views">'+Object.entries(modes).map(([id,label])=>'<button type="button" data-siege-tab="'+id+'" aria-pressed="'+(id===tab)+'">'+symbol(id)+'<span>'+label+'</span>'+siegeClaimMark(readyViews(s)[id])+'</button>').join('')+'</div>'+
  ({board,missions,rating:ranks,prizes,exchange}[tab])(s)+(tab!=='board'&&feedback?'<p class="sg-feedback" role="status">'+esc(feedback)+'</p>':'')+'</article>';
 dialog.scrollTop=scroll;
 if(tab==='board'&&!busy&&!impact&&s.waveRecap){showWaveRecap(s.waveRecap,s.phase,e);return;}
 if(focus)dialog.querySelector(focus)?.focus({preventScroll:true});
}
function recapLoot(r){
 const rows=[['parts','Parts'],['data','Data'],['cells','Cells'],['nullglass','Nullglass'],['cores','Prism Cores']].filter(([id])=>Number(r?.[id])>0);
 return rows.length?'<dl class="sg-recap-loot">'+rows.map(([id,label])=>'<div data-loot="'+id+'"><dt>'+label+'</dt><dd>+'+number(r[id])+'</dd></div>').join('')+'</dl>':'<p>No new loot recorded.</p>';
}
function showWaveRecap(r,phase,e){
 if(dialog.querySelector('.sg-wave-recap[open]'))return;
 const popup=document.createElement('dialog');
 popup.className='sg-wave-recap';
 popup.setAttribute('aria-labelledby','sgRecapTitle');
 popup.innerHTML='<article><div class="sg-recap-head"><div><small>'+esc(e.name.toUpperCase())+' · WAVE REPORT</small><h3 id="sgRecapTitle">Wave '+number(r.wave)+' cleared</h3><p>'+number(r.defeated)+' / 12 targets defeated</p></div>'+chestImage(3,e,true)+'</div>'+
 '<div class="sg-recap-body"><h4>'+(r.partialWave?'Wave loot recorded since update':'Loot from wave '+number(r.wave))+'</h4>'+recapLoot(r.rewards)+
 '<h4>'+(r.partialTotal?'Total tracked since update':'Total target loot this event')+'</h4>'+recapLoot(r.total)+
 '<p>Loot is already in your inventory. Milestone and ranking prizes are separate.</p>'+
 (phase==='active'?'<p class="sg-next-wave">Wave '+number(r.nextWave)+' is tougher and pays more supplies.</p>':'')+
 '<button type="button" data-siege-recap-next autofocus>'+(phase==='active'?'Continue to Wave '+number(r.nextWave):'Back to Siege')+'</button></div></article>';
 popup.addEventListener('close',()=>{popup.remove();model.dismissWaveRecap(r.wave);if(dialog.open)render('[data-siege-attack]');});
 dialog.append(popup);popup.showModal();
}
function previewSkin(trigger){
 const view=model.view(),m=view.milestones.find(row=>row.reward?.skin);
 if(!m||dialog.querySelector('.sg-skin-preview[open]'))return;
 const popup=document.createElement('dialog');
 popup.className='sg-skin-preview';
 popup.setAttribute('aria-labelledby','sgSkinTitle');
 const e=editionFor(view.edition),kind=skinKind(e),info=editions[e.id]?.description||'A copper courier with an amber pulse wake on the World Map.';
 const preview=e.skinKind==='hq'?'<div class="sg-skin-runway sg-hq-preview" role="img" aria-label="'+esc(info)+'"><img src="'+skinArt(e)+'" alt=""></div>':
  '<div class="sg-skin-runway" role="img" aria-label="'+esc(info)+'"><svg viewBox="0 0 350 168" aria-hidden="true"><path d="M14 153 334 20M14 167 345 30M2 137 319 5" fill="none" stroke="currentColor" stroke-opacity=".5" stroke-dasharray="4 5"/></svg><div class="sg-skin-glide"><i></i><img src="'+skinArt(e)+'" alt=""></div></div>';
 popup.innerHTML='<article><div class="sg-skin-heading"><div class="sg-skin-heading-copy"><small>'+esc(e.name.toUpperCase())+' EXCLUSIVE</small><h3 id="sgSkinTitle">'+esc(e.skinName)+'</h3><p>'+kind+' · Cosmetic only</p></div><button type="button" data-siege-skin-close aria-label="Close '+esc(e.skinName)+' preview" autofocus>×</button></div>'+
 preview+'<div class="sg-skin-copy"><p>'+esc(info)+'</p><b>'+number(Math.min(view.spent,m.attacks))+' / '+number(m.attacks)+' attacks</b><p>'+esc(award(m.reward,e))+'</p>'+(m.ready?'<button type="button" data-siege-skin-claim="'+esc(m.id)+'">Claim '+esc(e.skinName)+'</button>':'<span class="sg-tag">'+(m.claimed?'Already claimed':'Unlocks at '+number(m.attacks)+' attacks')+'</span>')+'</div></article>';
 popup.addEventListener('close',()=>{popup.remove();if(trigger.isConnected)trigger.focus({preventScroll:true});});
 dialog.append(popup);popup.showModal();
}
function attack(){
 if(busy||!dialog.open)return;
 const r=model.attack();if(!r)return;
 window.VicePlayerHub?.sfx?.('pulse',true);
 const defeated=r.hits.filter(h=>h.killed);
 const loot=defeated.reduce((a,h)=>{for(const [k,v] of Object.entries(h.reward||{}))if(typeof v==='number')a[k]=(a[k]||0)+v;return a;},{});
 feedback=(r.lockOn?'Full lock · ':'')+number(r.hits.length)+' hit'+(r.hits.length===1?'':'s')+(r.missed.length?' · '+number(r.missed.length)+' evaded':'')+(defeated.length?' · '+number(defeated.length)+' defeated'+(award(loot)?' · '+award(loot):''):'')+(r.refreshed?' · New wave':'')+'.';
 clearTimeout(impactTimer);clearTimeout(timer);clearTimeout(tailTimer);
 const resultText=feedback;
 if(!siegeMotionActive()){busy=false;impact=null;render('[data-siege-attack]');return;}
 busy=true;impact={...r,displayWave:r.wave-(r.refreshed?1:0),resultText};feedback='Uploading pulse…';render();
 impactTimer=setTimeout(()=>{
  feedback=resultText;
  const status=dialog.querySelector('.sg-feedback');
  if(status)status.textContent=resultText;
  const count=dialog.querySelector('.sg-combat-head b');
  if(count)count.textContent=number(r.damagedTargets.filter(t=>t.hp>0).length)+' targets live';
 },shotTiming.impact);
 timer=setTimeout(()=>{
   if(r.refreshed)return;
   busy=false;
   const action=dialog.querySelector('[data-siege-attack]');
   const state=model.view();
   if(action)action.disabled=state.phase!=='active'||state.charges<1;
 },shotTiming.total);
 tailTimer=setTimeout(()=>{busy=false;impact=null;render();},shotTiming.labelEnd);
}
let endPopup=null;
function noticeTime(ms){
 const minutes=Math.max(1,Math.ceil(ms/60000));
 const hours=Math.floor(minutes/60);
 return hours>=24?Math.floor(hours/24)+'d '+hours%24+'h':hours?hours+'h '+minutes%60+'m':minutes+'m';
}
function openClaimTab(tabId){
 const view=model.view();
 if(view.phase!=='claim')return;
 tab=tabId;feedback='';
 if(!dialog.open)dialog.showModal();
 dialog.scrollTop=0;
 render('[data-siege-tab="'+tab+'"]');
}
function pollEndNotice(){
 if(!save.classId||document.hidden)return;
 if(endPopup?.open){
  const deadlineMs=Number(endPopup.dataset.claimEnd);
  if(Date.now()>=deadlineMs){endPopup.close();return;}
  endPopup.querySelector('[data-siege-time-left]').textContent=noticeTime(deadlineMs-Date.now());
  return;
 }
 if(busy||impact||sceneInProgress()||document.querySelector('dialog[open]:not(#signalSiegeDialog)'))return;
 const x=model.endNotice();
 if(!x)return;
 const popup=document.createElement('dialog');
 const e=editionFor(x.edition);
 popup.className='sg-event-ended';
 popup.dataset.siegeEdition=e.id;
 popup.dataset.claimEnd=String(x.claimEnd);
 popup.setAttribute('aria-labelledby','sgEventEndedTitle');
 popup.setAttribute('aria-describedby','sgEventEndedDetail');
 const rewards=x.prizes+x.rank;
 popup.innerHTML='<article><header><img src="'+bannerArt(e)+'" alt=""><div><small>'+esc(e.name.toUpperCase())+' · CLAIM WINDOW</small><h2 id="sgEventEndedTitle">'+esc(e.name)+' has ended</h2></div></header>'+
  '<div class="sg-event-ended-body"><p id="sgEventEndedDetail">Attacks, new mission claims and charge purchases are closed. You can still collect earned prizes and redeem eligible leftover charges.</p>'+
  (x.earned?'<p class="sg-event-leftovers">'+token+'<strong>'+number(x.earned)+' mission-earned Pulse Charge'+(x.earned===1?'':'s')+' left</strong></p>':'')+
  (rewards?'<p><strong>'+number(rewards)+' reward'+(rewards===1?'':'s')+' ready to claim.</strong></p>':'')+
  '<p>Claim by <strong>'+esc(date(x.claimEnd))+'</strong> · <span data-siege-time-left>'+noticeTime(x.claimEnd-Date.now())+'</span> left. Unused Pulse Charges expire then. Earned milestone prizes you haven’t opened will go to Mail.</p>'+
  (x.nextStart!==x.claimEnd?'<p>Next event: '+esc(date(x.nextStart))+'.</p>':'<p>The next event starts when this claim window closes.</p>')+
  '<div class="sg-event-ended-actions">'+
  (x.earned?'<button type="button" data-siege-end-route="exchange" autofocus>Go to Exchange</button>':'')+
  (x.prizes?'<button type="button" data-siege-end-route="prizes">View prizes</button>':'')+
  (x.rank?'<button type="button" data-siege-end-route="rating">Claim ranking reward</button>':'')+
  '<form method="dialog"><button>Not now</button></form></div></div></article>';
 popup.addEventListener('click',e=>{
  const dest=e.target.closest('[data-siege-end-route]')?.dataset.siegeEndRoute;
  if(!dest)return;
  popup.close();openClaimTab(dest);
 });
 popup.addEventListener('close',()=>{popup.remove();if(endPopup===popup)endPopup=null;});
 document.body.append(popup);
 popup.showModal();
 endPopup=popup;
 model.markEndNotice(x.start);
}
document.addEventListener('click',e=>{
 if(!e.target.closest('[data-siege-open]')||!save.classId)return;
 const counts=readyViews(model.view());
 const available=Object.keys(counts).filter(id=>counts[id]>0);
 tab=available.length===1?available[0]:'board';feedback='';if(!dialog.open)dialog.showModal();render();
});
dialog.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset;
 if(d.siegeMotion!==undefined){
  toggleSiegeMotion();
  if(!siegeMotionActive()&&impact){
   clearTimeout(impactTimer);clearTimeout(timer);clearTimeout(tailTimer);
   feedback=impact.resultText;impact=null;busy=false;
  }
  render('[data-siege-motion]');return;
 }
 if(busy&&!b.closest('form[method=dialog]'))return;
 if(d.siegeAttack!==undefined){attack();return;}
 if(d.siegeTab&&modes[d.siegeTab]){clearTimeout(tailTimer);impact=null;tab=d.siegeTab;feedback='';dialog.scrollTop=0;render('[data-siege-tab="'+tab+'"]');return;}
 if(d.siegeGo&&Object.values(paths).includes(d.siegeGo)){dialog.close();const dest=d.siegeGo;if(dest==='contracts'){closeNavGroup();window.ViceContractsHub?.open();return;}
  if(dest==='campaign'){openMainTab('missions');document.querySelector('[data-mission-view=campaign]')?.click();return;}
  openMainTab(dest);if(dest==='map'&&mapLayer!=='city')changeMapLayer('city');if(dest==='signals')document.querySelector('[data-scanned-category=holdings]')?.click();if(dest==='championship')document.querySelector('[data-champ-pane=circuit]')?.click();return;}
 if(d.siegeClaim){
  const count=model.claimMission(d.siegeClaim,d.siegeDay);
  if(count){feedback=number(count)+' Pulse Charge'+(count===1?'':'s')+' claimed.';render('[data-mission="'+d.siegeClaim+'"] button');}
  return;
 }
 if(d.siegeRecapNext!==undefined){b.closest('dialog').close();return;}
 if(d.siegeSkinClose!==undefined){b.closest('dialog').close();return;}
 if(d.siegeSkinClaim&&model.claimMilestone(d.siegeSkinClaim)){
  b.closest('dialog').close();feedback=editionFor(model.view().edition).skinName+' claimed.';render('[data-siege-milestone="'+d.siegeSkinClaim+'"]');return;
 }
 if(d.siegeMilestone){if(model.view().milestones.find(m=>m.id===d.siegeMilestone)?.reward?.skin){previewSkin(b);return;}
  if(tab!=='prizes'){tab='prizes';render('[data-siege-tab="prizes"]');dialog.querySelector('[data-siege-prize-row="'+d.siegeMilestone+'"]')?.scrollIntoView({block:'nearest'});return;}
  if(model.claimMilestone(d.siegeMilestone)){feedback='Milestone reward claimed.';render();}return;}
 if(d.siegeRedeem){const result=model.redeemLeftovers(d.siegeRedeem);if(result){feedback='Used '+number(result.consumed)+' charges · Received '+award(result.reward)+'.';render('[data-siege-tab="exchange"]');}return;}
 if(d.siegeExchange!==undefined&&model.exchange()){feedback='Added 1 Pulse Charge.';render();return;}
 if(d.siegeRank!==undefined&&model.claimRank()){feedback='Placement reward claimed.';render();}
});
dialog.addEventListener('close',()=>{clearTimeout(timer);clearTimeout(impactTimer);clearTimeout(tailTimer);busy=false;impact=null;});
document.addEventListener('visibilitychange',pollEndNotice);
window.addEventListener('pageshow',pollEndNotice);
setInterval(()=>{
 pollEndNotice();
 if(!dialog.open)return;
 const s=model.view(),key=s.start+'|'+s.phase+'|'+s.day;
 if(dialog.dataset.phase!==key){dialog.dataset.phase=key;if(!busy&&!impact)render();}
},1000);
let missionRefresh=0;
window.ViceSignalSiegeEvent={card,claimReady:()=>save.classId?readyTotal(readyViews(model.view())):0,record:(...a)=>{
 if(!save.classId)return false;
 window.ViceMosaicEvent?.record(...a);
 nativeRecord=true;
 try{
  const changed=model.record(...a);
  if(changed&&dialog.open&&tab==='missions'&&!missionRefresh)missionRefresh=requestAnimationFrame(()=>{
   missionRefresh=0;if(dialog.open&&tab==='missions'&&!busy)render();
  });
  return changed;
 }finally{nativeRecord=false;}
}};
})();
