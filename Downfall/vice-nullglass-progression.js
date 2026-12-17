/* Optional earnable progression alongside the same refinery limits. */
(()=>{
'use strict';
const day=t=>new Date(t).toISOString().slice(0,10);
const DAILY=2;
const ledger=()=>save.nullglassProgression??={days:{},bosses:{}};
function award(n){
 const r=refineryState();r.balance=(Number(r.balance)||0)+n;
 notice('+'+n+' Nullglass earned','loot');
}
function firstClear(node,already){
 const match=node?.cityBoss&&/^city-boss-(1[1-9]|2[0-9]|30)$/.exec(node.id);
 if(!save.prestige||already||!match||!save.worldBossState?.defeated?.[node.id])return 0;
 const state=ledger(),rank=Number(match[1]),amount=rank===11||rank>=25?4:rank<=16?2:3;
 if(rank>=21&&(!node.helixBoss||!window.ViceHelix?.active(save)))return 0;
 if(state.bosses[node.id])return 0;
 state.bosses[node.id]=amount;award(amount);return amount;
}
function activity(kind,t=Date.now()){
 if(!save.prestige||!['scan','gather'].includes(kind)||!Number.isFinite(t)||t>Date.now()+5000||t<Date.now()-7*86400000)return 0;
 const key=day(t),state=ledger(),row=state.days[key]??={};
 if(row[kind]||row.paid)return 0;
 row[kind]=true;
 if(!row.scan||!row.gather)return 0;
 row.paid=true;award(DAILY);
 const cutoff=day(Date.now()-8*86400000);
 for(const d of Object.keys(state.days))if(d<cutoff)delete state.days[d];
 return DAILY;
}
function html(){
 if(!save.prestige)return '';
 const row=save.nullglassProgression?.days?.[day(Date.now())];
 const rowLabel=(done,label)=>'<li><b>'+(done?'Done':'Open')+'</b> '+label+'</li>';
 return '<section class="vice-refinery-section vice-field-glass" aria-label="Earn Nullglass"><h3>Earn Nullglass in the field</h3><p>Complete both jobs on the same UTC day for <strong>2 Nullglass</strong>. No materials or refinery batch spent.</p><ul>'+rowLabel(row?.scan,'Complete a World Map target scan')+rowLabel(row?.gather,'Return from a World Map mining run')+'</ul><p>'+(row?.paid?'Daily cache earned. ':'')+'First Prestige boss wins also award Nullglass: 4 at HQ 11, 2 at HQ 12–16 and 3 at HQ 17–20.'+(window.ViceHelix?.active(save)?' First Helix boss wins grant 3 at HQ 21–24 and 4 at HQ 25–30.':'')+'</p><button type="button" data-menu="map">Open World Map</button></section>';
}
function upgradeHint(short){
 const n=Math.max(0,Math.ceil(Number(short)||0));if(!n||!save.prestige)return '';
 const r=refineryState(),today=save.nullglassProgression?.days?.[day(Date.now())];
 const refinery='<button type="button" data-menu="refinery">Open Refinery</button>';
 const map='<button type="button" data-nullglass-map>Open World Map</button>';
 const boss=siteById('city-boss-'+(campaignBossRequired(level('core')+1)||level('core')));
 let advice,action;
 if(r.used<refineryLimit&&canPay(refineryCost(r.used))){
  advice='Your next Refinery batch is ready and yields 1–5 Nullglass.';action=refinery;
 }else if(!today?.paid){
  advice=today?.scan?'Return from a World Map mining run today for 2 Nullglass.':today?.gather?'Complete a World Map target scan today for 2 Nullglass.':'Complete a World Map target scan and mining run today for 2 Nullglass.';action=map;
 }else if(boss&&!bossDefeated(boss)&&!locked(boss)&&!soloAccessReason(boss)){
  advice='Your first win against '+htmlText(boss.name)+' awards Nullglass.';action='<button type="button" data-target="'+htmlText(boss.id)+'">Locate campaign boss</button>';
 }else{
  advice=r.used>=refineryLimit?'Today’s Refinery batches and field cache are used. Both reset at 00:00 UTC.':'The daily field cache is claimed. Check the next Refinery batch’s material costs.';action=refinery;
 }
 return '<div class="vp-upgrade-supply vice-nullglass-hint"><div><strong>You’re '+num(n)+' Nullglass short</strong><small>'+advice+'</small></div>'+action+'</div>';
}
window.ViceNullglassProgression={firstClear,activity,html,upgradeHint};
})();
