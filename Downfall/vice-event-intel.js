/* Compact UTC operation watch; observes native schedules, never creates a run. */
(()=>{
 'use strict';
 const stamp=new Intl.DateTimeFormat('en-GB',{
  weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23',timeZone:'UTC'
 });
 const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const valid=t=>Number.isFinite(t)&&t>=0&&t<=8.64e15;
 const time=t=>valid(t)?'<time datetime="'+new Date(t).toISOString()+'">'+esc(stamp.format(t))+' UTC</time>':'';
 const timer=t=>valid(t)?'<time data-clock="'+t+'" datetime="'+new Date(t).toISOString()+'">'+esc(queueClock({end:t}))+'</time>':'';
 const action=(kind,label)=>'<button type="button" data-vei-open="'+kind+'">'+label+'</button>';
 function info(t){
  const boss=window.ViceVault?.featuredBossName?.(level('core'));
  const weekStart=eventWeekStart(t);
  const current={boss,reset:weekStart+7*eventDay};
  if(globalThis.ViceContractsHubEnabled)return {current,convoy:null,recent:null};
  const w=window.ViceDistrictContracts?.windows?.(t);
  if(!w||!valid(w.start)||!valid(w.end))return {current,convoy:null,recent:null};
  const saves=save.districtWorks?.convoys||{},r=saves[String(w.start)],rows=Object.entries(saves);
  const moving=rows.find(([,row])=>row?.status==='moving')?.[1];
  const last=rows
   .filter(([,row])=>row?.status==='resolved'&&valid(row.end)&&row.end<=t)
   .sort(([,a],[,b])=>b.end-a.end)[0]?.[1]||null;
  const state=moving?'moving':level('core')<4?'locked':r?.status==='resolved'?'resolved':
   (w.start<=t&&t<w.end)?'active':'upcoming';
  return {current,convoy:{w,state,moving,row:r},recent:last};
 }
 function status(i,t){
  const {state,w,moving,row}=i;
  if(globalThis.ViceConvoyRehearsal&&state==='active')return '<span class="vei-state" data-state="active">Test wave open</span><p>Separate HQ 4 sandbox. Escort or intercept the convoy without affecting your normal save.</p>';
  if(state==='moving')
   return '<span class="vei-state" data-state="active">Squad en route</span><p>Returns '+time(moving.end)+(valid(moving.end)?' · '+timer(moving.end):'')+'</p>';
  if(state==='locked')
   return '<span class="vei-state" data-state="locked">Requires HQ 4</span><p>'+(w.start<=t?'Window closes ':'Next opens ')+time(w.start<=t?w.end:w.start)+'</p>';
  if(state==='resolved')
   return '<span class="vei-state" data-state="done">Operation complete</span><p>Finished '+time(row.end)+' · One result per window</p>';
  if(state==='active')
   return '<span class="vei-state" data-state="active">Signal live</span><p>Closes '+time(w.end)+' · '+timer(w.end)+'</p>';
  return '<span class="vei-state" data-state="next">Next window</span><p>'+time(w.start)+' → '+time(w.end)+'</p>';
 }
 function body(t,includeBoss=true){
  const i=info(t);
  if((!i.current.boss||!includeBoss)&&!i.convoy)return '';
  const key=[i.current.boss,i.current.reset,i.convoy?.w.start,i.convoy?.state,
   Boolean(i.convoy&&i.convoy.w.start<=t),i.convoy?.moving?.end,i.convoy?.row?.end,i.recent?.end].join('/');
  let rows='';
  if(i.current.boss&&includeBoss)rows+='<article class="vei-row"><div><small>WEEKLY VAULT BOSS</small><h3>'+esc(i.current.boss)+'</h3><p>Resets '+time(i.current.reset)+'</p></div>'+action('vault','Open Vault')+'</article>';
  if(i.convoy)rows+='<article class="vei-row vei-convoy-scene"><div><small>RARE WORLD MAP SIGNAL</small><h3>Ghost Convoy</h3>'+status(i.convoy,t)+'</div>'+action('convoy','Open Convoy')+'</article>';
  if(i.recent&&i.recent.summary)rows+='<details class="vei-recent"><summary>Latest convoy report · '+time(i.recent.end)+'</summary><p>'+esc(i.recent.summary)+'</p></details>';
  return '<section class="vei-watch" aria-label="Operation watch" data-vei-watch="'+esc(key)+'" data-vei-mode="'+(includeBoss?'full':'convoy')+'"><header><small>LIMITED-TIME OPERATIONS</small><h2>Operation watch</h2></header>'+rows+'</section>';
 }
 const existing=renderEvents;
 renderEvents=function(){
  const html=existing();
  if(eventView!=='calendar'||!html.includes('class="vxp-calendar"'))return html;
  return html.replace('<footer class="vxp-reward-footer">',body(Date.now())+'<footer class="vxp-reward-footer">');
 };
 document.addEventListener('click',e=>{
  const b=e.target.closest('[data-vei-open]');
  if(!b||b.disabled||screen!=='events')return;
  if(b.dataset.veiOpen==='vault'){
   document.getElementById('vaultMapEntry')?.click();
  }else if(b.dataset.veiOpen==='convoy'&&window.ViceDistrictContracts){
   closeNavGroup();
   openMainTab('map');
   if(mapLayer!=='city')changeMapLayer('city');
   window.ViceDistrictContracts.open('convoy');
  }
 });
 // Update just this card on a true state boundary. Leave selected dates,
 // expanded agenda items, focus, and the full Events view alone.
 setInterval(()=>{
  if(screen!=='events'||eventView!=='calendar')return;
  const old=document.querySelector('.vei-watch');
  if(!old||old.contains(document.activeElement))return;
  const next=body(Date.now(),old.dataset.veiMode!=='convoy');
  const marker=next.match(/data-vei-watch="([^"]*)"/)?.[1];
  if(marker!==esc(old.dataset.veiWatch))old.outerHTML=next;
 },2000);
 window.ViceEventIntel={info,card:body};
})();
