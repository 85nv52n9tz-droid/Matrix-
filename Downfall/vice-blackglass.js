(function(root){
'use strict';
const D=86400000,A=Date.UTC(2026,11,14),W=7*D,P=2*W,DIR='assets/blackglass-eclipse/';
const tracks=[
 ['field','District assault','Win World Map battles in your unlocked districts.','map',4,30],
 ['gather','Supply extraction','Complete local District mining runs.','map',4,20],
 ['championship','Solo Championships','Win Circuit rounds with your squad; archive puzzles do not count.','championship',3,45],
 ['alliance','Alliance offensive','Win Alliance Map battles or completed rallies.','alliance',3,55],
 ['research','Campus research','Finish research in the Compiler Lab.','research',2,40],
 ['construction','Campus construction','Complete a building upgrade.','hq',2,35],
 ['boss','District bosses','Defeat a District boss for the first time.','map',2,70]
];
const milestones=[
 [7,'Signal Cache','4 Prism Cores · Research accelerator · supplies','chest-bronze','resource'],
 [16,'Smuggler Cache','Blackglass Gauntlet · Build accelerator','chest-violet','gear'],
 [27,'Midnight Cache','Nightglass Comet march skin · Harbinger avatar','chest-violet','march'],
 [39,'Sovereign Cache','Eclipse Citadel HQ skin · Oracle avatar','chest-gold','hq'],
 [54,'Ascension Vault','Cipher Broker operator · 12 Prism Cores · Training accelerator','chest-gold','broker']
];
function round(now){
 const id=Math.floor((now-A)/P),start=A+id*P,end=start+W,next=start+P;
 return {id,start,end,next,active:now<end,day:Math.floor((now-start)/D)};
}
const rivals=[['Mara','Neon Jackal'],['Leon','Glass Revenant'],['Inez','Zero Current'],['Reva','Violet Spectre'],['Ezra','Hex Regent']];
const SIM=root.ViceSimPlayers;
const placements=[['build',8],['build',7],['build',6],['march',4],['march',2]];
function leaderboard(w,at,rank,hq,account){
 const elapsed=Math.max(0,Math.min(7,(at-w.start)/D)),entry=account?.blackglass?.rounds?.[w.id];
 const shared=Boolean(SIM&&account&&(!entry||entry.rosterRules===1));
 const rows=shared?SIM.eclipse(account,w,at,tracks):rivals.map(([name,identitySeed],i)=>({name,identitySeed,hq:30-i*4,score:Math.round(elapsed*(2680-i*460))}));
 return [...rows,{name:'You',hq,score:rank,mine:true}].sort((a,b)=>b.score-a.score||Number(Boolean(a.mine))-Number(Boolean(b.mine)));
}
function podiumReward(save,at){
 const w=round(at),entry=save.blackglass?.rounds?.[w.id];
 if(w.active||!entry?.rank)return null;
 const place=leaderboard(w,w.end,entry.rank,0,save).findIndex(row=>row.mine)+1;
 const reward=placements[place-1];
 return reward?{place,stat:reward[0],percent:reward[1],expires:w.next}:null;
}
function model(save){
 const state=()=>save.blackglass??={rounds:{},avatars:[],gear:false,fitted:false};
 function record(id,hq,raw=1,at=Date.now()){
  const cfg=tracks.find(t=>t[0]===id),window=round(at);
  if(!cfg||!window.active||hq<5||!Number.isSafeInteger(raw)||raw<=0)return 0;
  const entry=state().rounds[window.id]??={score:0,rank:0,days:{},claimed:[],...(SIM&&save.simulatedWorld?{rosterRules:1}:{})};
  const day=entry.days[window.day]??={},used=day[id]||0,added=Math.max(0,Math.min(raw,cfg[4]-used));
  if(!added)return 0;
  day[id]=used+added;entry.score+=added;entry.rank+=added*(cfg[5]+Math.min(30,Math.max(5,Math.floor(hq)))*4);
  return added;
 }
 function claim(index,hq,at,grant){
  const row=milestones[index],entry=state().rounds[round(at).id];
  if(!row||hq<5||!entry||entry.score<row[0]||entry.claimed.includes(index))return false;
  if(grant(row[4])===false)return false;
  entry.claimed.push(index);return true;
 }
 return {state,record,claim};
}
const api={round,tracks,milestones,model,leaderboard,podiumReward};
if(typeof module!=='undefined'&&module.exports){module.exports=api;return;}
const sim=false;
const rewardDemo=false;
const enabled=sim||location.hostname.startsWith('vice-map')||Boolean(document.querySelector('meta[name="vice-eclipse-test"]'));
const now=()=>sim?A+((save.blackglassDemoDay||0)*D)+((Date.now()%D+D)%D):Date.now();
const progress=()=>model(save);
let reveal=null;
const entryFor=w=>progress().state().rounds[w.id]||{score:0,rank:0,days:{},claimed:[]};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const img=(id,cls='')=>'<img class="'+cls+'" src="'+DIR+id+'.webp" alt="" loading="lazy" decoding="async">';
const unlock=id=>{if(!save.cosmetics.includes(id))save.cosmetics.push(id);};
function grant(type){
 const p=premiumState(),s=progress().state(),stock=id=>{p.stock[id]=(p.stock[id]||0)+1;};
 const avatar=id=>{if(!s.avatars.includes(id))s.avatars.push(id);};
 switch(type){
 case 'resource':p.balance+=4;stock('research');(typeof giveEventSupplies==='function'?giveEventSupplies:give)([12000,7500,1800]);break;
 case 'gear':s.gear=true;stock('build');break;
 case 'march':unlock('nightglass-comet');avatar(22);break;
 case 'hq':unlock('eclipse-citadel');avatar(23);break;
 case 'broker':(save.classEventUnlocks??={}).broker=true;p.balance+=12;stock('train');break;
 default:return false;
 }
 return true;
}
function activity(id,at=Date.now()){
 if(!enabled||rewardDemo||!Number.isFinite(at))return 0;
 return progress().record(id,typeof gearHQAt==='function'?gearHQAt(at):level('core'),1,sim?now()+(at-Date.now()):at);
}
function calendar(){
 const w=round(now()),hq=level('core'),current=entryFor(w);
 return '<button class="eclipse-calendar" type="button" data-eclipse="open"><small>FLAGSHIP EVENT · '+(hq<5?'UNLOCKS AT HQ5':w.active?'LIVE NOW':'CLAIM WEEK')+'</small><strong>Blackglass Eclipse</strong><span>Five caches. One citywide extraction.'+(current.score?' · '+current.score+' marks':'')+'</span></button>';
}
function duration(ms){
 const seconds=Math.max(0,Math.ceil(ms/1000));
 const days=Math.floor(seconds/86400),hours=Math.floor((seconds%86400)/3600);
 return days?days+'d '+hours+'h':clockText(ms);
}
const skinRewardInfo={
 march:'Permanent Nightglass Comet march skin. Cosmetic by default. Final rank 4 gives +4% march speed; rank 5 gives +2%. The bonus lasts one week after scoring closes and only works with this skin equipped.',
 hq:'Permanent Eclipse Citadel HQ skin. 5% shorter builds while equipped. Final ranks 1, 2 and 3 raise that to 8%, 7% and 6% respectively, for one week after scoring closes.',
};
function countdown(w){const left=(w.active?w.end:w.next)-now();return '<time data-eclipse-countdown>'+duration(left)+'</time>';}
const ladderStamp=rows=>rows.map(r=>(r.id||r.identitySeed||'you')+':'+r.score).join('|');
const ladderMarkup=ladder=>globalThis.VicePodium.render(ladder.map((o,i)=>podiumOperator(o,{rank:i+1,score:o.score.toLocaleString(),detail:'HQ '+o.hq,perk:placements[i]?(placements[i][0]==='build'?'−'+placements[i][1]+'% build time':'+'+placements[i][1]+'% march speed'):null})),{title:'Blackglass Eclipse leaderboard',metric:'Rank points',variant:'eclipse'});
let ladderRefreshAt=0;
function refreshClocks(){
 const t=now(),w=round(t),label=duration((w.active?w.end:w.next)-t);
 document.querySelectorAll('[data-eclipse-countdown]').forEach(el=>{if(el.textContent!==label)el.textContent=label;});
 const panel=document.querySelector('[data-eclipse-live-ladder]'),real=Date.now();
 if(!panel||!w.active||document.hidden||real-ladderRefreshAt<14000||panel.contains(document.activeElement))return;
 ladderRefreshAt=real;
 const rows=leaderboard(w,t,entryFor(w).rank,level('core'),save),stamp=ladderStamp(rows);
 if(stamp!==panel.dataset.rivalStamp){panel.dataset.rivalStamp=stamp;panel.innerHTML=ladderMarkup(rows);}

}
function render(){
 const w=round(now()),hq=level('core'),cur=entryFor(w),open=hq>=5;
 const next=milestones.find(m=>m[0]>cur.score)?.[0]||milestones.at(-1)[0];
 const status=!open?'Unlocks at HQ5':w.active?'Eclipse closes in '+countdown(w):'Claim week ends in '+countdown(w);
 const day=cur.days[w.day]||{};
 const imageFor={gear:'gear',march:'march',hq:'hq',broker:null};
 const chestMarkup=milestones.map(([needed,title,copy,chest,reward],i)=>{
  const taken=cur.claimed.includes(i),mailed=globalThis.ViceEventRewardMail&&!sim&&!w.active&&cur.score>=needed&&!taken,claimable=open&&cur.score>=needed&&!taken&&!mailed,flash=reveal?.index===i&&Date.now()-reveal.at<1100;
  return '<li class="eclipse-cache '+(taken?'is-taken':claimable?'is-ready':'')+(flash?' eclipse-reveal':'')+'">'+img(chest,'eclipse-chest')+'<span><small>CACHE '+String(i+1).padStart(2,'0')+' · '+needed+' MARKS</small><strong>'+title+'</strong><span>'+copy+'</span></span>'+(imageFor[reward]?img(imageFor[reward],'eclipse-reward-thumb'):'')+'<button type="button" data-eclipse="claim:'+i+'" '+(claimable?'':'disabled')+'>'+ (taken?'Opened':mailed?'In Mail':claimable?'Open cache':needed+' marks')+'</button></li>';
 }).join('');
 const award=podiumReward(save,now());
 const spotlight=[
  ['march','Nightglass Comet','March skin · '+(award?.stat==='march'?'+'+award.percent+'% march speed this week':'cosmetic by default')],
  ['hq','Eclipse Citadel','HQ skin · '+(award?.stat==='build'?award.percent+'% shorter builds this week · 5% normally':'5% shorter builds while equipped')],
  ['harbinger','Blackglass Harbinger','Operator avatar · animated aura'],
  ['oracle','Eclipse Oracle','Operator avatar · exclusive portrait']
 ];
 const rewardShowcase='<div class="eclipse-showcase">'+spotlight.map(([art,title,copy])=>'<figure>'+img(art)+'<figcaption>'+(skinRewardInfo[art]?'<details><summary><b>'+title+'</b><small>'+copy+'</small></summary><p>'+skinRewardInfo[art]+'</p></details>':'<b>'+title+'</b><small>'+copy+'</small>')+'</figcaption></figure>').join('')+'</div>';
 const ladder=leaderboard(w,now(),cur.rank,hq,save);
 return '<article class="eclipse-event" data-event-fullscreen><button class="eclipse-back event-place-close" type="button" aria-label="Close Blackglass Eclipse" data-event-view="calendar">×</button><header class="eclipse-hero event-place-card"><h2 class="eclipse-wordmark"><img src="assets/blackglass-eclipse/wordmark.webp" alt="Blackglass Eclipse" decoding="async"></h2><div class="eclipse-hero-summary"><span>When the city goes dark, bring back what it hid.</span><strong>'+status+'</strong></div></header>'+
 (rewardDemo?'<aside class="eclipse-demo"><b>REWARD SANDBOX · 54 MARKS</b><small>All five caches are ready to open. Claims stay in this separate demo save and do not count toward the leaderboard.</small></aside>':sim?'<aside class="eclipse-demo"><b>TEST SEASON · DAY '+(w.day+1)+'</b><small>The test clock changes this event only. All marks still come from gameplay.</small><button type="button" data-eclipse="advance">Advance one event day</button></aside>':'')+
 '<section class="eclipse-meter"><header><h3>Extraction track</h3><b>'+cur.score+' / '+next+' marks</b></header><progress value="'+Math.min(cur.score,next)+'" max="'+next+'" aria-label="Milestone progress"></progress><p>Seven days live, then seven more to open any earned caches. Find a mix of activities that fits your HQ. Exclusive items come from caches. Final standings can temporarily boost a reward skin.</p></section>'+
 '<section class="eclipse-section"><h3>Reward vault</h3><ul class="eclipse-caches">'+chestMarkup+'</ul>'+rewardShowcase+(progress().state().gear?gearCard():'')+'</section>'+
 '<section class="eclipse-section"><h3>How to earn marks</h3><p>Complete the activities below. Each success adds one mark, up to its daily limit. Buying packs or spending Cores does not add points. '+(!open?'You can start scoring at HQ5.':!w.active?'Scoring resumes next cycle.':'Daily limits reset at 00:00 UTC.')+'</p><ul class="eclipse-tracks">'+tracks.map(([id,label,copy,target,cap])=>'<li><span><strong>'+label+'</strong><small>'+copy+'</small></span><small>'+Math.min(day[id]||0,cap)+' / '+cap+'</small>'+(open&&w.active?'<button type="button" data-eclipse="go:'+target+'">Go</button>':'')+'</li>').join('')+'</ul></section>'+
 '<section class="eclipse-section eclipse-standings"><div class="eclipse-ranking-head"><img src="assets/blackglass-eclipse/wordmark.webp" alt="Blackglass Eclipse" decoding="async"><h3>City leaderboard</h3></div><p>Simulated rivals, not other players. Your real results are scored by activity and HQ level. Higher HQs and tougher tracks score more. </p><p><strong>Final placement skin perks:</strong> Build perks require Eclipse Citadel. March speed perks require Nightglass Comet.</p>'+(award?'<p><strong>Final rank #'+award.place+' · '+(award.stat==='build'?award.percent+'% shorter builds':'+'+award.percent+'% march speed')+'</strong> with '+(award.stat==='build'?'Eclipse Citadel':'Nightglass Comet')+' equipped.</p>':'')+'<div data-eclipse-live-ladder data-rival-stamp="'+ladderStamp(ladder)+'">'+ladderMarkup(ladder)+'</div>'+'</section></article>';
}
function gearCard(){
 const s=progress().state();
 return !s.gear?'':'<section class="eclipse-field-gear">'+img('gear','eclipse-gear-art')+'<div><small>BLACKGLASS ECLIPSE · UNIQUE FIELD HARDWARE</small><h3>Blackglass Gauntlet</h3><p>+3% mining yield while fitted. Uses a separate accessory mount; your main gauntlet stays equipped.</p><button type="button" data-eclipse="gear" aria-pressed="'+Boolean(s.fitted)+'">'+(s.fitted?'Remove accessory':'Fit accessory')+'</button></div></section>';
}
function action(d){
 if(!d.eclipse||!enabled)return false;
 const [act,id]=d.eclipse.split(':');
 if(act==='open'){eventView='eclipse';switchScreen('events');return true;}
 if(act==='advance'&&sim&&!rewardDemo){save.blackglassDemoDay=Math.min(28,(save.blackglassDemoDay||0)+1);return true;}
 if(act==='claim'){
  if(globalThis.ViceEventRewardMail&&!sim&&!round(now()).active)return true;
  const n=+id;
  if(progress().claim(n,level('core'),now(),grant)){reveal={index:n,at:Date.now()};notice(milestones[n][1]+' opened','loot');}
  return true;
 }
 if(act==='gear'){const s=progress().state();if(s.gear)s.fitted=!s.fitted;return true;}
 if(act==='go'){
  if(id==='map'){openMainTab('map');changeMapLayer('city');}
  if(id==='alliance'){if(save.alliance===null){openMainTab('alliance');}else{openMainTab('map');changeMapLayer('warzone');}}
  if(id==='championship'){championshipPane='circuit';switchScreen('championship');}
  if(id==='research')switchScreen('research');
  if(id==='hq')openMainTab('hideout');
  return true;
 }
 return false;
}
function mailRewards(){
 if(!enabled||sim)return [];
 const at=now(),out=[];
 for(const [id,entry] of Object.entries(save.blackglass?.rounds||{})){
  const key=Number(id);if(!Number.isSafeInteger(key)||A+key*P+W>at)continue;
  milestones.forEach(([goal,title,copy],index)=>{if(entry?.score>=goal&&!entry.claimed?.includes(index))out.push({round:key,index,title,copy});});
 }
 return out;
}
function claimMail(roundId,index){
 if(!mailRewards().some(r=>r.round===roundId&&r.index===index))return false;
 const entry=save.blackglass.rounds[roundId];
 if(grant(milestones[index][4])===false)return false;
 (entry.claimed??=[]).push(index);return true;
}
const claimReady=()=>{
 if(!enabled||level('core')<5||(globalThis.ViceEventRewardMail&&!sim&&!round(now()).active))return 0;
 const entry=save.blackglass?.rounds?.[round(now()).id];
 return entry?milestones.filter(([needed],i)=>entry.score>=needed&&!entry.claimed?.includes(i)).length:0;
};
root.ViceEclipse={...api,claimReady,mailRewards,claimMail,status:()=>enabled?{...round(now()),unlocked:level('core')>=5}:null,skinBonus:(id,stat)=>{const award=enabled?podiumReward(save,now()):null;if(id==='eclipse-citadel'&&stat==='build')return (award?.stat===stat?award.percent:5)/100;if(id==='nightglass-comet'&&stat==='march')return (award?.stat===stat?award.percent:0)/100;return null;},activity,calendar,render,action,gearCard,refreshClocks,gearYield:()=>{const s=save.blackglass;return s?.gear&&s?.fitted===true ? .03 : 0;},stamp:()=>{const w=round(now());return w.id+':'+w.day+':'+entryFor(w).score;},enabled,sim};
})(typeof window!=='undefined'?window:globalThis);
