(function(root){
'use strict';
const DAY=864e5,MON=Date.UTC(2026,0,5),types=['daily','weekly','monthly'];
const define=(id,title,goals,points,extra={})=>({id,metric:extra.metric||id,title,goals,points,...extra});
const researchFallback={metric:'infrastructure',title:'Finish two campus projects',goals:[2,2,2]};
const specs={
 daily:[
  define('scan','Complete a target scan',[1,1,1],3),
  define('build','Finish a building upgrade',[1,1,1],10),
  define('research','Finish research',[1,1,1],12,{unlock:2,fallback:researchFallback}),
  define('train','Train viruses',[8,16,24],12),
  define('assault','Win World Map battles',[1,2,3],15),
  define('gather','Return from a mining run',[1,1,1],14),
  define('scanSites','Scan different World Map targets',[2,3,4],8),
  define('targets','Win against different targets',[2,3,4],13),
  define('gatherSites','Mine different resource sites',[2,2,3],13),
  define('trainBatches','Finish separate training batches',[2,2,3],9),
  define('buildingKinds','Upgrade different facilities',[2,2,3],16),
  define('researchKinds','Finish different research projects',[2,2,3],16,{unlock:2,fallback:{metric:'operationKinds',title:'Complete different kinds of operations',goals:[3,3,3]}}),
  define('rigUp','Upgrade equipped gear',[1,1,2],12),
  define('gear','Recover gear from a map operation',[1,1,2],12),
  define('crypto','Bring home mined Crypto',[15,30,50],13)
 ],
 weekly:[
  define('scan','Complete target scans',[7,10,14],8),
  define('assault','Win World Map battles',[14,28,50],22),
  define('research','Finish research projects',[2,4,6],17,{unlock:2,fallback:{metric:'infrastructure',title:'Finish campus projects',goals:[5,7,9]}}),
  define('build','Finish building upgrades',[3,5,7],15),
  define('fieldDays','Run a battle or mining operation on separate days',[3,4,5],18),
  define('gather','Complete World Map mining runs',[5,8,12],13),
  define('train','Train viruses',[36,72,120],12),
  define('crypto','Bring home mined Crypto',[70,150,270],14),
  define('targets','Win against different targets',[4,7,10],15),
  define('scanSites','Scan different targets',[5,8,12],10),
  define('gatherSites','Mine different resource sites',[3,5,8],10),
  define('trainingDays','Complete training on different days',[2,3,4],12),
  define('infrastructureDays','Finish campus work on different days',[2,3,5],12),
  define('rigUp','Upgrade equipped gear',[2,3,5],15),
  define('gear','Recover gear from map operations',[2,4,6],14)
 ],
 monthly:[
  define('assault','Win World Map battles',[45,85,150],24),
  define('gather','Return from World Map mining runs',[10,18,30],17),
  define('targets','Win against different World Map targets',[4,8,14],18),
  define('weeks','Run a battle or mining operation in separate weeks',[2,3,3],18),
  define('scanSites','Scan different World Map targets',[10,16,24],10),
  define('build','Finish building upgrades',[9,15,24],15),
  define('research','Finish research projects',[6,10,18],17,{unlock:2,fallback:{metric:'infrastructure',title:'Finish campus projects',goals:[12,18,28]}}),
  define('train','Train viruses',[100,220,420],14),
  define('crypto','Bring home mined Crypto',[200,480,900],16),
  define('gatherSites','Mine different resource sites',[6,12,18],12),
  define('fieldDays','Run a battle or mining operation on separate days',[7,11,16],15),
  define('researchKinds','Finish different research projects',[4,7,12],14,{unlock:2,fallback:{metric:'buildingKinds',title:'Upgrade different facilities',goals:[4,5,6]}}),
  define('infrastructureDays','Finish campus work on different days',[5,9,13],14),
  define('rigUp','Upgrade equipped gear',[5,9,14],13),
  define('gear','Recover gear from map operations',[5,9,15],14)
 ]
};
const legacyIds={daily:['scan','build','research','train','assault','gather'],weekly:['scan','assault','research','build','fieldDays'],monthly:['assault','gather','targets','weeks']};
const chapterRewards=typeof module!=='undefined'&&module.exports?require('./vice-chapter-rewards.js'):globalThis.ViceChapterRewards;
const basePacks={daily:[52,40,4],weekly:[208,160,16],monthly:[520,400,40]}, cacheGoals=[20,40,60,80,100],weights=[.55,.75,.95,1.15,1.6];
const resourceWeights=[[1.24,.83,.76],[.82,1.22,.85],[.88,.90,1.42],[1.06,1.04,1],[1,1,1]];
const defaultScale=hq=>hq<=10?1+(hq-1)*.09+(hq-1)**2*.014:hq>20?180.72+(hq-20)*9:27+(hq-11)*7+(hq-11)**2*1.12;
function rewardFor(type,hq,tier,scale=defaultScale){
 const pack=basePacks[type],weight=weights[tier],bias=resourceWeights[tier];
 const gain=hq>=21?.65*scale(20)+.52*(scale(hq)-scale(20)):scale(hq)*(hq>=11?.65:1);
 const cores=type==='monthly'?[0,1,1,2,4][tier]:type==='weekly'?[0,0,1,1,1][tier]:0;
 const instantCompile=type==='weekly'&&tier===4&&hq>=3?1:0;
 return {pack:pack.map((n,i)=>Math.max(1,Math.round(n*gain*weight*bias[i]))),cores,instantCompile,...chapterRewards?.bonus(hq,type,tier)};
}
const rewardLabels=['Parts','Data','Cells'];
function rewardList({pack,cores,instantCompile,...mats}){
 return [...pack.map((n,i)=>[n,rewardLabels[i]]),...(cores?[[cores,cores===1?'Prism Core':'Prism Cores']]:[]),...(instantCompile?[[instantCompile,'Instant Compile · up to 18 min research speed-up']]:[]),...(chapterRewards?.labels(mats)||[])];
}
const destinations={scan:'map',build:'hideout',research:'research',train:'yard',assault:'map',gather:'map',fieldDays:'map',targets:'map',weeks:'map',scanSites:'map',gatherSites:'map',trainingDays:'yard',infrastructureDays:'hideout',trainBatches:'yard',buildingKinds:'hideout',researchKinds:'research',infrastructure:'hideout',rigUp:'operator',gear:'map',crypto:'map',operationKinds:'map'};
const accepted=new Set(['scan','build','research','train','assault','gather','rigUp','gear','crypto']);
function windowFor(type,t){
 const date=new Date(t);let start,end;
 if(type==='daily'){start=Math.floor(t/DAY)*DAY;end=start+DAY;}
 if(type==='weekly'){start=MON+Math.floor((t-MON)/(7*DAY))*7*DAY;end=start+7*DAY;}
 if(type==='monthly'){start=Date.UTC(date.getUTCFullYear(),date.getUTCMonth(),1);end=Date.UTC(date.getUTCFullYear(),date.getUTCMonth()+1,1);}
 return {type,start,end,key:type+':'+start};
}
const band=hq=>hq>=8?2:hq>=4?1:0;
const names={daily:'Daily',weekly:'Weekly',monthly:'Monthly'};
function model(save,scale=defaultScale){
 const rows=()=>save.contractHub?.periods||{};
 const current=(type,t)=>rows()[windowFor(type,t).key];
 const activeSpecs=(type,hq)=>specs[type].map(spec=>spec.unlock&&hq<spec.unlock?{...spec,...spec.fallback}:spec);
 function tasks(type,row,hq){
  const base=row?.hq??hq;
  return activeSpecs(type,base).map(s=>({...s,goal:s.goals[band(base)],count:row?.counts?.[s.metric]||0,points:s.points,claimed:Boolean(row?.claimed?.[s.id])}));
 }
 function claimPoints(type,row,task){
  if(Object.hasOwn(row?.pointsByTask||{},task.id))return row.pointsByTask[task.id];
  if(task.claimed&&legacyIds[type].includes(task.id))return type==='monthly'?25:20;
  return task.points;
 }
 const loot=(type,hq,tier)=>rewardFor(type,hq,tier,scale);
 const points=(type,row,hq,includeEarned=false)=>Math.min(100,tasks(type,row,hq).reduce((n,s)=>n+(s.claimed||includeEarned&&s.count>=s.goal?claimPoints(type,row,s):0),0));
 function caches(type,row,hq,includeEarned=false){
  const score=points(type,row,hq,includeEarned);
  return cacheGoals.map((goal,i)=>({i,goal,ready:score>=goal&&!row?.cacheClaims?.includes(i),claimed:Boolean(row?.cacheClaims?.includes(i)),...loot(type,row?.hq??hq,i)}));
 }
 function record(id,count,t,hq,now=t,detail=''){
  if(!Number.isFinite(t)||t>now||!Number.isFinite(count)||count<1||!Number.isInteger(hq)||hq<1)return false;
  if(!accepted.has(id))return false;
  const book=(save.contractHub??={periods:{}}).periods;let dirty=false;
  const day=Math.floor(t/DAY),week=windowFor('weekly',t).start;
  for(const type of types){
   const w=windowFor(type,t);
   if(now-w.end>40*DAY)continue;
   const old=book[w.key],base=old?.hq??hq,goals=activeSpecs(type,base);
   const caps=new Map();
   for(const goal of goals)caps.set(goal.metric,Math.max(caps.get(goal.metric)||0,goal.goals[band(base)]));
   const row=book[w.key]??={...w,hq:base,counts:{},claimed:{},field:{},targets:{}};
   const add=(key,n)=>{const v=Math.min(caps.get(key)||0,(row.counts[key]||0)+n);if(v>(row.counts[key]||0)){row.counts[key]=v;dirty=true;}};
   const unique=(metric,key)=>{
    if((row.counts[metric]||0)>=(caps.get(metric)||0)||key===null||key==='')return;
    let seen;
    if(metric==='targets')seen=row.targets??={};
    else if(metric==='fieldDays'&&type==='weekly'||metric==='weeks')seen=row.field??={};
    else seen=(row.unique??={})[metric]??={};
    if(!Object.hasOwn(seen,key)){Object.defineProperty(seen,key,{value:true,enumerable:true});add(metric,1);}
   };
   add(id,id==='train'||id==='crypto'?Math.floor(count):1);
   if(['scan','gather','assault','train','build','research'].includes(id))unique('operationKinds',id);
   if(id==='scan')unique('scanSites',detail);
   if(id==='assault')unique('targets',detail);
   if(id==='gather')unique('gatherSites',detail);
   if(id==='assault'||id==='gather'){unique('fieldDays',day);unique('weeks',week);}
   if(id==='train'){add('trainBatches',1);unique('trainingDays',day);}
   if(id==='build'||id==='research'){
    add('infrastructure',1);unique('infrastructureDays',day);
    unique(id==='build'?'buildingKinds':'researchKinds',detail);
   }
  }
  return dirty;
 }
 function view(type,hq,t){
  const w=windowFor(type,t),row=current(type,t),base=row?.hq??hq;
  return {...w,hq:base,tasks:tasks(type,row,hq),points:points(type,row,hq),caches:caches(type,row,hq)};
 }
 function claim(type,id,t,grant=()=>true){
  if(!types.includes(type))return false;
  const row=current(type,t),task=row&&tasks(type,row,row.hq).find(s=>s.id===id);
  if(!task||task.claimed||task.count<task.goal||grant({points:task.points})===false)return false;
  (row.pointsByTask??={})[id]=task.points;row.claimed[id]=true;return true;
 }
 function claimCache(type,tier,t,grant){
  if(!types.includes(type)||!Number.isInteger(tier))return false;
  const row=current(type,t),cache=row&&caches(type,row,row.hq)[tier];
  if(!cache?.ready||grant(cache)===false)return false;
  (row.cacheClaims??=[]).push(tier);return true;
 }
 function mailRewards(t){
  return Object.values(rows()).filter(r=>types.includes(r.type)&&r.end<=t).flatMap(r=>
   caches(r.type,r,r.hq,true).filter(s=>s.ready).map(s=>({
    key:'new-contract:'+r.key+':cache:'+s.i,title:names[r.type]+' Contracts · '+s.goal+'-point cache',
    body:'Earned before reset. '+rewardList(s).map(([n,label])=>n.toLocaleString('en-GB')+' '+label).join(' · ')+'.',pack:s.pack,cores:s.cores,instantCompile:s.instantCompile,nullglass:s.nullglass,helixCrystal:s.helixCrystal
   })));
 }
 return {record,view,claim,claimCache,mailRewards};
}
if(typeof module!=='undefined'&&module.exports){module.exports={model,windowFor,rewardFor,rewardList};return;}
if(!root.ViceContractsHubEnabled)return;
const ct=model(save,economyScale),fmt=n=>new Intl.NumberFormat('en-GB').format(n),utc=new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',timeZone:'UTC',hourCycle:'h23'});
let dialog,cacheDialog,selectedCache=null,tab='daily',last='',summaryStamp=0;
const hq=()=>level('core');
const summaries=t=>Object.fromEntries(types.map(type=>[type,ct.view(type,hq(),t)]));
const readyCount=w=>w.tasks.filter(s=>!s.claimed&&s.count>=s.goal).length+w.caches.filter(c=>c.ready).length;
function ready(){return Object.values(summaries(Date.now())).reduce((sum,w)=>sum+readyCount(w),0);}
function paint(force=false){
 const button=document.getElementById('vdcMapEntry');
 const t=Date.now(),all=summaries(t),w=all[tab];
 if(button&&t-summaryStamp>700){
  summaryStamp=t;const n=Object.values(all).reduce((sum,b)=>sum+readyCount(b),0);
  button.setAttribute('aria-label',n?'Contracts · '+n+' rewards ready':'Contracts');button.title='Contracts';
  if(button.dataset)button.dataset.ready=String(n>0);
  const dot=button.querySelector('.vdc-map-ready');if(dot){dot.hidden=!n;dot.textContent=n?String(Math.min(99,n)):'';}
 }
 if(!dialog?.open)return;
 const key=JSON.stringify([tab,w,Object.values(all).map(q=>readyCount(q))]);
 if(!force&&last===key)return;last=key;
 dialog.dataset.contractPeriod=tab;
 const opts=types.map(type=>{const n=readyCount(all[type]);return '<button type="button" data-vch-tab="'+type+'" aria-pressed="'+(type===tab)+'">'+names[type]+(n?' <span class="vch-pip" aria-label="'+n+' rewards ready">'+n+'</span>':'')+'</button>';}).join('');
 const track='<section class="vch-track" aria-label="Contract reward track"><div class="vch-track-title"><b>Cache track</b><strong>'+w.points+' / 100 pts</strong></div><progress value="'+w.points+'" max="100" aria-label="Contract points"></progress><div class="vch-caches">'+w.caches.map(c=>'<button type="button" data-vch-cache="'+c.i+'" data-cache-state="'+(c.claimed?'opened':c.ready?'ready':'locked')+'" aria-haspopup="dialog" aria-label="'+c.goal+'-point cache · '+(c.claimed?'Collected':c.ready?'Ready to claim':'Preview rewards')+'">'+chestImage(tab,c.claimed)+'</button>').join('')+'</div></section>';
 const rows=w.tasks.map(s=>'<article class="vch-task" data-task="'+s.id+'"><div><h3>'+s.title+'</h3><small>'+fmt(s.count)+' / '+fmt(s.goal)+' · +'+s.points+' pts</small></div><progress value="'+s.count+'" max="'+s.goal+'" aria-label="'+s.title+' progress"></progress>'+(s.claimed?'<button disabled>Counted</button>':s.count>=s.goal?'<button type="button" data-vch-claim="'+s.id+'">Claim pts</button>':'<button type="button" data-vch-go="'+destinations[s.metric]+'" aria-label="Go to '+s.title+'">Go</button>')+'</article>').join('');
 const before=dialog.querySelector('.vch-body'),top=before?.scrollTop||0,focus=dialog.contains(document.activeElement)?document.activeElement?.dataset?.vchTab:null;
 dialog.innerHTML='<header class="vch-header"><div><small>MERIDIAN DISPATCH</small><h2 id="vchTitle">Contracts</h2><p>One operation can count toward more than one matching contract.</p></div><form method="dialog"><button aria-label="Close Contracts">×</button></form></header><nav class="vch-tabs" aria-label="Contract periods">'+opts+'</nav><div class="vch-body"><section class="vch-reset"><strong>'+names[tab]+' · HQ '+w.hq+' goals</strong><span>Resets '+utc.format(w.end)+' UTC</span><small>Choose any contracts to reach 100 points.</small></section>'+track+rows+'</div>';
 dialog.querySelector('.vch-body').scrollTop=force?0:top;
 if(focus)dialog.querySelector('[data-vch-tab="'+focus+'"]')?.focus({preventScroll:true});
}
function chestImage(type,opened){
 return '<img class="vch-chest-art" src="assets/contracts/'+type+'-'+(opened?'open':'closed')+'.webp" width="96" height="96" alt="">';
}
function rewardRows(cache){
 const values=rewardList(cache);
 return '<dl class="vch-popup-rewards">'+values.map(([n,label])=>'<div><dt>'+label+'</dt><dd>'+fmt(n)+'</dd></div>').join('')+'</dl>';
}
function showCache(tier){
 const w=ct.view(tab,hq(),Date.now()),cache=w.caches[tier];
 if(!cache)return;
 if(!cacheDialog){
  cacheDialog=document.createElement('dialog');cacheDialog.id='vchCacheDialog';cacheDialog.setAttribute('aria-labelledby','vchCacheTitle');document.body.append(cacheDialog);
  cacheDialog.addEventListener('close',()=>{
   const closed=selectedCache;selectedCache=null;
   if(closed&&dialog?.open)dialog.querySelector('[data-vch-cache="'+closed.tier+'"]')?.focus({preventScroll:true});
  });
  cacheDialog.addEventListener('click',e=>{
   const button=e.target.closest('button[data-vch-cache-collect]');if(!button||button.disabled||!selectedCache)return;
   const {type,tier,key}=selectedCache;
   if(ct.view(type,hq(),Date.now()).key!==key){renderCachePopup();return;}
   if(ct.claimCache(type,tier,Date.now(),reward=>{chapterRewards?.grant(reward);give(reward.pack);if(reward.cores)premiumState().balance+=reward.cores;if(reward.instantCompile){const stock=premiumState().stock;stock.research=(stock.research||0)+reward.instantCompile;}})){
    selectedCache.gained=true;
    root.ViceSignalSiegeEvent?.record('contract',1,Date.now(),type+':'+key+':'+tier);
    if(type==='weekly')root.ViceMosaicEvent?.record('weekly-contract',1,Date.now(),key+':'+tier);
    persist();sync();paint();
   }
   renderCachePopup();
   cacheDialog.querySelector('[aria-label="Close cache details"]')?.focus({preventScroll:true});
  });
 }
 selectedCache={type:tab,tier,key:w.key,cache,gained:false};
 renderCachePopup();
 if(!cacheDialog.open)cacheDialog.showModal();
}
function renderCachePopup(){
 if(!selectedCache||!cacheDialog)return;
 const {type,tier,key,cache,gained}=selectedCache,now=ct.view(type,hq(),Date.now());
 cacheDialog.dataset.contractPeriod=type;
 const current=now.key===key,live=current?now.caches[tier]:cache;
 const opened=gained||live.claimed;
 const canCollect=current&&live.ready&&!gained;
 const title=gained?'Rewards received':opened?'Cache collected':names[type]+' Contracts cache';
 const meta=gained?'Added to your supplies.':opened?'Already collected.':!current?'This period has reset. Eligible unclaimed caches go to Mail.':canCollect?'Ready to claim.':'Unlocks at '+live.goal+' points. You have '+now.points+'.';
 cacheDialog.innerHTML='<header><div><small>'+names[type].toUpperCase()+' CACHE</small><h2 id="vchCacheTitle">'+title+'</h2></div><form method="dialog"><button aria-label="Close cache details">×</button></form></header><div class="vch-popup-art">'+chestImage(type,opened)+'</div><p class="vch-cache-meta" role="status">'+meta+'</p>'+rewardRows(live)+(canCollect?'<button class="vch-cache-confirm" type="button" data-vch-cache-collect>Claim rewards</button>':gained?'<form method="dialog"><button class="vch-cache-confirm">Done</button></form>':'');
}
function open(){
 if(!save.classId)return;
 if(!dialog){
  dialog=document.createElement('dialog');dialog.id='vchDialog';dialog.setAttribute('aria-labelledby','vchTitle');document.body.append(dialog);
  dialog.addEventListener('click',e=>{
   const b=e.target.closest('button');if(!b||b.disabled)return;
   if(types.includes(b.dataset.vchTab)){tab=b.dataset.vchTab;paint(true);return;}
   if(b.dataset.vchGo){
    const dest=b.dataset.vchGo;
    if(['map','hideout','research','yard','operator'].includes(dest)){dialog.close();closeNavGroup();openMainTab(dest);if(dest==='map'&&mapLayer!=='city')changeMapLayer('city');}
    return;
   }
   if(b.dataset.vchCache!==undefined){showCache(Number(b.dataset.vchCache));return;}
   if(b.dataset.vchClaim&&ct.claim(tab,b.dataset.vchClaim,Date.now())){
    persist();notice('Contract points counted','loot');paint();
   }
  });
 }
 if(!dialog.open){tab='daily';dialog.showModal();}
 paint(true);
}
let batchDepth=0;const pending=[];
function applyCredit([id,count,t,detail]){return ct.record(id,count,t,gearHQAt(t),Date.now(),detail);}
root.ViceContractsHub={open,ready,
 beginBatch(){batchDepth++;},
 endBatch(){if(!batchDepth||--batchDepth)return;let dirty=false;for(const credit of pending.splice(0).sort((a,b)=>a[2]-b[2]))dirty=applyCredit(credit)||dirty;if(dirty)paint();},
 record(id,count,t,detail){const credit=[id,count,t,detail];if(batchDepth)pending.push(credit);else if(applyCredit(credit))paint();},
 mailRewards:ct.mailRewards};
setInterval(paint,1000);
})(typeof window!=='undefined'?window:globalThis);
