/* The dossier is read-only. Buildings, equipment and costs come from the upgrade planner. */
(()=>{
'use strict';
const themes=[
 ['Breakwater Signal','cyberverse-ui/solo-hq-campus.webp','#8ddfe2','01'],
 ['Bridge Relays','first-signal/map-beacon.webp','#9dd69d','02'],
 ['Copper Line','cyberverse-ui/solo-facilities/server.webp','#f5aa78','03'],
 ['NAND Archive','vice-interiors/labs.webp','#bc9cfa','04'],
 ['Miner’s Watch','cyberverse-ui/solo-facilities/salvage.webp','#acd989','05'],
 ['Hostile Segment','events/siege-banner.webp','#ef867c','06'],
 ['Dark Mesh','vice-classes/command.webp','#93d8ff','07'],
 ['Cold Vaults','events/vault-banner.webp','#81e4e7','08'],
 ['Backbone Gate','cyberverse-ui/solo-facilities/core.webp','#efa0fd','09'],
 ['Obsidian Ascension','prestige/network.webp','#e5bbec','10'],
 ['Obsidian Outpost','vice-interiors/prestige.webp','#edb984','11'],
 ['Jade Refinery','prestige/mine.webp','#95dfab','12'],
 ['Wave Core','prestige/dynamo.webp','#8dcefc','13'],
 ['Nullglass Reach','prestige/nullglass.webp','#aebaff','14'],
 ['Armory Lattice','prestige/aegis.webp','#f2ca80','15'],
 ['Synapse Ward','prestige/synapse.webp','#d9a4fa','16'],
 ['Matter Loom','prestige/loom.webp','#f2a4d4','17'],
 ['Echo Underpass','alliance-command/command-district.webp','#8de1d4','18'],
 ['Sovereign Rim','prestige/boss.webp','#e8a1a0','19'],
 ['Sovereign Crossing','vice-interiors/city.webp','#f2c886','20'],
 ['First Helix Relay','first-signal/nano-core.webp','#b4a9ff','21'],
 ['Glass Meridian','events/signal-banner.webp','#a4dcf1','22'],
 ['Iridescent Yard','cyberverse-ui/virus-ghost.webp','#a2f0ce','23'],
 ['Aurora Switch','hardware/switch.webp','#a9c7fb','24'],
 ['Ember Foundry','hardware/map-bastion-foundry.webp','#fca98a','25'],
 ['Prism Traverse','events/trials-banner.webp','#f7cb88','26'],
 ['Crystal Veins','hardware/map-meridian-vault.webp','#b7aafb','27'],
 ['Overmind Perimeter','vice-interiors/elabs.webp','#e99eea','28'],
 ['Helix Crown','cyberverse-ui/solo-facilities/lab.webp','#9ce7fd','29'],
 ['Final Helix','alliance-command/command-horizon.webp','#dcd0fa','30']
];
const esc=v=>htmlText(String(v??''));
function theme(rank){return themes[Math.max(0,Math.min(themes.length-1,rank-1))];}
const styling=(rank)=>{const [,art,ink]=theme(rank);return '--hqr-art:url(assets/'+art+');--hqr-ink:'+ink;};
function entry(rank,maximum){
 const label=rank>=maximum?'HQ '+rank+' status':'HQ '+(rank+1)+' requirements';
 return '<button class="prestige-entry hqr-entry" type="button" data-hq-requirements-open aria-label="'+label+'" aria-haspopup="dialog" style="'+styling(rank)+'"><span class="hqr-entry-level" aria-hidden="true">'+theme(rank)[3]+'</span><span><strong>HQ '+(rank>=maximum?rank:rank+1)+'</strong><small>'+(rank>=maximum?'Campaign status':'Upgrade requirements')+'</small></span><i aria-hidden="true">›</i></button>';
}
const stateName={ready:'Ready',missing:'Needed',working:'Underway'};
function render(rank,plan){
 const [name]=theme(rank),next=plan?.next||rank,through=plan?plan.rows.filter(row=>row.state==='ready').length:0;
 const subtitle=plan?(plan.job?'Upgrade underway':plan.gate||(!plan.affordable?'Gather the remaining materials.':'Ready to start at the Kernel Tower.')):'The Kernel Tower is at its highest level.';
 const hero='<section class="pa-hero hqr-hero"><div><span class="pa-kicker">HQ '+rank+' · '+esc(name)+'</span><h2 id="paTitle">'+(plan?'HQ '+next+' Requirements':'HQ '+rank+' Campaign')+'</h2><p>'+esc(subtitle)+'</p></div><span class="hqr-hero-rank" aria-hidden="true">'+String(next).padStart(2,'0')+'</span></section>';
 if(!plan)return '<div class="pa-content hqr-content" style="'+styling(rank)+'">'+hero+(rank===30?'<div class="pa-actions"><button type="button" data-helix-locate="30">Locate the final Helix district</button><button type="button" data-chapter-open="null">Null Stage Prestige</button></div>':'')+'</div>';
 const rows=plan.rows.map(({name,detail,state,route})=>'<li data-met="'+(state==='ready')+'"><button type="button" data-'+route[0]+'="'+esc(route[1])+'" class="hqr-row"><span class="pa-mark" aria-hidden="true">'+(state==='ready'?'✓':state==='working'?'◷':'·')+'</span><span class="pa-label"><b>'+esc(name)+'</b><small>'+esc(detail)+'</small></span><strong class="pa-value">'+stateName[state]+'</strong></button></li>').join('');
 const supplies=plan.materials.map(({name,have,need,short})=>'<li data-met="'+!short+'"><span class="pa-mark" aria-label="'+(short?'Needed':'Ready')+'">'+(short?'·':'✓')+'</span><span class="pa-label"><b>'+esc(name)+'</b></span><strong class="pa-value">'+esc(num(have))+' / '+esc(num(need))+'</strong></li>').join('');
 const glass=!plan.job&&plan.materials.find(m=>m.name==='Nullglass');
 const glassHint=glass?.short?window.ViceNullglassProgression?.upgradeHint(glass.short)||'':'';
 const sovereign=rank===20&&plan.gate&&typeof ViceUpgradePlan.sovereigntyChecklist==='function'?ViceUpgradePlan.sovereigntyChecklist():'';
 return '<div class="pa-content hqr-content" style="'+styling(rank)+'">'+hero+
  (plan.job?'<section class="pa-req"><h3>Time remaining</h3><time data-clock="'+plan.job.end+'">'+esc(queueClock(plan.job))+'</time></section>':(supplies?'<section class="pa-req"><div class="pa-req-head"><h3>Upgrade materials</h3><span class="pa-count">Have / Required</span></div><ul class="pa-list">'+supplies+'</ul>'+glassHint+'</section>':''))+
  '<section class="pa-req"><div class="pa-req-head"><h3>Upgrade checklist</h3><span class="pa-count">'+through+' / '+plan.rows.length+' ready</span></div><ul class="pa-list hqr-checks">'+rows+'</ul></section>'+sovereign+
  '<div class="pa-actions"><button type="button" class="pa-primary" data-facility="core">Open Kernel Tower</button></div></div>';
}
window.ViceHQRequirements=Object.freeze({theme,entry,render});
})();
