/* VICE Relay Circuit: optional solo route on existing World Map scan targets. */
'use strict';
window.ViceRelaySurvey=(()=>{
 if(globalThis.ViceCalendarRotation?.enabled===false)return {html:()=>"",action:()=>false,record:()=>false,target:()=>null,claimable:()=>false};
 const DAY=86400000, PACK=Object.freeze([42,36,2]), POINTS=3;
 const nowDay=t=>Math.floor(t/DAY);
 const label=s=>htmlText(String(s??''));
 function pickable(n){
  return n&&typeof n.id==='string'&&layerOf(n)==='city'&&!n.boss&&!n.base&&!n.stock&&!n.rally&&!n.ally&&!n.pvpEnemy&&
   !soloAccessReason(n)&&!locked(n)&&!soloPatrolCleared(n)&&(!(n.npc||n.scanOnly)||save.discovered.includes(n.id));
 }
 function planning(index,prior=[],origin=player){
  const already=new Set(prior.map(r=>r.id));
  const range=scanRange();
  const pool=nodes.filter(n=>pickable(n)&&!already.has(n.id)).map(n=>({n,d:Math.hypot(n.x-origin.x,n.y-origin.y)}))
   .sort((a,b)=>(a.d>b.d?1:a.d<b.d?-1:a.n.id.localeCompare(b.n.id)));
  if(!pool.length)return null;
  const local=pool.filter(x=>x.d<=range*1.7), near=(local.length?local:pool).slice(0,5);
  return near[((index%near.length)+near.length)%near.length].n;
 }
 function makeRoute(d){
  const route=[];let origin=player;
  for(let i=0;i<POINTS;i++){
   const n=planning(d+5*i,route,origin);if(!n)return [];
   route.push({id:n.id,stamp:0,security:null});
   origin=n;
  }
  return route;
 }
 function ready(r){return !!r?.route?.length&&r.route.length===POINTS&&r.route.every(p=>p.stamp);}
 function current(t=Date.now()){
  const r=save.relayCircuit;
  return r&&Array.isArray(r.route)&&(r.day===nowDay(t)||ready(r)&&!r.claimed)?r:null;
 }
 function next(r){return r?.route.find(p=>!p.stamp);}
 function openCandidate(r){const p=next(r), n=p&&siteById(p.id);return pickable(n)?n:null;}
 function chooseReplacement(r){
  const p=next(r);if(!p||openCandidate(r))return null;
  const last=r.route.filter(v=>v.stamp).at(-1), origin=(last&&siteById(last.id))||player;
  return planning(r.day+r.route.indexOf(p)*5,r.route,origin);
 }
 function record(node,report){
  const t=Number(report?.stamp),r=current(t);
  if(!Number.isFinite(t)||!r||r.day!==nowDay(t)||r.claimed||!node||t<=r.started)return false;
  const p=next(r);
  if(!p||p.id!==node.id||report.key!==nodeScanKey(node))return false;
  p.stamp=t;p.security=Math.max(0,Number(report.security)||0);persist();
  notice(ready(r)?'Relay Circuit complete. Claim your survey cache.':'Relay reading logged. Follow the next marker in District Contracts.');
  return true;
 }
 const button=(a,label)=>'<button type="button" data-district-action="relay-'+a+'">'+label+'</button>';
 function html(t=Date.now()){
  const r=current(t),done=ready(r),prev=r?.route.filter(v=>v.stamp).length||0;
  const n=openCandidate(r),replacement=r&&!done&&!n?chooseReplacement(r):null;
  const route=r?.route.map((q,i)=>{
   const target=siteById(q.id),shown=q.stamp||q===next(r);
   return '<li'+(q===next(r)?' class="vrs-next"':'')+'><strong>'+String(i+1).padStart(2,'0')+'</strong><span>'+(shown?label(target?.name||'Signal lost'):'Signal pending')+'</span><small>'+
    (q.stamp?'Firewall '+label(num(q.security)):'')+'</small></li>';
  }).join('')||'';
  return '<section class="vrs-card" aria-label="Relay Circuit"><div class="vrs-heading"><div><small>SOLO · OPTIONAL SURVEY</small><h3>Relay Circuit</h3></div><b>'+prev+' / '+POINTS+'</b></div>'+
   '<p>Read three relays in order with normal target scans. No march or squad required.</p>'+
   (route?'<ol>'+route+'</ol>':'')+
   '<footer><small>Cache: '+PACK[0]+' Parts · '+PACK[1]+' Data · '+PACK[2]+' Cells</small>'+
   (r?.claimed?'<b>Claimed · resets at midnight UTC</b>':done?button('claim','Claim survey cache'):n?button('locate','Locate next relay'):replacement?button('reroute','Replace lost signal'):r?'<span>No replacement in open districts.</span>':button('start','Start relay survey'))+
   '</footer></section>';
 }
 function action(a,locate,refresh){
  if(!['start','locate','claim','reroute'].includes(a))return false;
  const t=Date.now(),r=current(t);
  if(a==='start'&&!r){
   const route=makeRoute(nowDay(t));
   if(route.length===POINTS){
    save.relayCircuit={day:nowDay(t),started:t,route,claimed:0};persist();
    refresh?.();
   }else notice('Not enough accessible targets. Reveal more map contacts and try again.');
  }else if(a==='locate'){
   const n=openCandidate(r);if(n)locate?.(n,true);
  }else if(a==='claim'&&ready(r)&&!r.claimed){
   r.claimed=t;give([...PACK]);persist();sync();refresh?.();
  }else if(a==='reroute'&&r&&!ready(r)){
   const p=next(r),n=chooseReplacement(r);
   if(p&&n){p.id=n.id;persist();refresh?.();}
  }
  return true;
 }
 return {html,action,record,target:()=>openCandidate(current()),claimable:()=>{const r=current();return ready(r)&&!r.claimed;}};
})();
