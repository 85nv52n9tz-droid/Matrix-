/* VICE Campaign: credit qualifying native actions, never gate an existing save. */
(()=>{
 'use strict';
 const chapters=[
  {number:1,name:'First Signal',short:'HQ 1–10',description:'Find the operator who sent the city’s last uncorrupted message.',color:'cyan'},
  {number:2,name:'Obsidian Circuit',short:'HQ 11–20',description:'Follow an erased evacuation record into the shadow network.',color:'violet'},
  {number:3,name:'The Helix Age',short:'HQ 21–30',description:'Open the crystal network and decide how Meridian uses it.',color:'gold'}
 ];
 const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const claimChoices={20:{publish:'Release the record',safeguard:'Protect the witnesses'}};
 const allowed=new Set(['hq','scan','gather','assault','research','training','boss']);
 const links={hq:['hideout','Open Command HQ'],scan:['map','Open World Map'],gather:['map','Find a mine'],assault:['map','Find a target'],research:['research','Open Research'],training:['yard','Open Virus Labs'],boss:['boss','Locate the World Boss']};
 function create(api,source){
  const missions=[...source].sort((a,b)=>a.hq-b.hq);
  if(missions.length!==30||missions.some((m,i)=>m.hq!==i+1||!allowed.has(m.kind)||!Number.isFinite(m.target)||m.target<1))throw new Error('Campaign mission data is incomplete.');
  const state=()=>api.player().viceCampaign??={claims:{},choices:{}};
  let recent=0;
  function milestoneReward(rank){
   if(rank<=10)return [120+45*rank,85+30*rank,6+4*rank];
   if(rank<=20)return [1350+220*(rank-10),900+160*(rank-10),70+13*(rank-10)];
   return [5400+320*(rank-20),3800+240*(rank-20),240+19*(rank-20)];
  }
  function owns(rank){return !!state().claims[rank];}
  function current(){return missions.find(m=>!owns(m.hq));}
  function status(m=current()){
   if(!m)return null;
   const hq=api.value('hq',m),actual=Math.max(0,Math.min(m.target,Math.floor(Number(api.value(m.kind,m))||0)));
   return {hq,actual,ready:hq>=m.hq&&actual>=m.target&&current()?.hq===m.hq};
  }
  function claim(rank,choice){
   const row=current(),options=claimChoices[rank];
   if(row?.hq!==rank||!status(row)?.ready||(options&&!Object.hasOwn(options,choice)))return false;
   const ledger=state();
   if(options)ledger.choices[rank]=choice;
   ledger.claims[rank]=true;recent=rank;
   const reward=milestoneReward(rank);
   api.reward(reward);
   api.persist();
   return {row,reward,isFinale:rank%10===0};
  }
  function render(selection=0){
   const next=current(),hq=api.value('hq'),index=Number.isInteger(selection)&&selection>=1&&selection<=3?selection-1:Math.min(2,Math.floor(((next?.hq||30)-1)/10));
   const c=chapters[index],from=index*10+1,to=from+9,arc=missions.slice(from-1,to);
   const active=next?.hq>=from&&next?.hq<=to?next:null, done=arc.filter(m=>owns(m.hq)).length;
   const start='<section class="vc-campaign" aria-label="VICE Campaign" data-color="'+c.color+'"><header class="vc-campaign-hero"><div><small>PORT MERIDIAN CHRONICLES</small><h2>VICE Campaign</h2><p>One city. Three story arcs. Thirty HQ milestones.</p></div><span aria-hidden="true" class="vc-campaign-mark"></span></header><nav class="vc-campaign-tabs" aria-label="Campaign chapters">'+chapters.map(ch=>'<button type="button" data-campaign-arc="'+ch.number+'" aria-pressed="'+(ch.number===c.number)+'"><b>Arc '+ch.number+'</b><small>'+ch.short+'</small></button>').join('')+'</nav>';
   let live='';
   if(active){
    const s=status(active),opts=claimChoices[active.hq],go=s.hq<active.hq?links.hq:links[active.kind];
    const action=s.ready?(opts?'<fieldset><legend>Choose how to close this chapter</legend>'+Object.entries(opts).map(([key,label])=>'<button type="button" data-campaign-claim="'+active.hq+'" data-campaign-choice="'+key+'">'+escape(label)+'</button>').join(' ')+'</fieldset>':'<button type="button" data-campaign-claim="'+active.hq+'">Complete mission &amp; receive supplies</button>'):'<button type="button" data-campaign-go="'+go[0]+'">'+go[1]+'</button>';
    live='<article class="vc-campaign-card"><small>MISSION '+(active.hq-from+1)+' / 10 · HQ '+active.hq+'</small><h3>'+escape(active.title)+'</h3><p><b>'+escape(active.speaker)+'</b><br>'+escape(active.brief)+'</p><p><strong>'+escape(active.mission)+'</strong><br><span aria-live="polite">'+(s.hq<active.hq?'Requires HQ '+active.hq+' · ':'')+s.actual+' / '+active.target+'</span></p>'+action+'</article>';
   }else if(done===10)live='<p class="vc-campaign-note">Story arc complete. Your mission log stays open below.</p>';
   else live='<p class="vc-campaign-note">Finish Arc '+(next?Math.ceil(next.hq/10):c.number)+' to open this story. HQ upgrades and fights already earned will still count.</p>';
   const branch=index===2&&owns(20)?'<p class="vc-campaign-note">'+(state().choices[20]==='publish'?'You released the Obsidian record. The district crews enter the Helix with the truth in hand.':'You protected the witnesses. Their testimony stays sealed while the crews enter the Helix.')+'</p>':'';
   const log='<details class="vc-campaign-log" '+(done===10?'open':'')+'><summary>Mission log · '+done+' / 10</summary><ol>'+arc.map(m=>'<li><strong>HQ '+m.hq+' · '+(owns(m.hq)||active?.hq===m.hq?escape(m.title):'Signal encrypted')+'</strong>'+(owns(m.hq)?'<small>'+escape(m.speaker)+'</small><p>'+escape(m.debrief)+'</p>':'')+'</li>').join('')+'</ol></details>';
   const resolved=recent&&missions[recent-1];
   const after=resolved?'<details class="vc-campaign-card" open><summary>'+(recent%10===0?'Chapter finale':'Mission debrief')+' · '+escape(resolved.title)+'</summary><p>'+escape(resolved.debrief)+'</p></details>':'';
   const finish=!next?'<p class="vc-campaign-note"><b>Story complete.</b> The World Map and your operator remain playable.</p>':'';
   return start+'<div class="vc-campaign-intro"><h3>'+escape(c.name)+'</h3><p>'+escape(c.description)+'</p><progress max="10" value="'+done+'" aria-label="Chapter missions completed"></progress></div>'+after+branch+live+log+finish+'</section>';
  }
  return {render,claim,status,current};
 }
 function install(source){
  const value=(kind,m)=>({
   hq:()=>level('core'),scan:()=>save.scanCount,gather:()=>save.gatherRuns,
   assault:()=>Object.values(save.cleared||{}).filter(Boolean).length+(save.prestige?10:0),
   research:()=>researchSum(),training:()=>coreProgress('trained'),
   boss:()=>((m.target<=10&&save.prestige)||!!save.worldBossState?.defeated?.['city-boss-'+m.target])?m.target:0
  }[kind]?.()||0);
  const campaign=create({player:()=>save,value,reward:give,persist},source);
  let selection=0;
  document.addEventListener('click',event=>{
   if(screen!=='missions'||missionView!=='campaign')return;
   const button=event.target.closest('[data-campaign-arc],[data-campaign-claim],[data-campaign-go]');
   if(!button)return;
   if(button.dataset.campaignArc){selection=Number(button.dataset.campaignArc);render();return;}
   if(button.dataset.campaignClaim){
    const confirmed=campaign.claim(Number(button.dataset.campaignClaim),button.dataset.campaignChoice);
    if(confirmed){window.ViceSignalSiegeEvent?.record('campaign',1,Date.now(),String(confirmed.row.hq));persist();selection=0;notice((confirmed.isFinale?'Chapter complete':'Mission complete')+' · '+confirmed.row.title,'loot');sync();render();}
    return;
   }
   const target=button.dataset.campaignGo;
   if(target==='boss'){openMainTab('map');if(mapLayer!=='city')changeMapLayer('city');$('campaignBossButton')?.click();return;}
   if(['map','hideout','yard','research'].includes(target)){openMainTab(target);if(target==='map'&&mapLayer!=='city')changeMapLayer('city');}
  });
  return {...campaign,html:()=>campaign.render(selection)};
 }
 window.ViceCampaign={create,install};
})();
