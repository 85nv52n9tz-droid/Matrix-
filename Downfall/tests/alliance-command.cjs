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
  nexus.end=now+47000;allianceCommand.tick(now+48000);
  check('territory completion',nexus.ready);
  const virus=bots[0];changeReadyVirusTier(virus,1,3);
  act('garrison',String(nexus.id));
  check('reinforcement uses real units',nexus.garrison.length===1&&allianceCommand.reserved()>0);
  g.nextRaid=now+49000;allianceCommand.tick(now+64000);
  check('raid resolves',g.reports.some(r=>r.message.includes('Raid')));
  act('recall',String(nexus.id));check('recall restores availability',allianceCommand.reserved()===0);
  for(let i=0;i<5;i++)allianceCommand.activity('construction',1,now);
  const before=s.credits;
  act('event','daily');
  const after=s.credits;
  act('event','daily');
  check('one event reward per period',after>before&&s.credits===after);
  allianceCommand.activity('construction',5,now+86400000);
  check('daily event resets',Object.keys(g.periods).filter(k=>k.startsWith('daily:')).length>=2);
  persist();return results;
 });
 await page.reload();
 await page.evaluate(()=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());openMainTab('alliance');});
 assert.equal(await page.locator('.ac h2').textContent(),'Smoke Test');
 assert.deepEqual(errors,[]);
 console.log([...report,'save restored after reload','no uncaught browser errors'].join('\n'));
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
