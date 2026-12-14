/* VICE Alliance Command. The campaign stores one local world per player. */
const allianceCommand = (() => {
 const version='1.0.4', playerId='operator', hour=3600000, day=24*hour;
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
  nexus:'Anchors your territory. Other structures must connect to this network to work.',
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
  rogue:['Rogue AI',1,'day','rogue',45,8],convoy:['Data Convoy',2,'day','convoy',45,9],
  breach:['Network Breach',4,'week','breach',140,10],extraction:['Operation Extraction',5,'week','gather',165,6],
  dominion:['Sector Dominion',8,'month','territory',220,11],
  daily:['Daily alliance missions',1,'day','activity',35,0],weekly:['Weekly alliance missions',1,'week','activity',155,1]
 };
 const stock=[['parts','Alloy stack',1,30,[280,0,0],3],['data','Compiler cache',2,40,[0,300,0],3],
  ['cells','Cell shipment',3,55,[0,0,35],2],['kit','Operations pack',6,100,[430,340,35],1]];
 const pages=[['home','Overview',1,0],['help','Help All',1,5],['members','Members',1,1],['research','Research',1,4],
  ['territory','Territory',1,7],['events','Events',1,8],['shop','Shop',1,2],['gifts','Gifts',1,6],['war','War',2,3],['rankings','Rankings',1,11],['chat','Chat',1,9]];
 let page='home',placement='',lastPaint=0;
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
  const online=g.structures.filter(b=>b.ready&&b.hp>0),root=online.find(b=>b.type==='nexus');
  const connected=new Set(root?[root.id]:[]);
  const range=b=>buildings[b.type][6]*(1+researched(g,'range'));
  for(let grew=true;grew;){
   grew=false;
   for(const b of online)if(!connected.has(b.id)&&online.some(a=>connected.has(a.id)&&range(a)>0&&Math.hypot(a.x-b.x,a.y-b.y)<=range(a))){
    connected.add(b.id);grew=true;
   }
  }
  return connected;
 }
 const online=(g,type)=>g.structures.some(b=>b.type===type&&connectivity(g).has(b.id));
 function bonus(metric){
  const g=guild();if(!member(g))return 0;
  return researched(g,metric)+(metric==='production'&&online(g,'vault')?.035:0)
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
   interval:(9+i%7*3)*60000,next:s.last+((i%7)+1)*60000,xp:0};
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
  const m=member(g),key=epoch('day',at);
  if(m.activityDay!==key){m.activityDay=key;m.activity={};}
  const earned=Math.min(Math.max(0,90-(m.activity[id]||0)),rule[0]*count);
  m.activity[id]=(m.activity[id]||0)+earned;
  if(earned>0){gain(g,playerId,earned,rule[1],at);state().credits+=Math.ceil(earned/4);}
 }
 const donationCost=[80,55,5];
 function donate(g,who,at){
  const m=member(g,who);if(!m||m.donated===epoch('day',at))return false;
  if(who===playerId){if(!canPay(donationCost))return false;spend(donationCost);state().credits+=Math.round(18*(1+researched(g,'credit')));}
  else{
   const account=state().agents[who];if(donationCost.some((n,i)=>account.resources[i]<n))return false;
   account.resources=account.resources.map((n,i)=>n-donationCost[i]);
  }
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
  return [...constructionProjects().map(({job})=>['build',job,'Construction']),...(save.research?[['research',save.research,'Research']]:[]),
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
 function placementIssue(g,type,p){
  if(!g||!buildings[type])return 'Choose a structure in Alliance Territory.';
  if(!p||!Number.isFinite(p.x)||!Number.isFinite(p.y)||p.x<70||p.y<70||p.x>worldW-70||p.y>worldH-70)return 'Move away from the map edge.';
  if(sectorLock(sectorIndex(p.x,p.y),'city'))return 'Choose a district you have unlocked.';
  if(rankOf(g).n<buildings[type][1])return 'Requires alliance level '+buildings[type][1]+'.';
  if(g.funds<buildings[type][3]||g.materials<buildings[type][4])return 'Requires '+buildings[type][3]+' Funds and '+buildings[type][4]+' Network Materials.';
  if([hideout,...nodes.filter(n=>layerOf(n)==='city')].some(site=>Math.hypot(site.x-p.x,site.y-p.y)<65))return 'Move farther from HQ or the nearby map target.';
  if(Object.values(state().guilds).some(other=>other.structures.some(b=>b.hp>0&&Math.hypot(b.x-p.x,b.y-p.y)<
   (other===g?100:Math.max(100,buildings[b.type][6]+buildings[type][6]+40)))))return 'Too close to another alliance structure or its territory.';
  if(type==='nexus')return g.structures.some(b=>b.type==='nexus'&&b.hp>0)?'Your alliance already has a Command Nexus.':'';
  const connected=connectivity(g);
  if(!connected.size)return 'Your Command Nexus must finish construction first.';
  if(g.structures.length>=3+rankOf(g).n)return 'Structure limit reached. Raise your alliance level.';
  return g.structures.some(b=>connected.has(b.id)&&Math.hypot(b.x-p.x,b.y-p.y)<=buildings[b.type][6]*(1+researched(g,'range')))?'':'Move the crosshair inside the coverage of a connected structure.';
 }
 function place(g,type,p,who,at){
  if(!has(g,'build',who)||placementIssue(g,type,p))return false;
  const [label,,hp,funds,materials,minutes]=buildings[type];
  if(g.funds<funds||g.materials<materials)return false;
  g.funds-=funds;g.materials-=materials;
  const id=++state().seq,end=at+minutes*60000;
  g.structures.push({id,type,x:p.x,y:p.y,hp,ready:false,end,garrison:[],builder:who});
  g.help['structure:'+id]={owner:'structure',target:id,key:'structure:'+id,label,expires:end,helpers:{},count:0};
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
 function defence(g,b){
  return b.garrison.reduce((n,row)=>n+virusFieldStat(bots.find(v=>v.id===row.id),'guard',row.tier)*row.count,0)+
   (online(g,'grid')?110:0)+Object.values(g.npcDefenders||{}).reduce((total,n)=>total+n*bots[0].guard,0);
 }
 function fight(g,b,at){
  const threat=130+rankOf(g).n*18,target=defence(g,b);
  const damage=Math.max(0,Math.ceil((threat-target)*.60/(1+researched(g,'structure'))));
  b.hp=Math.max(0,b.hp-damage);
  if(b.hp===0)returnUnits(b,Math.floor(b.garrison.reduce((n,r)=>n+r.count,0)/2),at);
  if(b.hp===0&&b.type==='nexus'){
   for(const [id,n] of Object.entries(g.npcDefenders||{}))if(state().agents[id])state().agents[id].units+=Math.max(0,n-1);
   g.npcDefenders={};
  }
  if(!damage){gain(g,playerId,26,'combat',at);gift(g,'Defence successful',22,at);}
  report(g,(damage?'Raid damage '+damage:'Raid repelled')+' · '+buildings[b.type][0],at);
 }
 function report(g,message,at){
  g.reports.unshift({message,at});g.reports.length=Math.min(20,g.reports.length);
  if(g===guild())notify('Alliance operations',message);
 }
 function eventGoal(g,id){return Math.round(events[id][4]*(1+(rankOf(g).n-1)*.065));}
 function runFor(g,id,at){return g.periods[id+':'+epoch(events[id][2],at)];}
 function startRally(g,at,event=null){
  const config=event&&events[event],convoy=event==='convoy',breach=event==='breach';
  if(!has(g,'war')||rankOf(g).n<(config?config[1]:2)||g.rally||g.funds<40)return false;
  if(breach&&!online(g,'nexus'))return false;
  const run=config&&runFor(g,event,at);
  if(run?.milestone)return false;
  const virus=bots.filter(v=>readyVirusTiers(v).some(Boolean)).at(-1);if(!virus)return false;
  const tier=readyVirusTiers(virus).findLastIndex(Boolean)+1,count=Math.min(squadLimit(),readyVirusTiers(virus)[tier-1]);
  if(!count)return false;
  const target=(convoy?nodes.find(n=>n.stock&&!locked(n)):nodes.find(n=>n.cityBoss&&!locked(n)))||
   nodes.find(n=>n.defense&&!n.facility&&!n.stock&&!locked(n));
  if(!target)return false;
  g.funds-=40;changeReadyVirusTier(virus,tier,-count);
  const home=origin()||realmHome('city');
  g.rally={id:target.id,targetName:target.name,event,end:at+Math.max(90000,marchTravelTime(Math.hypot(target.x-home.x,target.y-home.y))*2),
   garrison:[{id:virus.id,tier,count}],helpers:{},attack:count*virusFieldStat(virus,breach?'guard':'power',tier)*assaultFactor(),defence:Math.max(40,siteDefense(target)||0)*(1.25+rankOf(g).n*.05)};
  notice('Alliance squad deployed to '+target.name+'. Track it in Alliance Overview.');
  return true;
 }
 function completeRally(g,at){
  const job=g.rally,win=job.attack+Object.values(job.helpers).reduce((sum,row)=>sum+row.power,0)>=job.defence;
  for(const [id,row] of Object.entries(job.helpers)){const agent=state().agents[id];if(agent)agent.units+=Math.max(0,row.units-(win?0:1));}
  returnUnits(job,win?0:Math.ceil(job.garrison[0].count*.25),at);g.rally=null;
  if(win){
   gain(g,playerId,50,'combat',at);
   if(job.event)gain(g,playerId,eventGoal(g,job.event),job.event,at);
   for(const id of Object.keys(job.helpers))gain(g,id,10,job.event||'combat',at);
   gift(g,job.event?events[job.event][0]+' cache':'Cooperative rally cache',40,at);state().credits+=24;
  }
  report(g,(job.event?events[job.event][0]:'Rally')+' · '+rallyTarget(job)+' · '+(win?'Victory. Earned 24 Credits and an alliance gift.':'Defeat. The squad has returned.'),at);
 }
 function simulate(g,agent,at){
  const m=member(g,agent.id);
  const anchor=g.structures.find(b=>b.ready&&b.hp>0&&b.type==='nexus');
  if(anchor&&agent.units>=4&&!g.npcDefenders?.[agent.id]&&agent.hq>=3){
   g.npcDefenders??={};g.npcDefenders[agent.id]=2;agent.units-=2;
   agent.home={x:anchor.x,y:anchor.y};
  }
  if(anchor&&agent.hq>=4&&has(g,'build',agent.id)&&!g.structures.some(b=>b.type==='beacon'&&b.hp>0)){
   for(let j=0;j<8;j++){
    const theta=j*Math.PI/4;
    if(place(g,'beacon',{x:anchor.x+240*Math.cos(theta),y:anchor.y+240*Math.sin(theta)},agent.id,at))break;
   }
  }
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
  if(donate(g,agent.id,at))return;
  if(Object.values(g.help).some(request=>help(g,request,agent.id,at)))return;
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
 function tick(now){
  initialize();
  const s=state();if(now-s.last<15000)return;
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
    agent.next=at+agent.interval;
    if(member(g,agent.id))simulate(g,agent,at);
    else if(!Object.values(s.guilds).some(other=>member(other,agent.id))&&Object.keys(g.members).length<capacity(g)){
     if(g.open||g.invitations[agent.id])join(s.id,agent.id,at);
     else if(!g.requests[agent.id]){g.requests[agent.id]=at;if(Object.keys(g.requests).length===1)notify('Alliance application',agent.name+' applied.');}
    }
   }
   for(const b of g.structures)if(!b.ready&&b.end<=now){b.ready=true;gain(g,b.builder||playerId,24,'territory',b.end);report(g,buildings[b.type][0]+' online',b.end);}
   if(g.research?.end<=now){const job=g.research;g.tech[job.id]=job.rank;g.research=null;gain(g,playerId,30,'activity',job.end);notify('Alliance research complete',technology.find(t=>t[0]===job.id)[1]);}
   if(g.rally?.end<=now)completeRally(g,g.rally.end);
   const target=g.structures.find(b=>b.ready&&b.hp>0);
   if(target&&g.nextRaid<=now){fight(g,target,now);g.nextRaid=now+hour*(online(g,'grid')?8:5);}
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
    spend([180,100,12]);s.id='alliance-'+(++s.seq);s.guilds[s.id]=makeGuild(name,tag,playerId,now);s.applications={};break;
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
     case 'help-all':Object.values(g.help).forEach(r=>help(g,r,playerId,now));break;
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
     case 'priority':if(has(g,'research')&&technology.some(row=>row[0]===v))g.priority=v;break;
     case 'research':if(!startResearch(g,v,playerId,now))notice('Research requirements are unmet.');break;
     case 'place':if(has(g,'build')&&buildings[v]&&rankOf(g).n>=buildings[v][1]){placement=v;switchScreen('map');}break;
     case 'focus':case 'teleport':case 'repair':case 'garrison':case 'recall':{
      const b=g.structures.find(x=>String(x.id)===v);if(!b)break;
      if(d.ac==='focus'||d.ac==='teleport'){
       if(d.ac==='teleport'&&!connectivity(g).has(b.id))break;
       switchScreen('map');view.x=b.x;view.y=b.y;
       if(d.ac==='teleport'){s.home={x:b.x,y:b.y,id:b.id};notice('Alliance march origin updated.');}
      }
      if(d.ac==='repair'&&has(g,'build')&&b.hp<buildings[b.type][2]&&g.funds>=30){g.funds-=30;b.hp=Math.min(buildings[b.type][2],b.hp+100);}
      if(d.ac==='garrison'){const virus=bots.find(a=>readyVirusTiers(a).some(Boolean));if(virus)reinforce(g,b,virus.id);}
      if(d.ac==='recall')returnUnits(b);
      break;
     }
     case 'rally':if(!startRally(g,now,['rogue','convoy','breach'].includes(v)?v:null))notice('Rally requirements are unmet.');break;
     case 'buy':{
      const item=stock.find(x=>x[0]===v);if(!item)break;
      const [,label,l,cost,goods,limit]=item,key=epoch('day',now)+':'+v;
      if(rankOf(g).n<l||s.credits<cost||(s.shop[key]||0)>=limit)break;
      s.credits-=cost;s.shop[key]=(s.shop[key]||0)+1;give(goods);notice(label+' delivered.');break;
     }
     case 'gift':{
      const item=g.gifts.find(x=>String(x.id)===v);
      if(item&&item.end>now&&!item.claimed[playerId]){item.claimed[playerId]=true;s.credits+=item.value;}break;
     }
     case 'event':{
      const event=events[v],run=event&&runFor(g,v,now);
      if(run?.milestone&&!run.claimed[playerId]&&run.by[playerId]>=Math.ceil((run.goal??eventGoal(g,v))*.18)){
       run.claimed[playerId]=true;s.credits+=Math.ceil((run.goal??eventGoal(g,v))*.50);
       give([event[4]*5,event[4]*3,Math.ceil(event[4]/5)]);
      }break;
     }
    }
  }
  return true;
 }
 const timer=(at,now)=>Math.max(0,Math.ceil((at-now)/60000))+'m';
 const countdown=(end,now)=>'<time data-clock="'+end+'">'+clockText(end-now)+'</time>';
 const rallyTarget=job=>job.targetName||siteById(job.id)?.name||'Alliance target';
 const card=(title,body,image)=>'<article class="ac-card">'+(image===undefined?'':art(image))+'<h3>'+title+'</h3>'+body+'</article>';
 const line=value=>'<p>'+value+'</p>';
 function renderHub(){
  lastPaint=Date.now();
  const s=state(),g=guild(),now=lastPaint,levelInfo=g?rankOf(g):null;
  const header='<header class="ac-hero">'+art(0)+'<div><small>VICE · ALLIANCE '+version+'</small><h2>'+hex(g?g.name:'Alliance Command')+'</h2><p>'+(g?'['+hex(g.tag)+'] · Alliance level '+levelInfo.n+' · '+ranks[member(g).rank-1]:'Build a cooperative network in your campaign.')+'</p></div></header>';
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
   const buildingStatus=g.structures.filter(b=>!b.ready).map(b=>line('<b>'+buildings[b.type][0]+'</b> · Building · '+countdown(b.end,now))).join('');
   const researchStatus=g.research?line('<b>'+hex(researchName)+'</b> · Rank '+g.research.rank+' · '+countdown(g.research.end,now)):'';
   if(page==='home')body=card('Active operations',(buildingStatus+researchStatus+rallyStatus)||line('No alliance construction, research, or deployments underway.'))+card('Network progress',summary+line(levelInfo.n===30?'Maximum level':levelInfo.remaining+' / '+threshold(levelInfo.n)+' XP')+'<progress value="'+levelInfo.remaining+'" max="'+threshold(levelInfo.n)+'"></progress>'+line(hex(g.announcement||'No announcement posted.'))+button('donate','Donate 80 Parts · 55 Data · 5 Cells'))+
    '<div class="ac-grid">'+pages.slice(1).filter(([, ,l])=>l<=levelInfo.n).map(([id,label,,i])=>button('page',art(i)+label,id)).join('')+'</div>'+
    line(pages.filter(([, ,l])=>l>levelInfo.n).map(([,label,l])=>label+' unlocks at alliance level '+l).join(' · '));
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
   if(page==='help')body=card('Member assistance',button('help-all','Help All')+
    Object.values(g.help).filter(r=>r.owner!==playerId&&r.expires>now&&!r.helpers[playerId]&&r.count<5).map(r=>line(hex(r.label)+' · '+r.count+'/5')).join('')+
    personalJobs().filter(([,j])=>j.end>now).map(([kind,j,label])=>button('help','Request '+label+' help',jobKey(kind,j),Boolean(g.help[jobKey(kind,j)]))).join(''),5);
   if(page==='research'){
    body=card('Alliance research',summary+(researchStatus||line('Research queue open.')),4);
    body+=Object.entries(trees).map(([title,items])=>card(title,items.map(([id,label,unlock,metric,amount],i)=>{
     const n=g.tech[id]||0,available=levelInfo.n>=unlock&&(!i||g.tech[items[i-1][0]]);
     return '<div class="ac-row"><b>'+label+' · '+n+'/5</b>'+line((metric==='capacity'?'+1 member per rank':'+'+Number((amount*100).toFixed(1))+'% '+metric+' per rank')+
       (available?' · '+(85+n*75+unlock*16)+' Funds · '+(18+n*15)+' Materials':' · Alliance level '+unlock+(i?' and '+items[i-1][1]:'')))+
       (available&&has(g,'research')?button('priority',g.priority===id?'Prioritised':'Prioritise',id,g.priority===id)+button('research','Start research',id,Boolean(g.research)||n>=5):'')+'</div>';
    }).join(''))).join('');
   }
   if(page==='territory'){
    const connected=connectivity(g);
    body=card('Territory network',summary+line('Build a Nexus, extend its coverage with Beacons, then add connected buildings for production, research, mining, and defence bonuses.'),7);
     body+=g.structures.map(b=>card(buildings[b.type][0],line(b.hp+' integrity · '+(!b.ready?'Building · '+countdown(b.end,now):connected.has(b.id)?'Connected and active':b.hp?'Disconnected · Bonuses inactive':'Destroyed'))+line(buildingPurpose[b.type])+
     button('focus','Show on map',b.id)+button('teleport','Teleport',b.id,!connected.has(b.id))+button('repair','Repair',b.id,!has(g,'build')||b.hp>=buildings[b.type][2])+
     (b.garrison.length?button('recall','Recall units',b.id):button('garrison','Reinforce',b.id,!connected.has(b.id))),buildings[b.type][7])).join('');
    body+=Object.entries(buildings).map(([id,[label,unlock,,funds,materials,,,i]])=>card(label,line(buildingPurpose[id])+
     (levelInfo.n<unlock?line('Unlocks at alliance level '+unlock):line(funds+' Funds · '+materials+' Materials')+
      (has(g,'build')?button('place','Place on map',id):'')),i)).join('');
   }
   if(page==='shop')body=card('Alliance credits',summary+line('Stock refreshes in '+timer(ends('day',now),now)))+stock.filter(([, ,l])=>levelInfo.n>=l).map(([id,label,,cost,items,max])=>{
    const remaining=max-(s.shop[epoch('day',now)+':'+id]||0);
    return card(label,line(items[0]+' Parts · '+items[1]+' Data · '+items[2]+' Cells · '+remaining+' left')+button('buy','Buy · '+cost+' Credits',id,!remaining||s.credits<cost),2);
   }).join('');
   if(page==='gifts')body=g.gifts.filter(x=>x.end>now).slice().reverse().map(x=>card(hex(x.name),line(x.value+' Credits')+button('gift',x.claimed[playerId]?'Claimed':'Claim gift',x.id,x.claimed[playerId]),2)).join('')||card('Alliance gifts',line('Collective milestones, successful rallies and defence earn gifts.'),2);
   if(page==='events')body=Object.entries(events).filter(([,e])=>e[1]<=levelInfo.n).map(([id,[label,,period,kind,,img]])=>{
    const run=runFor(g,id,now),goal=run?.goal??eventGoal(g,id),points=run?.by[playerId]||0;
    return card(label,line('Resets in '+timer(ends(period,now),now))+
     line(({rogue:'Rally against the Rogue AI.',convoy:'Deploy an escort squad for the Data Convoy.',breach:'Dispatch a defence squad from a connected Nexus.',
      gather:'Mine resources to advance the shared objective.',territory:'Build territory and collect from facilities.',activity:'Contribute through daily campaign activity.'})[kind])+
     (['rogue','convoy','breach'].includes(id)&&has(g,'war')?button('rally','Deploy alliance squad',id,Boolean(g.rally||run?.milestone)):'')+line((run?.total||0)+' / '+goal+' alliance points · '+points+' / '+Math.ceil(goal*.18)+' personal points')+
     button('event',run?.claimed[playerId]?'Claimed':'Claim rewards',id,Boolean(run?.claimed[playerId])||!run?.milestone||points<Math.ceil(goal*.18)),img);
   }).join('');
   if(page==='war')body=card('Rally operations',(rallyStatus||line('Send ready viruses and spend 40 Funds. Check the result here or in Mail.'))+button('rally','Launch rally','',Boolean(g.rally)||!has(g,'war'))+
    g.reports.map(r=>line(hex(r.message))).join(''),3);
   if(page==='rankings')body=card('Member contributions',Object.entries(g.members).sort((a,b)=>b[1].points-a[1].points).map(([id,m],i)=>line((i+1)+'. '+hex(actorName(id))+' · '+m.points)).join(''),11);
   if(page==='chat')body=card('Alliance chat',g.chat.map(row=>line('<b>'+hex(actorName(row.actor))+'</b> · '+hex(row.message))).join('')+data('message','Message')+button('chat','Send'),9);
  }
  return '<section class="ac">'+header+(page!=='home'?button('page','‹ Overview','home'):'')+body+'</section>';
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
 function reserved(){
  const g=guild(),recovery=(state().recovery||[]).reduce((sum,job)=>sum+job.count,0);
  return recovery+(g?[...g.structures,...(g.rally?[g.rally]:[])].reduce((sum,b)=>sum+b.garrison.reduce((n,row)=>n+row.count,0),0):0);
 }
 function origin(){
  const g=guild(),home=state().home;
  return g&&home&&connectivity(g).has(home.id)?{x:home.x,y:home.y}:null;
 }
 function confirmPlacement(){
  const g=guild();if(!g||!placement)return;
  if(!has(g,'build')){notice('Your alliance rank cannot place structures.');return;}
  const issue=placementIssue(g,placement,view);
  if(issue){notice(issue);return;}
  if(!place(g,placement,view,playerId,Date.now()))return;
  const label=buildings[placement][0];placement='';persist();render();notice(label+' construction started. Track it in Alliance Overview.');
 }
 const sprites={};
 function draw(now){
  if(mapLayer!=='city')return;
  const g=guild();if(!g&&!placement)return;
  const scale=mapScale();
  ctx.save();
  if(g){
   const connected=connectivity(g);
   for(const b of g.structures){
    const p=screenPoint(b),radius=buildings[b.type][6]*(1+researched(g,'range'))*scale;
    if(radius&&connected.has(b.id)){
     ctx.beginPath();ctx.ellipse(p.x,p.y,radius,radius*mapVerticalRatio(),0,0,Math.PI*2);ctx.fillStyle=g.colour+'16';ctx.fill();
     ctx.setLineDash([6,7]);ctx.lineDashOffset=-now/125;ctx.strokeStyle=g.colour+'98';ctx.stroke();ctx.setLineDash([]);
    }
   }
   for(const b of g.structures){
    const {x,y}=screenPoint(b),key=buildings[b.type][7],size=Math.max(24,Math.min(82,96*scale));
    if(!sprites[key]){sprites[key]=new Image();sprites[key].src='assets/alliance-command/'+key+'.webp';}
    ctx.globalAlpha=!b.hp?.25:!b.ready?.50:connected.has(b.id)?1:.42;
    if(sprites[key].naturalWidth)ctx.drawImage(sprites[key],x-size/2,y-size*.70,size,size);
   }
  }
  ctx.globalAlpha=1;
  if(placement){
   const p=screenPoint({x:view.x,y:view.y});ctx.strokeStyle=!placementIssue(g,placement,view)?'#74ffb8':'#ff819d';
   ctx.beginPath();ctx.moveTo(p.x-18,p.y);ctx.lineTo(p.x+18,p.y);ctx.moveTo(p.x,p.y-18);ctx.lineTo(p.x,p.y+18);ctx.stroke();
  }
  ctx.restore();
 }
 return {useTestCache,canMaxTestAlliance,maxTestAlliance,joined:()=>Boolean(guild()),open,back,action,renderHub,tick,bonus,activity,reserved,origin,draw,hasPlacement:()=>Boolean(placement),confirmPlacement,placementHint:()=>placement?(placementIssue(guild(),placement,view)||'Ready to place '+buildings[placement][0]+'.'):'',
  cancelPlacement:()=>{placement='';}};
})();
