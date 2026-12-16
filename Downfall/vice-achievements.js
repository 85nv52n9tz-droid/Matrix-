(()=>{
'use strict';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const n=x=>Math.max(0,Number(x)||0), fmt=x=>n(x).toLocaleString('en-GB');
const levels=[100000,1000000,10000000];
const data=s=>s.viceAchievements??={gather:0,ghost:{},pins:[]};
const designs={
strike:['First Strike','Defeat three targets.','#47eaff','M22 18l29 33m11-33L33 51m-6-2l8 8m14-8l9 8'],
defence:['Hold the Line','Win your first HQ defence.','#aa84ff','M27 55V30h7V20h16v10h7v25Zm11 0V42h8v13'],
gather:['Salvage Veteran','Gather resources and return them to HQ.','#ffd66e','M21 52h43m-37 0 14-32 17 32M29 41h27m-14-22v34'],
wave:['First Wave','Finish among the top rookies in Signal Rush.','#35edee','M43 38 30 59m13-21 13 21M36 52h15m-17-18a12 12 0 0 1 18 0m-25-7a22 22 0 0 1 32 0'],
runner:['Ghostlight Runner-Up','Place second in a Ghostlight event.','#b182ff','M22 39q20-27 42 0-22 27-42 0Zm21-9v18'],
champion:['Ghostlight Champion','Earn three Ghostlight first-place finishes.','#86ff93','M22 42l-4-15 14 8 11-15 11 15 14-8-5 15-4 10H27Z']
};
const atlasIndex={strike:[0,0],defence:[100,0],gather:[0,50],wave:[100,50],runner:[0,100],champion:[100,100]};
function art(id){const [x,y]=atlasIndex[id];return '<span class="va-medal" aria-hidden="true" style="--badge-x:'+x+'%;--badge-y:'+y+'%"></span>';}
function recordGhostlight(s,week,rank){
 if(!Number.isInteger(week)||week<1||!Number.isInteger(rank)||rank<1)return false;
 const a=data(s);a.ghost??={};if(Object.hasOwn(a.ghost,week))return false;
 a.ghost[week]=rank;return true;
}
function snapshot(s){
 const a=data(s), scores=Object.values(a.ghost||{}), g=n(a.gather), tier=levels.filter(x=>g>=x).length;
 return {
 strike:[Object.values(s.cleared||{}).reduce((t,x)=>t+n(x),0),3],
 defence:[n(s.coreStats?.defenses),1],
 gather:[g,levels[Math.min(tier,2)],tier],
 wave:[Number(!!window.ViceEventsPreview?.hasFirstWave?.()),1],
 runner:[Number(scores.includes(2)),1],
 champion:[scores.filter(x=>x===1).length,3]
 };
}
const earned=([value,target,tier])=>tier===undefined?value>=target:tier>0;
const pins=(s,b)=>[...new Set(Array.isArray(data(s).pins)?data(s).pins:[])].filter(id=>Object.hasOwn(b,id)&&earned(b[id])).slice(0,3);
function pinMedals(chosen){
 return chosen.map(id=>'<span class="va-inline-medal" role="img" aria-label="'+esc(designs[id][0])+'" title="'+esc(designs[id][0])+'">'+art(id)+'</span>').join('');
}
const editPencil='<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="m14 5 5 5M4 20l4.5-1 11-11a2.3 2.3 0 0 0-3.3-3.3l-11 11L4 20Z"/></svg>';
function operatorLabel(s){
 return '<div class="va-operator-label"><span class="va-kicker">Operator</span><button type="button" class="va-rename" data-edit aria-label="Edit operator name: '+esc(s.name||'Operator')+'">'+editPencil+'</button></div>';
}
function profile(s,operator,page){
 const chosen=pins(s,snapshot(s));
 const medals=pinMedals(chosen);
 const art=operator&&window.ViceClassCommand?.portraitPath(operator);
 const artStyle=art?' data-active-class="'+esc(operator.id)+'" style="--va-class-portrait:url(&quot;'+esc(art)+'&quot;)"':'';
 return '<section class="va-profile"><div class="va-hero va-operator va-single-card"'+artStyle+'><div class="va-identity-left">'+operatorLabel(s)+'<h2 class="va-name-line">'+esc(s.name||'Operator')+'</h2><p>HQ '+fmt(s.levels?.core||1)+'</p></div><div class="va-profile-actions"><button type="button" class="va-cta" data-profile-page="'+(page==='achievements'?'equipment':'achievements')+'">'+(page==='achievements'?'Back to equipment':'View achievements')+'</button>'+'<div class="va-inline-pins">'+(chosen.length?'<span class="va-inline-pin-medals" aria-label="Pinned badges">'+medals+'</span>':'')+'</div></div></div></section>';
}
function view(s){
 const b=snapshot(s), p=pins(s,b),[g,target,tier]=b.gather;
 const badges=pinMedals(p);
 const preview='<section class="va-pins va-live-pins" aria-label="Profile badge preview"><div class="va-pins-head"><div><h3>Profile badge preview</h3><small>Pin or unpin below to update it.</small></div><b>'+p.length+' / 3</b></div><div class="va-inline-pins" aria-live="polite">'+(badges?'<span class="va-inline-pin-medals" aria-label="Pinned badges">'+badges+'</span>':'<small>No badges pinned yet</small>')+'</div></section>';
 return '<section class="va-view"><div class="va-hero va-gather">'+art('gather')+'<div><span class="va-kicker">'+(tier===3?'TOP TIER EARNED':'NEXT GATHERING MILESTONE')+'</span><h2>Salvage Veteran</h2><p>'+fmt(g)+' / '+fmt(target)+' gathered</p><progress max="'+target+'" value="'+Math.min(g,target)+'"></progress></div></div>'+preview+'<div class="va-rows">'+Object.entries(b).map(([id,score])=>{
 const [name,desc]=designs[id], [value,goal,t]=score, won=earned(score);
 return '<article class="va-card">'+art(id)+'<div><h3>'+name+'</h3><small>'+desc+'</small><small>'+(t!==undefined?'Tier '+t+' / 3 · ':'')+fmt(Math.min(value,goal))+' / '+fmt(goal)+'</small></div>'+(won?'<button data-va-pin="'+id+'" aria-pressed="'+p.includes(id)+'" '+(!p.includes(id)&&p.length>=3?'disabled title="Unpin an existing badge first"':'')+'>'+ (p.includes(id)?'Unpin':'Pin')+'</button>':'<span class="va-status">Locked</span>')+'</article>';
 }).join('')+'</div></section>';
}
function action(s,d){
 if(!Object.hasOwn(designs,d.vaPin))return false;
 const b=snapshot(s),p=pins(s,b),id=d.vaPin;
 if(p.includes(id))data(s).pins=p.filter(x=>x!==id);
 else if(earned(b[id])&&p.length<3)data(s).pins=[...p,id];
 return true;
}
function addGather(s,haul){if(Array.isArray(haul))data(s).gather=n(data(s).gather)+haul.reduce((total,x)=>total+n(x),0);}
window.addEventListener('vice:ghostlight-settled',e=>{if(typeof save!=='undefined'&&recordGhostlight(save,e.detail?.week,e.detail?.rank)&&typeof persist==='function')persist();});
window.ViceAchievements={profile,view,action,addGather,recordGhostlight,snapshot};
})();
