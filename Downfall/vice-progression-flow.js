/* A small progression layer over the native district and squad rules. */
(()=>{
'use strict';
const esc=s=>htmlText(String(s??''));
const BASE=[50,140,4];
function districtPay(node){
 const tier=soloNodeTier(node),scale=1+Math.max(0,tier-1)*.18;
 return BASE.map(value=>Math.round(value*scale));
}
function eligible(node){
 return node?.id&&layerOf(node)==='city'&&!save.prestige&&!node.cityBoss&&!node.boss&&!node.stock&&!node.rally&&!node.facility&&!node.ally&&!prismPatrolActive(node);
}
function districtAvailable(node){
 if(!eligible(node))return false;
 const id=sectorIndex(node.x,node.y),tier=soloNodeTier(node),rank=level('core');
 if(tier<Math.max(1,rank-2)||save.districtIntelAwards?.[id])return false;
 // A returning squad must not create a second first-clear or retroactively award a previously cleared district.
 return !nodes.some(n=>eligible(n)&&save.cleared[n.id]&&sectorIndex(n.x,n.y)===id);
}
function districtVictory(node){
 if(!districtAvailable(node))return '';
 const district=sectorIndex(node.x,node.y),pack=districtPay(node);
 (save.districtIntelAwards??={})[district]=true;
 give(pack);
 incoming('District intel cache · '+sectorLabel(district,'city'),'First patrol cleared in this district. '+costText(pack)+' deposited. Each eligible district rewards once.',null,'District Contracts');
 return ' District intel bonus: '+costText(pack)+'.';
}
function missingStrains(network){
 return missingNetworkViruses(network).map(v=>{
  if(!virusUnlocked(v))return {v,detail:'Unlock at HQ '+v.hq};
  if(readyVirusTiers(v).some(n=>n>0))return {v,detail:'Assign it to this squad'};
  const required=virusTiers[v.id]?.[0]?.hq||1;
  if(virusLabLevel(v)<required){
   const yard=level('yard');
   return {v,detail:(yard<required?'Raise Payload Sandbox to Lv. '+required+', then ':'')+'upgrade '+v.building+' to Lv. '+required+' and train one'};
  }
  return {v,detail:trainingJobs().some(job=>job.id===v.id)?'Collect the active batch when it finishes':'Train and collect one in '+v.building};
 });
}
function battleReadiness(node,network,scanned){
 if(!node||!network||!scanned)return '';
 const missing=missingStrains(network),intel=districtAvailable(node)?'<p><strong>New district intel cache:</strong> '+esc(costText(districtPay(node)))+' on your first patrol victory here.</p>':'';
 if(!missing.length&&!intel)return '';
 return '<section class="vice-battle-readiness" aria-label="Operation readiness">'+(missing.length?'<h3>Before you deploy</h3><ul>'+missing.map(({v,detail})=>'<li><b>'+esc(v.name)+'</b><span>'+esc(detail)+'</span></li>').join('')+'</ul>'+
  (missing.some(row=>!readyVirusTiers(row.v).some(n=>n>0))?'<button type="button" data-progression-virus="'+esc(missing.find(row=>!readyVirusTiers(row.v).some(n=>n>0)).v.id)+'">Open Virus Labs</button>':''):'')+intel+'</section>';
}
function campaignCard(){
 const hq=level('core'),last=hq>=21?30:save.prestige?20:10,boss=campaignBossRequired(Math.min(last+1,hq+1));
 if(!boss)return '';
 const node=siteById('city-boss-'+boss);
 if(!node)return '';
 const finale=siteById('city-boss-'+last)?.name||(save.prestige?'Obsidian Sovereign':'Root Colossus');
 const stage=hq>=21?'Null Stage Prestige':save.prestige?'Helix (HQ 21)':'Obsidian (HQ 11)';
 const target=boss===last?'Final district boss · required for '+stage:
  'Next uncleared district boss · defeat it to open the HQ '+(boss+1)+' district tier';
 const handoff=boss<last&&hq>=last?'<small>Before '+stage+': finish the district bosses, ending with '+esc(finale)+' at HQ '+last+'.</small>':'';
 return '<section class="vice-campaign-next"><span><small>DISTRICT CAMPAIGN</small><strong>'+esc(node.name)+'</strong><span>HQ '+boss+' · '+target+'</span>'+handoff+'</span><button type="button" data-target="'+esc(node.id)+'">Locate boss</button></section>';
}
window.ViceProgressionFlow={districtPay,districtAvailable,districtVictory,missingStrains,battleReadiness,campaignCard};
})();
