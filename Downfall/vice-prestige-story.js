/* Obsidian Dispatches: five optional chapters using native campaign results. */
(()=>{
'use strict';
const chapters=[
 {id:'first-light',hq:11,title:'First Light Below',sub:'RECOVERY / 01',
  story:'A voice keeps repeating a dawn report beneath Breakwater. Mara wants the people on that frequency found. Ash wants the server that’s keeping them there.',
  tasks:[['scan',2,'Read two different Obsidian targets','map'],['boss',1,'Defeat Gilded Warden','boss']],glass:1,lot:1400},
 {id:'silent-depots',hq:13,title:'The Silent Depots',sub:'SUPPLY / 02',
  story:'The lower districts have food and power, but the depot schedules have been locked. Follow the manifests before another freight train disappears.',
  tasks:[['wins',4,'Win four different Obsidian patrols','map'],['tool',13,'Bring all three toolkit tools to Lv. 13','map']],glass:1,lot:2200},
 {id:'out-of-phase',hq:15,title:'Out of Phase',sub:'SIGNAL / 03',
  story:'Every terminal shows a different time. Ash can reconcile the records, but first Mara needs a reliable route to get a squad back out.',
  tasks:[['study',2,'Complete two Lv. 11+ research ranks','research'],['boss',5,'Defeat Crucible Prime','boss']],glass:2,lot:3500},
 {id:'shadow-relay',hq:17,title:'The Shadow Relay',sub:'PROTECTION / 04',
  story:'The Relay voice is not a recording. It is a chain of people borrowing one another’s radios, and the city is closing the path one relay at a time.',
  tasks:[['tool',17,'Bring all three toolkit tools to Lv. 17','map'],['wins',12,'Win twelve different Obsidian patrols','map']],glass:2,lot:5000},
 {id:'after-dawn',hq:20,title:'After the Dawn',sub:'FINAL TRANSMISSION / 05',
  story:'At the center, the Sovereign is still protecting a city that no longer exists. Break its hold, then decide whether the recovered network should reopen as a relay or an archive.',
  tasks:[['boss',10,'Defeat the Obsidian Sovereign','boss'],['tool',20,'Bring all three toolkit tools to Lv. 20','map']],glass:2,lot:7200}
];
const E=s=>htmlText(String(s??''));
const row=(n,t)=>Math.max(0,Math.min(n,t));
function facts(){
 const levels=save.soloToolkit?.levels||{};
 return {
  scan:Object.keys(save.targetScans||{}).filter(k=>/^node:prestige-/.test(k)).length,
  wins:Object.keys(save.cleared||{}).filter(k=>/^prestige-/.test(k)&&save.cleared[k]>0).length,
  boss:Object.keys(save.worldBossState?.defeated||{}).filter(k=>/^city-boss-(1[1-9]|20)$/.test(k)&&save.worldBossState.defeated[k]).length,
  tool:Math.min(levels.cracker||0,levels.water||0,levels.firewall||0),
  study:researchNodes.reduce((n,x)=>n+(x.hq>=11?(save.tech?.[x.id]||0):0),0)
 };
}
function summary(){
 if(!save.prestige)return {facts:{},chapters:[]};
 const f=facts(),log=save.obsidianDispatches||{};
 return {facts:f,chapters:chapters.map(c=>({...c,choice:log[c.id],unlocked:level('core')>=c.hq,ready:level('core')>=c.hq&&c.tasks.every(([key,n])=>f[key]>=n)}))};
}
const labels={map:'World Map',boss:'Locate next boss',research:'Research'};
function claim(id,choice){
 if(!['relay','archive'].includes(choice)||!save.prestige)return false;
 const card=summary().chapters.find(c=>c.id===id);
 if(!card?.ready||card.choice)return false;
 const log=save.obsidianDispatches??={};
 log[id]=choice;
 const gain=choice==='relay'?[card.lot,Math.round(card.lot*.36),8]:[Math.round(card.lot*.40),card.lot,8];
 give(gain);refineryState().balance+=card.glass;
 const fate=choice==='relay'?'Mara forwarded the signal to the district shelters.':'Ash copied the record into the city archive.';
 incoming('Obsidian Dispatch · '+card.title,fate+' Recovered '+costText(gain)+' and '+card.glass+' Nullglass.',null,'Command');
 persist();notice('Dispatch finished · '+card.glass+' Nullglass','loot');
 return true;
}
function open(where){
 if(where==='research'){openMainTab('research');return;}
 openMainTab('map');if(mapLayer!=='city')changeMapLayer('city');
 if(where==='boss')$('campaignBossButton').click();
}
function html(){
 if(!save.prestige)return '';
 const {facts:f,chapters:list}=summary(),done=list.filter(c=>c.choice).length,next=list.find(c=>c.unlocked&&!c.choice);
 return '<section class="vod-board" aria-label="Obsidian Dispatches"><header><div><small>PRESTIGE CAMPAIGN</small><h2>Obsidian Dispatches</h2><p>Follow the signal below Breakwater. Five optional chapters, tracked through your real World Map and research activity.</p></div><b>'+done+' / 5</b></header><div class="vod-chapters">'+list.map(c=>{
 const status=c.choice?'Resolved':!c.unlocked?'HQ '+c.hq:c.ready?'Choose an outcome':'In progress';
 return '<details class="vod-chapter" '+(c===next?'open':'')+'><summary><span><small>'+E(c.sub)+'</small><b>'+E(c.title)+'</b></span><strong>'+status+'</strong></summary>'+
 '<div class="vod-inner"><p>'+E(c.story)+'</p>'+(!c.unlocked?'<p>Chapter opens at HQ '+c.hq+'.</p>':'<ul>'+c.tasks.map(([key,n,label,route])=>'<li><span>'+E(label)+'</span><b>'+row(f[key],n)+' / '+n+'</b>'+(f[key]<n?'<button type="button" data-obsidian-go="'+route+'">'+labels[route]+'</button>':'')+'</li>').join('')+'</ul>')+
 (c.choice?'<p class="vod-fate">'+(c.choice==='relay'?'You reopened the link to the district shelters.':'You kept the signal in the city archive.')+'</p>':c.ready?'<p>Both outcomes recover '+c.glass+' Nullglass. Choose what happens to the signal.</p><div class="vod-choice"><button type="button" data-obsidian-claim="'+c.id+'" data-obsidian-choice="relay">Restore the relay · more Parts</button><button type="button" data-obsidian-claim="'+c.id+'" data-obsidian-choice="archive">Save the archive · more Data</button></div>':'')+
 '</div></details>';
 }).join('')+'</div></section>';
}
window.VicePrestigeStory={summary,html,claim,open};
})();
