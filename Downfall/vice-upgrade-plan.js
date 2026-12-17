/* Read-only HQ planner: all requirements and costs come from the existing campaign. */
(()=>{
'use strict';
const names=['Parts','Data','Cells','Nullglass','Helix Crystal'];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function snapshot(){
 const rank=level('core'),next=rank+1;
 if(next>maxHq)return null;
 const tower=facilities.find(f=>f.id==='core'),job=constructionProject('core'),gate=constructionGate('core');
 const rows=[], push=(name,state,detail,route)=>rows.push({name,state,detail,route});
 const inspect=id=>({f:facilities.find(f=>f.id===id),lv:level(id),build:constructionProject(id)});
 for(const id of supportIds){
  const {f,lv,build}=inspect(id),required=supportLevel();
  const ready=supportReady(id);
  const detail=ready?'Lv. '+lv+' · Online and staffed':build?'Upgrade in progress':lv<required?'Raise to Lv. '+required+' (now '+lv+')':!active(f)?'Power this building on':'Assign at least one operator';
  push(f.name,ready?'ready':build?'working':'missing',detail,['facility',id]);
 }
 for(const id of hqBuildingIds){
  const {f,lv,build}=inspect(id);
  push(f.name,lv>=rank?'ready':build?'working':'missing','Lv. '+lv+' / '+rank+(build?' · Upgrading':''),['facility',id]);
 }
 const gear=hqRequirements(next);
 for(const slot of gear?.slots||[]){
  const lv=effectiveRigLevel(slot);
  push(rigParts[slot],lv>=gear.target?'ready':'missing','Gear Lv. '+lv+' / '+gear.target+(rigMax(slot)<gear.target?' · Fit a higher Mark first':''),['open-gear-goal',slot]);
 }
 if(save.prestige||rank===10){
  const boss=campaignBossRequired(next);
  if(boss)push('Campaign boss','missing','Defeat the HQ '+boss+' boss',['target','city-boss-'+boss]);
 }
 const cost=buildCost(tower),balance=[save.parts,save.data,save.cells,cost.nullglass?refineryState().balance:0,window.ViceHelix?.stock(save)||0];
 const materials=[...cost,Number(cost.nullglass)||0,Number(cost.helix)||0].map((need,i)=>({name:names[i],need,have:Math.max(0,Math.floor(balance[i]||0)),short:Math.max(0,Math.ceil(need-(balance[i]||0)))})).filter(m=>m.need>0);
 const shortage=materials.filter(m=>m.short).sort((a,b)=>b.short/Math.max(1,b.need)-a.short/Math.max(1,a.need))[0];
 const guidance=shortage&&({Parts:['facility','salvage','Open ASIC Miner Rack'],Data:['facility','server','Open NVMe SSD Array'],Cells:['facility','cells','Open Power Supply'],Nullglass:['menu','refinery','Open Nullglass Refinery'],'Helix Crystal':window.ViceHelix?.active(save)?['helix-locate',Math.max(21,rank),'Find a Helix resource site']:null}[shortage.name]);
 return {rank,next,rows,materials,job,gate,affordable:canPay(cost),guidance};
}
const states={ready:'Ready',working:'Underway',missing:'Needed'};
const row=r=>'<li><button type="button" data-'+r.route[0]+'="'+esc(r.route[1])+'" aria-label="'+esc(r.name+': '+r.detail)+'"><span><strong>'+esc(r.name)+'</strong><small>'+esc(r.detail)+'</small></span><b data-plan-state="'+r.state+'">'+states[r.state]+'</b></button></li>';
function render(plan=snapshot()){
 if(!plan)return '';
 const {rank,next,rows,materials,job,gate,affordable,guidance}=plan,ready=rows.filter(r=>r.state==='ready').length;
 const missing=rows.filter(r=>r.state!=='ready'),done=rows.filter(r=>r.state==='ready');
 const crossing=rank===20&&window.ViceHelix?.active(save);
 return '<details class="vp-upgrade" data-vice-upgrade-plan '+(crossing?'open':'')+'><summary><span><small>'+(crossing?'SOVEREIGN DEFEATED':'KERNEL TOWER')+'</small><strong>HQ '+next+' upgrade checklist</strong></span><b>'+(crossing&&!job&&!gate&&affordable?'Ready to build':ready+' / '+rows.length+' ready')+'</b></summary><div class="vp-upgrade-body">'+
  (crossing?'<p>Helix Age is open. Keep your gear, troops and completed campaign. Finish the upgrade below to enter the first Helix district.</p>':'')+
  '<p>'+ (job?'Upgrade in progress · <time data-clock="'+job.end+'">'+esc(queueClock(job))+'</time>':gate?esc(gate):affordable?'Ready to start at the Kernel Tower.':'Requirements met. Gather the remaining materials.')+'</p>'+
  (job?'':'<dl aria-label="Upgrade materials">'+materials.map(m=>'<div><dt>'+esc(m.name)+'</dt><dd>'+esc(num(m.have))+' / '+esc(num(m.need))+(m.short?' <span>'+esc(num(m.short))+' short</span>':'')+'</dd></div>').join('')+'</dl>')+
  (crossing&&!job?'<div class="vp-upgrade-supply"><button type="button" data-facility="core">Open Kernel Tower</button></div>':'')+
  (!job?(window.ViceNullglassProgression?.upgradeHint(materials.find(m=>m.name==='Nullglass')?.short)||''):'')+
  (!job&&guidance&&guidance[1]!=='refinery'?'<div class="vp-upgrade-supply"><button type="button" data-'+guidance[0]+'="'+guidance[1]+'">'+guidance[2]+'</button><small>'+(guidance[1]==='refinery'?'See field rewards and refinery batches.':guidance[0]==='helix-locate'?'Mine a Crystal Vein or clear a Helix relay.':'Check power and staffing to raise production.')+'</small></div>':'')+
  (missing.length?'<h3>What’s left</h3><ul>'+missing.map(row).join('')+'</ul>':'')+
  (done.length?'<details class="vp-upgrade-ready"><summary>'+done.length+' completed '+(done.length===1?'requirement':'requirements')+'</summary><ul>'+done.map(row).join('')+'</ul></details>':'')+
 '</div></details>';
}

function sovereigntyChecklist(inBrief=false){
 if(!save.prestige||level('core')!==20)return '';
 const node=siteById('city-boss-20');
 if(!node||bossDefeated(node))return '';
 const rows=[], push=(name,ready,detail,route)=>rows.push({name,state:ready?'ready':'missing',detail,route});
 const prior=campaignBossRequired(20);
 if(prior)push('Earlier district bosses',false,'Defeat the HQ '+prior+' boss first',['target','city-boss-'+prior]);
 for(const id of ['synapse','aegis']){
  const f=facilities.find(entry=>entry.id===id),rank=level(id),queued=constructionProject(id);
  const quote=rank<10&&buildCost(f);
  rows.push({name:f.name,state:rank>=10?'ready':queued?'working':'missing',detail:'Lv. '+rank+' / 10'+(queued?' · Upgrade underway':quote?' · Next upgrade costs '+costText(quote):''),route:['facility',id]});
 }
 const levels=save.soloToolkit?.levels||{},tier=soloNodeTier(node)-1;
 // Offer the lowest outstanding prerequisite cache; a higher one may itself be locked.
 const toolkitIds=['cracker','water'],needed=toolkitIds.map(id=>levels[id]||0);
 const nextTier=Math.min(tier,Math.max(1+prestigeOffset(),Math.min(...needed)+1));
 const candidates=soloTierSources(nextTier);
 const accessible=candidates.find(candidate=>!soloAccessReason(candidate)&&soloDownloads(candidate).some(item=>toolkitIds.includes(item.id)&&(levels[item.id]||0)<item.tier));
 for(const id of toolkitIds){
  const rank=levels[id]||0;
  const specific=candidates.find(candidate=>!soloAccessReason(candidate)&&soloDownloads(candidate).some(item=>item.id===id&&rank<item.tier));
  const next=rank<tier&&(specific||accessible);
  const exact=next&&soloDownloads(next).some(item=>item.id===id);
  const pending=save.cacheDownload?.id===id&&save.cacheDownload?.tier>rank;
  rows.push({name:soloToolNames[id],state:rank>=tier?'ready':pending?'working':'missing',detail:'Lv. '+rank+' / '+tier+(pending?' · Download underway':next?(exact?' · Find next cache':' · Recover the earlier cache first'):rank<tier?' · Open Hacking Terminal':''),route:next?['target',next.id]:['hq20-toolkit','1']});
 }
 const ready=rows.filter(r=>r.state==='ready').length;
 return '<details class="vp-upgrade" open><summary><span><small>HQ 20 · CHAPTER FINALE</small><strong>Obsidian Sovereign checklist</strong></span><b>'+ready+' / '+rows.length+' ready</b></summary><div class="vp-upgrade-body">'+
  '<p>Unlock Helix Age by defeating the Sovereign. This checklist covers access. The boss brief shows your chosen squad’s power, required strains, attack packet and win chance.</p>'+
  '<ul>'+rows.map(row).join('')+'</ul><div class="vp-upgrade-supply">'+(inBrief?'':'<button type="button" data-target="'+esc(node.id)+'">Locate Obsidian Sovereign</button>')+'<button type="button" data-hq20-toolkit>Open Hacking Terminal</button><button type="button" data-menu="yard">Open Virus Labs</button></div>'+
  '<p>Clear a toolkit cache’s defenders, then start its download in the target brief. Firewall Firmware is for mining, not this boss. Reaching the attack minimum lets you try; it does not guarantee a win.</p></div></details>';
}
function handoff(){
 if(!save.prestige||level('core')!==20)return '';
 return window.ViceHelix?.active(save)?render():sovereigntyChecklist();
}
window.ViceUpgradePlan={snapshot,render,handoff,sovereigntyChecklist};
})();
