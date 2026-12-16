(()=>{
 'use strict';
 if(globalThis.ViceWinterSignalEnabled===false)return;
 const START=Date.UTC(2026,11,16),END=Date.UTC(2026,11,30),GRACE=Date.UTC(2027,0,6),GOAL=6,SKIN='frostline-aurora';
 const tasks=[
  ['reconDaily','Complete a World Map target scan'],['gather','Return from World Map mining'],
  ['training','Finish a virus training batch'],['assault','Win a World Map assault'],['research','Start a research project']
 ];
 const phase=t=>t<START?'upcoming':t<END?'active':t<GRACE?'grace':'closed';
 const day=t=>new Date(t).toISOString().slice(0,10);
 function mount({player,award,persist,now=Date.now}){
  const read=()=>player().winterSignal2026;
  function progress(){
   return Math.min(GOAL,Object.values(read()?.stamps||{}).reduce((sum,mask)=>sum+tasks.filter((_,i)=>mask&(1<<i)).length,0));
  }
  function record(id,count,t=now(),standard=true){
   const at=now(),i=tasks.findIndex(r=>r[0]===id);
   if(i<0||!Number.isFinite(count)||count<=0||!Number.isFinite(t)||t>at||phase(t)!=='active'||
    !['active','grace'].includes(phase(at))||(!standard&&id!=='reconDaily')||!player().classId||progress()>=GOAL)return false;
   const s=player().winterSignal2026??={stamps:{},claimed:0},d=day(t),bit=1<<i,mask=s.stamps[d]||0;
   if(s.claimed||(mask&bit))return false;
   s.stamps[d]=mask|bit;persist();return true;
  }
  const mailReady=(t=now())=>Boolean(t>=END&&player().classId&&read()&&!read()?.claimed&&progress()>=GOAL);
  const claimReady=(t=now())=>Number(Boolean(!(globalThis.ViceEventRewardMail&&t>=END)&&['active','grace'].includes(phase(t))&&player().classId&&read()&&!read()?.claimed&&progress()>=GOAL));
  function claim(fromMail=false){
   const t=now(),s=read();
   if(fromMail?!mailReady(t):(!(globalThis.ViceEventRewardMail&&t>=END)?(!['active','grace'].includes(phase(t))||!player().classId||!s||s.claimed||progress()<GOAL):true))return false;
   if(award(SKIN)===false)return false;
   s.claimed=t;persist();return true;
  }
  function card(t=now()){
   const p=phase(t),s=read(),n=progress(),mask=s?.stamps?.[day(t)]||0;
   if(p==='closed'||(p==='grace'&&s?.claimed))return '';
   return '<section class="vws-card" aria-label="Winter Signal"><div class="vws-hero"><small>WINTER EVENT · COSMETIC ONLY</small><h2>Winter Signal</h2><p>Finish six tasks to unlock the permanent <strong>Frostline Aurora HQ skin</strong>. It’s cosmetic, with no leaderboard or gameplay bonus.</p></div>'+
    '<div class="vws-body"><div class="vws-prize"><strong>Frostline Aurora · HQ skin</strong><b>'+n+' / '+GOAL+'</b></div><progress aria-label="Winter missions completed" max="'+GOAL+'" value="'+n+'"></progress>'+
    '<p>'+(s?.claimed?'Permanently unlocked.':p==='upcoming'?'Opens 16 December at 00:00 UTC.':p==='grace'?(n>=GOAL?(globalThis.ViceEventRewardMail?'Your Frostline Aurora reward is in Mail.':'Claim before 6 January, 00:00 UTC.'):'Missions ended on 30 December.'):'Finish any six tasks before 30 December, 00:00 UTC. Each task counts once per UTC day. Skip days or repeat your favorites on different days.')+'</p>'+
    ((p==='active'&&n<GOAL)?'<ul>'+tasks.map(([,label],i)=>'<li><span>'+label+'</span>'+(mask&(1<<i)?'<b>Done</b>':'')+'</li>').join('')+'</ul><button type="button" data-vws="map">Open World Map</button>':'')+
    (s?.claimed?'<button type="button" data-vws="skins">Open HQ Skins</button>':n>=GOAL&&['active','grace'].includes(p)&&!(globalThis.ViceEventRewardMail&&t>=END)?'<button type="button" data-vws="claim">Claim Frostline Aurora</button>':'')+'</div></section>';
  }
  return {record,claim,card,progress,claimReady,mailReady,claimMail:()=>claim(true)};
 }
 let installed;
 function install(award){
  if(installed)return installed;
  const winter=mount({player:()=>save,award,persist}),daily=recordDaily,events=renderEvents;
  recordDaily=function(id,count=1,t=Date.now(),standard=true){
   const result=daily.apply(this,arguments);winter.record(id,count,t,standard);return result;
  };
  renderEvents=function(){
   const html=events.apply(this,arguments);
   return eventView==='calendar'&&html.includes('<section class="vxp-calendar">')
    ?html.replace('<section class="vxp-calendar">',winter.card()+'<section class="vxp-calendar">'):html;
  };
  document.addEventListener('click',e=>{
   const act=e.target.closest('[data-vws]')?.dataset.vws;
   if(screen!=='events'||!act)return;
   if(act==='map'){closeNavGroup();openMainTab('map');if(mapLayer!=='city')changeMapLayer('city');}
   if(act==='skins'){hqCollection='seasonal';openCosmetics('hq');}
   if(act==='claim'&&winter.claim()){sync();render();}
  });
  return installed=winter;
 }
 window.ViceWinterSignal={mount,install,phase,START,END,GRACE,SKIN};
})();
