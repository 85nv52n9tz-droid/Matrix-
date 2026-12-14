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
  act('page','territory');
  check('research countdown is visible within Command HQ',/Construction crews<\/b>.*data-clock/.test(allianceCommand.renderHub()));
  act('page','home');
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
  const w=allianceWorld,origin={x:5.23*W,y:1.5*H},virus=bots[0];
  const oldHQ={id:++s.seq,type:'nexus',x:hideout.x,y:hideout.y,hp:330,ready:true,garrison:[{id:virus.id,tier:1,count:1}]};
  const lab={id:++s.seq,type:'lab',x:hideout.x+200,y:hideout.y,hp:140,ready:false,end:now+90000,garrison:[]};
  g.structures.push(oldHQ,lab);s.worldOnlyTerritory=false;
  const oldStock=save.bots[virus.id]||0;
  allianceCommand.migrateTerritory(now);
  check('legacy garrison returned exactly once',save.bots[virus.id]===oldStock+1&&!g.structures.includes(oldHQ));
  allianceCommand.migrateTerritory(now);
  check('legacy support removed from solo map',lab.stored&&lab.x===undefined&&save.bots[virus.id]===oldStock+1);
  check('solo map rejects direct alliance construction',w.construct('hq',origin,now).includes('only in Alliance World'));
  act('place','nexus');
  check('alliance placement opens separate map',mapLayer==='warzone');
  const fundsBefore=g.funds;
  check('recovered HQ redeploys without a second payment',!w.construct('hq',origin,now)&&g.funds===fundsBefore&&w.connectivity(w.network()).length===1);
  const pad={x:origin.x+125,y:origin.y+93};
  check('relocate into alliance world',!w.relocate(pad,now));
  act('place','lab');
  changeMapLayer('city');
  check('pending construction is canceled when switching to solo map',!allianceCommand.hasPlacement()&&lab.stored);
  act('place','lab');
  const point={x:origin.x,y:origin.y+220};
  allianceCommand.confirmPlacement(point);
  check('recovered support resumes its original timer',!lab.stored&&lab.layer==='warzone'&&lab.end>Date.now()+80000&&g.funds===fundsBefore&&lab.hp===140);
  lab.end=now+47000;allianceCommand.tick(now+48000);
  check('support building completes in alliance world',lab.ready&&allianceCommand.bonus('research')>=.045);
  act('place','lab');
  allianceCommand.confirmPlacement({x:origin.x-190,y:origin.y+95});
  check('second Research Station is blocked',g.structures.filter(b=>b.type==='lab'&&!b.stored).length===1&&g.funds===fundsBefore);
  allianceCommand.cancelPlacement();

  const stationPoint=screenPoint(lab);
  check('alliance world structures are inspectable',allianceCommand.inspectAt(stationPoint)&&$('allianceSite').open);
  $('allianceSite').close();
  changeReadyVirusTier(virus,1,3);
  const virusBefore=save.bots[virus.id];
  check('forward squad stages from the relocated HQ',allianceCommand.sendStage(lab,{hero:'sable',[virus.id]:2},now+48001)&&heroBusy('sable')&&save.bots[virus.id]===virusBefore-2);
  const staged=allianceCommand.stages()[0];
  check('staging path uses the relocated HQ',staged.stops[0].x===pad.x&&staged.stops[0].y===pad.y);
  staged.end=now+48002;allianceCommand.tick(now+48002);
  check('forward squad becomes available in alliance world',allianceCommand.selectStage(String(staged.id))===staged);
  const soloTarget=nodes.find(node=>!node.stock&&!locked(node));
  check('staged squads cannot launch on the solo map',allianceCommand.stageOptions(soloTarget)==='');
  allianceCommand.recallStage(staged.id,now+48003);
  staged.end=now+48004;allianceCommand.tick(now+48004);
  check('recall returns the viruses and data unit',!heroBusy('sable')&&save.bots[virus.id]===virusBefore);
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
 assert.equal(await page.locator('.ac-overview > .ac-hero').count(),0);
 const district=page.locator('.ac-district');
 assert.equal(await district.locator('button').count(),11);
 assert.equal((await page.request.get(new URL('assets/alliance-command/command-district.webp',page.url()).href)).ok(),true);
 assert.equal(await district.locator('button img').count(),0);
 assert.equal(await page.locator('.ac-overview').evaluate(el=>el.firstElementChild.classList.contains('ac-district')),true);
 assert.equal(await district.locator('.ac-water-glints').evaluate(el=>getComputedStyle(el,'::after').animationName),'ac-water-shimmer');
 await page.emulateMedia({reducedMotion:'reduce'});
 assert.equal(await district.locator('.ac-tower-light').evaluate(el=>getComputedStyle(el).animationName),'none');
 await page.emulateMedia({reducedMotion:'no-preference'});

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
 await district.locator('[data-ac-value=territory]').click();
 assert.match(await page.locator('.aw-hq .ac-hero').textContent(),/Alliance level 30/);
 assert.equal(await page.locator('.aw-hq').evaluate(el=>el.firstElementChild.classList.contains('aw-hq-tabs')),true);
 assert.equal(await page.locator('.aw-hq-operations time[data-clock]').count(),3);
 await page.locator('[data-ac=hq-tab][data-ac-value=network]').click();
 assert.equal(await page.locator('#aw-hq-structure').count(),1);
 await page.locator('button[data-ac=page][data-ac-value=home]').click();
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
 await page.evaluate(()=>openMainTab('hideout'));
 assert.equal(await page.locator('.solo-campus-pin').count(),7);
 assert.equal(await page.locator('.solo-campus-controls').count(),0);
 assert.match(await page.locator('.solo-campus-story').textContent(),/Breakwater/);
 for(const id of ['salvage','server','cells','lab','bunks','yard','core']){
  await page.locator('[data-solo-lot="'+id+'"]').click();
  assert.equal(await page.locator('.solo-room[data-room="'+id+'"] .solo-room-art img').count(),1);
  assert.equal(await page.locator('.solo-room .interior-stage').count(),0);
  assert.equal(await page.locator('.solo-room [data-build="'+id+'"]').count(),1);
  assert.equal(await page.locator('.solo-room-dock [data-build]').count(),1);
  const dock=await page.locator('.solo-room-dock').evaluate(el=>{
   const deck=document.getElementById('deck'),back=document.getElementById('gameBack').getBoundingClientRect();
   return {grid:getComputedStyle(deck,'::before').content,bottom:el.getBoundingClientRect().bottom,back:back.top};
  });
  assert.equal(dock.grid,'none');
  assert.ok(dock.bottom<=dock.back+2&&dock.back-dock.bottom<45);

  assert.equal(await page.locator('.solo-room [data-base-map]').count(),0);
  const image=page.locator('.solo-room-art img');
  await image.evaluate(img=>img.decode());
  const fit=await image.evaluate(img=>{
   const art=img.parentElement.getBoundingClientRect(),sprite=img.getBoundingClientRect();
   return {inside:sprite.top>art.top&&sprite.bottom<art.bottom&&sprite.left>art.left&&sprite.right<art.right,
    fit:getComputedStyle(img).objectFit, wall:getComputedStyle(document.getElementById('deck')).backgroundImage};
  });
  assert.equal(fit.inside,true);
  assert.equal(fit.fit,'contain');
  assert.match(fit.wall,/command-horizon[.]webp/);

  assert.match(await image.getAttribute('src'),new RegExp('/'+id+'\\.webp(?:[?]|$)'));
  await page.locator('#gameBack').click();
 }

 await page.locator('[data-solo-lot=core]').click();
 assert.equal(await page.locator('.hq-facility-detail').count(),1);
 await page.evaluate(()=>{
  facilitySelected=null;openMainTab('hideout');
  const ids=['core','salvage','server','cells','lab','bunks','yard'];
  for(let rank=1;rank<=10;rank++){
   ids.forEach(id=>save.levels[id]=rank);render();
   if([...document.querySelectorAll('.solo-campus-signal')].some(building=>building.dataset.level!==String(rank)||building.querySelectorAll('i').length!==rank))throw Error('Campus upgrade art at level '+rank);
  }
 });
 assert.deepEqual(errors,[]);
 console.log([...report,'save restored after reload','no uncaught browser errors'].join('\n'));
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
