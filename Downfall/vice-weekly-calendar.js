(function(root){
'use strict';
const chapterRewards=typeof module!=='undefined'&&module.exports?require('./vice-chapter-rewards.js'):globalThis.ViceChapterRewards;
const DAY=86400000, WEEK=7*DAY, MONDAY=Date.UTC(2026,11,14);
const formats=Object.freeze([
 {id:'recon',name:'Signal Sweep',days:'Mon–Tue',offset:0,length:2,min:1,cap:12,maxSites:6,art:'signal',ink:'#6effdf',rule:'2 points per distinct World Map site scanned each UTC day. Up to 6 sites a day.'},
 {id:'combat',name:'District Clash',days:'Wed–Thu',offset:2,length:2,min:1,cap:18,maxSites:7,art:'trials',ink:'#dda6ff',rule:'2 points per distinct World Map opponent defeated each UTC day, or 6 for a district boss. Up to 18 points from 7 opponents a day.'},
 {id:'mining',name:'Deep Haul',days:'Fri–Sun',offset:4,length:3,min:1,cap:15,maxSites:5,art:'mining',ink:'#ffd188',rule:'3 points when a squad returns with loot from a distinct World Map mining site. Up to 5 sites per UTC day.'}
]);
const CHANGE=Date.UTC(2026,11,18);
const revised={
 recon:{cap:19,rules:[
  ['Scan distinct sites','2 pts each · 6 sites/day'],
  ['First guarded scan at your HQ or higher','+2 pts once/day'],
  ['Scan a mine, a district opponent and a boss','+5 pts once/day']
 ]},
 combat:{cap:26,rules:[
  ['Defeat distinct opponents','2 pts · 7 wins/day'],
  ['First district boss win','+4 pts once/day'],
  ['Win without losses at your HQ or higher','+2 pts · 2/day'],
  ['Scan a target, then defeat it','+2 pts · 2/day']
 ]},
 mining:{name:'Deep Haul',cap:61,rules:[
  ['Scout different sites','2 pts each · 4/day'],
  ['Return with loot from different mining sites','4 pts each · 4/day; +2 each for the first two at your HQ or higher'],
  ['Defeat different opponents','3 pts each · 4/day; +5 for the first boss'],
  ['Score in all three ways','+8 pts once/day'],
  ['Complete all three routes at your HQ or higher','+8 pts once/day']
 ]}
};
const rotation=Object.freeze([
 {id:'march',name:'Overdrive Route',copy:'+20% march speed for 7 days',rate:.20,days:7},
 {id:'training',name:'Rapid Muster',copy:'20% shorter training for 48 hours',rate:.20,days:2},
 {id:'research',name:'Fast Compile',copy:'15% shorter research for 48 hours',rate:.15,days:2},
 {id:'supplies',name:'Reserve Drop',copy:'50% more supplies in the first-place payout',rate:.50}
]);
const bracket=hq=>hq<=3?[1,3]:hq<=7?[4,7]:hq<=10?[8,10]:hq<=15?[11,15]:hq<=20?[16,20]:hq<=25?[21,25]:[26,30];
const weekStart=t=>MONDAY+Math.floor((t-MONDAY)/WEEK)*WEEK;
const rotationAt=t=>rotation[((Math.floor((weekStart(t)-MONDAY)/WEEK)%4)+4)%4];
const week=t=>formats.map(f=>{
 const start=weekStart(t)+f.offset*DAY,dynamic=start>=CHANGE;
 return {...f,...(dynamic?revised[f.id]:{}),start,end:start+f.length*DAY,key:f.id+':'+start,dynamic};
});
const status=(w,n)=>n<w.start?'Upcoming':n<w.end?'Live':'Final';
const cleanHQ=hq=>Math.max(1,Math.min(30,Math.floor(Number(hq)||1)));
const entry=(save,w)=>save.weeklyCircuit?.[w.key];
function score(save,id,t,hq,site,boss=false,now=t,info={}){
 if(!Number.isFinite(t)||!Number.isFinite(now)||t>now||t<now-WEEK||!['recon','combat','mining'].includes(id)||typeof site!=='string'||!site||site.length>160)return false;
 const w=week(t).find(x=>status(x,t)==='Live');
 if(!w||!(w.id===id||w.id==='mining'&&w.dynamic)||cleanHQ(hq)<w.min)return false;
 const book=save.weeklyCircuit??={},row=book[w.key]??={start:w.start,hq:cleanHQ(hq),pts:0,days:{},firstAt:t,lastAt:t};
 const d=row.days[Math.floor(t/DAY)]??={sites:[],pts:0};
 let points=0;
 if(!w.dynamic){
  if(d.sites.includes(site)||d.sites.length>=w.maxSites||d.pts>=w.cap)return false;
  d.sites.push(site);
  points=Math.min(w.cap-d.pts,id==='mining'?3:id==='combat'&&boss?6:2);
 }else{
  const tracks=d.tracks??={},list=tracks[id]??=[],limit=w.id==='mining'?4:w.maxSites;
  if(list.includes(site)||list.length>=limit)return false;
  list.push(site);
  const atTier=cleanHQ(info.targetHQ)>=row.hq;
  const used=d.flags??={};
  const add=(key,p,limit=1)=>{if((used[key]||0)>=limit)return 0;used[key]=(used[key]||0)+1;return p;};
  if(w.id==='recon'){
   const kinds=d.kinds??=[];
   const kind=info.kind;
   if(['mine','opponent','boss'].includes(kind)&&!kinds.includes(kind))kinds.push(kind);
   points=2+(atTier&&['opponent','boss'].includes(kind)?add('guarded',2):0)+(kinds.length===3?add('triangulated',5):0);
  }else if(w.id==='combat'){
   const start=Math.floor(t/DAY)*DAY;
   points=2+(boss?add('boss',4):0)+(atTier&&info.clean?add('clean',2,2):0)+
    (Number.isFinite(info.scannedAt)&&info.scannedAt>=start&&info.scannedAt<t?add('scouted',2,2):0);
  }else{
   const advanced=d.advanced??=[];
   if(atTier&&!advanced.includes(id))advanced.push(id);
   points=id==='recon'?2:id==='mining'?4+(atTier?add('rich',2,2):0):3+(boss?add('boss',5):0);
   if(['recon','combat','mining'].every(k=>tracks[k]?.length))points+=add('allRoutes',8);
   if(advanced.length===3)points+=add('eliteRoutes',8);
  }
 }
 d.pts+=points;row.pts+=points;row.lastAt=Math.max(row.lastAt,t);
 return true;
}
function rankings(save,w,now,hq,name,sim=root.ViceSimPlayers){
 const e=entry(save,w),[minimum,maximum]=bracket(e?.hq??cleanHQ(hq));
 const rivals=sim?.calendar?.(save,w,minimum,maximum,Math.min(now,w.end))||[];
 const sorted=rivals.filter(x=>x.points>0).sort((a,b)=>b.points-a.points||a.id.localeCompare(b.id));
 if(e?.pts>0)sorted.push({name:name||'You',hq:e.hq,points:e.pts,you:true,id:'~you'});
 sorted.sort((a,b)=>b.points-a.points||a.id.localeCompare(b.id));
 let last=0,rank=0;
 return sorted.map((r,i)=>{if(r.points!==last)rank=i+1;last=r.points;return {...r,rank};});
}
function prize(w,rank,hq,scale=h=>1+.25*(h-1)){
 const perk=rank===1&&(!w.dynamic||w.id==='mining')?rotationAt(w.start):null;
 const size=rank===1?1.5*(perk?.id==='supplies'?1+perk.rate:1):rank<=3?1.15:rank<=10?.80:.55;
 const base=(w.dynamic?{recon:[52,60,5],combat:[104,85,10],mining:[225,192,23]}:{recon:[61,88,7],combat:[98,65,8],mining:[85,70,9]})[w.id];
 const multiplier=Math.max(1,Math.pow(Number(scale(hq))||1,.55));
 return {...(w.dynamic&&chapterRewards?.bonus(hq,'circuit-'+w.id,rank)),pack:base.map(x=>Math.max(1,Math.round(x*size*multiplier))),cores:!w.dynamic?(rank<=3?1:0):w.id==='recon'?0:w.id==='combat'?(rank<=3?1:0):(rank===1?3:rank<=3?2:rank<=10?1:0),effect:perk?.days?{id:perk.id,rate:perk.rate,start:w.end,end:w.end+perk.days*DAY}:null};
}
function mail(save,now,scale,sim,sent={}){
 const rewards=[];
 for(const [key,row] of Object.entries(save.weeklyCircuit||{})){
  if(Object.hasOwn(sent,"weekly-circuit:"+key)||!Number.isFinite(row?.start)||!(row.pts>0))continue;
  const w=week(row.start).find(x=>x.key===key);
  if(!w||w.end>now)continue;
  const mine=rankings(save,w,w.end,row.hq,save.name,sim).find(r=>r.you);
  if(!mine)continue;
  const payout=prize(w,mine.rank,row.hq,scale),{pack,cores,effect,nullglass,helixCrystal}=payout;
  rewards.push({key:'weekly-circuit:'+key,rank:mine.rank,title:w.name+' · Rank #'+mine.rank,body:'Final score: '+mine.points+' pts. '+pack.join(' / ')+' Parts / Data / Cells'+(cores?' · '+cores+' Prism Core'+(cores===1?'':'s'):'')+(chapterRewards?.describe(payout)||'')+'.'+(effect?' Winner perk: '+rotationAt(w.start).copy+' from the round close.':'') ,pack,cores,effect,nullglass,helixCrystal});
 }
 return rewards;
}
function award(save,effect){
 if(!effect)return;
 const effects=save.weeklyCircuitPerks??={},current=effects[effect.id];
 if(!current||current.end<effect.end)effects[effect.id]=effect;
}
function bonus(save,id,at=Date.now()){
 const x=save.weeklyCircuitPerks?.[id];
 return x?.start<=at&&at<x.end?x.rate:0;
}
const fdate=t=>new Intl.DateTimeFormat('en-GB',{weekday:'short',day:'numeric',month:'short',timeZone:'UTC'}).format(t);
const label=w=>fdate(w.start)+' – '+fdate(w.end-1);
const style=w=>'style="--wc-ink:'+w.ink+';--wc-art:url(assets/events/briefings/'+w.art+'.webp)"';
const number=n=>Number(n).toLocaleString('en-GB');
const rewardBadge=n=>n?'<span class="vx-event-claim-mark" data-claim-theme="circuit" aria-label="'+n+' reward'+(n===1?'':'s')+' in Mail"><i aria-hidden="true"></i><b>'+n+'</b></span>':'';
function calendar(save,now,hq,rewards={}){
 const rounds=week(now);
 return '<section class="wc-calendar" aria-label="Weekly competitions"><header class="wc-banner"><h2>Weekly Circuit '+rewardBadge(rewards.weekly)+'</h2><p>'+fdate(rounds[0].start)+' – '+fdate(rounds[2].end-1)+' · UTC</p>'+(rewards.weekly?'<button type="button" class="wc-reward-mail" data-vxp="claim-mail-weekly">Open Weekly Circuit rewards in Mail</button>':'')+'</header><div class="wc-rounds">'+rounds.map(w=>{
  const s=status(w,now),e=entry(save,w);
  return '<button type="button" class="wc-card" '+style(w)+' data-vxp="circuit-'+w.id+'" data-phase="'+s+'" data-slot="'+w.id+'"><span><small>'+w.days+' · '+s+(w.id==='mining'?' · WEEKLY FINAL':'')+'</small><strong>'+w.name+'</strong>'+(e?.pts?'<em>'+number(e.pts)+' pts</em>':'')+rewardBadge(rewards.weeklyByRound?.[w.key])+'</span><b aria-hidden="true">›</b></button>';
 }).join('')+'</div><article class="wc-box wc-rotation"><small>4-WEEK PRIZE ROTATION</small><h3>'+rotationAt(now).name+'</h3><p>Fri–Sun final winner: '+rotationAt(now).copy+'.</p><ul>'+Array.from({length:3},(_,i)=>{const next=rotationAt(now+WEEK*(i+1));return '<li><b>'+fdate(weekStart(now)+WEEK*(i+1))+'</b><span>'+next.name+'</span></li>';}).join('')+'</ul></article><p class="wc-note">One competition at a time. Rankings reset each week. Seasonal and special operations have their own tab.</p></section>';
}
function detail(save,w,now,hq,rewards={}){
 if(!w)return '';
 const phase=status(w,now),e=entry(save,w),[min,max]=bracket(e?.hq??cleanHQ(hq));
 return '<section class="wc-detail" '+style(w)+'><header><div><small>'+(w.id==='mining'?'WEEKLY FINAL · ':'')+phase+' · '+label(w)+'</small><h2>'+w.name+'</h2></div><button type="button" data-vxp="back" aria-label="Close">×</button></header>'+
  '<div class="wc-body">'+(rewards.weeklyByRound?.[w.key]?'<button type="button" data-vxp="claim-mail-weekly" data-reward-key="weekly-circuit:'+w.key+'">'+rewardBadge(rewards.weeklyByRound[w.key])+' Open this reward in Mail</button>':'')+'<article class="wc-box"><small>SCORING · HQ '+min+'–'+max+'</small><h3>'+number(e?.pts||0)+' points</h3>'+(w.dynamic?'<ul class="wc-scoring">'+w.rules.map(([title,value])=>'<li><b>'+title+'</b><small>'+value+'</small></li>').join('')+'</ul>':'<p>'+w.rule+'</p>')+'<p>'+(phase==='Live'?(w.id==='mining'?'Prizes go to Mail at the Sunday-night close (00:00 UTC Monday).':'Closes '+fdate(w.end)+' at 00:00 UTC.'):phase==='Upcoming'?'Scoring starts '+fdate(w.start)+' at 00:00 UTC.'+(w.id==='mining'?' Prizes go to Mail at the Sunday-night close (00:00 UTC Monday).':''):'Scoring closed. Earned prizes are sent to Mail.')+'</p>'+(phase==='Live'?'<button type="button" data-vxp="circuit-map">Open World Map</button>':'')+'</article>'+
  '<article class="wc-box"><h3>'+ (phase==='Final'?'Final standings':'Leaderboard')+'</h3><p>Compete against simulated operators in your HQ bracket. Your bracket locks when you first score.</p><div data-wc-leader></div></article>'+
  '<article class="wc-box"><h3>Placement rewards</h3><p>All ranked operators earn supplies. Equal scores share the same place and prize.</p>'+(w.dynamic&&w.id!=='mining'?'':'<p><b>First place: '+rotationAt(w.start).name+'</b> · '+rotationAt(w.start).copy+'.'+(rotationAt(w.start).days?' Activates at round close and affects new jobs or marches only.':'')+'</p>')+'<div class="wc-payout">'+[[1,'1st'],[2,'2nd–3rd'],[4,'4th–10th'],[11,'11th+']].map(([n,place])=>{const r=prize(w,n,e?.hq??hq,typeof economyScale==='function'?economyScale:undefined);return '<div><b>'+place+'</b><span>'+r.pack.map(number).join(' / ')+(r.cores?' · '+r.cores+' Core'+(r.cores===1?'':'s'):'')+(chapterRewards?.describe(r)||'')+'</span></div>';}).join('')+'</div><small>PARTS / DATA / CELLS · DELIVERED TO MAIL</small></article></div></section>';
}
const api=Object.freeze({formats,week,rotationAt,bracket,status,score,rankings,mail,prize,award,bonus,calendar,detail,entry});
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.ViceWeeklyCalendar=api;
})(globalThis);
