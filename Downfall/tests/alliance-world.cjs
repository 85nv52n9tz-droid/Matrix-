const { chromium }=require('playwright');
const assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});try{
const p=await b.newPage({viewport:{width:390,height:844}}),errors=[];p.on('pageerror',e=>errors.push(e.message));
await p.goto(process.env.VICE_TEST_URL || 'http://127.0.0.1:8767/');await p.evaluate(()=>{save.classId='breaker';$('onboard').hidden=true;for(const id of ['world','nav','topHud'])$(id).inert=false;document.querySelectorAll('dialog[open]').forEach(d=>d.close());});
await p.locator('#allianceMap').click({timeout:4000});
assert.equal(await p.evaluate(()=>mapLayer),'warzone');
await p.evaluate(()=>{view.z=.4;view.x=4000;changeMapLayer('city');changeMapLayer('warzone');});
assert.equal(await p.evaluate(()=>view.z),.4);
await p.evaluate(()=>{
 save.parts=1000;save.data=1000;save.cells=1000;openMainTab('alliance');
 $('ac-name').value='Phase Test';$('ac-tag').value='PHS';allianceCommand.action({ac:'create'});
 const {guilds,id}=allianceCommand.worldAccess(),g=guilds[id],w=allianceWorld,n=w.network(),now=Date.now();
 const check=(c,m)=>{if(!c)throw Error(m);};
 {
 const stops=[{x:100,y:200,length:0},{x:600,y:200,length:500},{x:600,y:650,length:950}];
 const first={id:'first',start:now,arrive:now+1000,depart:now+2000,end:now+3000,stops,length:950};
 const second={...first,id:'second',start:now+17};
 const curve=marchCurve(first);
 check(curve===marchCurve(first)&&curve.points.length>stops.length,'march geometry is sampled and cached');
 check(curve.points.some(p=>Math.abs(p.x-600)>1&&Math.abs(p.y-200)>1),'road corner is rounded');
 check(JSON.stringify(curve.points)!==JSON.stringify(marchCurve(second).points),'simultaneous marches can separate on shared roads');
 check(marchPosition(first,now).x===100&&marchPosition(first,now+1000).y===650&&marchPosition(first,now+3000).x===100,'outbound, holding and returning paths preserve their endpoints');
 check(marchPosition(first,now+500).x===marchCurvePoint(first,.5).x,'vehicle follows the same curve as its trail');
 }
 {
  const first=districtLayout(0,'city'),east=districtLayout(1,'city'),south=districtLayout(worldCols,'city');
  check(first.lanes[0].at(-1)[1]===east.lanes[2].at(-1)[1],'east and west roads meet at the same border crossing');
  check(first.lanes[1].at(-1)[0]===south.lanes[3].at(-1)[0],'north and south roads meet at the same border crossing');
  check(first.lanes.every(road=>road[0]===first.anchor&&road.length>5),'varied district curves connect to the junction');
  const destination={x:W+220,y:190};
  const road=streetRoute(destination,{x:150,y:140},'city',{ignoreLocks:true});
  check(road.some(p=>p.x===W)&&road.at(-1).x===destination.x&&road.at(-1).y===destination.y,'march road crosses the district boundary and reaches the exact destination');
 }
 g.funds=5000;g.materials=5000;
 const point={x:5.23*W,y:1.5*H};
 check(w.issue('hq',w.middle()).includes('reserved'),'protected placement');
 check(!w.construct('hq',point,now),'outer HQ');
 check(w.connectivity(n).length===0,'pending HQ does not connect');
 check(w.issue('beacon',{x:point.x,y:point.y+300}).includes('Complete'),'pre-HQ beacon rejected');
 w.completeConstruction(n.hq.buildEnd);
 check(w.connectivity(n).length===1,'HQ completed');
 const relay={x:point.x,y:point.y+300};
 check(!w.construct('beacon',relay,now),'connected beacon');
 check(w.issue('beacon',{x:point.x,y:point.y-300}).includes('queue'),'single queue');
 w.completeConstruction(n.beacons[0].buildEnd);
 check(!w.construct('beacon',{x:point.x,y:point.y+610},now),'beacon chain');
 w.completeConstruction(n.beacons[1].buildEnd);
 check(w.connectivity(n).length===3,'three connected nodes');
 Object.assign(view,{x:point.x,y:point.y+300,z:.52});
 ctx.save();ctx.strokeStyle='#67ddff85';const alliedOutline=ctx.strokeStyle;ctx.restore();
 const trace=(frame)=>{
  const tracks={boundary:[],link:[]},original={lineTo:ctx.lineTo,arc:ctx.arc,beginPath:ctx.beginPath,stroke:ctx.stroke};
  let points=[],arcs=[];
  ctx.beginPath=function(){points=[];arcs=[];return original.beginPath.call(this);};
  ctx.lineTo=function(x,y){points.push([x,y]);return original.lineTo.call(this,x,y);};
  ctx.arc=function(x,y,r,start,end,...rest){arcs.push([start,end]);return original.arc.call(this,x,y,r,start,end,...rest);};
  ctx.stroke=function(){
   if(this.strokeStyle===alliedOutline)tracks.boundary.push(arcs);
   if(this.strokeStyle==='#dcfaff')tracks.link.push(points);
   return original.stroke.call(this);
  };
  try{w.draw(frame,now);return tracks;}
  finally{Object.assign(ctx,original);}
 };
 const fxA=trace(1000),fxB=trace(1500);
 check(fxA.boundary.length===3&&fxA.link.length===2,'HQ and both live beacons have territory circles and electrical connections');
 check(fxA.boundary.every(ring=>ring.length===1&&ring[0][0]===0&&ring[0][1]===Math.PI*2),'territory outlines are simple circles');
 check(JSON.stringify(fxA.boundary)===JSON.stringify(fxB.boundary)&&JSON.stringify(fxA.link)!==JSON.stringify(fxB.link),'circles stay still and electrical links animate');
 Object.defineProperty(reducedEffects,'matches',{value:true,configurable:true});
 try{check(JSON.stringify(trace(1000))===JSON.stringify(trace(1500)),'reduced-motion rings and links stay static');}
 finally{delete reducedEffects.matches;}

 check(w.issue('beacon',{x:point.x+1300,y:point.y}).includes('Connect'),'disconnected beacon rejected');
 n.beacons[0].hp=0;w.repair(n.beacons[0]);n.beacons[0].hp=0;
 check(w.connectivity(n).length===1,'downstream disconnected');
 const inactive=trace(1000);check(inactive.boundary.length===1&&!inactive.link.length,'disconnected beacons lose the active ring and link effects');
 check(!w.deployed(),'no automatic member HQ');
 check(w.relocate(w.middle()).includes('connected territory'),'cannot relocate to nexus');
 check(!w.relocate({x:point.x+125,y:point.y+93}),'relocate inside coverage');
 check(w.deployed(),'member HQ deployed');
 const sites=w.targets(),central=sites.filter(t=>w.protectedAt(t));
 check(central.length===5&&central.every(t=>t.worldKind==='stronghold'||t.worldKind==='nexus'),'protected districts');
 const enemy=sites.find(t=>t.worldKind==='pve');
 check(!w.gate(enemy),'PvE unlocked after deployment');
 openMainTab('map');changeMapLayer('warzone');openLocation(enemy);
 check($('brief').open&&battleNode===enemy,'PvE uses shared battle UI');
 (save.targetScans??={})[nodeScanKey(enemy)]={};
 briefHero='sable';briefFormation='';changeReadyVirusTier(bots[0],1,6);
 roster={flood:6,ghost:0,proxy:0};
 const before=save.bots.flood;
 check(dispatchAttack(enemy),'shared march dispatched');
 const m=save.marches.at(-1);
 check(m.stops[0].x===point.x+125&&save.bots.flood===before-6,'march origin and shared inventory');
 const at=m.start+1000;
 check(w.recall(m.id,at)&&m.recalled&&m.depart===at,'recall schedules a return');

 changeMapLayer('city');
 resolveQueues(m.end);
 check(!save.marches.includes(m)&&mapLayer==='city','march resolves after map switch');
 const nexus=central.find(t=>t.worldKind==='nexus');
 const saturday=Date.UTC(2026,0,3,18);
 check(w.eventClock(nexus,saturday-1).open===false&&w.eventClock(nexus,saturday).open&&w.eventClock(nexus,saturday+4*3600000).open===false,'weekly schedule boundaries');
 const strong=central.find(t=>t.worldKind==='stronghold');
 const strongStart=Date.UTC(2026,0,1);
 check(w.eventClock(strong,strongStart).open&&!w.eventClock(strong,strongStart+3*3600000).open,'stronghold shield schedule');
 changeMapLayer('warzone');
 const initialBeacons=n.beacons.slice();
 n.beacons=Array.from({length:4},(_,i)=>({id:200+i,kind:'beacon',x:point.x-250,y:point.y,hp:240,level:1,buildEnd:now+60000}));
 check(w.issue('beacon',{x:point.x+280,y:point.y}).includes('capacity'),'pending beacons count against capacity');
 n.beacons=initialBeacons;

 const facility=sites.find(t=>t.metric==='build');
 n.hq.x=facility.x+250;n.hq.y=facility.y;n.hq.hp=400;w.repair(n.hq);
 const beforeBonus=w.bonuses('build');
 const holding={id:facility.id,start:saturday,arrive:saturday+1000,end:saturday+10000,layer:'warzone',worldAlliance:id,power:400,win:true};
 save.marches.push(holding);w.processArrivals(holding.arrive);
 check(w.bonuses('build')>beforeBonus,'connected facility changes a real modifier');
 save.marches=save.marches.filter(m=>m!==holding);
 // Connected fixture reaches the Nexus edge to isolate occupation timing.
 n.hq.x=nexus.x+W/2+270;n.hq.y=nexus.y;n.hq.hp=400;w.repair(n.hq);
 const victory={id:nexus.id,start:saturday,arrive:saturday+1000,end:saturday+10000,layer:'warzone',worldAlliance:id,
  worldCycle:saturday,power:500,bots:{flood:6},tierSent:[{id:'flood',tier:1,count:6}],worldProtection:2};
 save.marches.push(victory);w.processArrivals(victory.arrive);
 check(w.state().sites[nexus.id].occupier===id,'Nexus occupied');
 w.processArrivals(victory.arrive+60*60000);
 check(w.state().sites[nexus.id].owner===id,'Nexus ownership after continuous occupation');
 const credits=save.allianceCommand.credits;
 w.collectReward(saturday);const claimed=save.allianceCommand.credits;w.collectReward(saturday);
 check(claimed>credits&&save.allianceCommand.credits===claimed,'Nexus reward idempotence');
 save.marches=save.marches.filter(m=>m!==victory);
 const rivalId='network-0',rival=w.network(rivalId);
 const overlapHQ={id:9001,kind:'hq',level:1,x:2000,y:3500,hp:480,buildEnd:0,owner:id};
 const friendlyBeacon={id:9002,kind:'beacon',level:1,x:2300,y:3500,hp:240,buildEnd:0,owner:id};
 const rivalHQ={id:9003,kind:'hq',level:1,x:3130,y:3500,hp:480,buildEnd:0,owner:rivalId};
 const rivalBeacon={id:9004,kind:'beacon',level:1,x:2800,y:3500,hp:240,buildEnd:0,owner:rivalId};
 n.hq=overlapHQ;n.beacons=[friendlyBeacon];rival.hq=rivalHQ;rival.beacons=[rivalBeacon];
 overlapHQ.hp=400;w.repair(overlapHQ);
 const contested={x:2510,y:3620};
 check(!w.issue('beacon',contested),'new beacon can overlap rival territory while avoiding its footprint');
 check(w.issue('beacon',{x:2780,y:3500})!=='' ,'rival footprint remains protected');
 const targetBeacon=w.target('aw-front-network-'+rivalBeacon.id);
 g.xp=2000;
 w.state().relocation={id,position:{x:2120,y:3600},until:0};
 const access=allianceCommand.worldAccess();
 access.agents['sim-3']??={id:'sim-3',name:'Test ally',units:5};
 g.members['sim-3']={rank:1,contribution:0};
 const rallyNow=Date.now();
 check(!w.prepareBeaconRally(targetBeacon,rallyNow),'beacon rally can form at an overlapping beacon');
 w.state().beaconRally.ready=rallyNow-1;
 const countBefore=access.agents['sim-3'].units;
 w.launchBeaconRally();
 if($('brief').open)$('brief').close();
 const makeRally=at=>({id:targetBeacon.id,layer:'warzone',power:250,start:at-10000,arrive:at,depart:at+7000,end:at+17000,
  bots:{flood:6},tierSent:[{id:'flood',tier:1,count:6}],worldProtection:4});
 const first=makeRally(rallyNow+1000);
 w.startMarch(first,targetBeacon);save.marches.push(first);w.processArrivals(first.arrive);
 check(first.worldRally.length>0&&access.agents['sim-3'].units<countBefore,'real ally units join the march');
 check(first.frontierOccupation&&rivalBeacon.siege.until===first.arrive+600000,'successful rally occupies for exactly ten minutes');
 check(!w.connectivity(rival).includes(rivalBeacon),'occupied beacon stops providing coverage');
 check(!w.repulse(rivalBeacon,1,first.arrive+1000)&&w.repulse(rivalBeacon,10000,first.arrive+2000),'defenders can dislodge the occupation');
 check(!rivalBeacon.siege&&rivalBeacon.hp>0&&first.depart===first.arrive+2000,'counterattack restores beacon while survivors leave');
 w.returnRally(first);save.marches=save.marches.filter(m=>m!==first);
 const second={...makeRally(rallyNow+6000),worldAlliance:id,beaconRally:true,worldRally:[{id:'sim-3',units:2}]};
 save.marches.push(second);w.processArrivals(second.arrive);
 w.processArrivals(second.arrive+600001);
 check(!rivalBeacon.siege&&rivalBeacon.hp===0&&second.depart===second.arrive+600000,'unbroken ten-minute occupation destroys beacon and sends squad home');
 save.marches=save.marches.filter(m=>m!==second);
 rivalBeacon.hp=140;w.repair(rivalBeacon,rivalId,'sim-0');
 w.state().relocation=null;
 const homeHP=overlapHQ.hp;
 check(w.frontierIssue(rivalId,overlapHQ).includes('overlap')===false,'overlapping connected beacons authorize a relevant structure attack');
 check(w.infrastructureHit(rivalId,overlapHQ,160,now)&&overlapHQ.hp<homeHP,'valid rival attack damages alliance HQ');
 check(w.infrastructureHit(id,rivalBeacon,800,now)&&(rivalBeacon.hp===0||w.infrastructureHit(id,rivalBeacon,800,now))&&rivalBeacon.hp===0,'rival beacon can be destroyed');
 const safeHP=overlapHQ.hp;
 check(!w.infrastructureHit(rivalId,overlapHQ,1000,now)&&overlapHQ.hp===safeHP,'destroying the attacking beacon blocks attacks beyond overlap');
 const count=w.used(n);check(!w.abandon(friendlyBeacon.id,false)&&w.abandon(friendlyBeacon.id,true)&&w.used(n)===count-1,'confirmed dismantle frees a beacon slot');
 check(sites.filter(t=>t.worldKind==='facility').length===20&&sites.filter(t=>t.worldKind==='pve').length===24,'expanded map contains additional facilities and patrols');
 persist();

});
await p.reload();
assert.equal(await p.evaluate(()=>Boolean(allianceWorld.network()?.hq)),true);
await p.evaluate(()=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());openMainTab('alliance');});
await p.locator('.ac-district [data-ac-value=territory]').click();
assert.equal(await p.locator('.aw-directory-head h2').textContent(),'Territory Command');
await p.locator('.aw-directory [data-ac=beacon-menu]').click();
const before=await p.evaluate(()=>allianceWorld.used(allianceWorld.network()));
await p.locator('[data-plan-point]').first().click();
await p.locator('[data-plan-build]').click();
assert.equal(await p.evaluate(()=>allianceWorld.used(allianceWorld.network())),before+1);
assert.equal(await p.evaluate(()=>mapLayer),'city');

assert.deepEqual(errors,[]);
console.log('Map switching, HQ, beacon connectivity, relocation, shared PvE dispatch, facility bonuses, Nexus occupation, reward idempotence, contested beacon raids, dismantling, and reload passed');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
