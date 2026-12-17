(() => {
 'use strict';
 const routes=Object.freeze({
  breaker:Object.freeze({kind:'hq',level:1}),
  salvager:Object.freeze({kind:'hq',level:3}),
  runner:Object.freeze({kind:'hq',level:5}),
  seer:Object.freeze({kind:'hq',level:7}),
  architect:Object.freeze({kind:'hq',level:10}),
  warden:Object.freeze({kind:'vip',level:3}),
  forger:Object.freeze({kind:'vip',level:6}),
  custodian:Object.freeze({kind:'vip',level:10}),
  broker:Object.freeze({kind:'event'}),
  medic:Object.freeze({kind:'event'})
 });
 const MAX=10, WORLD_MAX=30;
 const seats=Object.freeze({
  warden:Object.freeze(['gather']),
  forger:Object.freeze(['attack','research']),
  custodian:Object.freeze(['build','research'])
 });
 function hasSeat(id,vip,seat){
  const rule=routes[id];
  return Boolean(rule?.kind==='vip'&&vip>=rule.level&&seats[id]?.includes(seat));
 }
 const seatLabels=Object.freeze({gather:'Gathering-only march',attack:'Attack-only march',research:'Research slot',build:'Build slot'});

 const label=rule=>rule.kind==='event'?'Future event':(rule.kind==='hq'?'HQ ':'VIP ')+rule.level;
 function gate(id,state){
  const rule=routes[id];
  if(!rule)return {allowed:false,label:'Unavailable',reason:'This class is not available.'};
  const owned=state.owned.includes(id);
  const unlocked=rule.kind==='hq'?state.hq>=rule.level:rule.kind==='vip'?state.vip>=rule.level:(state.events?.[id]===true||(id==='medic'&&state.hq>=30));
  return {kind:rule.kind,label:rule.kind==='event'&&unlocked?'Event reward':id==='broker'?'Blackglass Eclipse':id==='medic'?'Patch Protocol':label(rule),allowed:owned||unlocked,
   reason:rule.kind==='event'?(id==='broker'?'Earn the Ascension Vault in Blackglass Eclipse.':'Patch Protocol opens at HQ10. Recruit after banking Medic shards across at least three editions, or qualify automatically at HQ30.'):'Reach '+label(rule)+' to make this class eligible. You’ll still need an open class slot.'};
 }
 function startHQ(id,hq){
  const rule=routes[id];
  return rule?.kind==='hq'?rule.level:Math.max(1,Math.min(WORLD_MAX-MAX+1,Math.floor(Number(hq)||1)));
 }
 function progress(id,state){
  const base=state.starts?.[id]||startHQ(id,1);
  const rank=Math.max(1,Number(state.rank)||1);
  return {cap:Math.max(rank,Math.min(MAX,Math.max(1,state.hq-base+1))),
   nextHQ:rank>=MAX?null:base+rank};
 }
 function swapSlot(loadout,index,incoming){
  if(!Number.isInteger(index)||index<0||index>=loadout.length||index>=3||!routes[incoming]||loadout.includes(incoming))return null;
  return loadout.map((id,i)=>i===index?incoming:id);
 }
 function hqLineup(current,next,eligible){
  if(!Array.isArray(next)||next.length!==current.length||next.length<1||next.length>3||new Set(next).size!==next.length)return null;
  if(next.every((id,i)=>id===current[i]))return null;
  return next.every((id,i)=>id===current[i]||routes[id]?.kind==='hq'&&eligible.includes(id))?[...next]:null;
 }
 function activeSet(licences,preferredVip,lead){
  const slots=[...new Set(licences)].filter(id=>routes[id]).slice(0,3);
  const hq=slots.filter(id=>routes[id].kind==='hq'),vipChoices=slots.filter(id=>routes[id].kind==='vip');
  const vip=vipChoices.includes(preferredVip)?preferredVip:vipChoices[0]||null;
  const activeEvent=slots.includes(lead)&&routes[lead]?.kind==='event'?lead:null;
  return {ids:[...hq,...(vip?[vip]:[]),...(activeEvent?[activeEvent]:[])],hq,vip};
 }
 function slotCount(hq,owned,saved){
  return Math.max(1,Number(owned)||0,Number(saved)||0,hq>=5?2:1);
 }
 function slotOffer(slot,hq,count){
  if(count>=slot)return {ready:true,label:'Unlocked',cost:0};
  if(slot===2)return {ready:false,label:'Free at HQ 5',cost:0};
  if(hq<10)return {ready:false,label:'HQ 10 · 420 Cores',cost:420};
  return {ready:true,label:'420 Cores',cost:420};
 }
 function multiplier(rank,id){
  const steps=Math.max(0,Math.min(MAX,Number(rank)||1)-1);
  return 1+steps*(id==='architect'?.035:.055);
 }
 function rankPrice(rank,hq,economyScale){
  const n=Math.max(1,Math.min(MAX-1,Number(rank)||1));
  const stage=Math.max(2,Math.min(WORLD_MAX,Number(hq)||2));
  const curve=economyScale(stage)*(stage>=11?.72:1);
  return [125+40*n+14*n*n,100+29*n+10*n*n,Math.ceil(9+3*n+.8*n*n)].map(x=>Math.ceil(x*curve));
 }
 window.ViceClassProgression=Object.freeze({routes,MAX,gate,startHQ,progress,multiplier,rankPrice,seats,seatLabels,hasSeat,swapSlot,hqLineup,activeSet,slotCount,slotOffer});
})();
