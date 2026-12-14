const assert=require('node:assert/strict');
const { chromium }=require('playwright');
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});try{
 const page=await browser.newPage({viewport:{width:390,height:844}}),errors=[];
 page.on('pageerror',error=>errors.push(error.message));
 await page.goto(process.env.VICE_TEST_URL || 'http://127.0.0.1:8767/');
 await page.evaluate(()=>{
  save.classId='breaker';$('onboard').hidden=true;$('nav').inert=false;
  document.querySelectorAll('dialog[open]').forEach(d=>d.close());
  save.parts=4000;save.data=3500;save.cells=3500;persist();
 });
 await page.locator('#nav [data-screen=alliance]').click({timeout:5000});
 assert.equal(await page.locator('.ac h2').textContent(),'Alliance Command');
 await page.locator('#ac-name').fill('Smoke Test');
 await page.locator('#ac-tag').fill('SMK');
 await page.locator('[data-ac=create]').click();
 assert.equal(await page.locator('.ac h2').textContent(),'Smoke Test');
 const report=await page.evaluate(()=>{
  const s=save.allianceCommand,g=s.guilds[s.id],now=Date.now();
  function act(ac,acValue=''){allianceCommand.action({ac,acValue});}
  function check(test,condition){if(!condition)throw Error(test);results.push(test);}
  const results=[];
  const p=save.parts;
  act('donate');act('donate');
  check('central economy and donation deduplication',save.parts===p-80&&g.funds===65&&s.credits===18);
  s.last=now-18000;allianceCommand.tick(now);
  s.last=now-18000;for(const agent of Object.values(s.agents))agent.next=now;
  allianceCommand.tick(now);
  const applicant=Object.keys(g.requests)[0];
  check('simulated application',Boolean(applicant));
  act('approve',applicant);
  act('promote',applicant);
  check('approval and promotion',g.members[applicant].rank===2);
  g.funds=1000;g.materials=1000;
  act('research','drills');check('research prerequisites',!g.research);
  act('research','crew');check('research started',g.research?.id==='crew');
  check('research countdown is visible in overview',/Construction crews<\/b>.*data-clock/.test(allianceCommand.renderHub()));
  g.research.end=now-1;s.last=now-17000;allianceCommand.tick(now);
  check('research bonus applied',allianceCommand.bonus('build')===.025);
  save.research={id:'test',start:now,end:now+90000};
  act('help','research:test:'+now);
  const request=g.help['research:test:'+now];
  s.agents[applicant].next=now+16000;g.members[applicant].donated=Math.floor(now/86400000);
  s.last=now;allianceCommand.tick(now+16000);
  check('help reduces timer once',request.count===1&&save.research.end<now+90000);
  s.agents[applicant].next=now+32000;allianceCommand.tick(now+32000);
  check('duplicate help prevented',request.count===1);
  save.research=null;
  act('place','nexus');
  for(let dy=-180;dy<=180&&!g.structures.length;dy+=70)for(let dx=-270;dx<=270&&!g.structures.length;dx+=70){
   view.x=hideout.x+dx;view.y=hideout.y+dy;allianceCommand.confirmPlacement();
  }
  const nexus=g.structures[0];
  check('valid nexus placement',nexus?.type==='nexus');
  check('construction countdown is visible in overview',/Command Nexus<\/b>.*data-clock/.test(allianceCommand.renderHub()));
  nexus.end=now+47000;allianceCommand.tick(now+48000);
  check('territory completion',nexus.ready);
  const virus=bots[0];changeReadyVirusTier(virus,1,3);
  act('garrison',String(nexus.id));
  check('reinforcement uses real units',nexus.garrison.length===1&&allianceCommand.reserved()>0);
  act('recall',String(nexus.id));
  const stationPoint=screenPoint(nexus);
  check('map structures open the inspection dialog',allianceCommand.inspectAt(stationPoint)&&$('allianceSite').open);
  $('allianceSite').close();
  const virusBefore=save.bots[virus.id];
  check('forward stage commits one data unit and real virus stock',allianceCommand.sendStage(nexus,{hero:'mira',[virus.id]:2},now+48001)&&heroBusy('mira')&&save.bots[virus.id]===virusBefore-2);
  const staged=allianceCommand.stages()[0];
  check('a data unit cannot be staged twice',!allianceCommand.sendStage(nexus,{hero:'mira',[virus.id]:1},now+48002));
  staged.end=now+48002;allianceCommand.tick(now+48002);
  check('forward squad is ready only after arrival',allianceCommand.selectStage(String(staged.id))===staged);
  const miningTarget=nodes.find(node=>node.stock&&!locked(node)&&soloNodeTier(node)===1&&!gatherSiteDepleted(node));
  check('campaign has a tier one mining target',Boolean(miningTarget));
  (save.targetScans??={})[nodeScanKey(miningTarget)]={};
  save.levels.yard=4;
  launchForwardAttack(String(staged.id),miningTarget);
  const launched=save.marches.find(m=>m.forwardStage===staged.id);
  check('staged march leaves from the alliance building',launched?.stops[0].x===nexus.x&&launched.stops[0].y===nexus.y);
  resolveQueues(launched.end);
  check('mining march returns its squad to the forward station',staged.status==='ready'&&staged.garrison[0]?.count===2);
  allianceCommand.recallStage(staged.id,now+48003);
  check('recall removes the forward origin immediately',!allianceCommand.selectStage(String(staged.id)));
  staged.end=now+48004;allianceCommand.tick(now+48004);
  check('recall returns the viruses and data unit to HQ',!heroBusy('mira')&&save.bots[virus.id]===virusBefore);
  act('garrison',String(nexus.id));
  g.nextRaid=now+49000;allianceCommand.tick(now+64000);
  check('raid resolves',g.reports.some(r=>r.message.includes('Raid')));
  act('recall',String(nexus.id));check('recall restores availability',allianceCommand.reserved()===0);
  for(let i=0;i<5;i++)allianceCommand.activity('construction',1,now);
  const before=s.credits;
  act('event','daily');
  const after=s.credits;
  act('event','daily');
  check('one event reward per period',after>before&&s.credits===after);
  const funds=g.funds;
  act('mission','provision');act('mission','provision');
  check('daily mission adds shared Funds only once',g.funds===funds+30);
  allianceCommand.activity('construction',5,now+86400000);
  check('daily event resets',Object.keys(g.periods).filter(k=>k.startsWith('daily:')).length>=2);
  persist();return results;
 });
 await page.reload();
 await page.evaluate(()=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());openMainTab('alliance');});
 assert.equal(await page.locator('.ac h2').textContent(),'Smoke Test');
 const activation=new URL(page.url());
 activation.searchParams.set('alliance-test-cache','1');
 await page.goto(activation.href);
 await page.evaluate(()=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());openMainTab('inventory');});
 const currency=()=>page.evaluate(()=>{
  const s=save.allianceCommand,g=s.guilds[s.id];
  return [s.credits,g.funds,g.materials];
 });
 const before=await currency();
 const cache=page.locator('[data-use="alliance-test-cache"]');
 await cache.click();
 assert.deepEqual(await currency(),before.map(value=>value+1000));
 await cache.click();
 assert.deepEqual(await currency(),before.map(value=>value+2000));
 await page.reload();
 await page.evaluate(()=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());openMainTab('inventory');});
 assert.equal(await cache.isEnabled(),true);
 assert.deepEqual(await currency(),before.map(value=>value+2000));
 console.log('opt-in test cache grants 1,000 of each currency per click and survives reload');
 const hqBefore=await page.evaluate(()=>level('core'));
 const maxButton=page.locator('[data-use="alliance-test-max"]');
 await maxButton.click();
 const xp=await page.evaluate(()=>save.allianceCommand.guilds[save.allianceCommand.id].xp);
 await maxButton.click();
 assert.deepEqual(await page.evaluate(()=>{
  const g=save.allianceCommand.guilds[save.allianceCommand.id];
  return [g.xp,Object.keys(g.tech).length,Object.values(g.tech).every(rank=>rank===5),level('core')];
 }),[xp,15,true,hqBefore]);
 await page.evaluate(()=>openMainTab('alliance'));
 assert.match(await page.locator('.ac-hero').textContent(),/Alliance level 30/);
 const district=page.locator('.ac-district');
 assert.equal(await district.locator('button').count(),11);
 assert.equal((await page.request.get(new URL('assets/alliance-command/command-district.webp',page.url()).href)).ok(),true);
 assert.equal(await district.locator('button img').count(),0);
 assert.equal(await page.locator('.ac-overview button[data-ac=donate]').count(),0);
 const phoneLayout=await district.evaluate(el=>{
  const deck=document.getElementById('deck');
  const rect=el.getBoundingClientRect();
  return {asset:el.querySelector('img').currentSrc,fullHeight:rect.height>=deck.clientHeight-1,
   noHorizontalOverflow:deck.scrollWidth<=deck.clientWidth+1,
   labelsInside:[...el.querySelectorAll('button')].every(button=>{
    const bounds=button.getBoundingClientRect();
    return bounds.left>=rect.left&&bounds.right<=rect.right;
   })};
 });
 assert.match(phoneLayout.asset,/command-district-portrait\.webp$/);
 assert.equal(phoneLayout.fullHeight,true);
 assert.equal(phoneLayout.noHorizontalOverflow,true);
 assert.equal(phoneLayout.labelsInside,true);

 assert.match(await district.locator('[data-ac-value="territory"]').textContent(),/Command HQ/);
 await page.evaluate(()=>{
  const state=save.allianceCommand,g=state.guilds[state.id],end=Date.now()+60000;
  g.research={id:'crew',rank:1,end};
  g.rally={id:'test',targetName:'Test target',garrison:[],helpers:{},end};
  g.structures.push({id:-1,type:'vault',ready:false,hp:1,end});
  render();
 });
 for(const id of ['research','shop','war']){
  assert.equal(await district.locator('[data-ac-value="'+id+'"] time[data-clock]').count(),1);
 }
 await page.screenshot({path:'/tmp/vice-alliance-labels-mobile.png'});
 await page.evaluate(()=>{
  const state=save.allianceCommand,g=state.guilds[state.id];
  g.research=null;g.rally=null;g.structures=g.structures.filter(b=>b.id!==-1);
  render();
 });
 await district.locator('[data-ac-value="research"]').click();
 assert.equal(await page.locator('.ac-research .research-node').count(),3);
 assert.equal(await page.locator('.ac-research button[data-ac=donate]').count(),1);
 await page.locator('button[data-ac="research-node"][data-ac-value="yield"]').click();
 assert.match(await page.locator('.ac-research').textContent(),/Resource routing/);

 console.log('Max Alliance unlocks level 30 and all 15 technologies without affecting HQ or granting duplicate XP');
 assert.deepEqual(errors,[]);
 console.log([...report,'save restored after reload','no uncaught browser errors'].join('\n'));
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
