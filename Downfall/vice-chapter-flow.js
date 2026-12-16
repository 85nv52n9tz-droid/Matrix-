/* Chapter flags are additive; the existing save still owns all city assets. */
(function(root){
'use strict';
const last='city-boss-30';
const rank=save=>Number(save?.levels?.core)||1;
function eligible(save){return rank(save)>=30&&Boolean(save?.worldBossState?.defeated?.[last]);}
function startObsidian(save){
 if(rank(save)!==11||save.prestige)return false;
 save.prestige=1; // Legacy engine flag: Obsidian combat, research and map, not true Prestige.
 save.chapterContinuity=true;
 save.chapterBriefings??={};
 return true;
}
function pendingBriefing(save){
 const hq=rank(save);
 return [21,11].find(n=>hq>=n&&!save.chapterBriefings?.[n])||0;
}
function acknowledge(save,hq){
 if(![11,21].includes(hq)||rank(save)<hq)return false;
 (save.chapterBriefings??={})[hq]=true;
 return true;
}
const stations=[{id:'anchor',name:'Anchor Array',cost:3,copy:'Unlocks the deeper Null route.'},{id:'scanner',name:'Echo Observatory',cost:5,copy:'Scans the core after the deeper route is open.'}];
const locations=[
 {id:'landing',title:'Silent Anchorage',copy:'Recover six Null Shards from the first survey.',x:19,y:70,cost:0,t:45000,amount:6},
 {id:'trench',title:'Mirror Trench',copy:'Requires an Anchor Array. Recover eight Null Shards.',x:50,y:46,needs:'anchor',t:90000,amount:8},
 {id:'core',title:'Null Singularity',copy:'Requires the Observatory and Phase Mapping. The final survey recovers twelve Null Shards.',x:81,y:22,needs:'mapping',t:150000,amount:12}
];
function enter(save,at=Date.now()){
 if(!eligible(save)||Number.isFinite(save.nullStage?.entered))return false;
 save.nullStage={version:1,entered:at,shards:0,stations:{},visits:{},job:null};
 return true;
}
function tick(save,at=Date.now()){
 const s=save.nullStage,q=s?.job;
 if(!q||q.end>at)return false;
 if(q.id==='mapping')s.stations.mapping=true;
 else {
  const site=locations.find(x=>x.id===q.id);
  if(!site){s.job=null;return true;}
  if(!s.visits[q.id]){s.visits[q.id]=at;s.shards+=site.amount;}
 }
 s.job=null;return true;
}
function route(save,id,at=Date.now()){
 const s=save.nullStage,site=locations.find(x=>x.id===id);
 if(!Number.isFinite(s?.entered)||!site||s.job||s.visits[id]||site.needs&&!s.stations[site.needs])return false;
 s.job={id,end:at+site.t};return true;
}
function build(save,id){
 const s=save.nullStage,b=stations.find(x=>x.id===id);
 if(!Number.isFinite(s?.entered)||!b||s.stations[id]||s.shards<b.cost||id==='scanner'&&!s.visits.trench)return false;
 s.shards-=b.cost;s.stations[id]=true;return true;
}
function research(save,at=Date.now()){
 const s=save.nullStage;
 if(!Number.isFinite(s?.entered)||!s.stations.scanner||s.stations.mapping||s.job||s.shards<4)return false;
 s.shards-=4;s.job={id:'mapping',end:at+60000};return true;
}
const api={eligible,startObsidian,pendingBriefing,acknowledge,stations,locations,enter,tick,route,build,research};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.ViceChapterFlow=Object.freeze(api);
})(globalThis);
