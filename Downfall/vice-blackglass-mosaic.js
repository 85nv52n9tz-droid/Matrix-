/* Blackglass Mosaic: fixed UTC window, per-save progress, no test grants. */
(function(root){
'use strict';
const DAY=86400000, START=Date.UTC(2026,11,17), END=START+7*DAY, DEADLINE=END+2*DAY;
const names=['First Contact','Field Logistics','Lab Breakthrough','Survey Grid','Clean Sweep','Prism Acceleration','Campus Renewal','Target Briefings','Meridian Dispatch','Forge Array','Alliance Supply','Ops Reserves','Second Shift','Blackglass Fieldwork','Return Signal'];
const icons=['calendar','gather','research','scan','assault','speed','build','recon','contract','training','alliance','cache','training','assault','calendar'];
const kinds=['welcome','gather-haul','research','scan','assault','speedup','construction','recon','contract','training','alliance-supply','daily-cache','mixed-upgrades','fieldwork','days'];
const groups={scan:{scan:1,fieldwork:1},recon:{recon:1,fieldwork:1,research:1},assault:{assault:1,fieldwork:1},
 construction:{construction:1,'mixed-upgrades':1},research:{research:2,'mixed-upgrades':1},'gather-return':{construction:1,'mixed-upgrades':1},
 alliance:{'alliance-supply':1},'weekly-contract':{'alliance-supply':1},
 speedup:{speedup:2},contract:{contract:1},'daily-cache':{'daily-cache':1,speedup:1}};
const lines=Array.from({length:9},(_,i)=>i<5?[3*i,3*i+1,3*i+2]:i<8?Array.from({length:5},(_,j)=>(i-5)+3*j):Array.from({length:15},(_,j)=>j));
const rewardNames=['Forge Cache','Survey Cache','Dispatch Cache','Network Cache','Overtone Cache','Field Column','Signal Column','Operations Column','Grand Reliquary'];
const routes=['Mosaic board','City Map','Research / City Map','City Map','City Map','Inventory / Ops Daily','HQ / City Map','City Map','Contracts','Viruses','Alliance / Weekly Contracts','Ops Daily','HQ / Research','City Map','Any mission above'];
const reward=index=>{
 return index===8?{cores:14,pack:[2800,2000,160],items:{build:1,research:1,damage:1}}:
 {cores:index<5?1:2,pack:[index<5?320:520,index<5?220:360,index<5?16:26],items:{}};
};
function rules(){
 const goals=[1,1600,6,3,5,4,5,3,2,50,2,2,10,14,2];
 const labels=['Open the Prism Fracture board to unlock your first tile.','Bring home '+goals[1].toLocaleString('en-GB')+' Parts, Data or Cells from gathering.','Earn 6 lab points: +2 per finished research project, or +1 per completed City Map scout report.','Run 3 area scans on the City Map.','Win 5 regular City Map assaults. Rallies don’t count.','Earn 4 acceleration points: +2 per inventory speedup used on a queue, or +1 per current Ops Daily chest. No purchases required.','Finish 5 building upgrades or return with 5 resource hauls. Mix either activity.','Complete 3 target scout reports on the City Map.','Open 2 Meridian Dispatch chests. Claiming points alone doesn’t count.','Train '+goals[9]+' viruses. Promotions don’t count.','Open 2 alliance gifts or Weekly Contract chests, in any mix.','Open 2 current Ops Daily Mission chests.','Finish 10 building upgrades, research projects or resource hauls in any mix.','Complete 14 City Map wins, area scans or target scouts in any mix.','Make progress on these missions on 2 different UTC days. They don’t need to be consecutive.'];
 return goals.map((goal,i)=>({id:i,kind:kinds[i],name:names[i],icon:icons[i],description:labels[i],route:routes[i],goal}));
}
function create(dep){
 const now=dep.now||Date.now, start=dep.start??START, end=start+7*DAY, deadline=end+2*DAY;
 const get=()=>{const raw=dep.player();if(!raw.blackglassMosaic||raw.blackglassMosaic.start!==start)raw.blackglassMosaic={start,p:{},seen:{},days:{},tiles:{},chests:{}};return raw.blackglassMosaic;};
 const phase=(time=now())=>time<start?'scheduled':time<end?'active':time<deadline?'claim':'closed';
 const def=rules;
 const value=(s,k)=>k==='days'?Object.keys(s.days).length:(Number(s.p[k])||0);
 const lineReady=(s,i)=>lines[i].every(j=>s.tiles[j]===true);
 const finiteId=id=>typeof id==='string'||typeof id==='number';
 function view(time=now()){
  const s=get(), ph=phase(time), claimable=ph==='active'||ph==='claim';
  return {phase:ph,start,end,deadline,tiles:def(s).map(t=>({...t,count:Math.min(t.goal,value(s,t.kind)),collected:s.tiles[t.id]===true,ready:claimable&&s.tiles[t.id]!==true&&value(s,t.kind)>=t.goal})),chests:lines.map((l,i)=>({id:i,need:l.length,have:l.filter(j=>s.tiles[j]).length,name:rewardNames[i],claimed:!!s.chests[i],ready:claimable&&!s.chests[i]&&lineReady(s,i),reward:reward(i)}))};
 }
 function record(kind,count,at=now(),id){
  const weights=(Object.hasOwn(groups,kind)?groups[kind]:null)||(kinds.includes(kind)&&kind!=='days'&&kind!=='welcome'?{[kind]:1}:{});
  const keys=Object.keys(weights);
  count=Math.floor(Number(count)); at=Number(at); const time=now();
  if(!keys.length||!Number.isFinite(at)||at<start||at>=end||at>time||!Number.isSafeInteger(count)||count<1||!finiteId(id))return false;
  const s=get(), seenKey=kind+':'+String(id);
  if(Object.hasOwn(s.seen,seenKey)||s.archived)return false;
  const catalog=def(s),day=Math.floor(at/DAY);
  const newDay=!Object.hasOwn(s.days,day)&&Object.keys(s.days).length<2;
  const advances=keys.some(k=>value(s,k)<catalog.find(t=>t.kind===k).goal);
  if(!newDay&&!advances)return false;
  s.seen[seenKey]=1;
  if(newDay)s.days[day]=1;
  for(const k of keys){const goal=catalog.find(t=>t.kind===k).goal;s.p[k]=Math.min(goal,value(s,k)+count*weights[k]);}
  return true;
 }
 function enter(){
  const s=get();if(phase()!=='active'||s.p.welcome)return false;
  s.p.welcome=1;dep.persist();return true;
 }
 function claimTile(i){
  const target=view().tiles[i];if(!target?.ready)return false;
  get().tiles[i]=true;dep.persist();return true;
 }
 function claimChest(i){
  const chest=view().chests[i];if(!chest?.ready)return false;
  get().chests[i]='claimed';dep.grant(chest.reward);dep.persist();return true;
 }
 function archive(time=now()){
  if(phase(time)!=='closed')return [];
  const s=get();if(s.archived)return [];
  for(const t of def(s))if(value(s,t.kind)>=t.goal)s.tiles[t.id]=true;
  const mail=[];
  for(let i=0;i<9;i++)if(!s.chests[i]&&lineReady(s,i)){
   s.chests[i]='mailed';mail.push({key:'mosaic:'+start+':'+i,name:rewardNames[i],reward:reward(i)});
  }
  s.archived=true;
  return mail;
 }
 return {view,record,enter,claimTile,claimChest,archive};
}
const api={create,rules,reward,lines,START,END,DEADLINE,DAY};
if(typeof module==='object'&&module.exports)module.exports=api;
root.ViceBlackglassMosaic=api;
})(globalThis);
