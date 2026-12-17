/* VICE Alliance Command. The campaign stores one local world per player. */
const allianceCommand = (() => {
 const version='2.2.3', playerId='operator', hour=3600000, day=24*hour;
 const ranks=['Recruit','Runner','Specialist','Executor','Director'];
 const defaults={invite:3,review:3,manage:4,announce:3,research:3,build:3,war:3};
 const colours=['#67e8f9','#b9a1ff','#8ef4b3','#ffd187'];
 const buildings={
  nexus:['Command Nexus',1,330,120,40,3,420,0],beacon:['Signal Beacon',2,260,85,24,2,245,1],
  vault:['Data Vault',3,160,105,28,4,0,2],grid:['Defence Grid',4,185,130,34,4,0,3],
  lab:['Research Station',5,160,150,44,5,0,4],repair:['Repair Station',6,140,150,50,5,0,5],
  extractor:['Extraction Facility',7,160,165,54,6,0,6],relay:['Network Relay',8,165,190,64,7,310,7]
 };
 const buildingPurpose={
  nexus:'Anchors your Alliance World territory. Other structures must connect to this network to work.',
  beacon:'Extends territory into new ground so you can place other structures farther from the Nexus. It grants no direct resource or combat boost.',
  vault:'Adds 3.5% to HQ resource production.',
  grid:'Adds 10% virus defence and strengthens alliance structures against raids.',
  lab:'Reduces personal research time by 4.5% and alliance research time by 14%.',
  repair:'Reduces virus development time by 4% and enables recovery of alliance combat casualties.',
  extractor:'Adds 6% to mining yield.',
  relay:'Extends coverage and adds 4.5% to march speed.'
 };
 const trees={
  Development:[['crew','Construction crews',1,'build',.025],['compiler','Distributed compilers',3,'research',.025],['incubation','Incubation network',5,'training',.025]],
  Economy:[['yield','Resource routing',1,'production',.02],['drills','Deep extractors',3,'mining',.03],['salvage','Salvage diagnostics',5,'loot',.025]],
  Warfare:[['strike','Coordinated strikes',2,'attack',.025],['guard','Counter-intrusion',4,'guard',.04],['recovery','Recovery protocol',6,'training',.035]],
  Territory:[['range','Beacon range',2,'range',.045],['march','Route optimization',4,'speed',.028],['fortify','Nexus hardening',6,'structure',.08]],
  'Alliance Growth':[['bunks','Member quarters',1,'capacity',1],['help','Service dispatch',3,'help',.015],['credit','Credit clearing',5,'credit',.12]]
 };
 const technology=Object.values(trees).flat();
 const events={
  rogue:['Rogue AI',1,'day','rogue',45,8],convoy:['Data Convoy',1,'day','convoy',45,9],
  breach:['Network Breach',2,'week','breach',140,10],extraction:['Operation Extraction',2,'week','gather',165,6],
  dominion:['Sector Dominion',4,'month','territory',220,11],
  daily:['Daily alliance missions',1,'day','activity',35,0],weekly:['Weekly alliance missions',1,'week','activity',155,1],
  uplink:['Signal Survey',1,'day','activity',65,7],cache:['Supply Chain',1,'week','gather',125,2],watch:['Port Watch',2,'week','combat',120,3]
 };
 const stock=[['parts','Alloy stack',1,30,[280,0,0],3],['data','Compiler cache',2,40,[0,300,0],3],
  ['cells','Cell shipment',3,55,[0,0,35],2],['kit','Operations pack',6,100,[430,340,35],1]];
 const missions=[
  ['provision','Provision the network','Donate resources to the treasury',1,1,30,12],
  ['scan','Survey the port','Finish 3 scans',1,3,35,12],
  ['gather','Supply run','Finish 2 gathering marches',1,2,45,18],
  ['construction','Build the network','Queue 1 HQ building upgrade',1,1,35,14],
  ['training','Develop payloads','Finish developing 5 viruses',1,5,40,16],
  ['assault','Clear a route','Finish 2 attacks',1,2,55,20],
  ['research','Share the findings','Queue 1 personal research upgrade',1,1,40,16],
  ['facility','Secure the port','Collect from 1 facility',1,1,45,18]
 ];
 const pages=[['home','Overview',1,0],['help','Help All',1,5],['members','Members',1,1],['research','Research',1,4],
  ['territory','Territory',1,7],['missions','Missions',1,9],['events','Events',1,8],['shop','Shop',1,2],['gifts','Gifts',1,6],['war','War',2,3],['rankings','Rankings',1,11],['chat','Activity Log',1,9]];
 let treeNode='crew',page='home',placement='',lastPaint=0;
 const hex=s=>htmlText(String(s??''));
 const data=(id,label,value='',type='text')=>'<label>'+label+'<input id="ac-'+id+'" type="'+type+'" value="'+hex(value)+'"></label>';
 const input=id=>$('ac-'+id)?.value?.trim()||'';
 const button=(action,label,value='',disabled=false)=>'<button data-ac="'+action+'" data-ac-value="'+hex(value)+'" '+(disabled?'disabled':'')+'>'+label+'</button>';
 const art=i=>'<img class="ac-art" src="assets/alliance-command/'+i+'.webp" alt="">';
 const epoch=(period,at=Date.now())=>period==='day'?Math.floor(at/day):period==='week'?Math.floor((at+3*day)/(7*day)):new Date(at).toISOString().slice(0,7);
 function ends(period,at){
  if(period==='day')return (epoch('day',at)+1)*day;
  if(period==='week')return (epoch('week',at)+1)*7*day-3*day;
  const date=new Date(at);return Date.UTC(date.getUTCFullYear(),date.getUTCMonth()+1,1);
 }
 function state(){
  return save.allianceCommand??={version:1,id:null,guilds:{},applications:{},credits:0,shop:{},seq:0,last:Date.now(),legacy:save.alliance};
 }
 function guild(){const s=state();return s.guilds[s.id]||null;}
 function member(g,who=playerId){return g?.members[who];}
 const has=(g,permission,who=playerId)=>Boolean(member(g,who)?.rank>=g?.permissions[permission]);
 const threshold=l=>Math.floor(135*l**1.52);
 function rankOf(g){let n=1,remaining=g.xp;while(n<30&&remaining>=threshold(n)){remaining-=threshold(n++);}return {n,remaining};}
 const researched=(g,metric)=>technology.reduce((value,[id,,,key,amount])=>value+(key===metric?(g.tech[id]||0)*amount:0),0);
 function capacity(g){return 5+Math.floor(rankOf(g).n/2)+researched(g,'capacity');}
 function connectivity(g){
  const id=Object.keys(state().guilds).find(key=>state().guilds[key]===g);
  return new Set(g.structures.filter(b=>b.layer==='warzone'&&!b.stored&&b.ready&&b.hp>0&&allianceWorld.coversPoint(b,id)).map(b=>b.id));
 }
 function migrateTerritory(now){
  const s=state();if(s.worldOnlyTerritory)return;
  s.worldOnlyTerritory=true;
  let moved=0;
  for(const [id,g] of Object.entries(s.guilds)){
   for(const b of [...g.structures]){
    if(b.layer==='warzone')continue;
    if(id===s.id)for(const stage of stages().filter(x=>x.building===b.id)){
     if(stage.status==='engaged')stage.recall=true;
     else if(stage.status!=='returning')recallStage(stage.id,now);
    }
    const remaining=b.ready?0:Math.max(0,b.end-now);
    if(b.type==='nexus'||b.type==='beacon'){
     if(id===s.id)returnUnits(b);
     for(const [agentId,count] of Object.entries(g.npcDefenders||{}))if(s.agents?.[agentId])s.agents[agentId].units+=count;
     g.npcDefenders={};
     allianceWorld.storeLegacy(id,b,remaining);
     g.structures=g.structures.filter(x=>x!==b);
     delete g.help['structure:'+b.id];
    }else{
     b.stored=true;b.remaining=remaining;delete b.x;delete b.y;
     delete g.help['structure:'+b.id];
    }
    if(id===s.id)moved++;
   }
  }
  if(moved)notify('Alliance buildings ready to redeploy','Open Alliance → Territory to place your recovered structures in Alliance World. Construction resumes when a structure is placed.');
 }
 const online=(g,type)=>g.structures.some(b=>b.type===type&&connectivity(g).has(b.id));
 function bonus(metric){
  const g=guild();if(!member(g))return 0;
  return allianceWorld.bonuses(metric)+researched(g,metric)+(metric==='production'&&online(g,'vault')?.035:0)
   +(metric==='mining'&&online(g,'extractor')?.06:0)+(metric==='research'&&online(g,'lab')?.045:0)
   +(metric==='training'&&online(g,'repair')?.04:0)+(metric==='guard'&&online(g,'grid')?.10:0)
   +(metric==='speed'&&online(g,'relay')?.045:0);
 }
 function makeGuild(name,tag,actor,at,open=false){
  return {name,tag,colour:colours[state().seq%colours.length],members:{[actor]:{rank:5,last:at,points:0}},
   permissions:{...defaults},xp:0,funds:0,materials:0,tech:{},priority:'crew',research:null,structures:[],
   open,minHq:1,minPower:0,announcement:'',chat:[],requests:{},invitations:{},help:{},gifts:[],periods:{},reports:[],rally:null,nextRaid:at+hour};
 }
 function npc(i){
  const s=state();s.agents??={};
  const id='sim-'+i;
  return s.agents[id]??={id,name:peers[i].name,hq:1+i%5,resources:[300+i%4*60,200+i%3*50,24],units:3+i%5,
   interval:(5+i%7*2)*60000,next:s.last+((i%7)+1)*60000,xp:0};
 }
 const actorName=id=>id===playerId?save.name:state().agents?.[id]?.name||id;
 function initialize(){
  const s=state();
  if(!s.initialized){
   s.initialized=true;
   s.legacy=save.alliance;
   save.alliance=null;save.application=null;
   const old=save.territory;
   for(const squad of [old?.field?.squad,...(old?.garrisons||[]).map(row=>row.squad),...(old?.traffic||[]).map(row=>row.join?.squad)]){
    for(const [id,count] of Object.entries(squad||{})){
     const virus=bots.find(v=>v.id===id);
     if(virus&&Number.isInteger(count)&&count>0)changeReadyVirusTier(virus,1,count);
    }
   }
   if(old){old.field=null;old.garrisons=[];old.traffic=[];}
   if(mapLayer==='alliance')mapLayer='city';
   ['Jade Mesh','Null Syndicate','Copper Signal'].forEach((name,i)=>{
    const agent=npc(i);s.guilds['network-'+i]=makeGuild(name,['JDE','NUL','CPR'][i],agent.id,s.last,i!==2);
   });
  }
 }
 function notify(title,message){incoming(title,message,null,'Alliance');}
 function join(id,who=playerId,at=Date.now()){
  const s=state(),g=s.guilds[id];
  if(!g||Object.values(s.guilds).some(candidate=>member(candidate,who))||Object.keys(g.members).length>=capacity(g))return false;
  const a=who===playerId?{hq:level('core'),power:playerScore()}:{hq:s.agents[who].hq,power:s.agents[who].units*24+s.agents[who].hq*100};
  if(a.hq<g.minHq||a.power<g.minPower)return false;
  g.members[who]={rank:1,last:at,points:0};
  delete g.requests[who];delete g.invitations[who];
  if(who===playerId){s.id=id;notify('Alliance joined',g.name);}
  return true;
 }
 function gain(g,actor,amount,kind,at=Date.now()){
  if(!member(g,actor)||!Number.isFinite(amount)||amount<=0)return;
  const m=member(g,actor),previous=rankOf(g).n;
  m.last=Math.max(m.last,at);m.points+=amount;g.xp+=amount;
  for(const [id,[,unlock,period,metric]] of Object.entries(events)){
   if(rankOf(g).n<unlock||metric!=='activity'&&metric!==kind)continue;
   const key=id+':'+epoch(period,at);
   const run=g.periods[key]??={total:0,by:{},claimed:{},milestone:false,goal:eventGoal(g,id)};
   run.total+=amount;run.by[actor]=(run.by[actor]||0)+amount;
   const goal=run.goal??eventGoal(g,id);
   if(!run.milestone&&run.total>=goal){run.milestone=true;gift(g,events[id][0],Math.ceil(goal*.15),at);if(g===guild())notify('Alliance milestone',events[id][0]+' milestone reached.');}
  }
  if(rankOf(g).n>previous){gift(g,'Alliance level '+rankOf(g).n,25,at);if(g===guild())notify('Alliance level up',g.name+' reached level '+rankOf(g).n+'.');}
 }
 function gift(g,name,value,at){
  g.gifts.push({id:++state().seq,name,value,end:at+7*day,claimed:{}});
  g.gifts=g.gifts.filter(x=>x.end>at).slice(-40);
 }
 const actionXp={construction:[18,'activity'],research:[14,'activity'],training:[2,'activity'],gather:[12,'gather'],assault:[16,'combat'],boss:[24,'combat'],facility:[12,'territory'],recon:[3,'activity'],scan:[2,'activity']};
 function activity(id,count,at){
  const g=guild(),rule=actionXp[id];if(!g||!rule||!member(g))return;
  countMission(g,id,count,at);
  const m=member(g),key=epoch('day',at);
  if(m.activityDay!==key){m.activityDay=key;m.activity={};}
  const earned=Math.min(Math.max(0,90-(m.activity[id]||0)),rule[0]*count);
  m.activity[id]=(m.activity[id]||0)+earned;
  if(earned>0){gain(g,playerId,earned,rule[1],at);state().credits+=Math.ceil(earned/4);}
 }
 function missionDay(g,at){
  const today=epoch('day',at);
  if(!g.missionDay||today>g.missionDay.day)g.missionDay={day:today,counts:{},claimed:{}};
  return today===g.missionDay.day?g.missionDay:null;
 }
 function countMission(g,id,count,at){
  const mission=missions.find(m=>m[0]===id),daily=mission&&missionDay(g,at);
  if(daily)daily.counts[id]=Math.min(mission[4],(daily.counts[id]||0)+count);
 }
 function claimMission(g,id,at){
  const mission=missions.find(m=>m[0]===id),daily=mission&&missionDay(g,at);
  if(!daily||daily.claimed[id]||daily.counts[id]<mission[4]||!daily.counts[id]||rankOf(g).n<mission[3])return;
  daily.claimed[id]=true;g.funds+=mission[5];g.materials+=mission[6];state().credits+=12;
  gain(g,playerId,12,'activity',at);notice('Alliance mission supplies added to the treasury.');
 }
 const donationCost=[80,55,5];
 function donate(g,who,at){
  const m=member(g,who);if(!m||m.donated===epoch('day',at))return false;
  if(who===playerId){if(!canPay(donationCost))return false;spend(donationCost);state().credits+=Math.round(18*(1+researched(g,'credit')));}
  else{
   const account=state().agents[who];if(donationCost.some((n,i)=>account.resources[i]<n))return false;
   account.resources=account.resources.map((n,i)=>n-donationCost[i]);
  }
  if(who===playerId)countMission(g,'provision',1,at);
  m.donated=epoch('day',at);g.funds+=65;g.materials+=19;gain(g,who,28,'activity',at);
  return true;
 }
 function startResearch(g,id,who,at){
  const t=technology.find(row=>row[0]===id),current=g.tech[id]||0;
  const tree=Object.values(trees).find(items=>items.includes(t)),previous=tree?.[tree.indexOf(t)-1];
  const cost=85+current*75+(t?.[2]||0)*16,materials=18+current*15;
  if(!t||!has(g,'research',who)||g.research||current>=5||rankOf(g).n<t[2]||previous&&!g.tech[previous[0]]||g.funds<cost||g.materials<materials)return false;
  g.funds-=cost;g.materials-=materials;g.priority=id;
  g.research={id,rank:current+1,start:at,end:at+(12+current*10+t[2]*3)*60000*(online(g,'lab')?.86:1)};
  return true;
 }
 function personalJobs(){
  return [...constructionProjects().map(({job})=>['build',job,'Construction']),...researchProjects().map(({job})=>['research',job,'Research']),
   ...trainingJobs().filter(job=>!job.ready).map(job=>['training',job,'Virus development']),
   ...(state().recovery||[]).map(job=>['recovery',job,'Unit recovery'])];
 }
 const jobKey=(kind,job)=>kind+':'+job.id+':'+job.start;
 function requestHelp(g,key){
  const found=personalJobs().find(([kind,job])=>job.end>Date.now()&&jobKey(kind,job)===key);
  if(!found||g.help[key])return false;
  g.help[key]={owner:playerId,key,label:found[2],expires:found[1].end,helpers:{},count:0};
  notify('Alliance help requested',found[2]+' is waiting for assistance.');
  return true;
 }
 function help(g,request,who,at){
  if(!member(g,who)||request.owner===who||request.helpers[who]||request.count>=5||request.expires<=at)return false;
  const helper=member(g,who),key=epoch('day',at);
  if(helper.helpDay!==key){helper.helpDay=key;helper.helps=0;}
  if(helper.helps>=20)return false;
  const job=request.owner===playerId?personalJobs().find(([kind,job])=>jobKey(kind,job)===request.key)?.[1]:
   request.owner==='structure'?g.structures.find(b=>b.id===request.target&&!b.ready):state().agents[request.owner]?.job;
  if(!job||job.end<=at)return false;
  request.helpers[who]=true;request.count++;helper.helps++;
  job.end-=Math.min(job.end-at,Math.max(10000,Math.round((job.end-at)*(.03+researched(g,'help')))));
  request.expires=job.end;
  if(who===playerId)state().credits+=4;
  gain(g,who,3,'activity',at);return true;
 }
 const storedSupport=(g,type)=>g?.structures.find(b=>b.stored&&b.type===type);
 function placementIssue(g,type,p,who=playerId){
  if(mapLayer!=='warzone')return 'Alliance construction is available only in Alliance World.';
  if(!g||!buildings[type]||['nexus','beacon'].includes(type)||!has(g,'build',who))return 'Choose an eligible support building in Alliance Territory.';
  if(rankOf(g).n<buildings[type][1]&&!storedSupport(g,type))return 'Requires alliance level '+buildings[type][1]+'.';
  if(!storedSupport(g,type)&&(g.funds<buildings[type][3]||g.materials<buildings[type][4]))return 'Requires '+buildings[type][3]+' Funds and '+buildings[type][4]+' Network Materials.';
  if(g.structures.some(b=>!b.stored&&b.type===type&&b.hp>0))return 'Only one active or under-construction building of each support type is allowed.';
  if(g.structures.filter(b=>!b.stored&&b.hp>0).length>=6)return 'All six support building slots are in use.';
  return allianceWorld.supportPlacementIssue(p);
 }
 function place(g,type,p,who,at){
  if(placementIssue(g,type,p,who))return false;
  const [label,,hp,funds,materials,minutes]=buildings[type],stored=storedSupport(g,type);
  if(!stored){g.funds-=funds;g.materials-=materials;}
  const b=stored||{id:++state().seq,type,hp,ready:false,garrison:[],builder:who};
  const remaining=stored?b.remaining:minutes*60000;
  Object.assign(b,{x:p.x,y:p.y,layer:'warzone',stored:false,end:at+remaining,ready:remaining===0});
  delete b.remaining;
  if(!stored)g.structures.push(b);
  if(!b.ready)g.help['structure:'+b.id]={owner:'structure',target:b.id,key:'structure:'+b.id,label,expires:b.end,helpers:{},count:0};
  return true;
 }
 function reinforce(g,b,take){
  if(!member(g)||!b?.ready||b.hp<=0||!connectivity(g).has(b.id)||b.garrison.length)return false;
  const chosen=bots.find(v=>take===v.id),stock=chosen&&readyVirusTiers(chosen);
  if(!chosen||!stock.some(Boolean))return false;
  const tier=stock.findLastIndex(Boolean)+1,count=Math.min(squadLimit(),stock[tier-1],6);
  changeReadyVirusTier(chosen,tier,-count);b.garrison=[{id:chosen.id,tier,count}];
  return true;
 }
 function returnUnits(b,loss=0,at=Date.now()){
  for(const row of b.garrison){
   const killed=Math.min(loss,row.count);loss-=killed;
   const virus=bots.find(v=>v.id===row.id);
   if(virus&&row.count>killed)changeReadyVirusTier(virus,row.tier,row.count-killed);
   const g=guild();
   if(virus&&killed&&g&&online(g,'repair')){
    (state().recovery??=[]).push({id:'unit-'+(++state().seq),virus:row.id,tier:row.tier,count:killed,start:at,
     end:at+Math.max(60000,virusTrainingDuration(virus,killed,row.tier)*.5)});
   }
  }
  b.garrison=[];
 }
 function report(g,message,at){
  g.reports.unshift({message,at});g.reports.length=Math.min(20,g.reports.length);
  if(g===guild())notify('Alliance operations',message);
 }
 function eventGoal(g,id){return Math.round(events[id][4]*(1+(rankOf(g).n-1)*.065));}
 function runFor(g,id,at){return g.periods[id+':'+epoch(events[id][2],at)];}
 const operationLimit=3;
 const personalEventGoal=(id,max)=>Math.ceil(max*(id==='breach'?.055:id==='rogue'||id==='convoy'?.08:.18));
 function operationAttempts(g,id,actor,at){
  const hit=member(g,actor)?.operationWindows?.[id];
  return hit?.window===epoch(events[id][2],at)?hit.count:0;
 }
 function recordOperationAttempt(g,id,actor,at){
  const m=member(g,actor),window=epoch(events[id][2],at),count=operationAttempts(g,id,actor,at);
  (m.operationWindows??={})[id]={window,count:count+1};
 }
 function breachReady(){
  const network=allianceWorld.network();
  return Boolean(network?.hq&&allianceWorld.connectivity(network).includes(network.hq));
 }
 function rallySquad(){
  const virus=bots.filter(v=>readyVirusTiers(v).some(Boolean)).at(-1);
  if(!virus)return null;
  const tier=readyVirusTiers(virus).findLastIndex(Boolean)+1,count=Math.min(squadLimit(),readyVirusTiers(virus)[tier-1]);
  return count?{virus,tier,count}:null;
 }
 function operationIssue(g,id,at,checkSquad=true){
  const e=events[id];
  if(!has(g,'war'))return 'An officer with War permission must deploy the squad.';
  if(rankOf(g).n<e[1])return 'Requires Alliance level '+e[1]+'.';
  if(g.rally)return 'An alliance squad is already deployed.';
  if(id==='breach'&&!breachReady())return 'Finish building your Alliance HQ on the Alliance Map first.';
  if(runFor(g,id,at)?.milestone)return 'The alliance already defeated this target.';
  if(operationAttempts(g,id,playerId,at)>=operationLimit)return 'You used all three deployments for this '+(id==='breach'?'week.':'day.');
  if(g.funds<40)return 'Requires 40 Alliance Funds.';
  if(checkSquad&&!rallySquad())return 'Train and collect ready viruses first.';
  return '';
 }
 function operationStrike(g,id,at,squads,defence){
  const key=id+':'+epoch(events[id][2],at);
  const run=g.periods[key]??={total:0,by:{},claimed:{},milestone:false,goal:eventGoal(g,id)};
  const max=run.goal??eventGoal(g,id);
  const power=squads.reduce((n,x)=>n+x.power,0);
  if(!power||run.milestone)return 0;
  run.startedAt??=at;
  const ratio=power/Math.max(1,defence),weekly=id==='breach';
  const fraction=Math.min(weekly?.072:.15,(weekly?.005:.025)+ratio*(weekly?.05:.08));
  const damage=Math.max(0,Math.min(max-run.total,Math.max(1,Math.round(max*fraction))));
  let left=damage;
  for(let i=0;i<squads.length;i++){
   const row=squads[i],credit=i===squads.length-1?left:Math.min(left,Math.floor(damage*row.power/power));
   left-=credit;
   run.by[row.id]=(run.by[row.id]||0)+credit;
  }
  run.total+=damage;
  if(run.total>=max){
   run.milestone=true;
   gift(g,events[id][0]+' completion cache',Math.ceil(max*.15),at);
   if(g===guild())notify(events[id][0]+' defeated','Your alliance cleared the operation. Members who contributed enough damage can claim its rewards in Rally Hangar.');
  }
  return damage;
 }
 function simulatedOperation(g,agent,at){
  if(agent.units<3||g.rally||(agent.nextOperation||0)>at)return;
  const available=['rogue','convoy','breach'].filter(id=>{
   const run=runFor(g,id,at);
   return run?.startedAt&&run.startedAt<=at&&!run.milestone&&operationAttempts(g,id,agent.id,at)<operationLimit&&
    (id!=='breach'||breachReady());
  });
  if(!available.length)return;
  const id=available[(Math.floor(at/3600000)+agent.id.length)%available.length];
  const power=Math.min(8,agent.units)*bots[0].power+agent.hq*3;
  const defence=(id==='breach'?265:135)+rankOf(g).n*5;
  const damage=operationStrike(g,id,at,[{id:agent.id,power}],defence);
  if(damage){
   recordOperationAttempt(g,id,agent.id,at);agent.nextOperation=at+90*60000;
   report(g,actorName(agent.id)+' dealt '+damage+' damage to '+events[id][0]+'.',at);
  }
 }
 function startRally(g,at,event=null){
  const config=event&&events[event],convoy=event==='convoy',breach=event==='breach';
  if(config?operationIssue(g,event,at):!has(g,'war')||rankOf(g).n<2||g.rally||g.funds<40)return false;
  const chosen=rallySquad();if(!chosen)return false;
  const {virus,tier,count}=chosen;
  const target=(convoy?nodes.find(n=>n.stock&&!locked(n)):nodes.find(n=>n.cityBoss&&!locked(n)))||
   nodes.find(n=>n.defense&&!n.facility&&!n.stock&&!locked(n));
  if(!target){if(config)notice('No unlocked target is available for this operation.');return false;}
  const home=breach?allianceWorld.network().hq:realmHome('city');
  const end=at+Math.max(90000,marchTravelTime(Math.hypot(target.x-home.x,target.y-home.y))*2);
  if(config&&end>=ends(config[2],at)){
   notice('The squad needs more time than remains before reset. Try again after reset.');return false;
  }
  g.funds-=40;changeReadyVirusTier(virus,tier,-count);
  if(config)recordOperationAttempt(g,event,playerId,at);
  g.rally={id:target.id,targetName:breach?'Alliance HQ perimeter':target.name,event,end,
   garrison:[{id:virus.id,tier,count}],helpers:{},attack:count*virusFieldStat(virus,breach?'guard':'power',tier)*assaultFactor(),
   defence:(breach?1.70:1)*Math.max(40,siteDefense(target)||0)*(1.25+rankOf(g).n*.05)};
  notice('Alliance squad deployed to '+g.rally.targetName+'. Track it in Rally Hangar.');
  return true;
 }
 function completeRally(g,at){
  const job=g.rally,win=job.attack+Object.values(job.helpers).reduce((sum,row)=>sum+row.power,0)>=job.defence;
  for(const [id,row] of Object.entries(job.helpers)){const agent=state().agents[id];if(agent)agent.units+=Math.max(0,row.units-(win?0:1));}
  returnUnits(job,win?0:Math.ceil(job.garrison[0].count*(job.event==='breach'?.33:.25)),at);g.rally=null;
  if(job.event){
   const squads=[...Object.entries(job.helpers).map(([id,row])=>({id,power:row.power})),{id:playerId,power:job.attack}];
   const damage=operationStrike(g,job.event,at,squads,job.defence),run=runFor(g,job.event,at);
   if(win)gain(g,playerId,12,'combat',at);
   const left=Math.max(0,(run?.goal??eventGoal(g,job.event))-(run?.total||0));
   report(g,events[job.event][0]+' · '+damage+' damage dealt · '+left+' health remaining. '+(win?'Squad returned.':'The target fought back; some viruses were lost.'),at);
   return;
  }
  if(win){
   gain(g,playerId,50,'combat',at);
   for(const id of Object.keys(job.helpers))gain(g,id,10,'combat',at);
   gift(g,'Cooperative rally cache',40,at);state().credits+=24;
  }
  report(g,'Rally · '+rallyTarget(job)+' · '+(win?'Victory. Earned 24 Credits and an alliance gift.':'Defeat. The squad has returned.'),at);
 }
 function simulate(g,agent,at){
  const m=member(g,agent.id);
  if(agent.job&&agent.job.end<=at){
   const job=agent.job;agent.job=null;
   if(job.type==='train'){agent.units++;gain(g,agent.id,3,'activity',job.end);}
   if(job.type==='gather'){
    agent.resources=agent.resources.map((n,i)=>Math.min(1800,n+job.haul[i]));
    agent.xp+=job.haul[0];gain(g,agent.id,10,'gather',job.end);
    if(agent.xp>=160*agent.hq&&agent.hq<20){const cost=[120+agent.hq*25,80+agent.hq*18,8+agent.hq];if(cost.every((n,i)=>agent.resources[i]>=n)){
     agent.resources=agent.resources.map((n,i)=>n-cost[i]);agent.hq++;gain(g,agent.id,12,'activity',job.end);
    }}
   }
  }
  if(g.rally&&!g.rally.helpers[agent.id]&&agent.units>=3&&g.rally.end>at){
   agent.units-=2;g.rally.helpers[agent.id]={units:2,power:2*bots[0].power};
  }
  simulatedOperation(g,agent,at);
  donate(g,agent.id,at);
  Object.values(g.help).some(request=>help(g,request,agent.id,at));
  if(!g.research&&startResearch(g,g.priority,agent.id,at))return;
  if(agent.job)return;
  if(agent.units<5&&agent.resources[0]>=40&&agent.resources[1]>=20){
   agent.resources[0]-=40;agent.resources[1]-=20;agent.job={type:'train',end:at+120000};
   const key='agent:'+agent.id+':'+at;
   g.help[key]={key,owner:agent.id,label:actorName(agent.id)+' virus development',expires:agent.job.end,helpers:{},count:0};
   return;
  }
  const site=nodes.find(n=>n.stock&&layerOf(n)==='city'&&n.core<=agent.hq);
  if(site&&agent.units>0){
   const quantity=Math.min(20+agent.hq*9,Math.max(0,site.stock[0]||0));
   agent.job={type:'gather',end:at+Math.max(5*60000,marchTravelTime(500)*2),haul:[quantity,Math.floor(quantity*.64),Math.max(1,Math.floor(quantity/18))]};
  }
  m.last=at;
 }
 function grantPreviewTreasury(){
  const s=state(),g=guild();
  if(!gameKey.startsWith('vice-blackout-vault-private-preview-')||s.previewTreasuryGranted||
    !g||!s.id.startsWith('alliance-')||member(g)?.rank!==5)return false;
  s.previewTreasuryGranted=true;
  s.credits+=10000;g.funds+=10000;g.materials+=10000;
  persist();
  return true;
 }
 function tick(now){
  initialize();
  if(grantPreviewTreasury())notify('Alliance preview grant','Added 10,000 Alliance Credits, 10,000 Funds and 10,000 Network Materials.');
  migrateTerritory(now);
  const s=state();
  if(advanceStages(now)){persist();if(screen==='marches')render();}
  if(now-s.last<15000)return;
  const from=Math.max(s.last,now-12*hour);s.last=now;
  const recovery=s.recovery||[];
  for(const job of recovery.filter(job=>job.end<=now)){
   const virus=bots.find(v=>v.id===job.virus);
   if(virus){changeReadyVirusTier(virus,job.tier,job.count);notify('Unit recovery complete',virus.name+' · '+job.count+' returned to ready stock.');}
  }
  s.recovery=recovery.filter(job=>job.end>now);
  const g=guild();
  if(g){
   for(let i=3;i<17;i++){
    const agent=npc(i);
    if(agent.next>now||agent.cooldown>now)continue;
    const at=Math.max(from,agent.next);
    agent.next=at+Math.min(agent.interval,(5+i%7*2)*60000);
    if(member(g,agent.id))simulate(g,agent,at);
    else if(!Object.values(s.guilds).some(other=>member(other,agent.id))&&Object.keys(g.members).length<capacity(g)){
     if(g.open||g.invitations[agent.id])join(s.id,agent.id,at);
     else if(!g.requests[agent.id]){g.requests[agent.id]=at;if(Object.keys(g.requests).length===1)notify('Alliance application',agent.name+' applied.');}
    }
   }
   for(const b of g.structures)if(!b.stored&&!b.ready&&b.end<=now){b.ready=true;gain(g,b.builder||playerId,24,'territory',b.end);report(g,buildings[b.type][0]+' online',b.end);}
   if(g.research?.end<=now){const job=g.research;g.tech[job.id]=job.rank;g.research=null;gain(g,playerId,30,'activity',job.end);notify('Alliance research complete',technology.find(t=>t[0]===job.id)[1]);}
   if(g.rally?.end<=now)completeRally(g,g.rally.end);
   const active=new Set(personalJobs().map(([kind,job])=>jobKey(kind,job)));
   for(const [key,request] of Object.entries(g.help))if(request.expires<now-day||request.owner===playerId&&!active.has(key))delete g.help[key];
   for(const key of Object.keys(g.periods))if(Object.keys(g.periods).length>60)delete g.periods[key];
  }
  for(const [id,stamp] of Object.entries(s.applications)){
   const target=s.guilds[id];
   if(!s.id&&target&&now-stamp>=2*60000&&join(id,playerId,now))delete s.applications[id];
  }
  persist();
  if(screen==='alliance'&&now-lastPaint>=15000&&!$('content').contains(document.activeElement))render();
 }
 function open(){initialize();page='home';}
 function back(){if(page==='home')return false;page='home';return true;}
 function action(d){
  if(!d.ac)return false;
  const s=state(),g=guild(),now=Date.now(),v=d.acValue,m=member(g);
  switch(d.ac){
   case 'page':if(pages.some(([id,,unlock])=>id===v&&g&&rankOf(g).n>=unlock))page=v;break;
   case 'search':break;
   case 'create':{
    const name=input('name').slice(0,30),tag=input('tag').toUpperCase();
    if(g||name.length<3||!/^[A-Z0-9]{2,5}$/.test(tag)||Object.values(s.guilds).some(a=>a.tag===tag||a.name.toLowerCase()===name.toLowerCase())||!canPay([180,100,12])){
     notice('Use a unique name and tag. Creation costs 180 Parts, 100 Data and 12 Cells.');break;
    }
    spend([180,100,12]);s.id='alliance-'+(++s.seq);
    const created=s.guilds[s.id]=makeGuild(name,tag,playerId,now);
    [created.funds,created.materials]=allianceWorld.hqCost();
    s.applications={};
    if(grantPreviewTreasury())notify('Alliance preview grant','Added 10,000 Alliance Credits, 10,000 Funds and 10,000 Network Materials.');
    break;
   }
   case 'apply':{
    const target=s.guilds[v];if(g||!target)break;
    if(level('core')<target.minHq||playerScore()<target.minPower||Object.keys(target.members).length>=capacity(target)){notice('Alliance entry requirements are unmet.');break;}
    if(target.open||target.invitations[playerId])join(v);else s.applications[v]??=now;
    break;
   }
   default:
    if(!m)break;
    switch(d.ac){
     case 'donate':if(!donate(g,playerId,now))notice('Daily donation used or resources insufficient.');break;
     case 'help':requestHelp(g,v);break;
     case 'help-all':{
      const count=eligibleHelp(g,now).filter(r=>help(g,r,playerId,now)).length;
      notice(count?'Helped on '+count+' alliance '+(count===1?'request.':'requests.'):'No eligible requests right now.');
      break;
     }
     case 'help-member':{
      const request=g.help[v];
      if(request&&!help(g,request,playerId,now))notice('This request is no longer available.');
      break;
     }
     case 'approve':if(has(g,'review')&&g.requests[v])join(s.id,v,now);break;
     case 'invite':if(has(g,'invite')&&s.agents[v])g.invitations[v]=now;break;
     case 'deny':if(has(g,'review'))delete g.requests[v];break;
     case 'promote':case 'demote':case 'remove':{
      const target=member(g,v);
      if(!has(g,'manage')||!target||target.rank>=m.rank)break;
      if(d.ac==='remove'){
       const agent=s.agents[v];if(agent){agent.units+=g.npcDefenders?.[v]||0;agent.cooldown=now+day;}
       if(g.npcDefenders)delete g.npcDefenders[v];
       delete g.members[v];
      }
      else if(d.ac==='promote'&&target.rank+1<m.rank)target.rank++;
      else if(d.ac==='demote'&&target.rank>1)target.rank--;
      break;
     }
     case 'transfer':if(m.rank===5&&member(g,v)&&v!==playerId){m.rank=4;g.members[v].rank=5;}break;
     case 'leave':
      if(reserved()||m.rank===5&&Object.keys(g.members).length>1){notice('Recall your units and transfer leadership before leaving.');break;}
      delete g.members[playerId];if(!Object.keys(g.members).length)delete s.guilds[s.id];s.id=null;page='home';break;
     case 'settings':
      if(m.rank!==5)break;
      g.open=input('entry')==='open';g.minHq=Math.max(1,Math.min(20,Math.floor(Number(input('hq')))||1));
      g.minPower=Math.max(0,Math.min(1e9,Math.floor(Number(input('power')))||0));
      Object.keys(defaults).forEach(key=>{g.permissions[key]=Math.max(1,Math.min(5,Math.floor(Number(input(key)))||defaults[key]));});break;
     case 'announce':if(has(g,'announce')){g.announcement=input('announcement').slice(0,220);notify('Alliance announcement',g.announcement);}break;
     case 'chat':{
      const message=input('message').slice(0,220);
      if(message){g.chat.push({actor:playerId,message,at:now});g.chat=g.chat.slice(-60);}break;
     }
     case 'mission':claimMission(g,v,now);break;
     case 'research-node':if(technology.some(row=>row[0]===v))treeNode=v;break;
     case 'priority':if(has(g,'research')&&technology.some(row=>row[0]===v))g.priority=v;break;
     case 'research':if(!startResearch(g,v,playerId,now))notice('Research requirements are unmet.');break;
     case 'hq-tab':if(['brief','network','support'].includes(v)){territoryTab=v;territoryPick='';}break;
     case 'beacon-menu':allianceWorld.beaconPlanner();break;
     case 'world-structure':allianceWorld.inspectNetwork(v);break;
     case 'support-manage':{const b=g.structures.find(x=>String(x.id)===v&&!x.stored);if(b)allianceWorld.showStructure(Object.assign(b,{owner:s.id}));break;}
     case 'place':if(has(g,'build')&&buildings[v]){switchScreen('map');changeMapLayer('warzone');if(v==='nexus'||v==='beacon')allianceWorld.beginPlacement(v==='nexus'?'hq':'beacon');else{allianceWorld.cancelPlacement();placement=v;}}break;
     case 'inspect':{
      const b=g.structures.find(x=>String(x.id)===v);if(b&&!b.stored){switchScreen('map');changeMapLayer('warzone');inspect(b);}break;
     }
     case 'focus':case 'repair':case 'garrison':case 'recall':{
      const b=g.structures.find(x=>String(x.id)===v);if(!b)break;
      if(d.ac==='focus'&&!b.stored){switchScreen('map');changeMapLayer('warzone');follow=false;view.x=b.x;view.y=b.y;}
      if(d.ac==='repair')repairSupport(b);
      if(d.ac==='garrison'){const virus=bots.find(a=>readyVirusTiers(a).some(Boolean));if(virus)reinforce(g,b,virus.id);}
      if(d.ac==='recall')returnUnits(b);
      break;
     }
     case 'beacon-launch':allianceWorld.launchBeaconRally();break;
     case 'beacon-cancel':allianceWorld.cancelBeaconRally();break;
     case 'rally':{
      const event=['rogue','convoy','breach'].includes(v)?v:null;
      const reason=event?operationIssue(g,event,now):'';
      if(reason){notice(reason);break;}
      if(!startRally(g,now,event)&&!event)notice('No eligible target or available deployment window.');
      break;
     }
     case 'buy':{
      const item=stock.find(x=>x[0]===v);if(!item)break;
      const [,label,l,cost,goods,limit]=item,key=epoch('day',now)+':'+v;
      if(rankOf(g).n<l||s.credits<cost||(s.shop[key]||0)>=limit)break;
      s.credits-=cost;s.shop[key]=(s.shop[key]||0)+1;give(goods);notice(label+' delivered.');break;
     }
     case 'gift':claimGifts(g,now,v);break;
     case 'gift-all':{
      const result=claimGifts(g,now);
      notice(result.count?'Claimed '+result.count+' gifts · '+result.value+' Alliance Credits.':'No unclaimed gifts.');
      break;
     }
     case 'open-rift-lane':allianceWorld.openDailyLane(v);break;
     case 'event':{
      const event=events[v],run=event&&runFor(g,v,now);
      if(run?.milestone&&!run.claimed[playerId]&&run.by[playerId]>=personalEventGoal(v,run.goal??eventGoal(g,v))){
       run.claimed[playerId]=true;s.credits+=Math.ceil((run.goal??eventGoal(g,v))*.50);
       give([event[4]*5,event[4]*3,Math.ceil(event[4]/5)]);
      }break;
     }
    }
  }
  return true;
 }
 function eligibleHelp(g,now){
  return Object.values(g.help).filter(r=>r.owner!==playerId&&r.expires>now&&!r.helpers[playerId]&&r.count<5);
 }
 function claimGifts(g,at,only=null){
  const ready=g.gifts.filter(x=>x.end>at&&!x.claimed[playerId]&&(only===null||String(x.id)===only));
  const value=ready.reduce((n,x)=>n+x.value,0);
  for(const item of ready){item.claimed[playerId]=true;globalThis.ViceMosaicEvent?.record('alliance',1,at,'command:'+state().id+':'+item.id);}
  state().credits+=value;
  return {count:ready.length,value};
 }
 const timer=(at,now)=>Math.max(0,Math.ceil((at-now)/60000))+'m';
 const countdown=(end,now)=>'<time data-clock="'+end+'">'+clockText(end-now)+'</time>';
 const rallyTarget=job=>job.targetName||siteById(job.id)?.name||'Alliance target';
 const card=(title,body,image)=>'<article class="ac-card">'+(image===undefined?'':art(image))+'<h3>'+title+'</h3>'+body+'</article>';
 const line=value=>'<p>'+value+'</p>';
 function renderTechTree(g,levelInfo,researchStatus,summary){
  const entries=Object.entries(trees),branch=entries.find(([,items])=>items.some(row=>row[0]===treeNode))||entries[0];
  const [title,items]=branch;
  const colors=['#7aebff','#9af9ab','#ff9ba8','#ffd08a','#be9cff'];
  const color=colors[entries.indexOf(branch)],nodes=items.map(([id,label,unlock],i)=>{
   const rank=g.tech[id]||0,available=levelInfo.n>=unlock&&(!i||g.tech[items[i-1][0]]);
   return '<button class="research-node" data-ac="research-node" data-ac-value="'+id+'" aria-pressed="'+(id===treeNode)+'" data-state="'+(g.research?.id===id?'running':rank===5?'complete':available?'available':'locked')+'" style="--node-x:'+(i%2?65:35)+'%;--node-y:'+(30+i*25)+'%;--tree-ink:'+color+'"><span class="research-art">'+art([4,2,7][i])+'</span><span><strong>'+label+'</strong><small>Alliance '+unlock+' · Rank '+rank+'/5</small></span></button>';
  }).join('');
  const i=Math.max(0,items.findIndex(row=>row[0]===treeNode)),[id,label,unlock,metric,amount]=items[i];
  const rank=g.tech[id]||0,available=levelInfo.n>=unlock&&(!i||g.tech[items[i-1][0]]);
  const cost=85+rank*75+unlock*16,materials=18+rank*15;
  return '<section class="research-console ac-research">'+card('Alliance Research',summary+(researchStatus||line('Research queue open.'))+'<div class="ac-research-donate">'+button('donate','Donate','',!canPay(donationCost)||member(g).donated===epoch('day'))+'<small>80 Parts · 55 Data · 5 Cells</small></div>')+
   '<nav class="research-tabs" aria-label="Research branches">'+entries.map(([name,rows],index)=>'<button data-ac="research-node" data-ac-value="'+rows[0][0]+'" aria-pressed="'+(name===title)+'" style="--tree-ink:'+colors[index]+'">'+name+'</button>').join('')+'</nav>'+
   '<div class="research-world"><div class="research-network branch-network" style="--branch-height:365px"><svg class="research-wires" viewBox="0 0 1000 365" preserveAspectRatio="none" aria-hidden="true"><path d="M500 61 V82 H350 V130 H650 V205 H350 V290" stroke="'+color+'"/></svg>'+
   '<div class="research-root">'+art(4)+'<strong>Network Compiler</strong></div>'+nodes+'</div></div>'+
   card(label,line('Rank '+rank+'/5 · '+(metric==='capacity'?'+1 member per rank':'+'+Number((amount*100).toFixed(1))+'% '+metric+' per rank'))+
    (rank===5?line('Maximum rank'):available?line(cost+' Funds · '+materials+' Materials'):line('Requires alliance level '+unlock+(i?' and '+items[i-1][1]:'')))+
    (available&&has(g,'research')?button('priority',g.priority===id?'Prioritised':'Prioritise',id,g.priority===id)+button('research','Start research',id,Boolean(g.research)||rank>=5||g.funds<cost||g.materials<materials):''))+'</section>';
 }
 // Anchor the labels to the buildings in the district painting.
 const districtLandmarks=[
  ['chat','Activity Log',14,33,-12,15,43],
  ['members','Roster Hall',31,36,9,32,47],
  ['territory','Command HQ',50,19,0,50,31],
  ['research','Research Lab',65,35,10,69,44],
  ['help','Support Depot',87,41,12,86,50],
  ['events','Event Terminal',20,52,-13,20,55],
  ['shop','Exchange Vault',78,51,9,79,58],
  ['missions','Mission Board',15,71,11,18,65],
  ['gifts','Supply Docks',41,68,-11,42,73],
  ['war','Rally Hangar',68,70,10,66,64],
  ['rankings','Rankings',86,77,-11,86,70]
 ];
 function operationJobs(){
  const g=guild();if(!g)return [];
  return [...g.structures.filter(b=>!b.stored&&!b.ready).map(b=>({name:buildings[b.type][0]+' construction',end:b.end})),...allianceWorld.buildingJobs(),...(g.research?[{name:technology.find(t=>t[0]===g.research.id)?.[1]||'Alliance research',end:g.research.end}]:[]),...(g.rally?[{name:'Rally · '+rallyTarget(g.rally),end:g.rally.end}]:[])].filter(j=>j.end>Date.now()).sort((a,b)=>a.end-b.end);
 }
 function commandDistrict(g){
  const level=rankOf(g).n;
  return '<div class="ac-district" aria-label="Alliance Command district"><h2 class="ac-scene-title">'+hex(g.name)+'</h2><picture class="ac-district-picture"><source media="(max-width: 720px) and (orientation: portrait)" srcset="assets/alliance-command/command-district-portrait.webp"><img class="ac-district-art" src="assets/alliance-command/command-district.webp" alt=""></picture><div class="ac-district-effects" aria-hidden="true"><i class="ac-water-glints"></i><i class="ac-city-lights"></i><i class="ac-tower-light"></i></div>'+
   districtLandmarks.map(([id,label,x,y,angle,phoneX,phoneY])=>{
    const [,destination,unlock]=pages.find(row=>row[0]===id),locked=level<unlock;
    return '<button class="ac-landmark" data-ac="page" data-ac-value="'+id+'" aria-label="'+hex(label+' · '+destination+(locked?' · Alliance level '+unlock:''))+
     '" style="--land-x:'+x+'%;--land-y:'+y+'%;--land-angle:'+angle+'deg;--phone-x:'+phoneX+'%;--phone-y:'+phoneY+'%" '+(locked?'disabled':'')+'>'+
     '<span class="ac-landmark-label">'+label+(locked?' <small>Lv '+unlock+'</small>':'')+'</span>'+
     '</button>';
   }).join('')+'</div>';
 }
 function repairSupport(b){
  const g=guild(),max=buildings[b.type][2];
  if(!g||!has(g,'build')||!g.structures.includes(b)||b.stored||b.hp>=max||g.funds<30)return false;
  if(!b.hp&&g.structures.some(item=>item!==b&&!item.stored&&item.type===b.type&&item.hp>0))return false;
  g.funds-=30;b.hp=Math.min(max,b.hp+100);return true;
 }
 let territoryTab='brief',territoryPick='';
 function territoryHub(g,summary,levelInfo,operations){
  const native=allianceWorld.networkBuildings(),connected=connectivity(g);
  const tabs=[['brief','Overview'],['network','Network'],['support','Support']];
  const tabbar='<nav class="aw-hq-tabs" aria-label="Command HQ sections">'+tabs.map(([id,label])=>
   '<button data-ac="hq-tab" data-ac-value="'+id+'" aria-pressed="'+(territoryTab===id)+'">'+label+'</button>').join('')+'</nav>';
  const picker=(entries)=>{
   if(!entries.length)return '';
   const selected=entries.find(e=>e.key===territoryPick)||entries[0];
   return '<label>Structure<select id="aw-hq-structure">'+entries.map(e=>'<option value="'+e.key+'" '+(e===selected?'selected':'')+'>'+e.name+'</option>').join('')+'</select></label>'+
    '<article class="aw-hq-selected">'+selected.art+'<div><h3>'+selected.name+'</h3><p>'+selected.status+'</p>'+selected.action+'</div></article>';
  };
  let body='';
  if(territoryTab==='brief')body='<section class="ac-network-banner"><strong>NETWORK PROGRESS</strong><span>LEVEL '+levelInfo.n+' · '+
   (levelInfo.n===30?'MAXIMUM':levelInfo.remaining+' / '+threshold(levelInfo.n)+' XP')+'</span><progress value="'+(levelInfo.n===30?1:levelInfo.remaining)+'" max="'+(levelInfo.n===30?1:threshold(levelInfo.n))+'"></progress>'+
   summary+line(hex(g.announcement||'No announcement posted.'))+'</section>'+
   '<details class="aw-hq-operations" '+(operations?'open':'')+'><summary>Active operations</summary><div>'+(operations||line('No active operations.'))+'</div></details>';
  if(territoryTab==='network')body=picker(native.map(b=>({
   key:'network-'+b.id,name:b.kind==='hq'?'Alliance HQ':'Supply Beacon '+b.id,
   status:b.buildEnd?'Building · '+countdown(b.buildEnd,Date.now()):b.hp+' integrity · '+(allianceWorld.connectivity(allianceWorld.network()).includes(b)?'Online':'Offline'),
   art:'<img src="assets/alliance-world/'+(b.kind==='hq'?0:1)+'.webp" alt="">',action:button('world-structure','Manage',b.id)
  })))||line('Establish an Alliance HQ to start your network.');
  if(territoryTab==='support'){
   const existing=g.structures.map(b=>({key:'support-'+b.id,name:buildings[b.type][0],
    status:b.stored?'Recovered · Place again':!b.ready?'Building · '+countdown(b.end,Date.now()):connected.has(b.id)?'Online · '+b.hp+' integrity':b.hp?'Disconnected':'Destroyed',
    art:art(buildings[b.type][7]),action:b.stored?button('place','Redeploy',b.type,!has(g,'build')):button('support-manage','Manage',b.id)}));
   const available=Object.entries(buildings).filter(([id])=>id!=='nexus'&&id!=='beacon'&&!g.structures.some(b=>b.type===id&&b.hp>0)).map(([id,[label,unlock,,funds,materials,,,i]])=>({
    key:'build-'+id,name:label+' · Build',status:levelInfo.n<unlock?'Alliance level '+unlock:funds+' Funds · '+materials+' Materials',
    art:art(i),action:button('place','Place',id,!has(g,'build')||levelInfo.n<unlock)
   }));
   body=picker([...existing,...available]);
  }
  return '<section class="aw-directory aw-hq">'+tabbar+'<header class="aw-directory-head"><small>ALLIANCE WORLD</small><h2>Territory Command</h2>'+
   allianceWorld.buildOverview()+'<div class="aw-actions">'+button('beacon-menu','Plan a beacon','',!has(g,'build'))+
   (!native.some(b=>b.kind==='hq')?button('place','Establish HQ','nexus',!has(g,'build')):'')+'</div></header>'+body+'</section>';
 }
 function changeHubField(element){
  if(element.id!=='aw-hq-structure')return false;
  territoryPick=element.value;render();$('aw-hq-structure')?.focus();return true;
 }
 const panelLead=(title,note,icon,extra='')=>'<div class="ac-panel-lead'+(extra?' ac-panel-lead-actions':'')+'">'+art(icon)+'<div class="ac-panel-copy"><h2>'+title+'</h2><p>'+note+'</p></div>'+extra+'</div>';
 const progressBar=(value,max,label)=>'<progress class="ac-panel-progress" aria-label="'+label+'" value="'+Math.min(value,max)+'" max="'+max+'"></progress>';
 const panelCard=(title,tag,body,icon,ready=false)=>'<article class="ac-card ac-panel-card'+(ready?' ac-panel-ready':'')+'">'+art(icon)+
  '<div class="ac-panel-card-body"><div class="ac-panel-card-top"><h3>'+title+'</h3><span>'+tag+'</span></div>'+body+'</div></article>';
 function allianceLog(g){
  const combined=[...g.reports.map(x=>({title:x.message,at:x.at})),...(save.mail||[]).filter(x=>x.type==='Alliance'||x.type==='Alliance World').map(x=>({title:x.title,at:x.stamp}))];
  // The engine can record the same outcome in both Alliance Mail and the report list.
  const unique=combined.sort((a,b)=>b.at-a.at).filter((x,i,all)=>!all.slice(0,i).some(y=>y.title===x.title&&Math.abs(y.at-x.at)<60000)).slice(0,12);
  return panelLead('Activity Log','Recent alliance operations, milestones, and updates.',9)+
   (unique.length?'<ul class="ac-activity-feed">'+unique.map(x=>'<li><strong>'+hex(x.title)+'</strong><time datetime="'+new Date(x.at).toISOString()+'">'+new Date(x.at).toLocaleDateString('en-GB',{month:'short',day:'numeric'})+' · '+new Date(x.at).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'})+'</time></li>').join('')+'</ul>':card('Quiet for now',line('New alliance activity will appear here.'),9));
 }
 const rallyEventIds=new Set(['rogue','convoy','breach']);
 function eventCards(g,levelInfo,now,forRally){
  return Object.entries(events).filter(([id,e])=>e[1]<=levelInfo.n&&rallyEventIds.has(id)===forRally).map(([id,[label,,period,kind,,img]])=>{
    const run=runFor(g,id,now),goal=run?.goal??eventGoal(g,id),points=run?.by[playerId]||0;
    const required=personalEventGoal(id,goal),ready=Boolean(run?.milestone&&!run.claimed[playerId]&&points>=required);
    const remaining=Math.max(0,goal-(run?.total||0)),issue=forRally?operationIssue(g,id,now):'';
    const active=forRally&&g.rally?.event===id?g.rally:null;
    return panelCard(label,active?'DEPLOYED':run?.claimed[playerId]?'CLAIMED':ready?'READY':period==='day'?'DAILY':period==='week'?'WEEKLY':'MONTHLY',
     line(({rogue:'Chip away at the Rogue AI with your alliance.',convoy:'Wear down the forces ambushing the Data Convoy.',breach:'Push back a tougher weekly breach from your completed Alliance HQ.',
      gather:'Mine resources to advance the shared objective.',territory:'Build territory and capture facilities.',activity:'Contribute through campaign activity.'})[kind])+
     (forRally?line(remaining+' / '+goal+' health · Your damage '+points+' / '+required)+progressBar(remaining,goal,'Target health')+
       line(operationAttempts(g,id,playerId,now)+' / 3 deployments this '+(id==='breach'?'week':'day')+' · 40 Funds per deployment'):
       line('Alliance '+(run?.total||0)+' / '+goal+' · You '+points+' / '+required)+progressBar(run?.total||0,goal,'Alliance progress'))+
     line('Resets in '+countdown(ends(period,now),now))+
     (active?'<p class="ac-deployed-timer"><b>Squad resolves in '+countdown(active.end,now)+'</b><br>'+hex(rallyTarget(active))+' · '+Object.keys(active.helpers||{}).length+' simulated helpers joined</p>':
      forRally?button('rally','Deploy alliance squad',id,Boolean(issue))+(issue&&!run?.milestone?line(hex(issue)):''):'')+
     button('event',run?.claimed[playerId]?'Claimed':'Claim rewards',id,!ready),img,ready);
  }).join('');
 }
 function renderHub(){
  lastPaint=Date.now();
  const s=state(),g=guild(),now=lastPaint,levelInfo=g?rankOf(g):null;
  const header='<header class="ac-hero"><div><small>VICE · ALLIANCE '+version+'</small><h2>Alliance Command</h2><p>Build a cooperative network in your campaign.</p></div></header>';
  let body='';
  if(!g){
   const query=input('search').toLowerCase();
   body=card('Create an alliance',line('180 Parts · 100 Data · 12 Cells')+data('name','Alliance name')+data('tag','Tag (2–5 letters or digits)')+button('create','Create alliance'));
   body+=card('Find an alliance',data('search','Name or tag',query)+button('search','Search'));
   body+=Object.entries(s.guilds).filter(([,a])=>(a.name+' '+a.tag).toLowerCase().includes(query)).map(([id,a])=>card('['+hex(a.tag)+'] '+hex(a.name),line('HQ '+a.minHq+' · '+a.minPower+' power · '+Object.keys(a.members).length+'/'+capacity(a)+' members')+button('apply',s.applications[id]?'Application pending':a.open?'Join':'Apply',id,Boolean(s.applications[id])),1)).join('');
  }else{
   const summary=line(s.credits+' Credits · '+g.funds+' Funds · '+g.materials+' Network Materials');
   const researchName=g.research?technology.find(t=>t[0]===g.research.id)?.[1]||'Alliance research':'';
   const rallyStatus=g.rally?line('<b>'+hex(g.rally.event?events[g.rally.event][0]:'Rally')+'</b> · '+hex(rallyTarget(g.rally))+' · '+countdown(g.rally.end,now)):'';
   const buildingStatus=g.structures.filter(b=>!b.stored&&!b.ready).map(b=>line('<b>'+buildings[b.type][0]+'</b> · Building · '+countdown(b.end,now))).join('')+allianceWorld.buildingJobs().map(job=>line('<b>'+job.name+'</b> · '+countdown(job.end,now))).join('');
   const researchStatus=g.research?line('<b>'+hex(researchName)+'</b> · Rank '+g.research.rank+' · '+countdown(g.research.end,now)):'';
   if(page==='home')body=commandDistrict(g);
   if(page==='members'){
    body=card('Roster · '+Object.keys(g.members).length+'/'+capacity(g),Object.entries(g.members).sort((a,b)=>b[1].rank-a[1].rank).map(([id,m])=>
     '<div class="ac-row"><b>'+hex(actorName(id))+'</b>'+line('R'+m.rank+' '+ranks[m.rank-1]+' · '+m.points+' contribution'+(now-m.last>day*2?' · Inactive':' · Active'))+
     (id===playerId?'':button('promote','Promote',id)+button('demote','Demote',id)+button('remove','Remove',id)+(member(g).rank===5?button('transfer','Transfer leadership',id):''))+'</div>').join('')+button('leave','Leave alliance'));
    if(has(g,'review'))body+=card('Applications',Object.keys(g.requests).map(id=>line(hex(actorName(id)))+button('approve','Approve',id)+button('deny','Decline',id)).join('')||line('No pending applications.'));
    if(has(g,'invite'))body+=card('Invitations',Object.keys(s.agents||{}).filter(id=>!member(g,id)).map(id=>button('invite',hex(actorName(id)),id,Boolean(g.invitations[id]))).join(''));
    if(member(g).rank===5)body+=card('Entry and permissions',data('entry','Entry mode (open or approval)',g.open?'open':'approval')+data('hq','Minimum personal HQ',g.minHq,'number')+data('power','Minimum power',g.minPower,'number')+
     Object.entries(g.permissions).map(([key,r])=>data(key,'Minimum rank · '+key,r,'number')).join('')+button('settings','Save settings'));
    if(has(g,'announce'))body+=card('Announcement',data('announcement','Message',g.announcement)+button('announce','Post'));
   }
   if(page==='help'){
    const requests=eligibleHelp(g,now);
    const personal=personalJobs().filter(([,j])=>j.end>now);
    body=panelLead('Support Depot','Speed up a teammate’s job and earn 4 Alliance Credits for each help.',5,
     button('help-all',requests.length?'Help All ('+requests.length+')':'Help All','',!requests.length))+
     (requests.length?requests.map(r=>panelCard(hex(r.label),r.count+'/5 HELPED',
      line(hex(r.owner==='structure'?'Alliance construction':actorName(r.owner))+' · '+countdown(r.expires,now))+
      progressBar(r.count,5,'Assistance received')+button('help-member','Help',r.key),5)).join(''):
      card('Everyone is caught up',line('When a member asks for help, their job will appear here.'),5))+
     (personal.length?card('Request help with your own jobs',personal.map(([kind,j,label])=>button('help','Request '+label+' help',jobKey(kind,j),Boolean(g.help[jobKey(kind,j)]))).join('')):'');
   }
   if(page==='research')body=renderTechTree(g,levelInfo,researchStatus,summary);
   if(page==='territory')body=territoryHub(g,summary,levelInfo,buildingStatus+researchStatus+rallyStatus);
   if(page==='shop')body=card('Alliance credits',summary+line('Stock refreshes in '+timer(ends('day',now),now)))+stock.filter(([, ,l])=>levelInfo.n>=l).map(([id,label,,cost,items,max])=>{
    const remaining=max-(s.shop[epoch('day',now)+':'+id]||0);
    return card(label,line(items[0]+' Parts · '+items[1]+' Data · '+items[2]+' Cells · '+remaining+' left')+button('buy','Buy · '+cost+' Credits',id,!remaining||s.credits<cost),2);
   }).join('');
   if(page==='gifts'){
    const active=g.gifts.filter(x=>x.end>now),ready=active.filter(x=>!x.claimed[playerId]);
    const total=ready.reduce((v,x)=>v+x.value,0);
    body=panelLead('Supply Docks',ready.length?ready.length+' ready gifts · '+total+' Alliance Credits':'No unclaimed gifts. Rally wins and milestones earn more.',6,
     button('gift-all','Claim All','',!ready.length))+
     (active.slice().sort((a,b)=>Number(!!a.claimed[playerId])-Number(!!b.claimed[playerId])||b.end-a.end).map(x=>
      panelCard(hex(x.name),x.claimed[playerId]?'CLAIMED':'READY',line(x.value+' Alliance Credits')+
       button('gift',x.claimed[playerId]?'Claimed':'Claim gift',x.id,x.claimed[playerId]),2,!x.claimed[playerId])).join('')||card('No deliveries',line('New gifts will be delivered here.'),2));
   }
   if(page==='missions'){
    const daily=missionDay(g,now);
    body=panelLead('Mission Board','Daily missions reset in '+countdown(ends('day',now),now)+'.',9)+
     missions.map(([id,title,detail,rank,target,funds,materials])=>{
      const count=daily?.counts[id]||0,claimed=daily?.claimed[id];
      const ready=!claimed&&count>=target&&levelInfo.n>=rank;
      return panelCard(title,claimed?'CLAIMED':ready?'READY':levelInfo.n<rank?'ALLIANCE '+rank:count+' / '+target,
       line(detail)+progressBar(count,target,'Mission progress')+line(funds+' Funds · '+materials+' Materials · 12 Credits')+
       button('mission',claimed?'Claimed':'Claim mission',id,!ready),9,ready);
     }).join('');
   }
   if(page==='events')body=panelLead('Event Terminal','Track shared objectives and your personal contribution.',8)+eventCards(g,levelInfo,now,false);
   if(page==='war')body=panelLead('Rally Hangar','Stage a squad, check today’s Rift scores, or send a standard alliance rally.',3)+
    allianceWorld.dailyLaneStatus(now).map(r=>panelCard(r.lane+' Rift Sentinel',r.tag,line(r.detail)+button('open-rift-lane','View lane boss',r.lane),8,r.tag==='READY')).join('')+
    allianceWorld.beaconRallyPanel()+eventCards(g,levelInfo,now,true)+card('Standard alliance rally',((g.rally&&!g.rally.event?rallyStatus:'')||line('Spend 40 Funds and dispatch ready viruses. Reports appear in Activity Log.'))+
     button('rally','Launch standard rally','',Boolean(g.rally)||!has(g,'war'))+
     g.reports.slice(0,3).map(r=>line(hex(r.message))).join(''),3);
   if(page==='rankings')body=card('Member contributions',VicePodium.render(Object.entries(g.members).sort((a,b)=>b[1].points-a[1].points).map(([id,m],i)=>podiumOperator({name:actorName(id),you:id===playerId,identitySeed:id},{rank:i+1,score:num(m.points),detail:ranks[m.rank-1]})),{title:'Member contributions',metric:'Contribution'}),11);
   if(page==='chat')body=allianceLog(g);
  }
  return '<section class="ac'+(g&&page==='home'?' ac-overview':'')+'">'+(g?'':header)+(page!=='home'?button('page','‹ Overview','home'):'')+body+'</section>';
 }
 function previewHQKit(){
  if(!gameKey.startsWith('vice-blackout-vault-private-preview-'))return null;
  const {id}=state(),g=guild(),director=Boolean(g&&id&&!id.startsWith('network-')&&member(g)?.rank===5);
  const hq=director?allianceWorld.network(id)?.hq:null,current=hq?.level||1;
  const blocker=!director?'Create your own alliance first':!hq?'Place your Alliance HQ first':
   !hq.hp?'Repair your Alliance HQ first':hq.buildEnd?'Finish building your Alliance HQ first':
   hq.siege?'Wait for the siege to end':hq.upgradeEnd?'Finish your current upgrade first':'';
  const used=save.items?.alliancePreviewHqUsed||{};
  const levels=Array.from({length:allianceWorld.maxHQ-1},(_,i)=>i+2).filter(level=>!used[level]&&level>current);
  return {blocker,current,levels};
 }
 function usePreviewHQKit(next){
  const kit=previewHQKit(),g=guild();
  if(!kit||kit.blocker||next!==kit.current+1||!kit.levels.includes(next)||!allianceWorld.previewRaiseHQ(next))return false;
  for(let progress=rankOf(g);progress.n<next;progress=rankOf(g))g.xp+=threshold(progress.n)-progress.remaining;
  (save.items.alliancePreviewHqUsed??={})[next]=true;
  return true;
 }
 function canMaxTestAlliance(){
  const g=guild();
  return Boolean(save.items.allianceTestCache&&member(g)?.rank===5);
 }
 function maxTestAlliance(){
  if(!canMaxTestAlliance())return false;
  const g=guild();
  for(let level=rankOf(g).n,remaining=rankOf(g).remaining;level<30;level++,remaining=0){
   g.xp+=threshold(level)-remaining;
  }
  for(const [id] of technology)g.tech[id]=5;
  g.research=null;
  return true;
 }
 function useTestCache(){
  const g=guild();
  if(!save.items.allianceTestCache||!member(g))return false;
  state().credits+=1000;
  g.funds+=1000;
  g.materials+=1000;
  return true;
 }
 function stages(){return state().stages??=[];}
 function stageBuilding(stage){return guild()?.structures.find(b=>b.id===stage.building&&!b.stored);}
 function canStage(b){const g=guild();return Boolean(g&&member(g)&&b&&allianceWorld.deployed()&&connectivity(g).has(b.id));}
 function selectStage(id){return stages().find(x=>String(x.id)===id&&x.status==='ready'&&canStage(stageBuilding(x))&&x.garrison.length);}
 function sendStage(b,fields,now){
  if(!canStage(b)||stages().length>=3){notice('A connected building and an open staging slot are required.');return false;}
  if(!usableHero(fields.hero)){notice('Choose one available data unit.');return false;}
  const counts=bots.map(v=>Number(fields[v.id]||0));
  if(counts.some((n,i)=>!Number.isInteger(n)||n<0||n>(save.bots[bots[i].id]||0))||!counts.some(Boolean)||counts.reduce((a,b)=>a+b,0)>squadLimit()){
   notice('Choose ready viruses within your squad limit.');return false;
  }
  const garrison=virusTierSquad(Object.fromEntries(bots.map((v,i)=>[v.id,counts[i]])));
  for(const row of garrison)changeReadyVirusTier(bots.find(v=>v.id===row.id),row.tier,-row.count);
  const path=itinerary({x:b.x,y:b.y,layer:'warzone'});
  const end=now+heroTravel(fields.hero,marchTravelTime(path.length));
  stages().push({id:++state().seq,building:b.id,layer:'warzone',hero:fields.hero,garrison,status:'outbound',start:now,end,...path});
  notice('Forward squad dispatched to '+buildings[b.type][0]+'.');
  return true;
 }
 function recallStage(id,now=Date.now()){
  const stage=stages().find(x=>String(x.id)===String(id));
  if(!stage||stage.status==='returning')return false;
  if(stage.status==='engaged'){stage.recall=true;notice('Squad will return to HQ after its operation.');return true;}
  const point=stagePoint(stage,now)||stage.stops.at(-1);
  const path=itinerary(realmHome(stage.layer||'city'),point);
  Object.assign(stage,path,{status:'returning',start:now,end:now+heroTravel(stage.hero,marchTravelTime(path.length))});
  notice('Forward station cleared. Squad returning to HQ.');
  return true;
 }
 function stagePoint(stage,now){
  if(!stage.stops?.length||!['outbound','returning'].includes(stage.status))return null;
  const length=stage.length*clamp((now-stage.start)/Math.max(1,stage.end-stage.start),0,1);
  const i=stage.stops.findIndex(p=>p.length>=length);
  if(i<=0)return stage.stops[i===0?0:stage.stops.length-1];
  const a=stage.stops[i-1],b=stage.stops[i],t=(length-a.length)/Math.max(1,b.length-a.length);
  return {x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t};
 }
 function advanceStages(now){
  let changed=false;
  for(const stage of [...stages()]){
   if(stage.status==='engaged')continue;
   if(stage.status!=='returning'&&!canStage(stageBuilding(stage))){recallStage(stage.id,now);changed=true;continue;}
   if(stage.end>now||stage.status==='ready')continue;
   if(stage.status==='returning'){returnUnits(stage);state().stages=stages().filter(x=>x!==stage);}
   else{stage.status='ready';notice('Forward squad ready at '+buildings[stageBuilding(stage).type][0]+'.');}
   changed=true;
  }
  return changed;
 }
 function launchStage(stage){stage.garrison=[];stage.status='engaged';}
 function finishStage(march){
  const stage=stages().find(x=>x.id===march.forwardStage);
  if(!stage)return false;
  stage.garrison=march.tierSurvivors||[];
  if(!stage.garrison.length){state().stages=stages().filter(x=>x!==stage);return true;}
  stage.status='ready';
  if(stage.recall||!canStage(stageBuilding(stage)))recallStage(stage.id,march.end);
  return true;
 }
 function stageOptions(node){
  if(layerOf(node)!=='warzone')return '';
  const options=stages().filter(x=>selectStage(String(x.id))&&heroById(x.hero)?.type===(node.stock?'mining':'attack'));
  return options.length?'<section class="ac-card"><h3>Deploy forward squad</h3>'+options.map(x=>'<button data-forward-deploy="'+x.id+'">'+hex(heroById(x.hero).name)+' · '+buildings[stageBuilding(x).type][0]+'</button>').join('')+'</section>':'';
 }
 function stageRows(now=Date.now()){
  if(!guild())return '';
  return card('Forward squads · '+stages().length+'/3',stages().map(x=>{
   const b=stageBuilding(x),name=heroById(x.hero)?.name||'Data unit';
   const status={ready:'Ready to launch from this building',engaged:x.recall?'Recall queued':'On operation',outbound:'En route to station',returning:'Returning to HQ'}[x.status];
   return '<div class="ac-row"><b>'+hex(name)+' · '+(b?buildings[b.type][0]:'Former station')+'</b>'+
    line(status+(['outbound','returning'].includes(x.status)?' · '+countdown(x.end,now):''))+
    '<button data-forward-recall="'+x.id+'" '+(x.status==='returning'||x.recall?'disabled':'')+'>Recall</button></div>';
  }).join('')||line('Inspect a connected alliance building to stage a squad.'));
 }
 function reserved(virusId){
  const g=guild(),recovery=(state().recovery||[]).reduce((sum,job)=>sum+(!virusId||job.virus===virusId?job.count:0),0);
  const groups=[...stages(),...(g?[...g.structures,...(g.rally?[g.rally]:[])]:[])];
  return recovery+groups.reduce((sum,b)=>sum+(b.garrison||[]).reduce((n,row)=>n+(!virusId||row.id===virusId?row.count:0),0),0);
 }
 const buildingLore={
  nexus:'Port crews routed their first encrypted uplink through this tower. Every allied signal traces back here.',
  beacon:'A repeater buried in the street listens for the Nexus heartbeat. Once it locks on, crews can work farther out.',
  vault:'The treasury mirrors its ledgers across sealed storage banks beneath this block.',
  grid:'Sentinel nodes cross-check incoming signatures before an intrusion reaches the network.',
  lab:'Cipher teams share live experiments across a cluster of isolated test benches.',
  repair:'Recovery crews rebuild damaged payloads in shielded maintenance bays.',
  extractor:'Magnetic rigs sift usable materials from the port’s discarded hardware.',
  relay:'A directional uplink clears shorter routes between allied terminals.'
 };
 function inspect(b){
  const dialog=$('allianceSite');
  const online=canStage(b),label=buildings[b.type][0];
  dialog.innerHTML='<form method="dialog" class="split"><h2 id="allianceSiteTitle">'+label+'</h2><button aria-label="Close building">×</button></form>'+
   art(buildings[b.type][7])+line(buildingLore[b.type])+line(buildingPurpose[b.type])+
   line(!b.ready?'Under construction · '+countdown(b.end,Date.now()):online?'Connected · '+b.hp+' integrity':b.hp?'Disconnected':'Destroyed')+
   (online?'<form id="forwardStageForm"><h3>Forward staging · '+stages().length+'/3</h3>'+
   line('Send one data unit and ready viruses. After arrival, choose this squad when opening a compatible target nearby.')+
   '<label>Data unit<select name="hero" required><option value="">Choose a data unit</option>'+heroes.filter(h=>usableHero(h.id)).map(h=>'<option value="'+h.id+'">'+hex(h.name)+' · '+hex(h.type)+'</option>').join('')+'</select></label>'+
   bots.filter(v=>save.bots[v.id]>0).map(v=>'<label>'+hex(v.name)+'<input name="'+v.id+'" type="number" min="0" max="'+Math.min(squadLimit(),save.bots[v.id])+'" value="0"></label>').join('')+
   line('Squad capacity '+squadLimit()+' viruses.')+'<button '+(stages().length>=3?'disabled':'')+'>Stage squad</button></form>':'');
  if(!$('allianceSite').open)dialog.showModal();
  const form=$('forwardStageForm');
  if(form)form.onsubmit=e=>{e.preventDefault();if(sendStage(b,Object.fromEntries(new FormData(form)),Date.now())){persist();dialog.close();if(screen!=='map')render();}};
 }
 function inspectAt(point){
  if(placement||mapLayer!=='warzone')return false;
  const g=guild();
  const hit=g?.structures.filter(b=>!b.stored&&b.layer==='warzone').map(b=>{
   const p=screenPoint(b),size=structureSize();
   return {b,distance:Math.hypot(point.x-p.x,point.y-(p.y-size*.20))};
  }).sort((a,b)=>a.distance-b.distance)[0];
  if(!hit||hit.distance>structureSize()*.55+8)return false;
  inspect(hit.b);return true;
 }
 function structureSize(){return Math.max(28,Math.min(96,109*mapScale()));}
 function confirmPlacement(point=view){
  const g=guild();if(!g||!placement)return;
  if(!has(g,'build')){notice('Your alliance rank cannot place structures.');return;}
  const issue=placementIssue(g,placement,point);
  if(issue){notice(issue);return;}
  if(!place(g,placement,point,playerId,Date.now()))return;
  const label=buildings[placement][0];placement='';persist();render();notice(label+' construction started. Track it in Alliance Overview.');
 }
 const sprites={};
 function draw(now){
  if(mapLayer!=='warzone')return;
  const g=guild();if(!g&&!placement)return;
  const scale=mapScale();
  ctx.save();
  if(g){
   const connected=connectivity(g);
   for(const b of g.structures.filter(b=>!b.stored&&b.layer==='warzone')){
    const {x,y}=screenPoint(b),key=buildings[b.type][7],size=structureSize();
    if(!sprites[key]){sprites[key]=new Image();sprites[key].src='assets/alliance-command/'+key+'.webp';}
    ctx.globalAlpha=!b.hp?.25:!b.ready?.50:connected.has(b.id)?1:.42;
    if(sprites[key].naturalWidth)ctx.drawImage(sprites[key],x-size/2,y-size*.70,size,size);
    const positioned=stages().filter(s=>s.building===b.id&&['ready','engaged'].includes(s.status)).length;
    if(positioned){
     ctx.globalAlpha=1;ctx.fillStyle='#0a263c';ctx.strokeStyle='#7ef6ff';
     ctx.beginPath();ctx.arc(x+size*.35,y-size*.4,9,0,Math.PI*2);ctx.fill();ctx.stroke();
     ctx.fillStyle='#d9fcff';ctx.font='bold 10px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';
     ctx.fillText(String(positioned),x+size*.35,y-size*.4);
    }
   }
  }
  ctx.globalAlpha=1;
  for(const stage of stages().filter(s=>s.layer==='warzone')){
   const current=stagePoint(stage,Date.now());
   if(!current)continue;
   const p=screenPoint(current);
   ctx.fillStyle='#76f7ff';ctx.shadowColor='#69b9ff';ctx.shadowBlur=12;
   ctx.beginPath();ctx.arc(p.x,p.y,4,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;
  }
  if(placement){
   const p=screenPoint({x:view.x,y:view.y});ctx.strokeStyle=!placementIssue(g,placement,view)?'#74ffb8':'#ff819d';
   ctx.beginPath();ctx.moveTo(p.x-18,p.y);ctx.lineTo(p.x+18,p.y);ctx.moveTo(p.x,p.y-18);ctx.lineTo(p.x,p.y+18);ctx.stroke();
  }
  ctx.restore();
 }
 return {grantPreviewTreasury,previewHQKit,usePreviewHQKit,operationJobs,worldAccess:()=>({id:state().id,guilds:state().guilds,agents:state().agents,supports:g=>g?.structures.filter(b=>!b.stored&&b.layer==='warzone')||[],supportName:b=>buildings[b.type][0],supportArt:b=>buildings[b.type][7],supportPurpose:b=>buildingPurpose[b.type],supportMax:b=>buildings[b.type][2],repairSupport,recallSupport:returnUnits,loseSupport:(b,at)=>returnUnits(b,Math.floor(b.garrison.reduce((n,row)=>n+row.count,0)/2),at),inspectSupport:inspect,donate,gainFor:gain,level:g=>rankOf(g).n,rewardCredits:n=>{state().credits+=n;},gain:(amount,kind,at)=>{const g=guild();if(g)gain(g,playerId,amount,kind,at);}}),useTestCache,canMaxTestAlliance,maxTestAlliance,joined:()=>Boolean(guild()),open,back,action,renderHub,tick,bonus,activity,reserved,stages,stageBuilding,sendStage,stageOptions,stageRows,selectStage,launchStage,finishStage,recallStage,inspectAt,draw,changeHubField,migrateTerritory,hasPlacement:()=>Boolean(placement),confirmPlacement,placementHint:()=>placement?(placementIssue(guild(),placement,view)||'Ready to place '+buildings[placement][0]+'.'):'',
  cancelPlacement:()=>{placement='';}};
})();
