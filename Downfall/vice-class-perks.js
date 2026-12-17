(() => {
 'use strict';
 const make=(key,label,base,unit='%')=>Object.freeze({key,label,base,unit});
 const perks=Object.freeze({
  breaker:[make('assault','Assault power',.14),make('firstLoot','First-capture loot',.06)],
  salvager:[make('yield','Mining yield',.28),make('loadTime','Less mining load time',.12)],
  runner:[make('march','March speed',.32),make('reinforceTravel','Reinforcement travel speed',.15)],
  seer:[make('gearChance','Gear discovery odds',.15,'pp'),make('scanCooldown','Shorter scan cooldown',3,'s')],
  architect:[make('research','Less research time',.40),make('buildTime','Less construction time',.15),make('production','HQ production',.20)],
  warden:[make('protection','Payload losses prevented',2,'bots'),make('assault','Assault power',.10)],
  forger:[make('gearCost','Equipment discount',.25),make('buildCost','Construction discount',.15)],
  custodian:[make('reinforce','Reinforcement power',.30),make('hold','Extra garrison time',30,'s')],
  broker:[make('credits','Victory credits',.35),make('loot','Assault loot',.18)],
  medic:[make('eventSupply','More Parts, Data and Cells from special-event chests',.50),make('eventExchange','Less Prism Core cost on special-event purchases',.25),make('trainingTime','Shorter virus training',.08),make('trainingCost','Cheaper training for new viruses',.05)]
 });
 Object.values(perks).forEach(Object.freeze);
 const pct=n=>String(Math.round(n*1000)/10);
 function value(id,key,rank=1){
  const x=perks[id]?.find(r=>r.key===key);
  if(!x)return 0;if(id==='medic')return x.base;
  const scaled=x.base*window.ViceClassProgression.multiplier(rank,id);return scaled;
 }
 function queueSpeed(id,kind,vip,rank){
  const m=window.ViceClassProgression.multiplier(rank,id);
  if(id==='forger'&&kind==='research'&&vip>=6)return (.08+.01*(Math.min(10,vip)-6))*m;
  if(id==='custodian'&&vip>=10&&(kind==='research'||kind==='build'))return .12*m;
  return 0;
 }
 function format(amount,unit='%'){
  if(!amount)return 'None';
  if(unit==='%')return pct(amount)+'%';
  if(unit==='pp')return pct(amount)+' pp';
  if(unit==='s')return Math.floor(amount)+'s';
  return Math.floor(amount)+' '+unit;
 }
 const summary=(id,rank=1)=>perks[id].map(({key,label,unit})=>label+': '+format(value(id,key,rank),unit)).join(' · ');
 window.ViceClassPerks=Object.freeze({perks,value,format,summary,queueSpeed});
})();
