/* Persistent Alliance World. The solo campaign is the authority for this local simulation. */
const allianceWorld=(()=>{
 const layer='warzone', name='Alliance World', hour=3600000, day=24*hour;
 const state=()=>save.allianceWorld??={version:1,cameras:{},networks:{},sites:{},history:[]};
 const district=(x,y)=>Math.max(Math.abs(Math.floor(x/W)-centerCol),Math.abs(Math.floor(y/H)-centerRow));
 const central=(col,row)=>Math.abs(col-centerCol)+Math.abs(row-centerRow)<=1;
 const protectedAt=p=>central(Math.floor(p.x/W),Math.floor(p.y/H));
 const middle=()=>({x:(centerCol+.5)*W,y:(centerRow+.5)*H});
 // Equal eleven-district axes within the existing world coordinate space.
 const inner=5,maxHQ=inner*inner,finalTier=maxHQ;
 const lanes=['North','East','South','West'],laneMinHQ=10,extractTime=120000;
 function riftProfile(rank=Math.max(laneMinHQ,level('core'))){
  const prestige=Math.max(0,rank-10);
  const defense=Math.ceil((50+rank*28+rank*rank*5)*2*(1+.14*prestige));
  const mult=5*(1+.45*prestige);
  return {rank,defense,reward:[250+rank*65,175+rank*47,15+rank*5].map(v=>Math.ceil(v*mult)).concat([215+rank*65])};
 }
 const laneAt=(col,row)=>{
  const x=col-centerCol,y=row-centerRow;
  if(x===0&&Math.abs(y)>=2&&Math.abs(y)<=inner)return y<0?'North':'South';
  if(y===0&&Math.abs(x)>=2&&Math.abs(x)<=inner)return x>0?'East':'West';
  return null;
 };
 const laneOf=p=>p?laneAt(Math.floor(p.x/W),Math.floor(p.y/H)):null;
 const dailyKey=at=>Math.floor(at/day);
 const dailyLanes=id=>[['North','West'],['North','East'],['South','East'],['South','West']][cornerOf(id)];
 const crossLaneTransfer=(from,to,id)=>from&&to&&from!==to&&dailyLanes(id).includes(from)&&dailyLanes(id).includes(to);
 const lanePoint=(name,d)=>{
  const [x,y]=[[0,-1],[1,0],[0,1],[-1,0]][lanes.indexOf(name)];
  return {x:(centerCol+.5+x*d)*W,y:(centerRow+.5+y*d)*H};
 };
 const corners=[[-1,-1],[1,-1],[1,1],[-1,1]];
 const cornerOf=id=>{const match=/^network-([0-2])$/.exec(id||'');return match?Number(match[1]):3;};
 const inDistricts=(col,row)=>Math.abs(col-centerCol)<=inner&&Math.abs(row-centerRow)<=inner;
 const onMap=p=>inDistricts(Math.floor(p.x/W),Math.floor(p.y/H));
 const cornerDistrict=id=>{const [sx,sy]=corners[cornerOf(id)];return [centerCol+sx*inner,centerRow+sy*inner];};
 const cornerPoint=id=>{const [col,row]=cornerDistrict(id);return {x:(col+.5)*W,y:(row+.5)*H};};
 const cornerOnly=(p,id)=>{const [col,row]=cornerDistrict(id);return Math.floor(p.x/W)===col&&Math.floor(p.y/H)===row;};
 const levelAt=(col,row,id)=>{
  if(!inDistricts(col,row))return Infinity;
  if(central(col,row))return finalTier;
  const [x,y]=cornerDistrict(id),u=Math.abs(col-x),v=Math.abs(row-y);
  if(u>=inner||v>=inner)return Infinity;
  // Fill each outward L one cell at a time. Both arms touch the
  // previous square, and the diagonal closes every band.
  const band=Math.max(u,v);
  return band*band+(v===band?band+u:v)+1;
 };
 const required=(p,id)=>levelAt(Math.floor(p.x/W),Math.floor(p.y/H),id);
 const districtOpen=(p,id,n=network(id))=>required(p,id)<=(n?.hq?.level||1);
 // Only the four neutral lanes become shared. Rival home districts never do.
 const districtReachable=(p,id,n=network(id))=>districtOpen(p,id,n)||Boolean(laneOf(p)&&n?.hq?.level>=maxHQ);
 const districtGate=(p,id)=>laneOf(p)?'Alliance HQ '+maxHQ+' opens the PvP lanes.':
  Number.isFinite(required(p,id))?'Unlock this district with Alliance HQ '+required(p,id)+' first.':
  'Rival home districts are protected. Extend into a neutral PvP lane instead.';
 const start=()=>cornerPoint(own());
 const home=()=>deployed()?state().relocation.position:network()?.hq||start();
 const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const info=p=>{
  const rank=required(p,own());
  const lane=laneOf(p);
  if(lane)return lane+' PvP lane'+(districtReachable(p,own())?' · Personal HQs exposed':' · HQ '+maxHQ);
  if(!Number.isFinite(rank))return onMap(p)?'Protected rival home district':'Outside Alliance World districts';
  if(protectedAt(p))return 'Nexus objectives · Alliance HQ '+finalTier;
  return rank===1?'Reserved starting corner':'Alliance HQ '+rank+' district'+(districtOpen(p,own())?'':' · Locked');
 };
 const hqCost=()=>[180,75];
 const capacities=[4,6,8,10,12,15,18,21,25,30,34,38,42,46,50,55,60,65,70,80];
 const commands=()=>allianceCommand.worldAccess();
 const own=()=>commands().id;
 const network=(id=own())=>id?state().networks[id]??={hq:null,beacons:[]}:null;
 const team=id=>commands().guilds[id];
 const radius=b=>b.kind==='hq'?440+(b.level-1)*16:350;
 const all=n=>n?[n.hq,...n.beacons].filter(Boolean):[];
 const operational=b=>Boolean(b&&b.hp>0&&!b.buildEnd&&!b.siege);
 let networksRevision=0,preview=null;
 const cache=new WeakMap();
 function connectivity(n){
  if(!n)return [];
  const hit=cache.get(n);
  if(hit?.revision===networksRevision)return hit.connected;
  const connected=operational(n.hq)?[n.hq]:[],pending=n.beacons.filter(operational),sources=new Map();
  for(let i=0;i<connected.length;i++){
   for(let j=pending.length-1;j>=0;j--)if(distance(connected[i],pending[j])<=radius(connected[i])){
    sources.set(pending[j],connected[i]);connected.push(pending[j]);pending.splice(j,1);
   }
  }
  cache.set(n,{revision:networksRevision,connected,sources});return connected;
 }
 const covers=(n,p)=>connectivity(n).some(b=>distance(b,p)<=radius(b));
 const capacity=n=>n?.hq?capacities[Math.min(n.hq.level,capacities.length)-1]:0;
 const used=n=>n.beacons.filter(b=>b.hp>0).length;
 const occupied=(n,p,kind)=>all(n).some(b=>b.hp>0&&distance(b,p)<(kind==='hq'?580:95));
 function storeLegacy(id,b,remaining){
  const n=network(id),kind=b.type==='nexus'?'hq':'beacon',g=team(id);
  if(kind==='hq'&&(n.hq||n.recovered?.hq?.length)){g.funds+=120;g.materials+=40;return;}
  n.recovered??={hq:[],beacon:[]};
  n.recovered[kind].push({remaining,hp:b.hp});
 }
 function supportPlacementIssue(p){
  if(mapLayer!==layer)return 'Alliance construction is available only in Alliance World.';
  const n=network();
  if(!p||!Number.isFinite(p.x)||!Number.isFinite(p.y)||p.x<80||p.x>worldW-80||p.y<80||p.y>worldH-80||protectedAt(p))return 'Choose an eligible district outside the protected objectives.';
  if(!districtReachable(p,own(),n))return districtGate(p,own());
  if(!covers(n,p))return 'Place the building inside connected Alliance HQ or Supply Beacon coverage.';
  return overlap(p,own())?'Clear more space around nearby structures, HQs or objectives.':'';
 }
 function overlap(p,id){
  return targets().some(t=>distance(p,t)<95)||
   Object.entries(commands().guilds).some(([key,g])=>commands().supports(g).some(b=>b.hp>0&&distance(b,p)<(key===id?95:150)))||
   all(network(id)).some(b=>b.hp>0&&distance(b,p)<95)||
   (state().relocation?.id===id&&distance(state().relocation.position,p)<85);
 }
 let chosenConstruction=null;
 function beginPlacement(kind){
  if(mapLayer!==layer)return;
  chosenConstruction=kind;
  allianceCommand.cancelPlacement();
  notice('Tap an eligible location in Alliance World to preview placement.');
 }
 function buildingJobs(){
  const n=network();
  return all(n).flatMap(b=>{
   const label=b.kind==='hq'?'Alliance HQ':'Supply Beacon';
   return [b.buildEnd&&{name:label,end:b.buildEnd},b.upgradeEnd&&{name:label+' upgrade',end:b.upgradeEnd}].filter(Boolean);
  });
 }
 function networkBuildings(){return structures().filter(b=>b.owner===own()&&!b.dismantled);}
 function buildOverview(){
  const n=network();if(!n)return '';
  const rows=[];
  for(const kind of ['hq','beacon']){
   const count=n.recovered?.[kind]?.length||0;
   if(count)rows.push('<p>'+count+' recovered '+(kind==='hq'?'Alliance HQ':'Supply Beacon'+(count===1?'':'s'))+' available at no build cost.</p>');
  }
  if(n.hq)rows.push('<p>Alliance HQ Lv. '+n.hq.level+' · '+(n.hq.buildEnd?'Construction '+clock(n.hq.buildEnd):n.hq.upgradeEnd?'Upgrade '+clock(n.hq.upgradeEnd):'Established')+' · Beacons '+used(n)+'/'+capacity(n)+'</p>');
  return rows.join('');
 }
 function quote(kind,n,p,id=own()){
  const g=team(id),count=n?used(n):0,level=n?.hq?.level||1;
  const recovered=n?.recovered?.[kind]?.[0];if(recovered)return {cost:[0,0],duration:recovered.remaining};
  const depth=p?Math.max(0,4-district(p.x,p.y)):0;
  const reduction=Math.min(.25,(g?.tech.crew||0)*.025+(kind==='beacon'&&id===own()?bonuses('beaconBuild'):0));
  const cost=kind==='hq'?hqCost():kind==='upgrade'?[Math.round(180*level**1.2),90+35*level]:
   [Math.ceil((75+count*14+depth*30+distance(n?.hq||p,p)*.018)* (1-reduction)/(1+(level-1)*.025)),30+count*6+depth*12];
  return {cost,duration:Math.round((kind==='hq'?180:kind==='upgrade'?180+level*90:100+count*14+depth*35)*1000*(1-reduction))};
 }
 function canBuild(id,actor='operator'){
  const g=team(id);return Boolean(g&&(g.members[actor]?.rank||0)>=g.permissions.build);
 }
 function frontierIssue(id,target){
  if(!id||id===target.owner)return 'Choose a rival structure.';
  const lane=laneOf(target);
  if(!lane)return 'Rival home districts are protected from raids.';
  if(target.kind==='lane-hq')return laneCombatIssue(lane,id);
  if(!districtReachable(target,id))return districtGate(target,id);
  if(target.siege)return 'A rally is occupying this beacon.';
  if(!target.hp||target.dismantled)return 'This structure has been destroyed.';
  const attackers=connectivity(network(id)).filter(b=>b.kind==='beacon');
  const defenders=connectivity(network(target.owner)).filter(b=>b.kind==='beacon'&&distance(b,target)<=radius(b));
  if(target.kind==='beacon'&&!defenders.includes(target))defenders.push(target);
  return defenders.some(b=>attackers.some(a=>distance(a,b)<radius(a)+radius(b)))?'':'Extend a connected Supply Beacon until it overlaps the rival beacon defending this site.';
 }
 function abandon(id,confirmed){
  const owner=own(),n=network(owner),b=n?.beacons.find(b=>b.id===Number(id)&&!b.dismantled);
  if(!b||!canBuild(owner)||!confirmed||b.siege)return false;
  const before=connectivity(n).length;
  b.hp=0;b.buildEnd=0;b.dismantled=true;networksRevision++;
  const disconnected=Math.max(0,before-connectivity(n).length-1);
  notice(disconnected?'Beacon dismantled · '+disconnected+' downstream links disconnected.':'Beacon dismantled · One slot is now free.');
  return true;
 }
 function structureTarget(b){
  const support=Boolean(b.type),title=b.kind==='lane-hq'?'Simulated Forward HQ':support?commands().supportName(b):b.kind==='hq'?'Alliance HQ':'Supply Beacon';
  return {id:'aw-front-'+(support?'support':'network')+'-'+b.id,x:b.x,y:b.y,layer,worldKind:'infrastructure',owner:b.owner,
   name:(team(b.owner)?.tag||'Alliance')+' · '+title,level:1,core:1,kind:1,structure:b,reward:[0,0,0,0]};
 }
 function guard(b,at=Date.now()){
  if(b.kind==='lane-hq')return 95;
  const reinforcement=save.marches.filter(m=>m.worldSupport==='structure'&&m.worldBuild===structureTarget(b).id&&m.arrive<=at&&m.depart>at)
   .reduce((sum,m)=>sum+m.power*.6,0);
  const garrison=(b.garrison||[]).reduce((sum,row)=>sum+virusFieldStat(bots.find(v=>v.id===row.id),'guard',row.tier)*row.count,0);
  const ai=Object.values(network(b.owner)?.defenders||{}).filter(post=>post.target===structureTarget(b).id&&post.arrive<=at&&post.end>at).reduce((sum,post)=>sum+post.units*bots[0].guard,0);
  return Math.round((b.kind==='hq'?125:b.type?80:52)+reinforcement+garrison+ai*12);
 }
 function infrastructureHit(id,b,power,at){
  if(frontierIssue(id,b))return false;
  const defence=guard(b,at);
  if(power<defence)return false;
  const previous=connectivity(network(b.owner)).length;
  b.hp=Math.max(0,b.hp-Math.min(150,Math.max(24,Math.floor((power-defence)*.47+32))));
  networksRevision++;
  if(!b.hp&&b.type)commands().loseSupport(b,at);
  if(!b.hp&&b.kind==='lane-hq'){b.returnAt=at+30*60000;if(state().laneRaid?.lane===laneOf(b))delete state().laneRaid;}
  if(b.owner===own()||id===own()){
   const name=structureTarget(b).name;
   const links=Math.max(0,previous-connectivity(network(b.owner)).length);
   incoming(b.hp?'Structure hit · '+name:'Structure destroyed · '+name,b.hp?'Integrity remaining: '+b.hp+'. Send reinforcements or repair the site.':links+' connected network links lost.',null,'Alliance World');
  }
  return true;
 }
 function expansionOptions(){
  const n=network();if(!n?.hq)return [];
  const frontier=connectivity(n).filter(b=>operational(b));
  const directions=['E','SE','S','SW','W','NW','N','NE'];
  return frontier.slice().reverse().flatMap((b,index)=>directions.map((label,i)=>{
   const angle=i*Math.PI/4,step=radius(b)*.82;
   return {label:label+' · '+(b.kind==='hq'?'HQ':'Beacon '+b.id),x:Math.round(b.x+step*Math.cos(angle)),y:Math.round(b.y+step*Math.sin(angle)),index};
  })).filter(p=>!issue('beacon',p,own(),'operator',true)).slice(0,8);
 }
 function issue(kind,p,id=own(),actor='operator',fromMenu=false){
  const g=team(id),n=network(id);
  if(!fromMenu&&actor==='operator'&&mapLayer!==layer)return 'Alliance construction is available only in Alliance World.';
  if(!g)return 'Join an alliance to build.';
  if((g.members[actor]?.rank||0)<g.permissions.build)return 'An officer with construction permission is required.';
  if(kind==='upgrade'){
   if(!operational(n.hq))return 'Complete the Alliance HQ first.';
   if(n.hq.upgradeEnd||n.hq.level>=maxHQ)return 'Upgrade already running or maximum level reached.';
   if(commands().level(g)<n.hq.level+1)return 'Raise your alliance to level '+(n.hq.level+1)+'.';
  }else{
   if(!p||p.x<80||p.x>worldW-80||p.y<80||p.y>worldH-80)return 'Choose a point inside the map.';
   if(protectedAt(p))return 'This district is reserved for warfare objectives.';
   if(kind==='hq'&&n.hq)return 'Your alliance already has an HQ.';
   if(!onMap(p))return 'Choose an Alliance World district.';
   if(kind==='hq'&&!cornerOnly(p,id))return 'Establish your Alliance HQ in its reserved corner district.';
   if(kind==='beacon'&&!districtReachable(p,id,n))return districtGate(p,id);
   if(kind==='beacon'&&!operational(n.hq))return 'Complete the Alliance HQ before building beacons.';
   if(kind==='beacon'&&!covers(n,p))return 'Connect this point to a completed HQ or Supply Beacon.';
   if(kind==='beacon'&&used(n)>=capacity(n))return 'Supply Beacon capacity reached.';
   if(kind==='beacon'&&n.beacons.filter(b=>b.hp>0&&b.buildEnd).length>=1+Number((g.tech.crew||0)>=5))return 'All beacon construction queues are occupied.';
   if(occupied(n,p,kind)||overlap(p,id))return 'Clear more space around nearby structures.';
   if(Object.entries(state().networks).some(([other,net])=>other!==id&&all(net).some(b=>b.hp>0&&distance(b,p)<(kind==='hq'?radius(b)+440:b.kind==='hq'?320:145))))return 'Move farther from the rival structure itself. Beacon coverage can overlap.';
  }
  const {cost}=quote(kind,n,p,id);
  return g.funds<cost[0]||g.materials<cost[1]?'Insufficient Alliance Funds or Network Materials.':'';
 }
 function construct(kind,p,at=Date.now(),id=own(),actor='operator',fromMenu=false){
  const invalid=issue(kind,p,id,actor,fromMenu);if(invalid)return invalid;
  const n=network(id),g=team(id),{cost,duration}=quote(kind,n,p,id);
  g.funds-=cost[0];g.materials-=cost[1];
  if(kind==='upgrade')n.hq.upgradeEnd=at+duration;
  else{
   const recovered=n.recovered?.[kind]?.shift();
   const hp=recovered?Math.max(1,recovered.hp):kind==='hq'?480:240;
   const b={x:p.x,y:p.y,kind,id:(state().sequence||0)+1,hp,level:1,buildEnd:duration?at+duration:0};
   state().sequence=b.id;
   if(kind==='hq')n.hq=b;else n.beacons.push(b);
  }
  networksRevision++;return '';
 }
 function completeConstruction(at){
  for(const [id,n] of Object.entries(state().networks)){
   for(const b of all(n)){
    if(b.hp>0&&b.buildEnd&&b.buildEnd<=at){
     const end=b.buildEnd;b.buildEnd=0;networksRevision++;
     if(id===own()){commands().gain(18,'territory',end);incoming(b.kind==='hq'?'Alliance HQ operational':'Supply Beacon operational','Territory coverage has been updated.',null,'Alliance');}
    }
    if(b.hp>0&&b.upgradeEnd&&b.upgradeEnd<=at){b.upgradeEnd=0;b.level++;b.hp+=35;networksRevision++;if(id===own())incoming('Alliance HQ upgraded','Alliance HQ level '+b.level,null,'Alliance');}
   }
  }
 }
 function repair(b,id=own(),actor='operator'){
  const n=network(id),g=team(id),max=b?.kind==='hq'?480+35*(b.level-1):240;
  if(!g||!all(n).includes(b)||b.siege||(g.members[actor]?.rank||0)<g.permissions.build||b.hp>=max||g.funds<30||g.materials<10)return false;
  if(!b.hp&&b.kind==='beacon'&&used(n)>=capacity(n))return false;
  g.funds-=30;g.materials-=10;b.hp=Math.min(max,b.hp+100);networksRevision++;return true;
 }
 const facilities=[
  ['Industrial Fabricator','build',.05],['Quantum Research Centre','research',.05],
  ['Resource Processing Plant','production',.06],['Network Logistics Hub','speed',.05],
  ['Defence Command Facility','guard',.05],['Offensive Weapons Laboratory','attack',.05],
  ['Medical Recovery Complex','protect',1],['Data Processing Facility','data',.07],
  ['Virus Engineering Laboratory','training',.04],['Signal Amplification Station','beaconBuild',.06],
  ['Unit Manufacturing Plant','training',.05],['Strategic Supply Depot','materials',6]
 ];
 const enemyNames=['Rogue Network Patrol','Corrupted Defence Unit','Hostile AI Outpost','Signal Interceptor','Autonomous Security Drone','Abandoned Military Network'];
 const major=[
  ['Northern Stronghold',0,-1,'attack',.07],['Eastern Stronghold',1,0,'speed',.07],
  ['Southern Stronghold',0,1,'guard',.08],['Western Stronghold',-1,0,'production',.08],
  ['Central Nexus',0,0,'production',.10]
 ];
 const facilityPlan=[
  [1,0,8,.03], // HQ 2: Virus Engineering
  [2,1,7,.05], // HQ 3: Data Processing
  [0,2,2,.05], // HQ 3: Resource Processing
  [3,2,1,.07], // HQ 4: Quantum Research
  [4,3,0,.09], // HQ 5: Industrial Fabrication
  [0,1,11,.03,'mining','Crypto Extraction Facility'], // HQ 2: Mining yield
  [2,0,3,.05], // HQ 3: Network Logistics
  [3,0,4,.07], // HQ 4: Defence Command
  [1,4,10,2,'trainingBatch'], // HQ 5: Two more viruses per training batch
  [4,1,5,.09,'loot','Cache Recovery Facility']  // HQ 5: Assault loot
 ];
 // Offset each site within its district using a fixed seed. Reflect the
 // offsets so every alliance has identical distances from its own corner.
 const facilityOffset=(slot,attempt)=>{
  const rand=k=>((Math.imul(k+197,1103515245)^Math.imul(k+37,2246822519))>>>0)/4294967296;
  const k=1+slot*117+attempt*41;
  return [(rand(k)-.5)*W*.54,(rand(k+17)-.5)*H*.54];
 };
 const extraPatrols=[[-5,-4],[-3,-3],[-2,-4],[0,-4],[3,-4],[5,-2],[5,2],[3,3],[0,4],[-3,3],[-5,-1],[-2,1]];
 const locations=[[-4,-4],[-1,-4],[2,-4],[4,-3],[4,0],[4,3],[1,4],[-2,4],[-4,3],[-4,0],[-2,-2],[2,2]];
 let sites;
 function targets(){
  if(sites)return sites;
  const make=(kind,i,label,dx,dy,art,defense,metric,amount)=>{
   const depth=Math.max(1,5-Math.max(Math.abs(dx),Math.abs(dy)));
   return {id:'aw-'+kind+'-'+i,layer,worldKind:kind,name:label,x:(centerCol+dx+.5)*W,y:(centerRow+dy+.5)*H,
    level:depth,core:1,kind:i%3,art,defense,metric,amount,reward:[45*depth,30*depth,3*depth,10*depth]};
  };
  const patrols=[
   ...locations.map(([x,y],i)=>{const t=make('pve',i,enemyNames[i%6],x,y,19+i%6,24+20*(5-Math.max(Math.abs(x),Math.abs(y))));t.x+=185;t.y-=128;return t;}),
   ...extraPatrols.map(([x,y],i)=>make('pve',locations.length+i,enemyNames[i%6]+' · Reserve',x,y,19+i%6,30+16*(5-Math.max(Math.abs(x),Math.abs(y)))))
  ];
  const offsets=facilityPlan.map(([u,v],slot)=>{
   const position=(sx,sy,ox,oy)=>({x:(centerCol+sx*(inner-u)+.5)*W+sx*ox,y:(centerRow+sy*(inner-v)+.5)*H+sy*oy});
   for(let attempt=0;attempt<24;attempt++){
    const [ox,oy]=facilityOffset(slot,attempt);
    if(corners.every(([sx,sy])=>patrols.every(t=>distance(position(sx,sy,ox,oy),t)>150)))return [ox,oy];
   }
   return [0,0];
  });
  sites=[
   ...corners.flatMap(([sx,sy],i)=>facilityPlan.map(([u,v,type,amount,metricOverride,nameOverride],slot)=>{
    const [label,metric]=facilities[type],tier=1+Math.max(u,v);
    // Stable IDs for the original five per corner, including existing claims.
    const id=slot<5?i*5+slot:20+i*5+slot-5;
    const t=make('facility',id,nameOverride||label,sx*(inner-u),sy*(inner-v),2+type,45+18*(tier-1),metricOverride||metric,amount);
    t.x+=sx*offsets[slot][0];t.y+=sy*offsets[slot][1];t.level=levelAt(Math.floor(t.x/W),Math.floor(t.y/H),i===3?null:'network-'+i);
    return t;
   })),
   ...patrols,
   ...lanes.map((name,i)=>({...make('pve',locations.length+extraPatrols.length+i,name+' Rift Sentinel',0,0,19+i,140),
    ...lanePoint(name,5),laneBoss:name,npc:true,get level(){return riftProfile().rank;},
    get defense(){return riftProfile().defense;},get reward(){return riftProfile().reward;} })),
   ...lanes.map((name,i)=>({...make('rift-mine',i,name+' Rift Extractor',0,0,13,0),
    ...lanePoint(name,2),laneMine:name,npc:true,get level(){return riftProfile().rank;}})),
   ...major.map(([label,x,y,metric,bonus],i)=>make(i===4?'nexus':'stronghold',i,label,x,y,14+i,150+i*22,metric,bonus))
  ];
  // Legacy patrol IDs must remain resolvable for any marches already sent.
  // Move only markers that fell inside a new PvP lane or the Nexus cross.
  const homes=['network-0','network-1','network-2',null].map(cornerPoint);
  for(const t of patrols.filter(t=>laneOf(t)||protectedAt(t))){
   const candidates=[];
   for(let row=centerRow-inner;row<=centerRow+inner;row++)for(let col=centerCol-inner;col<=centerCol+inner;col++){
    if(col===centerCol||row===centerRow)continue;
    for(const [ox,oy] of [[.28,.28],[.72,.28],[.28,.72],[.72,.72]]){
     const p={x:(col+ox)*W,y:(row+oy)*H};
     if(homes.some(h=>distance(h,p)<210)||sites.some(other=>other!==t&&distance(other,p)<160))continue;
     candidates.push(p);
    }
   }
   const spot=candidates.sort((a,b)=>distance(a,t)-distance(b,t))[0];
   if(spot)Object.assign(t,spot);
  }
  return sites;
 }
 function target(id){
  if(typeof id!=='string'||!id.startsWith('aw-'))return null;
  if(id.startsWith('aw-front-'))return [...structures(),...supportStructures(),...laneRivals()].map(structureTarget).find(t=>t.id===id)||null;
  return targets().find(t=>t.id===id)||null;
 }
 const record=t=>state().sites[t.id]??={owner:null,respawn:0};
 const localDev=()=>false;
 const schedule=(t,at)=>{
  const weekly=t.worldKind==='nexus';
  const period=weekly?7*day:75*hour;
  const anchor=Date.UTC(2026,0,weekly?3:1,weekly?18:0);
  const begin=anchor+Math.floor((at-anchor)/period)*period;
  const duration=(weekly?4:3)*hour;
  return {begin,end:begin+duration,next:begin+period,hold:(weekly?60:30)*60000,open:at>=begin&&at<begin+duration};
 };
 function eventClock(t,at){return schedule(t,at+(localDev()?(state().devOffset||0):0));}
 function eventTime(at){return at+(localDev()?(state().devOffset||0):0);}
 function access(t,n){
  const id=n&&Object.keys(state().networks).find(key=>state().networks[key]===n);
  if(!n||!districtReachable(t,id,n))return false;
  if(t.worldKind==='facility')return covers(n,t);
  const r={x:W*.5,y:H*.5};
  return connectivity(n).some(b=>Math.hypot(Math.max(0,Math.abs(b.x-t.x)-r.x),Math.max(0,Math.abs(b.y-t.y)-r.y))<=radius(b));
 }
 function relocationIssue(p,at=Date.now(),id=own()){
  const n=network(id),s=state(),g=team(id);
  if(!g||!operational(n?.hq))return 'Complete your Alliance HQ first.';
  if(!p||!Number.isFinite(p.x)||!Number.isFinite(p.y)||p.x<80||p.y<80||p.x>worldW-80||p.y>worldH-80)return 'Choose a location inside the map boundaries.';
  if(laneOf(p)&&level('core')<laneMinHQ)return 'Personal HQ '+laneMinHQ+' is required to teleport into a PvP lane.';
  if(!districtReachable(p,id,n)||protectedAt(p)||!covers(n,p))return 'Choose open ground in an unlocked district within connected territory.';
  if([...structures(),...laneRivals()].some(b=>b.hp>0&&distance(b,p)<85)||targets().some(t=>distance(t,p)<100)||supportStructures().some(b=>b.hp>0&&distance(b,p)<85))return 'This position is too close to a structure.';
  if(!laneOf(p)&&Object.entries(state().networks).some(([other,net])=>other!==id&&covers(net,p)))return 'Choose a position outside contested overlap.';
  if(id===own()&&save.marches.some(m=>m.layer===layer))return 'Recall or finish Alliance World marches before relocating.';
  const transfer=crossLaneTransfer(laneOf(s.relocation?.position),laneOf(p),id);
  if(s.relocation?.id===id&&!transfer&&s.relocation.until>at)return 'Relocation on cooldown.';
  if(s.relocation?.id===id&&g.funds<35)return 'Requires 35 Alliance Funds.';
  return '';
 }
 function relocate(p,at=Date.now()){
  const error=relocationIssue(p,at);if(error)return error;
  const s=state(),id=own();
  if(s.relocation?.id===id)team(id).funds-=35;
  const lane=laneOf(p),wasInLane=laneOf(s.relocation?.position);
  const laneIntegrity=lane&&wasInLane?s.relocation.laneIntegrity:undefined;
  s.relocation={id,position:{x:p.x,y:p.y},until:at+hour};
  delete s.laneRaid;
  if(lane){
   s.relocation.laneIntegrity=laneIntegrity??240;
   s.relocation.laneNextRaid=at+3*60000;
   seedLaneRival(lane,at);
   incoming('PvP lane deployment',lane+' lane · Your personal HQ is exposed. Rally the daily Sentinel, mine the Rift Extractor, or engage the simulated rival HQ.',null,'Alliance World');
  }
  if(mapLayer===layer){Object.assign(player,p);save.warzonePosition={...p};}
  return '';
 }
 const deployed=()=>state().relocation?.id===own()&&Boolean(own())&&covers(network(),state().relocation.position);
 const laneRivals=()=>Object.values(state().laneRivals||{});
 function laneCombatIssue(lane,id=own()){
  const r=state().relocation;
  if(level('core')<laneMinHQ)return 'Personal HQ '+laneMinHQ+' is required to enter this PvP lane.';
  return r?.id===id&&laneOf(r.position)===lane&&covers(network(id),r.position)?'':'Teleport your personal HQ into this PvP lane first.';
 }
 function seedLaneRival(lane,at){
  const s=state(),rivals=s.laneRivals??={},old=rivals[lane];
  if(old&&(old.hp||old.returnAt>at))return;
  const slot=lanes.indexOf(lane),owner=['network-0','network-1','network-2','network-0'][slot];
  const vertical=lane==='North'||lane==='South';
  const candidates=[5,2].flatMap(d=>[-1,1].flatMap(side=>[.32,.25].map(scale=>{
   const p=lanePoint(lane,d);
   return {x:p.x+(vertical?side*W*scale:0),y:p.y+(vertical?0:side*H*scale)};
  })));
  const pos=candidates.find(p=>distance(p,s.relocation.position)>180&&!structures().some(b=>b.hp>0&&distance(b,p)<125)&&!targets().some(t=>distance(t,p)<125));
  if(pos)rivals[lane]={...pos,id:900000+slot,owner,kind:'lane-hq',level:1,hp:270};
 }
 function laneRaidJobs(){
  const raid=state().laneRaid,at=Date.now(),jobs=raid?[{name:'Incoming PvP raid · '+raid.lane,end:raid.end}]:[];
  for(const m of save.marches)if(m.worldMining&&!m.worldMining.settled&&m.arrive<=at){
   const job=m.worldMining;
   jobs.push({name:job.contested?'Rift extraction':'Rift mining · Rival challenge',end:job.contested?job.finish:job.contest});
  }
  return jobs;
 }
 const mineReward=rank=>riftProfile(rank).reward.slice(0,3).map(n=>Math.round(n*.65));
 function miningIssue(t,at=Date.now()){
  const lock=laneCombatIssue(t.laneMine);
  if(lock)return lock;
  if(save.marches.some(m=>m.id===t.id))return 'An extraction squad is already assigned here.';
  if(record(t).respawn>at)return 'This extractor is replenishing.';
  return '';
 }
 function miningSelection(count){
  const assigned={};
  let left=count;
  for(const bot of bots){
   if(!left)break;
   const ready=virusUnlocked(bot)?readyVirusTiers(bot).reduce((a,n)=>a+n,0):0;
   const take=Math.min(left,ready);
   if(take){assigned[bot.id]=take;left-=take;}
  }
  return left?null:assigned;
 }
 function launchRiftMining(t,count,at=Date.now()){
  if(![5,10,20].includes(count)||!t?.laneMine)return 'Choose a valid mining squad.';
  const invalid=miningIssue(t,at);
  if(invalid)return invalid;
  const seat=marchSeatOffer('support','gather',at);
  if(!seat.ok)return 'No mining march slot available.';
  const assigned=miningSelection(count);
  if(!assigned)return 'Train more ready viruses to send this squad.';
  const sent=virusTierSquad(assigned);
  const guard=Math.round(sent.reduce((n,x)=>n+virusFieldStat(bots.find(b=>b.id===x.id),'guard',x.tier)*x.count,0));
  const path=itinerary(t,home()),leg=marchTravelTime(path.length),profile=riftProfile();
  for(const x of sent)changeReadyVirusTier(bots.find(b=>b.id===x.id),x.tier,-x.count);
  const arrive=at+leg,finish=arrive+extractTime,payout=mineReward(profile.rank);
  save.marches.push({id:t.id,layer,pool:'support',...(seat.lane?{classMarchLane:seat.lane}:{}),worldAlliance:own(),skin:nextMarchSkin(),bots:assigned,survivors:assigned,
   tierSent:sent,tierSurvivors:sent,losses:0,start:at,arrive,depart:finish,end:finish+leg,...path,
   worldMining:{lane:t.laneMine,ready:arrive,contest:arrive+45000,finish,guard,
    pressure:Math.round(profile.defense*.078),payout,haul:[0,0,0]}});
  persist();
  return '';
 }
 function finishRiftExtraction(m,at,reason=''){
  const j=m.worldMining;
  if(j.settled)return;
  j.settled=true;
  const fraction=Math.min(1,Math.max(0,(at-j.ready)/extractTime));
  j.haul=j.payout.map(v=>Math.floor(v*fraction));
  j.reason=reason;
  if(reason){
   const returnLeg=Math.max(1000,Math.round(m.arrive-m.start));
   m.depart=Math.min(at,j.finish);m.end=m.depart+returnLeg;
  }
  if(fraction>0){const t=target(m.id);if(t)record(t).respawn=at+20*60000;}
  if(reason&&fraction>0)incoming('Rift extraction interrupted',reason+' Your mining squad is returning with the supplies already extracted.',null,'Alliance World');
 }
 function tickRiftMining(at){
  for(const m of save.marches){
   const j=m.worldMining;
   if(!j||j.settled||at<j.ready)continue;
   if(laneCombatIssue(j.lane,m.worldAlliance)){finishRiftExtraction(m,Math.min(at,j.finish),'Forward position lost.');continue;}
   if(!j.contested&&at>=j.contest){
    j.contested=true;
    if(state().laneRivals?.[j.lane]?.hp>0){
     if(j.guard<j.pressure){finishRiftExtraction(m,j.contest,'A simulated rival drove the squad off.');continue;}
     incoming('Rift mining squad held the field','Your squad repelled the simulated rival and kept extracting.',null,'Alliance World');
    }
   }
   if(at>=j.finish)finishRiftExtraction(m,j.finish);
  }
 }
 function deliverRiftMining(m){
  const j=m.worldMining;
  if(!j?.settled||j.delivered)return false;
  j.delivered=true;
  if(j.haul.some(n=>n>0))give(j.haul);
  return true;
 }
 function tickLaneRaid(at){
  const s=state(),r=s.relocation,lane=laneOf(r?.position);
  if(!lane||r.id!==own()){delete s.laneRaid;return;}
  if(level('core')<laneMinHQ){
   const hq=network()?.hq;
   if(hq){
    const p={x:hq.x,y:hq.y};
    s.relocation={id:own(),position:p,until:at};save.warzonePosition={...p};
    if(mapLayer===layer){Object.assign(player,p);if(screen==='map')frameMapHome();}
    incoming('PvP lane entry updated','Your HQ returned safely. Personal HQ '+laneMinHQ+' is now required for PvP lanes.',null,'Alliance World');
   }
   delete s.laneRaid;persist();return;
  }
  const rival=s.laneRivals?.[lane];
  if(!rival?.hp){delete s.laneRaid;return;}
  if(s.laneRaid?.end<=at){
   delete s.laneRaid;r.laneIntegrity=Math.max(0,(r.laneIntegrity??240)-65);
   r.laneNextRaid=at+5*60000;
   if(!r.laneIntegrity){
    const hq=network()?.hq;
    if(hq){
     const p=[[0,105],[0,-105],[105,0],[-105,0]].map(([x,y])=>({x:hq.x+x,y:hq.y+y}))
      .find(point=>cornerOnly(point,own())&&!targets().some(t=>distance(t,point)<110))||{x:hq.x,y:hq.y};
     s.relocation={id:own(),position:p,until:at};save.warzonePosition={...p};
     if(mapLayer===layer){Object.assign(player,p);if(screen==='map')frameMapHome();}
    }
    incoming('Forward HQ forced to retreat','Your personal HQ returned to your home district. Your Alliance HQ, buildings, and ready viruses were not destroyed.',null,'Alliance World');
   }else incoming('Forward HQ raided',r.laneIntegrity+' / 240 integrity remains. Defeat the rival HQ to stop its raids.',null,'Alliance World');
   persist();
  }else if(!s.laneRaid&&at>=r.laneNextRaid){
   s.laneRaid={lane,start:at,end:at+60000};
   incoming('Incoming raid · '+lane+' PvP lane','The simulated rival will reach your personal HQ in one minute.',null,'Alliance World');
   persist();
  }
 }
 function gate(t,at=Date.now()){
  if(!deployed())return 'Relocate your HQ into connected alliance territory first.';
  if(t.worldKind==='infrastructure')return frontierIssue(own(),t.structure);
  const r=record(t),n=network();
  if(t.laneMine)return miningIssue(t,at);
  if(t.laneBoss)return dailyRiftGate(t,at)||'This Sentinel can only be attacked by an alliance rally.';
  if(t.worldKind==='pve'&&!t.laneBoss&&laneOf(t))return 'This lane is reserved for PvP objectives.';
  if(t.worldKind==='pve')return r.respawn>at?'Target is rebuilding.':'';
  if(!districtReachable(t,own(),n))return districtGate(t,own());
  if(!access(t,n))return 'Extend connected Supply Beacon coverage to this objective.';
  if(t.worldKind==='facility')return r.owner===own()?'Already controlled by your alliance.':'';
  if(t.worldKind==='nexus'&&commands().level(team(own()))<8)return 'Requires alliance level 8.';
  const c=eventClock(t,at);
  if(!c.open||r.won===c.begin)return 'Shielded until the next warfare window.';
  if(r.occupier===own()&&r.cycle===c.begin)return 'Your alliance currently occupies this objective.';
  return '';
 }
 const holdDuration=10*60000;
 function availableHelpers(id){
  const g=team(id),agents=commands().agents||{};
  return Object.keys(g?.members||{}).filter(key=>agents[key]?.units>=2).slice(0,3);
 }
 function beaconRallyIssue(t){
  if(t?.worldKind!=='infrastructure'||t.structure.kind!=='beacon')return 'Choose a rival Supply Beacon.';
  const invalid=gate(t);if(invalid)return invalid;
  const g=team(own());
  if(commands().level(g)<2)return 'Beacon rallies unlock at Alliance level 2.';
  return (g.members.operator?.rank||0)<g.permissions.war?'Only officers can start a beacon rally.':'';
 }
 function prepareBeaconRally(t,at=Date.now()){
  const invalid=beaconRallyIssue(t);if(invalid)return invalid;
  const current=state().beaconRally;
  if(current?.owner===own()&&current.expires>at)return 'A beacon rally is already forming in Alliance → War.';
  if(!availableHelpers(own()).length)return 'At least one alliance member needs two ready units to join.';
  state().beaconRally={target:t.id,owner:own(),ready:at+20*1000,expires:at+5*60000};
  return '';
 }
 function launchBeaconRally(){
  const draft=state().beaconRally,t=target(draft?.target),invalid=beaconRallyIssue(t);
  if(invalid){notice(invalid);return;}
  const now=Date.now();
  if(draft.owner!==own()||draft.expires<=now){notice('This rally expired. Start a new one.');return;}
  if(now<draft.ready||!availableHelpers(own()).length){notice('Wait for at least one available ally to join.');return;}
  rallyTargetId=t.id;
  locate(t);openLocation(t);notice('Choose your lead squad. Joined allies will march with it.');
 }
 function rallyDispatchIssue(t,at=Date.now()){
  if(!t||rallyTargetId!==t.id||t.worldKind!=='infrastructure')return '';
  const draft=state().beaconRally;
  if(draft?.owner!==own()||draft.target!==t.id||draft.expires<=at)return 'This beacon rally expired.';
  if(at<draft.ready||!availableHelpers(own()).length)return 'The rally needs at least one ready ally.';
  return beaconRallyIssue(t);
 }
 function beaconRallyPanel(){
  const draft=state().beaconRally,now=Date.now();
  const t=draft?.owner===own()&&draft.expires>now?target(draft.target):null;
  const occupation=structures().filter(b=>b.siege?.by===own());
  if(!t&&!occupation.length)return '';
  const rows=occupation.map(b=>'<p>'+htmlText(structureTarget(b).name)+' · Occupying until '+clock(b.siege.until)+'</p>').join('');
  if(!t)return '<article class="ac-card"><h3>Beacon occupations</h3>'+rows+'</article>';
  const helpers=availableHelpers(own()),ready=draft.ready<=now;
  return '<article class="ac-card"><h3>Beacon rally</h3><p>'+htmlText(t.name)+'</p><p>'+
   (ready?helpers.length+' allies ready to join':'Allies assembling · '+clock(draft.ready))+'</p>'+
   '<button data-ac="beacon-launch">Dispatch rally</button><button data-ac="beacon-cancel">Cancel rally</button>'+rows+'</article>';
 }
 function cancelBeaconRally(){if(state().beaconRally?.owner===own())delete state().beaconRally;rallyTargetId=null;}
 function endOccupation(b,at,destroy){
  const siege=b.siege;if(!siege)return;
  const id=structureTarget(b).id,m=save.marches.find(m=>m.id===id&&m.worldAlliance===siege.by&&m.frontierOccupation);
  delete b.siege;networksRevision++;
  if(destroy){b.hp=0;delete b.upgradeEnd;}
  if(m){m.frontierOccupation=false;m.depart=at;m.end=at+Math.max(1,m.arrive-m.start);}
  if(siege.by===own())incoming(destroy?'Rival beacon destroyed':'Beacon occupation ended',destroy?'Your alliance held the beacon for ten minutes. Survivors are returning.':'Defenders forced your squad to retreat. Survivors are returning.',null,'Alliance World');
 }
 function repulse(b,power,at){
  if(!b.siege||b.siege.until<=at||power<b.siege.guard)return false;
  endOccupation(b,at,false);return true;
 }
 function settleOccupations(at){
  for(const [id,n] of Object.entries(state().networks)){
   const job=n.counter;
   if(!job||job.arrive>at)continue;
   const b=n.beacons.find(x=>x.id===job.beacon),win=b&&repulse(b,job.power,job.arrive);
   const agent=commands().agents?.[job.actor];
   if(agent)agent.units+=Math.max(0,job.units-(win?1:2));
   n.counter=null;
  }
  for(const b of structures())if(b.siege?.until<=at)endOccupation(b,b.siege.until,true);
 }
 let rallyTargetId=null;
 function rally(t){
  if(!['nexus','stronghold'].includes(t.worldKind)||gate(t))return false;
  const g=team(own());
  if((g.members.operator?.rank||0)<g.permissions.war||!Object.keys(g.members).some(id=>commands().agents?.[id]?.units>=2)){
   notice('An eligible officer and at least one ready alliance member are needed.');return false;
  }
  rallyTargetId=t.id;return true;
 }
 function returnRally(m){
  const agents=commands().agents||{};
  for(const h of m.worldRally||[]){if(agents[h.id])agents[h.id].units+=Math.max(0,h.units-(m.win||m.recalled?0:1));}
 }
 function startMarch(m,t){
  m.worldAlliance=own();

  if(rallyTargetId===t.id){
   const g=team(own()),available=commands().agents||{};
   const helpers=availableHelpers(own());
   m.worldRally=helpers.map(id=>{available[id].units-=2;return {id,units:2};});
   m.power+=m.worldRally.reduce((total,h)=>total+h.units*bots[0].power,0)*(1+(g.tech.strike||0)*.025);
   if(t.worldKind==='infrastructure'){m.beaconRally=true;delete state().beaconRally;}
   rallyTargetId=null;
  }
  if(t.worldKind==='nexus'||t.worldKind==='stronghold')m.worldCycle=eventClock(t,m.arrive).begin;
 }
 function defence(t){
  if(t.worldKind==='infrastructure')return guard(t.structure);
  const r=record(t);
  return t.defense+(r.occupier&&r.cycle===eventClock(t,Date.now()).begin?(r.guard||0):0);
 }
 function bonuses(metric){
  if(!own())return 0;
  let sum=0;
  for(const t of targets()){
   const r=state().sites[t.id];
   if(t.metric===metric&&r?.owner===own()&&access(t,network()))sum+=t.amount;
  }
  return Math.min(metric==='protect'?2:metric==='materials'?12:metric==='trainingBatch'?4:.16,sum);
 }
 function stats(r,id){
  r.scores??={};return r.scores[id]??={hold:0,attacks:0,defences:0,units:0,reinf:0,rallies:0};
 }
 function accrue(r,to){
  if(!r.occupier||to<=r.since)return;
  const start=Math.max(r.lastHeld||r.since,r.since);
  if(to<=start)return;
  const elapsed=to-start,key=r.occupationActor;
  stats(r,r.occupier).hold+=elapsed;if(key)stats(r,key).hold+=elapsed;
  r.lastHeld=to;
 }
 function score(s){return Math.floor(s.hold/60000)+s.attacks*12+s.defences*8+s.units+s.reinf*2+s.rallies*5;}
 function resetCycle(r,begin){
  if(r.cycle===begin)return;
  r.cycle=begin;r.occupier=null;r.since=0;r.lastHeld=0;r.guard=0;r.scores={};
 }
 function award(t,r,id,c,at){
  if(r.won===c.begin)return;
  r.won=c.begin;
  if(!id&&t.worldKind==='nexus'){r.previousOwner=r.owner;r.owner=null;}
  if(id){
   r.previousOwner=r.owner;r.owner=id;const guild=team(id);
   if(guild){guild.funds+=t.worldKind==='nexus'?600:180;guild.materials+=t.worldKind==='nexus'?220:65;
    if(id===own())commands().gain(t.worldKind==='nexus'?150:60,'territory',at);}
   if(id===own())incoming(t.name+' secured','Ownership confirmed. Connected territory activates your strategic bonus.',null,'Alliance World');
  }
  if(t.worldKind==='nexus'){
   state().history.unshift({cycle:c.begin,owner:id||null,at,scores:structuredClone(r.scores||{}),claimed:false});
   state().history.length=Math.min(12,state().history.length);
  }
 }
 function settleEvents(at){
  const now=eventTime(at);
  for(const t of targets().filter(x=>['stronghold','nexus'].includes(x.worldKind))){
   const r=state().sites[t.id];if(!r?.cycle)continue;
   const c=schedule(t,r.cycle+1);
   if(r.won===r.cycle)continue;
   if(r.occupier&&!access(t,network(r.occupier))){accrue(r,Math.min(now,c.end));r.occupier=null;r.occupationActor=null;r.since=0;r.guard=0;}
   if(r.occupier&&r.since+c.hold<=Math.min(now,c.end)){
    accrue(r,r.since+c.hold);award(t,r,r.occupier,c,at);
   }else if(now>=c.end){
    accrue(r,c.end);
    const winner=t.worldKind==='nexus'?Object.entries(r.scores||{}).filter(([id,s])=>team(id)&&s.hold>0)
      .sort((a,b)=>b[1].hold-a[1].hold||score(b[1])-score(a[1])||a[0].localeCompare(b[0]))[0]?.[0]:null;
    award(t,r,winner,c,at);
   }else accrue(r,now);
  }
 }
 function collectReward(cycle){
  const row=state().history.find(x=>x.cycle===cycle);
  const key='operator:'+own(),s=row?.scores[key];
  if(!s||row.claimed||score(s)<12)return;
  row.claimed=true;
  const rank=Object.entries(row.scores).filter(([id])=>id.startsWith('operator:')||id.startsWith('simulated:')).sort((a,b)=>score(b[1])-score(a[1])).findIndex(([id])=>id===key)+1;
  give(campaignCost([300,200,25],rank===1?1:.70));commands().rewardCredits(rank===1?120:65);
  notice('Weekly Nexus reward collected.');
 }
 function arrive(m,t){
  const at=m.arrive,id=m.worldAlliance,g=team(id);
  if(!g||m.worldMining)return;
  if(m.worldRift){completeDailyRift(m,t,at);return;}
  if(t?.laneBoss){m.win=false;return;}
  if(t?.worldKind==='infrastructure'){
   if(!m.worldSupport){
    const eligible=!frontierIssue(id,t.structure);
    const b=t.structure;
    m.win=m.beaconRally?Boolean(eligible&&m.worldRally?.length&&m.power>=guard(b,at)):eligible&&infrastructureHit(id,b,m.power,at);
    m.losses=eligible?regularAssaultLosses(botTotals(m.bots),m.win,m.worldProtection||0,false):0;
    m.tierSurvivors=tierVirusLosses(m.tierSent,m.losses,[]);
    m.survivors=Object.fromEntries(bots.map(v=>[v.id,m.tierSurvivors.filter(row=>row.id===v.id).reduce((n,row)=>n+row.count,0)]));
    if(m.beaconRally&&m.win&&m.tierSurvivors.length){
     b.siege={by:id,until:at+holdDuration,guard:Math.max(50,Math.round(m.power*.8))};networksRevision++;
     m.frontierOccupation=true;m.depart=b.siege.until;m.end=m.depart+Math.max(1,m.arrive-m.start);
     incoming('Rival beacon occupied','Hold the beacon for ten minutes to destroy it. Defenders can counterattack during the hold.',null,'Alliance World');
    }
   }
   return;
  }
  if(m.worldSupport){
   const strength=botTotals(m.bots),n=network(id);
   if(m.worldSupport==='assist'){
    const b=all(n).find(x=>x.id===m.worldBuild);
    if(b?.buildEnd>at)b.buildEnd-=Math.min(b.buildEnd-at,90000,Math.ceil(strength*4500));
   }else{
    const r=record(t),c=eventClock(t,at);
    if(c.open&&r.won!==c.begin&&r.cycle===c.begin&&r.occupier===id&&access(t,n)){
     r.guard=Math.min(t.defense,r.guard+Math.round(m.power*.45));
     stats(r,id).reinf+=strength;stats(r,'operator:'+id).reinf+=strength;
    }
   }
   return;
  }
  const r=record(t),n=network(id),valid=t.worldKind==='pve'?r.respawn<=at&&(!t.laneBoss||!laneCombatIssue(t.laneBoss,id)):access(t,n);
  if(t.worldKind==='pve'||t.worldKind==='facility'){
   if(!valid||!m.win||t.worldKind==='facility'&&r.owner===id)return;
   globalThis.ViceEclipse?.activity('alliance',at);
   if(t.worldKind==='pve'){
    r.respawn=at+45*60000;
    const today=Math.floor(at/day);if(g.worldFarm?.day!==today)g.worldFarm={day:today,count:0};
    if(g.worldFarm.count++<8){give(payout(t,m.bonus));g.materials+=5*t.level;commands().rewardCredits(8);commands().gain(10,'combat',at);}
   }else{r.owner=id;commands().gain(32,'territory',at);incoming(t.name+' captured','Its bonus is active while the facility is connected.',null,'Alliance World');}
   return;
  }
  const c=eventClock(t,at);
  if(!valid||!c.open||m.worldCycle!==c.begin||r.won===c.begin)return;
  resetCycle(r,c.begin);
  if(r.occupier===id)return;
  const now=eventTime(at),key='operator:'+id,enemy=r.occupier;
  // Resolve against the garrison that exists at arrival, using the campaign march's calculated power and losses.
  const defenceAtArrival=t.defense+(r.guard||0),win=m.power>=defenceAtArrival;
  m.enemyDefense=defenceAtArrival;m.win=win;
  m.losses=regularAssaultLosses(botTotals(m.bots),win,m.worldProtection||0,false);
  m.tierSurvivors=tierVirusLosses(m.tierSent,m.losses,[]);
  m.survivors=Object.fromEntries(bots.map(v=>[v.id,m.tierSurvivors.filter(row=>row.id===v.id).reduce((n,row)=>n+row.count,0)]));
  if(!win){if(enemy)stats(r,enemy).defences++;return;}
  occupy(t,r,id,key,m.power,now,Boolean(m.worldRally),enemy);
  globalThis.ViceEclipse?.activity('alliance',at);
 }
 function occupy(t,r,id,key,power,now,rally,enemy){
  accrue(r,now);
  r.occupier=id;r.occupationActor=key;r.since=now;r.lastHeld=now;r.guard=Math.min(t.defense,Math.floor(power*.30));
  for(const k of [id,key]){const s=stats(r,k);s.attacks++;s.units+=enemy?Math.ceil(t.level*3):0;if(rally)s.rallies++;}
  if(id===own()||enemy===own())incoming('Alliance occupation · '+t.name,
   (team(id)?.name||'An alliance')+' now occupies this objective. The continuous hold has restarted.',null,'Alliance World');
 }
 function processArrivals(at){
  const player=save.marches.filter(m=>m.layer===layer&&!m.worldResolved&&m.arrive<=at);
  const rivals=Object.entries(state().networks).filter(([,n])=>n.warMarch?.arrive<=at)
   .map(([id,n])=>({...n.warMarch,worldAlliance:id,simulated:true}));
  const pending=[...player,...rivals].sort((a,b)=>a.arrive-b.arrive||a.start-b.start||a.id.localeCompare(b.id)||String(a.worldAlliance).localeCompare(String(b.worldAlliance)));
  for(const m of pending){
   settleEvents(m.arrive);settleOccupations(m.arrive);
   const t=target(m.id);
   if(m.simulated){
    const n=network(m.worldAlliance),agent=commands().agents?.[m.actor],r=t&&record(t),c=t&&eventClock(t,m.arrive);
    let win=false;
    if(r&&c.open&&c.begin===m.cycle&&r.won!==c.begin&&access(t,n)){
     resetCycle(r,c.begin);
     win=r.occupier!==m.worldAlliance&&m.power>=t.defense+r.guard;
     if(win)occupy(t,r,m.worldAlliance,'simulated:'+m.actor,m.power,eventTime(m.arrive),false,r.occupier);
    }
    if(agent)agent.units+=Math.max(0,m.units-(win?0:2));
    n.warMarch=null;
   }else{
    if(t||m.worldSupport==='assist')arrive(m,t);m.worldResolved=true;
   }
  }
  settleEvents(at);settleOccupations(at);tickRiftMining(at);settleDailyRifts(at);
 }
 function assistance(point,building){
  const error=relocationIssue(point);
  return building&&building.owner===own()&&building.buildEnd?'<button data-world-support="assist">Send construction assistance</button>':
   !building?'<section class="district-summary"><h3>Personal HQ</h3><button type="button" data-world-relocate '+(error?'disabled':'')+'>Teleport HQ</button><p>'+htmlText(error||(deployed()?'Relocate to this location · 35 Alliance Funds':'Deploy your personal HQ here · Free'))+'</p>'+
    (laneOf(point)?'<p>PvP lane: teleport in to fight the Rift Sentinel for personal rewards. Your personal HQ can be raided here.</p>':'')+'</section>':'';
 }
 let lastEconomy=0;
 function adoptCornerLayout(at){
  const s=state();
  if(s.cornerLayout)return;
  const c=commands();if(!c.guilds['network-0']||save.marches.some(m=>m.layer===layer))return;
  s.cornerLayout=1;
  // Old facility claims refer to old positions; keep the record but do not grant ownership of a different facility.
  s.previousFacilityClaims={};
  for(const key of Object.keys(s.sites))if(key.startsWith('aw-facility-')){
   s.previousFacilityClaims[key]=s.sites[key];delete s.sites[key];
  }
  for(const id of ['network-0','network-1','network-2'])if(c.guilds[id]&&!network(id).hq){
   const seq=(s.sequence||0)+1;s.sequence=seq;
   network(id).hq={...cornerPoint(id),kind:'hq',id:seq,hp:480,level:1,buildEnd:0};
  }
  for(const [id,n] of Object.entries(s.networks)){
   if(!c.guilds[id]||!n.hq||cornerOnly(n.hq,id))continue;
   const goal=cornerPoint(id),dx=goal.x-n.hq.x,dy=goal.y-n.hq.y;
   const moved=p=>({x:p.x+dx,y:p.y+dy});
   for(const b of [...all(n),...c.supports(c.guilds[id])]){
    const next=moved(b);
    if(onMap(next)&&!protectedAt(next))Object.assign(b,next);
   }
   if(s.relocation?.id===id){
    const next=moved(s.relocation.position);
    if(onMap(next)&&!protectedAt(next)){
     s.relocation.position=next;save.warzonePosition={...next};
     if(mapLayer===layer)Object.assign(player,next);
    }
   }
  }
  networksRevision++;
  if(mapLayer===layer&&screen==='map')frameMapHome();
 }
 function tick(at){
  adoptCornerLayout(at);
  completeConstruction(at);processArrivals(at);tickLaneRaid(at);
  if(at-lastEconomy<15000)return;
  lastEconomy=at;simulateWorld(at);
  const nexus=targets().at(-1),scheduleNow=eventClock(nexus,at),s0=state();
  const phase=scheduleNow.open?'open:'+scheduleNow.begin:'prep:'+scheduleNow.next;
  if(own()&&s0.announcedPhase!==phase){
   s0.announcedPhase=phase;
   incoming(scheduleNow.open?'Central Nexus shields down':'Central Nexus preparation',
    scheduleNow.open?'Connected alliances can contest the Nexus.':'Weekly warfare opens '+new Date(scheduleNow.next).toISOString().replace('T',' ').slice(0,16)+' UTC.',null,'Alliance World');
  }
  const s=state(),id=own(),g=team(id),cycle=Math.floor(at/hour);
  if(g&&s.depotCycle!==cycle){
   s.depotCycle=cycle;g.materials+=bonuses('materials');
  }
  stageMembers(at);
 }

 function stageMembers(at){
  for(const [id,g] of Object.entries(commands().guilds)){
   const n=network(id);if(!operational(n?.hq))continue;
   n.posts??={};n.defenders??={};
   for(const [agentId,job] of Object.entries(n.defenders))if(job.end<=at){
    const agent=commands().agents?.[agentId];if(agent)agent.units+=job.units;delete n.defenders[agentId];
   }
   const incomingRally=save.marches.find(m=>m.beaconRally&&!m.worldResolved&&m.arrive>at&&target(m.id)?.owner===id);
   const threat=incomingRally?{target:incomingRally.id,arrive:incomingRally.arrive}:Object.values(state().networks).map(net=>net.raid).find(raid=>raid?.arrive>at&&target(raid.target)?.owner===id);
   if(threat){
    const defend=target(threat.target),candidate=Object.keys(n.posts).find(key=>!n.defenders[key]&&commands().agents?.[key]?.units>=2);
    if(candidate){
     const agent=commands().agents[candidate],arrive=at+marchTravelTime(distance(n.posts[candidate],defend),true);
     agent.units-=2;n.defenders[candidate]={target:threat.target,units:2,arrive,end:Math.max(threat.arrive,arrive)+2*60000};
    }
   }
   const beacons=connectivity(n).filter(b=>b.kind==='beacon');
   for(const [agentId,post] of Object.entries(n.posts))if(!g.members[agentId]||!covers(n,post))delete n.posts[agentId];
   const candidate=Object.keys(g.members).filter(k=>k!=='operator'&&commands().agents?.[k]?.units>0&&!n.posts[k])[0];
   if(!candidate||!beacons.length||(n.nextPost||0)>at)continue;
   const beacon=beacons.at(-1),i=Object.keys(n.posts).length;
   if(i>=8)continue;
   const angle=i*2.39996,point={x:beacon.x+Math.cos(angle)*125,y:beacon.y+Math.sin(angle)*125};
   if(protectedAt(point)||overlap(point,id)||Object.values(n.posts).some(p=>distance(p,point)<48))continue;
   n.posts[candidate]=point;n.nextPost=at+4*60000;
  }
 }
 function simulateWorld(at){
  const s=state();if((s.nextAI||0)>at)return;
  s.nextAI=at+60000;
  const commandState=commands();
  for(const [id,g] of Object.entries(commandState.guilds)){
   if(!id.startsWith('network-'))continue;
   const actor=Object.keys(g.members).find(key=>g.members[key].rank===5),agent=commandState.agents?.[actor];
   if(!agent)continue;
   const n=network(id),index=Number(id.slice(-1));
   const underSiege=n.beacons.find(b=>b.siege&&b.siege.until>at);
   if(underSiege&&!n.counter&&!n.raid&&!n.operation&&!n.warMarch&&agent.units>=4&&(n.nextCounter||0)<=at){
    const units=agent.units,arrive=at+marchTravelTime(distance(agent.worldPosition||n.hq,underSiege),true);
    agent.units=0;n.nextCounter=at+2*60000;n.counter={actor,beacon:underSiege.id,units,power:units*bots[0].power+guard(underSiege,at)*.55,arrive};
    if(underSiege.siege.by===own())incoming('Beacon counterattack incoming',g.name+' is sending defenders to retake the occupied beacon.',null,'Alliance World');
   }
   if(n.raid?.arrive<=at){
    const raid=n.raid,t=target(raid.target),win=t&&infrastructureHit(id,t.structure,raid.power,raid.arrive);
    agent.units+=Math.max(0,raid.units-(win?1:2));n.raid=null;
   }
   if(n.operation?.end<=at){
    const mission=n.operation,t=target(mission.site);
    const win=t&&covers(n,t)&&mission.power>=defence(t);
    if(win){record(t).owner=id;commandState.gainFor(g,actor,24,'territory',mission.end);}
    agent.units+=Math.max(0,mission.units-(win?0:1));n.operation=null;
   }
   if(!n.operation&&!n.warMarch&&!n.raid&&!n.counter&&agent.units<Math.min(12,agent.hq+5)&&agent.resources[0]>=30&&agent.resources[1]>=20){
    agent.resources[0]-=30;agent.resources[1]-=20;agent.units++;
   }
   const now=at-(index*7000);
   if(!agent.worldIncome||agent.worldIncome<=at){
    agent.worldIncome=at+(10+index*4)*60000;
    const income=[24+agent.hq*3,16+agent.hq*2,3];
    agent.resources=agent.resources.map((r,i)=>Math.min(1800,r+income[i]));
    commandState.donate(g,actor,now);
    if(!n.worldBudgetAt||n.worldBudgetAt<=at){
     const donation=[55,35,4];
     if(donation.every((cost,i)=>agent.resources[i]>=cost)){
      agent.resources=agent.resources.map((value,i)=>value-donation[i]);g.funds+=40;g.materials+=18;n.worldBudgetAt=at+(used(n)<4?18*60000:2*hour);
     }
    }
   }
   if(!n.hq){
    const seed=[135,90,12];
    if(!n.launchFunded&&seed.every((amount,i)=>agent.resources[i]>=amount)){
     agent.resources=agent.resources.map((amount,i)=>amount-seed[i]);g.funds+=125;g.materials+=60;n.launchFunded=true;
    }
    const point=cornerPoint(id);
    construct('hq',point,now,id,actor);continue;
   }
   if(!operational(n.hq))continue;
   if(n.hq.hp<240&&g.funds>=30&&g.materials>=10){repair(n.hq,id,actor);continue;}
   if(!n.hq.upgradeEnd&&(used(n)>=capacity(n)||!targets().some(t=>t.worldKind==='facility'&&districtOpen(t,id,n)&&record(t).owner!==id))&&!construct('upgrade',n.hq,now,id,actor))continue;
   const rival=[...structures(),...supportStructures()].filter(b=>b.owner!==id&&!frontierIssue(id,b)).sort((a,b)=>Number(b.kind==='beacon')-Number(a.kind==='beacon')||distance(n.hq,a)-distance(n.hq,b))[0];
   if(rival&&!n.operation&&!n.warMarch&&!n.raid&&!n.counter&&agent.units>=5&&(n.nextRaid||0)<=at){
    const units=agent.units,from=agent.worldPosition||n.hq;
    n.raid={target:structureTarget(rival).id,units,power:units*bots[0].power,start:at,from,arrive:at+marchTravelTime(distance(from,rival))};
    n.nextRaid=at+9*60000;agent.units=0;
    if(rival.owner===own())incoming('Rival beacon raid',g.name+' is sending a squad to '+structureTarget(rival).name+'.',null,'Alliance World');
   }
   const goals=targets().filter(t=>t.worldKind==='facility'&&districtOpen(t,id,n)&&record(t).owner!==id);
   const desired=(index===2&&n.hq.level>=finalTier&&used(n)>=3?targets().at(-1):null)||goals.slice().sort((a,b)=>{
    const point=connectivity(n).at(-1)||n.hq;
    return distance(a,point)-distance(b,point)+(index===0&&b.metric==='production'?150:0)-(index===0&&a.metric==='production'?150:0);
   })[0];
   if(!desired)continue;
   const relocation=connectivity(n).at(-1),point=relocation&&{x:relocation.x+110,y:relocation.y+80};
   if(point&&covers(n,point)&&!protectedAt(point)&&(!agent.worldPosition||n.nextRelocation<=at)){
    agent.worldPosition=point;n.nextRelocation=at+hour;
   }
   const objective=targets().filter(t=>['stronghold','nexus'].includes(t.worldKind)&&access(t,n))
    .filter(t=>{const c=eventClock(t,at),r=record(t);return c.open&&r.won!==c.begin&&!(r.cycle===c.begin&&r.occupier===id)&&
     (t.worldKind!=='nexus'||commands().level(g)>=8);}).sort((a,b)=>index===2?(b.worldKind==='nexus')-(a.worldKind==='nexus'):distance(a,point||n.hq)-distance(b,point||n.hq))[0];
   if(objective&&!n.operation&&!n.warMarch&&!n.raid&&!n.counter&&agent.worldPosition&&agent.units>=5&&g.funds>=20&&(n.nextWar||0)<=at){
    const cycle=eventClock(objective,at).begin,units=agent.units,power=units*bots[0].power*(1+(g.tech.strike||0)*.025);
    g.funds-=20;agent.units=0;n.nextWar=at+12*60000;
    n.warMarch={id:objective.id,cycle,actor,units,power,start:at,arrive:at+marchTravelTime(distance(agent.worldPosition,objective))};
    if(record(objective).occupier===own())incoming('Incoming rival march',team(id).name+' is approaching '+objective.name+'.',null,'Alliance World');
   }
   if(desired.worldKind==='facility'&&covers(n,desired)&&agent.units>0&&agent.worldPosition){
    const power=agent.units*bots[0].power*(1+(g.tech.strike||0)*.025);
    const r=record(desired);
    if(!n.operation&&!n.raid&&!n.warMarch&&!n.counter){n.operation={site:desired.id,end:at+marchTravelTime(distance(agent.worldPosition,desired)),units:agent.units,power};agent.units=0;}
   }
   const tip=connectivity(n).at(-1);
   if(!tip||covers(n,desired)||desired.worldKind!=='facility'&&access(desired,n))continue;
   const heading=Math.atan2(desired.y-tip.y,desired.x-tip.x);
   for(const delta of [0,.32,-.32,.65,-.65,1,-1]){
    const p={x:tip.x+radius(tip)*.83*Math.cos(heading+delta),y:tip.y+radius(tip)*.83*Math.sin(heading+delta)};
    if(!construct('beacon',p,now,id,actor))break;
   }
  }
 }

 const clock=end=>'<time data-clock="'+end+'">'+clockText(end-Date.now())+'</time>';
 function show(p,building=null){
  const box=$('warzoneIntel'),n=network(),g=team(own());
  const point=Object.freeze({x:Math.round(p.x),y:Math.round(p.y)});
  const op=building?.kind==='hq'?'upgrade':chosenConstruction||(n?.hq?'beacon':'hq');
  const permission=Boolean(g&&(g.members.operator?.rank||0)>=g.permissions.build);
  const invalid=issue(op,point),q=quote(op,n,point);
  preview=building?null:{point,kind:op,valid:!invalid};
  const label=building?(building.kind==='hq'?'Alliance HQ':'Supply Beacon'):info(point);
  box.innerHTML='<form method="dialog" class="split"><h2>'+label+'</h2><button aria-label="Close">×</button></form>'+
   '<p>'+point.x+' / '+point.y+(building?' · '+htmlText(team(building.owner)?.name||'Alliance'):'')+'</p>'+
   (building?'<p>Level '+building.level+' · '+building.hp+' integrity · '+(building.buildEnd?'Construction '+clock(building.buildEnd):building.upgradeEnd?'Upgrading '+clock(building.upgradeEnd):connectivity(network(building.owner)).includes(building)?'Connected':'Disconnected')+'</p>':'')+
   (n?.hq?'<p>Supply Beacons: '+used(n)+'/'+capacity(n)+'</p>':'')+
   (!building?assistance(point,null):'')+
   (!building&&op==='beacon'?'<p>Facilities in proposed coverage: '+htmlText(targets().filter(t=>t.worldKind==='facility'&&distance(point,t)<=350&&!covers(n,t)).map(t=>t.name).join(', ')||'None')+'</p>':'')+
   (permission&&(!building||(building.kind==='hq'&&building.owner===own()))?'<p>'+q.cost[0]+' Funds · '+q.cost[1]+' Materials · '+clockText(q.duration)+'</p>'+
    (invalid?'<p>'+htmlText(invalid)+'</p>':'<button data-world-build>'+({hq:'Establish Alliance HQ',beacon:'Build Supply Beacon',upgrade:'Upgrade Alliance HQ'})[op]+'</button>'):'')+
   (!building&&localDev()?'<button data-world-dev-build>Dev: finish construction</button><button data-world-dev-event>Dev: open Nexus window</button>':'')+
   (building&&building.owner===own()&&permission?'<button data-world-repair>Repair · 30 Funds / 10 Materials</button>':'')+
   (building?assistance(point,building):'');
  box.onclick=e=>{
   if(e.target.closest('[data-world-build]')){const reason=construct(op,point);if(reason)notice(reason);else{notice(q.duration?'Alliance construction started.':'Recovered building deployed.');chosenConstruction=null;persist();box.close();}}
   if(e.target.closest('[data-world-dev-build]')&&localDev()){for(const b of all(n)){if(b.buildEnd)b.buildEnd=Date.now();if(b.upgradeEnd)b.upgradeEnd=Date.now();}tick(Date.now());persist();show(point,building);}
   if(e.target.closest('[data-world-dev-event]')&&localDev()){const now=Date.now();state().devOffset=schedule(targets().at(-1),now).next-now;persist();intel(targets().at(-1));}
   if(e.target.closest('[data-world-relocate]')){const error=relocate(point);if(error)notice(error);else{persist();notice('Personal HQ relocated.');box.close();}}
   if(e.target.closest('[data-world-support]'))supportForm(box,building,'assist');
   if(e.target.closest('[data-world-repair]')&&repair(building)){persist();show(point,building);}
  };
  box.onclose=()=>{preview=null;};
  if(!box.open)box.showModal();
 }
 function openDialog(box){if(!box.open)box.showModal();}
 function modalTitle(title,caption){
  return '<form method="dialog" class="aw-panel-title"><div><small>'+caption+'</small><h2>'+htmlText(title)+'</h2></div><button aria-label="Close">×</button></form>';
 }
 function locate(b){
  switchScreen('map');changeMapLayer(layer);homeFraming=false;follow=false;
  Object.assign(view,{x:b.x,y:b.y});constrainView();
 }
 function beaconPlanner(pick=null){
  const box=$('warzoneIntel'),n=network(),options=expansionOptions();
  const why=issue('beacon',n?.hq||home(),own(),'operator',true);
  const choice=pick&&options.find(p=>p.x===pick.x&&p.y===pick.y),q=choice&&quote('beacon',n,choice);
  box.innerHTML=modalTitle('Supply Beacon Planner',n?.hq?'CAPACITY '+used(n)+' / '+capacity(n):'ALLIANCE NETWORK')+
   '<p>Pick a direction from the edge of your connected network.</p>'+
   (options.length?'<div class="aw-planner">'+options.map((p,i)=>'<button data-plan-point="'+i+'" aria-pressed="'+(p===choice)+'">'+p.label+'<small>'+p.x+' / '+p.y+'</small></button>').join('')+'</div>':'<p>'+htmlText(why||'No clear sites nearby. Try manual placement on the map.')+'</p>')+
   (choice?'<div class="aw-actions"><b>'+q.cost[0]+' Funds · '+q.cost[1]+' Materials · '+clockText(q.duration)+'</b><button data-plan-build>Place Beacon</button></div>':'')+
   '<button data-plan-manual>Manual map placement</button>';
  box.onclick=e=>{
   const button=e.target.closest('button');if(!button)return;
   if(button.dataset.planPoint!==undefined){beaconPlanner(options[Number(button.dataset.planPoint)]);return;}
   if(button.hasAttribute('data-plan-manual')){box.close();switchScreen('map');changeMapLayer(layer);beginPlacement('beacon');return;}
   if(button.hasAttribute('data-plan-build')&&choice){
    const error=construct('beacon',choice,Date.now(),own(),'operator',true);
    if(error){notice(error);beaconPlanner();return;}
    persist();notice('Supply Beacon placement confirmed.');box.close();if(screen==='alliance')render();
   }
  };
  openDialog(box);
 }
 function showStructure(b,confirm=false){
  const box=$('warzoneIntel'),ownSite=b.owner===own(),t=structureTarget(b);
  const on=b.type?covers(network(b.owner),b)&&b.ready&&b.hp>0:connectivity(network(b.owner)).includes(b);
  const allowed=ownSite&&canBuild(own()),status=b.siege?'Occupied':b.buildEnd?'Building':b.type&&!b.ready?'Building':b.hp<=0?'Destroyed':on?'Online':'Disconnected';
  const timer=b.siege?.until||b.buildEnd||(b.type&&!b.ready?b.end:b.upgradeEnd);
  const source=b.type?'assets/alliance-command/'+commands().supportArt(b)+'.webp':'assets/alliance-world/'+(b.kind==='hq'?0:1)+'.webp';
  const attackIssue=ownSite?'':gate(t);
  box.innerHTML=modalTitle(t.name,t.structure.kind==='beacon'?'FRONTIER STRUCTURE':'ALLIANCE STRUCTURE')+
   '<div class="aw-structure-hero"><img src="'+source+'" alt=""><div><span class="aw-status">'+status+'</span><strong>'+b.hp+' integrity</strong><span>'+guard(b)+' defence</span>'+
    (timer?' <span>'+clock(timer)+'</span>':'')+'</div></div>'+
   (b.type?'<p>'+commands().supportPurpose(b)+'</p>':'')+
   (!ownSite?attackIssue?'<p>'+htmlText(attackIssue)+'</p>':'<button data-aw-hit>Scout / attack</button>'+(b.kind==='beacon'?'<button data-aw-beacon-rally>Start beacon rally</button>':''):'')+
   '<div class="aw-actions"><button data-aw-locate>Show on map</button>'+
    (ownSite&&deployed()&&b.hp>0&&status!=='Building'?'<button data-aw-reinforce>Reinforce</button>':'')+
    (ownSite&&deployed()&&b.buildEnd?'<button data-aw-assist>Assist</button>':'')+
    (ownSite&&b.type?'<button data-aw-stage>Forward staging</button>':'')+
    (allowed&&b.hp<(b.type?commands().supportMax(b):b.kind==='hq'?480+35*(b.level-1):240)?'<button data-aw-repair>Repair</button>':'')+
    (allowed&&b.kind==='hq'&&b.hp>0?'<button data-aw-upgrade>Upgrade</button>':'')+
    (allowed&&b.kind==='beacon'&&!b.siege?'<button class="aw-danger" data-aw-remove>'+(confirm?'Confirm dismantle':'Dismantle')+'</button>':'')+
    (ownSite&&b.garrison?.length?'<button data-aw-recall>Recall garrison</button>':'')+'</div>'+
   (confirm?'<p class="aw-warning">This releases the slot and can disconnect downstream territory. Construction costs are spent.</p>':'');
  box.onclick=e=>{
   const btn=e.target.closest('button');if(!btn)return;
   if(btn.hasAttribute('data-aw-locate')){box.close();locate(b);}
   if(btn.hasAttribute('data-aw-hit')&&!gate(t)){rallyTargetId=null;box.close();openLocation(t);}
   if(btn.hasAttribute('data-aw-beacon-rally')){
    const error=prepareBeaconRally(t);if(error){notice(error);return;}
    box.close();openMainTab('alliance');allianceCommand.action({ac:'page',acValue:'war'});persist();render();
   }
   if(btn.hasAttribute('data-aw-reinforce')&&ownSite)supportForm(box,t,'structure');
   if(btn.hasAttribute('data-aw-assist')&&ownSite)supportForm(box,b,'assist');
   if(btn.hasAttribute('data-aw-stage')&&ownSite){box.close();commands().inspectSupport(b);}
   if(btn.hasAttribute('data-aw-upgrade')&&allowed){locate(b);show(b,b);}
   if(btn.hasAttribute('data-aw-repair')&&allowed){const repaired=b.type?commands().repairSupport(b):repair(b);if(!repaired)notice('Repair needs available treasury supplies.');persist();showStructure(b);}
   if(btn.hasAttribute('data-aw-remove')&&allowed){if(!confirm){showStructure(b,true);return;}if(abandon(b.id,true)){box.close();persist();if(screen==='alliance')render();}}
   if(btn.hasAttribute('data-aw-recall')&&ownSite){commands().recallSupport(b);persist();showStructure(b);}
  };
  openDialog(box);
 }
 function inspectNetwork(id){
  const building=structures().find(b=>b.owner===own()&&String(b.id)===String(id)&&!b.dismantled);
  if(building)showStructure(building);
 }
 function supportForm(box,t,mode){
  if(!deployed()){notice('Relocate your HQ before sending support.');return;}
  box.innerHTML='<form method="dialog" class="split"><h2>Send support</h2><button>×</button></form><form id="worldSupport"><label>Data unit<select name="hero" required><option value="">Select</option>'+
   heroes.filter(h=>usableHero(h.id)).map(h=>'<option value="'+h.id+'">'+htmlText(h.name)+'</option>').join('')+'</select></label>'+
   bots.filter(v=>virusUnlocked(v)).map(v=>'<label>'+htmlText(v.name)+'<input name="'+v.id+'" type="number" min="0" value="0" max="'+(save.bots[v.id]||0)+'"></label>').join('')+
   '<button>Dispatch squad</button></form>';
  $('worldSupport').onsubmit=e=>{
   e.preventDefault();
   const values=Object.fromEntries(new FormData(e.target)),squad=Object.fromEntries(bots.map(v=>[v.id,Number(values[v.id]||0)]));
   const count=botTotals(squad);
   if(!usableHero(values.hero)||marchPoolFull()||!count||count>squadLimit()||bots.some(v=>!Number.isInteger(squad[v.id])||squad[v.id]<0||squad[v.id]>(save.bots[v.id]||0)))return notice('Choose an available data unit and viruses within your march limit.');
   const tierSent=virusTierSquad(squad),power=bots.reduce((sum,v)=>sum+virusSquadStat(v,squad[v.id],'guard'),0)+heroSkill(values.hero,'defense');
   for(const row of tierSent)changeReadyVirusTier(bots.find(v=>v.id===row.id),row.tier,-row.count);
   const now=Date.now(),path=itinerary({...t,layer}),leg=heroTravel(values.hero,marchTravelTime(path.length,true)),stay=mode==='structure'?5*60000:8000;
   save.marches.push({...path,id:mode==='assist'?'aw-build-'+t.id:t.id,worldBuild:t.id,worldSupport:mode,worldAlliance:own(),layer,hero:values.hero,
    skin:nextMarchSkin(),reinforce:true,bots:squad,survivors:squad,tierSent,tierSurvivors:tierSent,power,start:now,arrive:now+leg,depart:now+leg+stay,end:now+2*leg+stay});
   persist();box.close();notice('Alliance support squad dispatched.');
  };
 }
 function recall(id,at=Date.now()){
  const m=save.marches.find(x=>x.layer===layer&&x.id===id&&x.depart>at);
  if(!m)return false;
  if(m.frontierOccupation){const b=target(m.id)?.structure;if(b?.siege)endOccupation(b,at,false);return true;}
  const p=marchPosition(m,at),base=m.stops[0],back=itinerary({...p,layer},base);
  if(m.worldMining&&!m.worldMining.settled)finishRiftExtraction(m,at,'Squad recalled.');
  const duration=heroTravel(m.hero,marchTravelTime(back.length,true));
  if(!m.worldResolved){
   m.worldResolved=true;m.tierSurvivors=m.tierSent;m.survivors=m.bots;m.losses=0;m.win=false;m.recalled=true;
  }
  Object.assign(m,back,{start:at-1,arrive:at-1,depart:at,end:at+duration});
  return true;
 }
 function supportTarget(id){
  if(!String(id).startsWith('aw-build-'))return null;
  const b=structures().find(x=>'aw-build-'+x.id===id);
  return b?{...b,id,layer,name:b.kind==='hq'?'Alliance HQ construction':'Supply Beacon construction'}:null;
 }
 function benefitText(t){
  const labels={training:'training time',mining:'mining yield',data:'HQ data production',production:'HQ resource production',
   speed:'march speed',research:'research time',guard:'virus defence',build:'building time',loot:'assault loot',
   attack:'assault power',beaconBuild:'beacon construction time',protect:'viruses protected',materials:'network materials'};
  if(t.metric==='trainingBatch')return '+'+t.amount+' viruses per training batch';
  if(['protect','materials'].includes(t.metric))return '+'+t.amount+' '+labels[t.metric];
  return (['training','research','build','beaconBuild'].includes(t.metric)?'−':'+')+Math.round(t.amount*100)+'% '+(labels[t.metric]||t.metric);
 }
 const dailyRiftState=()=>state().dailyRifts??={drafts:{},entries:{}};
 const dailyRiftId=(id,lane,at)=>id+'|'+lane+'|'+dailyKey(at);
 function dailyRiftGate(t,at=Date.now()){
  const id=own();
  if(!t?.laneBoss||!id)return 'Join an alliance to rally.';
  if(!dailyLanes(id).includes(t.laneBoss))return 'Your alliance can only rally its two adjacent PvP lanes.';
  const lock=laneCombatIssue(t.laneBoss,id);if(lock)return lock;
  if(dailyRiftState().entries[dailyRiftId(id,t.laneBoss,at)])return 'Your alliance has already scored in this lane today.';
  if(save.marches.some(m=>m.worldRift?.lane===t.laneBoss&&m.worldAlliance===id&&!m.recalled))return 'A daily rally is already marching in this lane.';
  return '';
 }
 const draftFor=(t,at)=>dailyRiftState().drafts[dailyRiftId(own(),t.laneBoss,at)];
 function eligibleRiftAllies(){
  const agents=commands().agents||{},g=team(own());
  return Object.keys(g?.members||{}).filter(id=>agents[id]?.units>=2).slice(0,3);
 }
 function stageRiftAllies(t,count,at=Date.now()){
  if(dailyRiftGate(t,at)||![1,2,3].includes(count))return false;
  const members=eligibleRiftAllies().slice(0,count);if(members.length<count)return false;
  const h=state().relocation.position,points=[];
  for(const radius of [110,165,220,270])for(let i=0;i<12;i++){
   const angle=i*Math.PI/6,p={x:Math.round(h.x+radius*Math.cos(angle)),y:Math.round(h.y+radius*Math.sin(angle))};
   if(laneOf(p)!==t.laneBoss||!covers(network(),p)||points.some(q=>distance(p,q)<85)||
      [...targets(),...structures(),...laneRivals()].some(q=>distance(p,q)<95))continue;
   if(points.length<count)points.push(p);
  }
  if(points.length<count)return false;
  dailyRiftState().drafts[dailyRiftId(own(),t.laneBoss,at)]={simulated:count,points:points.map((p,i)=>({...p,member:members[i]}))};
  persist();return true;
 }
 function launchDailyRift(t,count,at=Date.now()){
  const blocked=dailyRiftGate(t,at);if(blocked)return blocked;
  const available=eligibleRiftAllies();
  const helpers=(draftFor(t,at)?.points||[]).filter(p=>available.includes(p.member)&&laneOf(p)===t.laneBoss&&covers(network(),p));
  const allies=helpers.length;
  if(allies<1)return 'At least two members must be deployed in the same lane.';
  if(![5,10,20].includes(count))return 'Choose a valid rally squad.';
  if(marchPoolFull('attack'))return 'No attack march slot available.';
  const assigned=miningSelection(count);if(!assigned)return 'Not enough ready viruses to send this squad.';
  const sent=virusTierSquad(assigned),profile=riftProfile(),route=itinerary(t,home()),leg=marchTravelTime(route.length);
  const matchEnd=(dailyKey(at)+1)*day;
  if(at+leg>=matchEnd)return 'Not enough time to reach the Sentinel before the daily reset.';
  const leaderStrength=Math.round(sent.reduce((total,row)=>total+virusFieldStat(bots.find(b=>b.id===row.id),'power',row.tier)*row.count,0)*assaultFactor());
  const contributions=[leaderStrength,...Array.from({length:allies},(_,i)=>Math.round(profile.defense*(.38+.07*i)))];
  const hp=Math.round(profile.defense*4);
  const enemySeed=(dailyKey(at)+lanes.indexOf(t.laneBoss)*5)%9;
  const rivalScore=Math.round(hp*(.34+enemySeed*.03));
  const rivalCorner=t.laneBoss==='North'?[0,1]:t.laneBoss==='East'?[1,2]:t.laneBoss==='South'?[2,3]:[0,3];
  const opponent=rivalCorner.find(i=>i!==cornerOf(own()));
  const rivalName=team('network-'+opponent)?.name||'Simulated rival alliance';
  for(const row of sent)changeReadyVirusTier(bots.find(b=>b.id===row.id),row.tier,-row.count);
  const worldRally=helpers.map(p=>{commands().agents[p.member].units-=2;return {id:p.member,units:2};});
  save.marches.push({id:t.id,layer,pool:'attack',worldAlliance:own(),skin:nextMarchSkin(),bots:assigned,survivors:assigned,tierSent:sent,tierSurvivors:sent,
   start:at,arrive:at+leg,depart:at+leg+9000,end:at+leg*2+9000,losses:0,...route,
   worldRally,worldRift:{lane:t.laneBoss,hp,contributors:allies+1,contributions,rivalScore,rivalName,key:dailyRiftId(own(),t.laneBoss,at),matchEnd,
    reward:profile.reward.slice(0,3)}});
  persist();return '';
 }
 function completeDailyRift(m,t,at){
  const d=m.worldRift,table=dailyRiftState();
  if(!d||!t||at>=d.matchEnd||table.entries[d.key]||laneCombatIssue(d.lane,m.worldAlliance)){
   incoming('Rift rally interrupted','The rally did not score. Your squad is returning.',null,'Alliance World');
   return;
  }
  const score=Math.min(d.hp,d.contributions.reduce((n,v)=>n+v,0));
  const row=table.entries[d.key]={...d,score,paid:false,participationPaid:true};
  give(row.reward.map(v=>Math.floor(v*.55)));
  m.win=true;
  incoming('Rift rally score · '+d.lane,score+' damage dealt. Participation supplies were added; rank settles at midnight UTC.',null,'Alliance World');
 }
 function settleDailyRifts(at){
  const s=state().dailyRifts;if(!s)return;
  let changed=false;
  for(const row of Object.values(s.entries))if(!row.paid&&at>=row.matchEnd){
   row.paid=true;changed=true;
   const won=row.score>=row.rivalScore;
   if(won)give(row.reward.map(v=>Math.floor(v*.45)));
   incoming('Daily Rift results · '+row.lane,(won?'Winner bonus delivered. ':'Participation reward already delivered. ')+row.score+' damage vs '+row.rivalScore+' from '+row.rivalName+'.',null,'Alliance World');
  }
  for(const key of Object.keys(s.drafts))if(Number(key.split('|').at(-1))<dailyKey(at)){delete s.drafts[key];changed=true;}
  for(const [key,row] of Object.entries(s.entries))if(row.paid&&row.matchEnd<at-2*day){delete s.entries[key];changed=true;}
  if(changed)persist();
 }
 function dailyRiftIntel(t){
  const now=Date.now(),box=$('warzoneIntel'),p=riftProfile(),row=dailyRiftState().entries[dailyRiftId(own(),t.laneBoss,now)];
  const invalid=dailyRiftGate(t,now),members=(draftFor(t,now)?.simulated||0)+1;
  const hp=row?.hp||p.defense*4,damage=row?.score||0,reset=(dailyKey(now)+1)*day;
  const simButtons=[1,2,3].map(n=>'<button data-rift-stage="'+n+'" aria-pressed="'+(members===n+1)+'" '+(invalid||eligibleRiftAllies().length<n?'disabled':'')+'>'+n+' AI '+(n===1?'ally':'allies')+'</button>').join(' ');
  const launch=[5,10,20].map(n=>'<button data-rift-launch="'+n+'" '+(invalid||members<2||!miningSelection(n)||marchPoolFull('attack')?'disabled':'')+'>Send '+n+' viruses</button>').join(' ');
  box.innerHTML=modalTitle(t.name,'DAILY ALLIANCE RALLY · '+t.laneBoss.toUpperCase()+' LANE')+
   '<p>Ranks by rally damage, not the killing blow. One scored rally per alliance per adjacent lane. Resets at midnight UTC · '+clock(reset)+'.</p>'+
   '<p>Sentinel integrity: '+(hp-damage)+' / '+hp+' · '+damage+' damage scored</p><progress value="'+(hp-damage)+'" max="'+hp+'" aria-label="Sentinel integrity"></progress>'+
   (row?'<p>Your alliance: '+row.score+' damage · '+row.contributors+' members<br>'+htmlText(row.rivalName)+' (simulated): '+row.rivalScore+' damage</p>':
    '<p>Stage at least one ready AI ally from your alliance in this lane. These rallies and rankings run in your local campaign, not against other players.</p><div class="aw-actions">'+simButtons+'</div><p>'+members+' / 2 minimum staged</p><div class="aw-actions">'+launch+'</div>')+
   '<p>Participation: '+costText(p.reward.slice(0,3).map(n=>Math.floor(n*.55)))+' · Winner bonus at reset.</p>'+
   (invalid?'<p>'+htmlText(invalid)+'</p>':'');
  box.onclick=e=>{
   const b=e.target.closest('button');if(!b)return;
   if(b.dataset.riftStage){if(!stageRiftAllies(t,Number(b.dataset.riftStage))){notice('You need ready AI allies and clear positions inside your covered lane.');return;}dailyRiftIntel(t);}
   if(b.dataset.riftLaunch){const error=launchDailyRift(t,Number(b.dataset.riftLaunch));if(error){notice(error);return;}box.close();notice('Daily alliance rally dispatched.');}
  };
  if(!box.open)box.showModal();
 }
 function dailyLaneStatus(at=Date.now()){
  const id=own(),s=state().dailyRifts;
  return dailyLanes(id).map(lane=>{
   const score=s?.entries?.[dailyRiftId(id,lane,at)];
   if(score)return {lane,tag:'SCORED',detail:score.score+' damage · settles at midnight UTC'};
   if(save.marches.some(m=>m.worldRift?.lane===lane&&m.worldAlliance===id&&!m.recalled))return {lane,tag:'UNDERWAY',detail:'Squad dispatched to the Sentinel.'};
   const lock=laneCombatIssue(lane,id);
   return {lane,tag:lock?'NOT STAGED':'READY',detail:lock||'Stage two or more members in this lane.'};
  });
 }
 function openDailyLane(lane){
  if(!dailyLanes(own()).includes(lane))return false;
  const t=targets().find(t=>t.laneBoss===lane);if(!t)return false;
  locate(t);dailyRiftIntel(t);return true;
 }
 function miningIntel(t){
  const now=Date.now(),box=$('warzoneIntel'),m=save.marches.find(m=>m.id===t.id);
  const invalid=miningIssue(t,now),p=riftProfile(),loot=mineReward(p.rank);
  const buttons=[5,10,20].map(n=>'<button data-rift-mine="'+n+'" '+(invalid||!miningSelection(n)||!marchSeatOffer('support','gather').ok?'disabled':'')+'>Send '+n+' viruses</button>').join(' ');
  box.innerHTML=modalTitle(t.name,'CONTESTED MINING · PERSONAL HQ '+p.rank)+
   '<p>Up to '+costText(loot)+' per full extraction. You keep the portion mined if a rival beats your squad.</p>'+
   '<p>Extract for 2 minutes. A simulated rival may challenge your squad after 45 seconds (defence needed: '+Math.round(p.defense*.078)+').</p>'+
   (m?'<p>'+htmlText(m.worldMining?.reason||'Squad deployed')+' · Returns '+clock(m.end)+'</p>':
    (invalid?'<p>'+htmlText(invalid)+'</p>':'<div class="aw-actions">'+buttons+'</div>'));
  box.onclick=e=>{
   const b=e.target.closest('[data-rift-mine]');if(!b)return;
   const error=launchRiftMining(t,Number(b.dataset.riftMine));if(error){notice(error);return;}
   box.close();notice('Mining squad dispatched.');
  };
  if(!box.open)box.showModal();
 }
 function intel(t){
  if(t.laneMine){miningIntel(t);return;}
  if(t.laneBoss){dailyRiftIntel(t);return;}
  const box=$('warzoneIntel'),r=record(t),objective=t.worldKind==='nexus'||t.worldKind==='stronghold';
  const now=Date.now(),c=objective?eventClock(t,now):null,at=eventTime(now);
  const invalid=gate(t,now),live=c?.open&&r.won!==c.begin,holding=live&&r.cycle===c.begin&&r.occupier;
  const near=t.worldKind==='nexus'?connectivity(network()).flatMap(b=>[
   {x:b.x+110,y:b.y},{x:b.x-110,y:b.y},{x:b.x,y:b.y+110},{x:b.x,y:b.y-110}
  ]).filter(p=>!protectedAt(p)&&!targets().some(target=>distance(p,target)<100)&&!structures().some(b=>b.hp>0&&distance(p,b)<85))
   .sort((a,b)=>distance(a,t)-distance(b,t))[0]:null;
  const standings=Object.entries(r.scores||{}).sort((a,b)=>score(b[1])-score(a[1])||a[0].localeCompare(b[0]));
  const rankList=(rows,isTeam)=>{
   const ownId=isTeam?own():'operator:'+own();
   const ranks=rows.map(([id,v],i)=>{
    const name=team(id)?.name||(id===ownId?save.name:commands().agents?.[id.slice(10)]?.name||'Field operator');
    const meta={rank:i+1,score:num(score(v)),detail:Math.floor(v.hold/60000)+'m held'};
    return isTeam?{name,mine:id===ownId,mark:team(id)?.tag,...meta}:podiumOperator({name,you:id===ownId,identitySeed:id},meta);
   });
   return VicePodium.render(ranks,{title:isTeam?'Alliance standings':'Individual standings',subject:isTeam?'Alliance':'Operator',metric:'Points',rows:ranks.slice(3,8),ownLabel:isTeam?'Your alliance standing':'Your standing'});
  };
  const owner=r.owner?htmlText(team(r.owner)?.name||'Unknown'):'Unclaimed';
  box.innerHTML=modalTitle(t.name,t.laneBoss?'ELITE RIFT BOSS':t.worldKind==='facility'?'STRATEGIC FACILITY':objective?'WARFARE OBJECTIVE':'HOSTILE SIGNAL')+
   '<div class="aw-structure-hero"><img src="assets/alliance-world/'+t.art+'.webp" alt=""><div><span class="aw-status">'+owner+
    (r.owner?(access(t,network(r.owner))?' · Connected':' · Disconnected'):'')+'</span><strong>Level '+t.level+'</strong><span>'+defence(t)+' defence</span></div></div>'+
   (t.metric?'<p>Connected benefit: '+benefitText(t)+'</p>':'')+
   (near?'<p>Nearest connected staging point: '+Math.round(near.x)+' / '+Math.round(near.y)+'</p><button data-world-stage-point>Show relocation point</button>':'')+
   (c?'<p>'+(live?'Contested · '+clock(now+(c.end-at)):'Shielded · Opens in '+clock(now+(c.next-at)))+'</p>':'')+
   (holding?'<p>Occupied by '+htmlText(team(holding)?.name||'Unknown')+' · Hold '+clock(now+Math.max(0,r.since+c.hold-at))+' · Garrison '+r.guard+'</p>':'')+
   (invalid?'<p>'+htmlText(invalid)+'</p>':'<button data-world-attack>Scout / attack</button>'+(objective?'<button data-world-rally>Lead alliance rally</button>':''))+
   (holding===own()&&deployed()?'<button data-world-reinforce>Send reinforcement</button>':'')+
   (objective?'<h3>Alliance standings</h3>'+rankList(standings.filter(([id])=>team(id)),true)+'<h3>Individual standings</h3>'+rankList(standings.filter(([id])=>id.startsWith('operator:')||id.startsWith('simulated:')),false):'')+
   (t.worldKind==='nexus'?state().history.map(row=>'<p>'+new Date(row.cycle).toISOString().slice(0,10)+' · '+htmlText(team(row.owner)?.name||'Unclaimed')+
    (row.scores['operator:'+own()]&&!row.claimed?'<button data-world-claim="'+row.cycle+'">Claim</button>':'')+'</p>').join(''):'');
  box.onclick=e=>{
   if(e.target.closest('[data-world-stage-point]')&&near){homeFraming=false;Object.assign(view,near);constrainView();show(near);}
   if(e.target.closest('[data-world-attack]')){rallyTargetId=null;box.close();openLocation(t);}
   if(e.target.closest('[data-world-rally]')&&rally(t)){box.close();openLocation(t);notice('Choose the lead data unit and squad in the battle panel.');}
   if(e.target.closest('[data-world-reinforce]'))supportForm(box,t,'reinforce');
   const claim=e.target.closest('[data-world-claim]');if(claim){collectReward(+claim.dataset.worldClaim);persist();intel(t);}
  };
  if(!box.open)box.showModal();
 }
 function draw(now,at){
  rect(ctx,0,0,view.width,view.height,'#101a2b');
  const m=mapScale(),a=mapPoint({x:0,y:0}),b=mapPoint({x:view.width,y:view.height});
  const id=own(),hq=network()?.hq?.level||1;
  const locked=index=>levelAt(index%worldCols,Math.floor(index/worldCols),id)>hq;
  const minCol=Math.max(centerCol-inner,Math.floor(a.x/W)),maxCol=Math.min(centerCol+inner,Math.floor(b.x/W));
  const minRow=Math.max(centerRow-inner,Math.floor(a.y/H)),maxRow=Math.min(centerRow+inner,Math.floor(b.y/H));
  drawMeridianMap(screenPoint({x:0,y:0}),minCol,minRow,maxCol,maxRow,[...targets(),...structures()],now,locked,'alliance:'+cornerOf(id)+':'+hq,(col,row)=>central(col,row)?1:laneAt(col,row)?2:0);
  drawTerritory(now);allianceCommand.draw(now);
  for(const t of targets()){
   const p=screenPoint(t),large=t.worldKind==='nexus'||t.worldKind==='stronghold',facility=t.worldKind==='facility',size=Math.min(190,Math.max(t.laneBoss?61:t.laneMine?51:large?48:facility?42:23,(t.laneBoss?220:t.laneMine?175:large?205:facility?163:105)*m));
   if(p.x+size<0||p.y+size<0||p.x-size>view.width||p.y-size>view.height)continue;
   const r=state().sites[t.id],c=large?eventClock(t,at):null,shield=c&&(!c.open||r?.won===c.begin);
   if(c||r?.owner){const color=r?.owner===own()?'#6cf8ee':shield?'#a994ff':'#ff9b69';circle(ctx,p.x,p.y,size*(.38+.035*Math.sin(now/330)),color+'32');}
   if(facility&&!reducedEffects.matches&&m>.19){
    const phase=(now/2200+t.art*.13)%1;
    ctx.strokeStyle=r?.owner===own()?'#76ffd2':'#bd97ff';ctx.globalAlpha=(1-phase)*.55;
    ctx.beginPath();ctx.ellipse(p.x,p.y-size*.09,size*(.30+phase*.21),size*(.08+phase*.08),0,0,Math.PI*2);ctx.stroke();ctx.globalAlpha=1;
    const beam=ctx.createLinearGradient(p.x,p.y-size*.74,p.x,p.y);beam.addColorStop(0,'#8ef0ff00');beam.addColorStop(1,'#8ef0ff53');
    ctx.fillStyle=beam;ctx.fillRect(p.x+Math.sin(now/680)*size*.15,p.y-size*.74,Math.max(1,size*.018),size*.68);
   }
   if(t.laneBoss)circle(ctx,p.x,p.y,size*.39,'#ff7d5449');
   if(t.laneMine)circle(ctx,p.x,p.y,size*.39,'#53f4e66d');
   sprite(t.art,p,size,r?.respawn>at?.30:1);
  }
  for(const [owner,n] of Object.entries(state().networks)){
   for(const post of Object.values(n.posts||{})){
    const p=screenPoint(post);if(p.x<0||p.y<0||p.x>view.width||p.y>view.height||m<.18)continue;
    circle(ctx,p.x,p.y,4,owner===own()?'#82ffcc':'#bf98ff');circle(ctx,p.x,p.y,8,owner===own()?'#82ffcc25':'#bf98ff25');
   }
   if(n.raid?.arrive>at){
    const targetPoint=target(n.raid.target),f=clamp((at-n.raid.start)/(n.raid.arrive-n.raid.start),0,1);
    if(targetPoint){const {from}=n.raid,p=screenPoint({x:from.x+(targetPoint.x-from.x)*f,y:from.y+(targetPoint.y-from.y)*f});circle(ctx,p.x,p.y,5,'#ff839c');}
   }
  }
  for(const r of laneRivals())if(r.hp){
   const p=screenPoint(r),size=Math.min(115,Math.max(59,170*m));circle(ctx,p.x,p.y,size*.40,'#ff6d4b66');sprite(0,p,size);
  }
  if(deployed()){
   const currentLane=laneOf(home()),sentinel=currentLane&&targets().find(t=>t.laneBoss===currentLane);
   const draft=sentinel&&draftFor(sentinel,at);
   for(const ally of draft?.points||[])if(covers(network(),ally)){
    const marker=screenPoint(ally);circle(ctx,marker.x,marker.y,14,'#6ef7fc51');sprite(0,marker,33,.72);
   }
   const p=screenPoint(home()),raid=state().laneRaid;
   if(laneOf(home()))circle(ctx,p.x,p.y,21,'#ff6d4b55');
   drawSiteMarker(hideout,p,'home',hqActive().color,now,false);
   const rival=raid&&state().laneRivals?.[raid.lane];
   if(rival&&raid.end>at){const from=screenPoint(rival),f=clamp((at-raid.start)/(raid.end-raid.start),0,1);
    path(ctx,[[from.x,from.y],[p.x,p.y]],'#f3845a7a',false,1.4);circle(ctx,from.x+(p.x-from.x)*f,from.y+(p.y-from.y)*f,5,'#ff725a');
   }
  }
  for(const march of save.marches.filter(m=>m.layer===layer)){
   const p=screenPoint(marchPosition(march,at));
   const skin=marchSkinFor(march);drawFlowingRoute(march,at,march.reinforce?escortRoute:activeRouteStyle('attack'),at>=march.depart,skin);
   drawMarchEffect(p,'#76ebff',skin,now,march,at);
  }
 }
 function status(){
  let rail=document.getElementById('allianceOperationRail');
  if(!rail){rail=document.createElement('div');rail.id='allianceOperationRail';rail.className='ac-operation-rail';document.getElementById('mapStatus').parentElement.appendChild(rail);}
  const jobs=[...allianceCommand.operationJobs(),...laneRaidJobs()],now=Date.now();
  const markup=jobs.map(j=>'<div><span>'+htmlText(j.name)+'</span><b>'+clockText(j.end-now)+'</b></div>').join('');
  if(rail.innerHTML!==markup)rail.innerHTML=markup;
  rail.hidden=!jobs.length;
  $('mapStatus').hidden=false;
  const n=network(),nexus=targets().at(-1),c=eventClock(nexus,Date.now());
  const exposure=laneOf(state().relocation?.position)&&state().relocation?.id===own()?' · Forward HQ '+(state().relocation.laneIntegrity??240)+'/240':'';
  const text=allianceCommand.placementHint()||info(view)+exposure+' · '+(n?.hq?'Districts '+n.hq.level+'/'+maxHQ+' · Beacons '+used(n)+'/'+capacity(n)+' · ':'')+(c.open?'Nexus contested · ':'Nexus in ')+clockText((c.open?c.end:c.next)-eventTime(Date.now()));
  if($('mapStatus').textContent!==text)$('mapStatus').textContent=text;
  $('mapAction').hidden=true;
  $('warzoneMenu').hidden=false;
 }
 function supportStructures(){return Object.entries(commands().guilds).flatMap(([owner,g])=>commands().supports(g).map(b=>Object.assign(b,{owner})));}
 function structures(){
  return Object.entries(state().networks).flatMap(([owner,n])=>all(n).map(b=>Object.assign(b,{owner})));
 }
 function beaconConnection(a,b,ink,now,seed,motion){
  const dx=b.x-a.x,dy=b.y-a.y,length=Math.hypot(dx,dy);
  if(length<3)return;
  const nx=-dy/length,ny=dx/length,segments=clamp(Math.ceil(length/11),8,36);
  const phase=motion?now/210:0,amplitude=clamp(length*.027,1.5,5.8);
  ctx.lineCap='round';ctx.lineJoin='round';
  ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);
  ctx.strokeStyle=ink+'33';ctx.lineWidth=6;ctx.stroke();
  ctx.beginPath();
  for(let i=0;i<=segments;i++){
   const u=i/segments,fade=Math.sin(Math.PI*u);
   const twist=Math.sin(u*15-phase+seed)*.8+Math.sin(i*3.7+Math.floor(phase)+seed)*.42;
   const offset=amplitude*twist*fade;
   const x=a.x+dx*u+nx*offset,y=a.y+dy*u+ny*offset;
   if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
  }
  ctx.strokeStyle=ink+'93';ctx.lineWidth=2;ctx.stroke();
  ctx.strokeStyle='#dcfaff';ctx.lineWidth=.75;ctx.stroke();

 }
 function drawTerritory(now){
  const m=mapScale(),motion=!reducedEffects.matches;
  const visible=(p,pad)=>p.x+pad>=0&&p.y+pad>=0&&p.x-pad<=view.width&&p.y-pad<=view.height;
  ctx.save();
  for(const [id,n] of Object.entries(state().networks)){
   const connected=connectivity(n),ink=id===own()?'#67ddff':'#bf7eff',sources=cache.get(n).sources;
   for(const b of connected){
    const source=sources.get(b);
    if(!source)continue;
    const a=screenPoint(source),p=screenPoint(b),margin=8;
    if(Math.max(a.x,p.x)<-margin||Math.max(a.y,p.y)<-margin||Math.min(a.x,p.x)>view.width+margin||Math.min(a.y,p.y)>view.height+margin)continue;
    beaconConnection(a,p,ink,now,b.id,motion);
   }
   for(const b of connected){
    const p=screenPoint(b),r=radius(b)*m;
    if(!visible(p,r+6))continue;
    ctx.beginPath();ctx.arc(p.x,p.y,r,0,Math.PI*2);ctx.strokeStyle=id===own()?'#80e7a6be':ink+'85';ctx.lineWidth=1;ctx.stroke();
   }
   for(const b of all(n)){
    if(b.dismantled)continue;
    const p=screenPoint(b),size=Math.max(30,(b.kind==='hq'?145:86)*m);
    if(!visible(p,size))continue;
    if(b.siege)circle(ctx,p.x,p.y,Math.max(14,60*m),'#fbc07d60');
    sprite(b.kind==='hq'?0:1,p,size,b.buildEnd?.55:b.hp?1:.25);
   }
  }
  if(preview){
   const p=screenPoint(preview.point);
   ctx.beginPath();ctx.arc(p.x,p.y,(preview.kind==='hq'?440:350)*m,0,Math.PI*2);
   ctx.strokeStyle=preview.valid?'#58edb3':'#ff6976';ctx.lineWidth=1.5;ctx.stroke();
  }
  ctx.restore();
 }
 const images={};
 function sprite(key,p,size,alpha=1){
  if(!images[key]){images[key]=new Image();images[key].src='assets/alliance-world/'+key+'.webp';}
  if(images[key].naturalWidth){ctx.globalAlpha=alpha;ctx.drawImage(images[key],p.x-size/2,p.y-size*.72,size,size);ctx.globalAlpha=1;}
  else circle(ctx,p.x,p.y,size*.20,'#75cde5');
 }
 function tap(point){
  const p=mapPoint(point);
  if(allianceCommand.hasPlacement()){allianceCommand.confirmPlacement(p);return;}
  const rival=laneRivals().find(b=>b.hp&&distance(screenPoint(b),point)<31);
  if(rival){intel(structureTarget(rival));return;}
  const support=supportStructures().find(b=>distance(screenPoint(b),point)<25);
  if(support){showStructure(support);return;}
  const building=structures().filter(b=>!b.dismantled&&distance(screenPoint(b),point)<25).sort((a,b)=>distance(a,p)-distance(b,p))[0];
  const found=targets().filter(t=>distance(screenPoint(t),point)<(t.laneBoss||t.laneMine?31:25)).sort((a,b)=>distance(a,p)-distance(b,p))[0];
  if(!building&&found){selected=found;intel(found);return;}
  if(!building&&!found&&deployed()&&distance(screenPoint(home()),point)<24){openMainTab('hideout');return;}
  if(building){showStructure(building);return;}
  show(p);
 }
 return {dailyLaneStatus,openDailyLane,dailyLanes,dailyRiftGate,stageRiftAllies,launchDailyRift,riftProfile,launchRiftMining,deliverRiftMining,laneOf,laneCombatIssue,tickLaneRaid,relocationIssue,maxHQ,hqCost,cornerPoint,districtOpen,required,layer,name,state,home,draw,status,tap,show,localDev,district,protectedAt,middle,distance,network,connectivity,construct,beaconPlanner,inspectNetwork,showStructure,frontierIssue,infrastructureHit,abandon,beginPlacement,cancelPlacement:()=>{chosenConstruction=null;},buildOverview,buildingJobs,networkBuildings,storeLegacy,supportPlacementIssue,coversPoint:(p,id)=>covers(network(id),p),relocate,deployed,gate,target,supportTarget,prepareBeaconRally,launchBeaconRally,rallyDispatchIssue,beaconRallyPanel,cancelBeaconRally,repulse,recall,defence,bonuses,collectReward,startMarch,returnRally,processArrivals,targets,eventClock,intel,completeConstruction,issue,capacity,used,repair,tick};
})();
