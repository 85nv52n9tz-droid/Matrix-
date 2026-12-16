(function(root){
'use strict';
const D=86400000,V=1;
const names=('Mara Leon Inez Reva Ezra Nia Soren Maya Arlo Tara Kai Lina Finn Zia Owen Eva Asha Idris Kira Sami Leif Ada Theo Noor Rio Iris Ivo Anya Hugo Miko Elin Remy Vera Amir Zara Nico Rhea Joel Esme Alec Juno Rami Rina Ellis Tessa Seth Lila Emil Zuri Ari Dana Noel Mina Miles Sia Malik Nell Alex Ilya Daria Priya Omar Lyra Mateo Faye Devin Mira Rafi Wren Enzo Keira Luca Suri Silvia Niko Tali Jonas Hana Silas Alma Mika Ines Zane Rumi Dara Tania Naia Jude Nina Rayan Leni Max Romy Lara Rue Cody Yasmin Tess Liam').split(' ');
const hash=s=>{let n=2166136261;for(const c of String(s))n=Math.imul(n^c.charCodeAt(0),16777619);return n>>>0;};
const rng=(...k)=>hash(k.join('|'))/4294967296;
const day=t=>Math.floor(t/D);
const nowOf=t=>Number.isFinite(t)?t:Date.now();
const roundTime=(w,at)=>Math.max(w.start,Math.min(w.end,nowOf(at)));
const count=99;
const caps=[3,5,10,15,19,20,24,27,30];
const identities=Object.freeze(Array.from({length:count},(_,i)=>{
 const id='meridian-'+String(i+1).padStart(3,'0'),name=names[i]||('Lex'+i),identitySeed='vice-sim:'+id;
 const plate=String(1+hash(identitySeed+'portrait')%21).padStart(2,'0');
 return Object.freeze({id,name,identitySeed,portrait:'assets/vice-hud/avatars/'+plate+'.webp',allianceIndex:i,index:i});
}));
function init(save,at=Date.now()){
 if(!save||typeof save!=='object')throw Error('A local game save is required.');
 const old=save.simulatedWorld;
 if(old?.version===V&&Number.isSafeInteger(old.epochDay)&&Number.isInteger(old.seedHq)&&old.seedHq>=1&&old.seedHq<=20)return old;
 return save.simulatedWorld={version:V,epochDay:day(nowOf(at)),epochAt:nowOf(at),seedHq:1};
}
const H=3600000,CYCLE=14;
const plans=Object.fromEntries(identities.map(peer=>{
 const favorite=[6,9,14,18,20][Math.floor(rng(peer.id,'play-time')*5)];
 const steps=Array.from({length:CYCLE},(_,i)=>{
  const hours=rng(peer.id,i,'day-off')<.25?0:1+Math.floor(rng(peer.id,i,'session-length')*3);
  const start=Math.min(24-hours,Math.max(0,favorite+rng(peer.id,i,'shift')*3-1.5));
  return {begin:Math.floor(start*H),hours};
 });
 return [peer.id,{steps,total:steps.reduce((v,x)=>v+x.hours,0)}];
}));
function session(peer,n){
 const phase=((n-peer.epochDay)%CYCLE+CYCLE)%CYCLE,plan=plans[peer.id]?.steps[phase];
 if(!plan?.hours)return null;
 const start=n*D+plan.begin;
 return {start,end:start+H*plan.hours,hours:plan.hours};
}
function activeHours(id,world,at){
 const epoch=world.epochAt??world.epochDay*D;
 const stop=Math.max(epoch,Math.min(nowOf(at),epoch+3660*D)),last=day(stop),first=world.epochDay;
 const peer={id:id.id,epochDay:first},period=plans[peer.id];
 const overlap=(n,from,to)=>{
  const block=session(peer,n);
  return block?Math.max(0,Math.min(to,block.end)-Math.max(from,block.start))/H:0;
 };
 if(last===first)return overlap(first,epoch,stop);
 const interior=last-first-1;
 let total=overlap(first,epoch,(first+1)*D)+Math.floor(interior/CYCLE)*period.total+overlap(last,last*D,stop);
 for(let i=1;i<=interior%CYCLE;i++)total+=period.steps[i].hours;
 return total;
}
function profile(id,world,at){
 const hours=activeHours(id,world,at),cap=caps[id.index%caps.length],fresh=world.seedHq===1;
 const seedHq=fresh?1:Math.max(1,Math.round(world.seedHq*(.30+rng(id.id,'adopted')*.77)));
 // Career thresholds grow with HQ. Catch-up uses one recurring schedule,
 // arithmetic whole cycles and no more than 13 remainder days.
 let invest=hours*(.30+rng(id.id,'pace')*.29),hq=Math.min(seedHq,cap);
 while(hq<cap&&invest>=1+hq*.13){invest-=1+hq*.13;hq++;}
 const minute=Math.floor(hours*60);
 const score=fresh&&!minute?0:Math.floor((fresh?0:38)+16*(hq*hq-(fresh?1:0))+(10+rng(id.id,'development')*19)*Math.min(hours,4000));
 return {...id,hq,score,day:day(at),epochDay:world.epochDay};
}
function roster(save,at=Date.now()){
 const w=init(save,at);
 return identities.map(id=>profile(id,w,at));
}
function field(save,w,min,max,limit,salt,at=Date.now()){
 const world=init(save,at),epoch=world.epochAt??world.epochDay*D;
 const start=Math.max(w.start,epoch),live=roundTime(w,at);
 if(start>live)return [];
 const rows=[];
 for(const id of identities){
  // A rival's HQ is locked when they qualify for this bracket. The roster is
  // deterministic for the whole window, but novices can qualify later in it.
  let joined=start,p=profile(id,world,joined);
  while(p.hq<min&&joined<w.end){
   joined=(day(joined)+1)*D;
   if(joined>=w.end)break;
   p=profile(id,world,joined);
  }
  if(joined<w.end&&joined<=live&&p.hq>=min&&p.hq<=max)rows.push({...p,joinAt:joined});
 }
 return rows.sort((a,b)=>a.joinAt-b.joinAt||hash("meridian-field:"+a.id)-hash("meridian-field:"+b.id)||a.id.localeCompare(b.id)).slice(0,limit);
}
function daysFor(peer,w,at,visit){
 if(!Number.isFinite(w.start)||!Number.isFinite(w.end)||w.end<=w.start)return 0;
 const stop=roundTime(w,at);
 let total=0;
 const open=Math.max(w.start,peer.joinAt??peer.epochDay*D);
 const first=day(open),last=Math.min(day(stop),first+13);
 for(let n=first;n<=last;n++)total+=visit(n,Math.max(open,n*D),Math.min(stop,(n+1)*D));
 return total;
}
// The day's simulated activity is booked in small deterministic batches.
function flow(total,n,from,to,key,peer,track=''){
 const block=session(peer,n);
 if(!block)return 0;
 const part=block.end-block.start;
 const begin=block.start+Math.round(part*rng(key,peer.id,n,track,'start')*.10);
 const finish=block.end-Math.round(part*rng(key,peer.id,n,track,'finish')*.10);
 const cadence=18000+Math.floor(rng(key,peer.id,n,track,'cadence')*49000);
 const booked=t=>{
  if(t>=finish)return total;
  return Math.floor(total*Math.max(0,Math.floor((t-begin)/cadence)*cadence)/(finish-begin));
 };
 return Math.max(0,booked(to)-booked(from));
}
function eventScore(peer,{key,start,end,at,perDay,frequency=.76}){
 const w={start,end};const p=Math.max(0,Number(perDay)||0),f=Math.max(0,Math.min(1,Number(frequency)||0));
 return daysFor(peer,w,at,(n,from,to)=>{
  if(rng(key,peer.id,n,'login')>=f)return 0;
  return flow(Math.round(p*(.64+rng(key,peer.id,n,'output')*.77)),n,from,to,key,peer);
 });
}
function eclipse(save,w,at,tracks){
 const key='eclipse:'+w.id;
 return field(save,w,5,30,5,key,at).map(peer=>{
  const score=daysFor(peer,w,at,(n,from,to)=>{
   if(rng(key,peer.id,n,'login')>.91)return 0;
   return tracks.reduce((sum,[id,,,,cap,base],index)=>{
    if(rng(key,peer.id,n,id,'track')>.78||(index===3&&peer.hq<8))return sum;
    const amount=1+Math.floor(rng(key,peer.id,n,id,'marks')*cap);
    return sum+flow(amount*(base+peer.hq*4),n,from,to,key,peer,id);
   },0);
  });
  return {...peer,score};
 });
}
function vault(save,week,start,min,max,at,baseline){
 const key='blackout:'+week+':'+min+':'+max,w={start,end:start+7*D};
 return field(save,w,min,max,5,key,at).map(peer=>{
  const score=daysFor(peer,w,at,(n,from,to)=>{
   if(rng(key,peer.id,n,'login')>.95)return 0;
   const position=(peer.hq-min)/Math.max(1,max-min),budget=Math.round(baseline*(.66+position*.24+rng(key,peer.id,n,'squad')*.75));
   return flow(budget,n,from,to,key,peer);
  });
  return {...peer,score};
 });
}
function circuit(save,w,at,config={},options={}){
 if(options.alliance)return [];
 const key='circuit:'+String(w.key??w.id),pace=Math.max(1,Number(config.pace)||1),duration=Math.max(1,(w.end-w.start)/D);
 return field(save,w,1,30,17,key,at).map(peer=>({...peer,
  points:daysFor(peer,w,at,(n,from,to)=>rng(key,peer.id,n,'circuit')<.83?flow(Math.round((.38+peer.hq*.017)*pace*(.64+rng(key,peer.id,n,'output')*.77)/(duration*.83)),n,from,to,key,peer):0)
 })).sort((a,b)=>b.points-a.points||a.id.localeCompare(b.id));
}
function calendar(save,w,min,max,at){
 const key='weekly-circuit:'+w.key;
 return field(save,w,min,max,40,key,at).map(peer=>({...peer,points:daysFor(peer,w,at,(n,from,to)=>{
  if(rng(key,peer.id,n,'login')>=.80)return 0;
  const budget=Math.min(w.cap,Math.round(w.cap*(.23+rng(key,peer.id,'drive')*.56)*(.68+rng(key,peer.id,n,'output')*.63)));
  return flow(budget,n,from,to,key,peer);
 })}));
}
const api=Object.freeze({init,roster,eventScore,eclipse,vault,circuit,calendar,session});
if(typeof module!=='undefined'&&module.exports)module.exports=api;
else root.ViceSimPlayers=api;
})(globalThis);
