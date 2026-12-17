/* Patch Protocol. One event edition, gameplay-earned Cores only, deterministic claim gates. */
(function(root){
'use strict';
const DAY=86400000, PRICE=2, SINGLE_PRICE=4, DAILY_CAP=30, ROUND_CAP=120, SPIN_SHARD_CAP=90, NEED=160, ENTRY_HQ=10, RECRUIT_HQ=10, ENDGAME_HQ=30, EDITION_SPINS=15, EDITIONS_NEEDED=3;
const EDITION=Object.freeze({id:'patch-protocol-01',name:'Patch Protocol',operator:'Packet Medic',classId:'medic',start:Date.UTC(2026,11,17),days:7,settle:2,interval:14});
const WEDGES=Object.freeze([
 {id:'shard5',weight:4,name:'Five class shards',short:'5 shards',art:'shard',shards:5},
 {id:'parts',weight:15,name:'Parts shipment',short:'Parts',art:'parts',pack:[380,0,0]},
 {id:'research',weight:10,name:'Instant Compile',short:'Research',art:'research',items:{research:1}},
 {id:'data',weight:15,name:'Data shipment',short:'Data',art:'data',pack:[0,300,0]},
 {id:'wild',weight:10,name:'Wildcard',short:'Wildcard',art:'wild'},
 {id:'shard',weight:12,name:'Class shard',short:'1 shard',art:'shard',shards:1},
 {id:'cells',weight:13,name:'Cell shipment',short:'Cells',art:'cells',pack:[0,0,34]},
 {id:'train',weight:8,name:'Rapid Fabrication',short:'Training',art:'train',items:{train:1}},
 {id:'boost',weight:5,name:'Pulse Overdrive',short:'Boost',art:'boost',items:{damage:1}},
 {id:'mix',weight:8,name:'Supply mix',short:'Supplies',art:'parts',pack:[190,135,14]}
 ]);
const WILD=Object.freeze([
 {name:'Wildcard · Shard bundle',shards:3},{name:'Wildcard · Cargo',pack:[500,320,36]},
 {name:'Wildcard · Twice the training',items:{train:2}},{name:'Wildcard · Construction Accelerator',items:{build:1}},
 {name:'Wildcard · Aegis Cell',items:{shield:1}}
 ]);
const MILESTONES=Object.freeze([
 {at:5,name:'First Response',shards:5,pack:[350,230,18],items:{train:1}},
 {at:15,name:'Repair Relay',shards:45,pack:[650,450,36],items:{research:1}},
 {at:35,name:'Field Clinic',shards:20,pack:[1050,720,60],items:{train:2,build:1}},
 {at:70,name:'Critical Recovery',shards:30,pack:[1700,1200,100],items:{research:2,shield:1}},
 {at:120,name:'Medic’s Reserve',shards:50,pack:[2800,1900,160],items:{build:2,research:1,damage:2}}
 ]);
const num=(n)=>Number.isSafeInteger(n)&&n>=0?n:0;
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const empty=()=>({shards:0,pack:[0,0,0],items:{}});
function merge(a,b){a.shards+=(b.shards||0);b.pack?.forEach((n,i)=>a.pack[i]+=n);for(const [id,n] of Object.entries(b.items||{}))a.items[id]=(a.items[id]||0)+n;return a;}
function create(dep,edition=EDITION){
 if(typeof dep.grant!=='function')throw new TypeError('missing grant');
 const now=dep.now||Date.now, random=dep.random||Math.random;
 const hq=()=>Math.max(1,Number(dep.hq?.())||1);
 const period=()=>edition.interval||14;
 const schedule=(t)=>{const step=Math.max(0,Math.floor((t-edition.start)/(period()*DAY))),start=edition.start+step*period()*DAY;
  return {key:edition.id+':'+step,start,end:start+edition.days*DAY,deadline:start+(edition.days+edition.settle)*DAY,nextStart:start+period()*DAY};};
 const phase=(t,round=schedule(t))=>t<round.start?'scheduled':t<round.end?'active':t<round.deadline?'claim':'closed';
 const state=(t=now())=>{
  const p=dep.player(), store=p.patchProtocol??={editions:{},shards:{}}, round=schedule(t);
  const wallet=store.wallet??={tokens:0};
  for(const old of Object.values(store.editions)){
   if(!old||!own(old,'tokens'))continue;
   wallet.tokens=num(wallet.tokens)+num(old.tokens);
   delete old.tokens;delete old.tokenPrices;
  }
  const r=store.editions[round.key]??={start:round.start,classId:edition.classId,spins:0,spinShards:0,days:{},claimed:{},last:null,archived:false};
  r.classId??=edition.classId;
  return {p,store,wallet,r,round};
 };
 const limit=t=>Math.floor(t/DAY);
 const amount=(t,r)=>num(r.days[limit(t)]);
 function quote(round,n){
  const rate=Number(dep.coreDiscount?.())>=.25?.25:0, costs=[];
  const unit=n===1?SINGLE_PRICE:PRICE;
  let carry=num(round.discountCarry)%4;
  for(let i=0;i<n;i++){
   if(rate){carry+=unit;costs.push(unit-Math.floor(carry/4));carry%=4;}
   else costs.push(unit);
  }
  return {costs,carry,total:costs.reduce((sum,cost)=>sum+cost,0)};
 }
 function view(t=now()){
  const {p,store,wallet,r,round}=state(t),status=phase(t,round),shards=num(store.shards[edition.classId]),unlocked=p.classEventUnlocks?.[edition.classId]===true||num(p.classRanks?.[edition.classId])>0;
  const editions=Object.entries(store.editions).filter(([key,v])=>key.startsWith(edition.id+':')&&num(v.spins)>=EDITION_SPINS).length;
  const canPlay=hq()>=ENTRY_HQ, endgame=hq()>=ENDGAME_HQ, canRecruit=!unlocked&&(endgame||(hq()>=RECRUIT_HQ&&editions>=EDITIONS_NEEDED&&shards>=NEED));
  return {status,edition,...round,canPlay,canRecruit,endgame,editions,entryHQ:ENTRY_HQ,recruitHQ:RECRUIT_HQ,editionsNeeded:EDITIONS_NEEDED,editionSpins:EDITION_SPINS,tokens:num(wallet.tokens),tokenPrice:quote(r,1).total,packPrice:quote(r,10).total,discount:quote(r,10).total<10*PRICE,spins:num(r.spins),today:amount(t,r),dailyCap:DAILY_CAP,roundCap:ROUND_CAP,spinShards:num(r.spinShards),spinShardCap:SPIN_SHARD_CAP,balance:num(dep.balance()),shards,unlocked,needed:NEED,last:r.last,
   chests:MILESTONES.map((reward,i)=>({reward,i,ready:(status==='active'||status==='claim')&&r.spins>=reward.at&&!own(r.claimed,i),claimed:own(r.claimed,i)}))};
 }
 function grant(reward,source='spin'){
  const {p,store}=state();
  const cls=reward.classId||edition.classId;
  if(reward.shards){
   store.shards[cls]=num(store.shards[cls])+reward.shards;

  }
  dep.grant({pack:reward.pack||[0,0,0],items:reward.items||{},source});
 }
 function exchange(n){
  if(hq()<ENTRY_HQ||![1,10].includes(n)||phase(now())!=='active')return false;
  const {wallet,r}=state(),offer=quote(r,n),debit=offer.total;
  if(num(dep.balance())<debit||num(wallet.tokens)+num(r.spins)+n>ROUND_CAP||!dep.debit(debit))return false;
  wallet.tokens=num(wallet.tokens)+n;r.discountCarry=offer.carry;dep.persist();return true;
 }
 function index(len){const x=random();if(!Number.isFinite(x)||x<0||x>=1)throw new RangeError('invalid wheel sample');return Math.floor(x*len);}
 function spin(n){
  const t=now();if(hq()<ENTRY_HQ||![1,10].includes(n)||phase(t)!=='active')return false;
  const {wallet,r}=state(), day=limit(t), before=amount(t,r);
  if(num(wallet.tokens)<n||before+n>DAILY_CAP||num(r.spins)+n>ROUND_CAP)return false;
  const results=[], total=empty();
  for(let i=0;i<n;i++){
   const draw=index(100);let cut=0;const sector=WEDGES.findIndex(w=>{cut+=w.weight;return draw<cut;}),w=WEDGES[sector],reward=w.id==='wild'?WILD[index(WILD.length)]:w;
   const shards=Math.min(reward.shards||0,Math.max(0,SPIN_SHARD_CAP-num(r.spinShards)-total.shards));
   const restricted=shards<(reward.shards||0);
   const prize=restricted?{...reward,shards,pack:[120*(reward.shards-shards),85*(reward.shards-shards),8*(reward.shards-shards)]}:reward;
   merge(total,prize);results.push({sector,text:restricted?(shards?shards+' shards and overflow supplies':'Shard cap reached · Overflow supplies'):reward.name});
  }
  wallet.tokens=num(wallet.tokens)-n;r.spins=num(r.spins)+n;r.days[day]=before+n;r.spinShards=num(r.spinShards)+total.shards;
  r.last={spins:r.spins,results,total};
  grant(total);dep.persist();return r.last;
 }
 function claim(i){
  if(!Number.isInteger(i))return false;
  const c=view().chests[i];if(!c?.ready)return false;
  state().r.claimed[i]='claimed';grant(c.reward,'chest');dep.persist();return c.reward;
 }
 function recruit(){
  const {p,store}=state(), cls=edition.classId;
  const eligibility=view();if(!eligibility.canRecruit)return false;
  if(!eligibility.endgame)store.shards[cls]-=NEED;(p.classEventUnlocks??={})[cls]=true;dep.persist();return true;
 }
 function fundRehearsal(){
  const {p,wallet}=state();
  if(!dep.rehearsal||p.patchRehearsalFunded)return false;
  p.patchRehearsalFunded=true;
  wallet.tokens=num(wallet.tokens)+20;
  dep.credit(240);dep.persist();return true;
 }
 function archive(t=now()){
  const {store}=state(t),rewards=[];
  for(const [key,r] of Object.entries(store.editions)){
   if(r.archived||!Number.isFinite(r.start)||t<r.start+(edition.days+edition.settle)*DAY)continue;
   for(let i=0;i<MILESTONES.length;i++){
    const m=MILESTONES[i];if(r.spins<m.at||own(r.claimed,i))continue;
    r.claimed[i]='mailed';rewards.push({...m,classId:r.classId||EDITION.classId,key:key+':chest:'+i});
   }
   r.archived=true;
  }
  return rewards;
 }

 return {view,exchange,spin,claim,archive,grant,recruit,fundRehearsal};
}
const api={create,EDITION,DAY,WEDGES,WILD,MILESTONES,PRICE,SINGLE_PRICE,DAILY_CAP,ROUND_CAP,SPIN_SHARD_CAP,NEED,ENTRY_HQ,RECRUIT_HQ,ENDGAME_HQ,EDITION_SPINS,EDITIONS_NEEDED};
if(typeof module==='object'&&module.exports)module.exports=api;
root.VicePatchProtocol=api;
})(globalThis);
