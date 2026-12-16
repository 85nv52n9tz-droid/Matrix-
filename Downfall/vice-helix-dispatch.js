/* Chapter Two dispatch; attach adapters after both the game and Helix engine. */
(()=>{
 'use strict';
 const DAY=86400000,WEEK=7*DAY,MON=Date.UTC(2026,0,5),DAYS=4;
 const story=[
  ['The first fracture','An impossible signal cuts through the Obsidian perimeter.'],
  ['Echo in the glass','Recovered lattice fragments replay the evacuation of the outer grid.'],
  ['Pressure line','A coolant failure reveals a second, deeper transport ring.'],
  ['Ash circuit','An abandoned forge still routes power to a hidden archive.'],
  ['Counterphase','A rival signal copies your commands. Trace it back to the source.'],
  ['Broken Meridian','The archive exposes the line that split the old city in two.'],
  ['The quiet descent','Your crews descend below the city’s last functioning relay.'],
  ['Black prism','A crystal so dense it bends transmissions holds the final key.'],
  ['The last relay','Bring the outer grid back online before the Helix closes.'],
  ['Helix restored','The city answers. Your expedition secured the crystal network.']
 ];
 const groups=[
  ['Recon','Complete a World Map target scan',['reconDaily']],
  ['Recovery','Return from World Map mining',['gather']],
  ['Combat','Win a World Map assault',['assault']],
  ['Preparation','Finish a training batch',['training']]
 ];
 const isoDay=t=>Math.floor(t/DAY), week=t=>Math.floor((t-MON)/WEEK);
 const iso=t=>new Date(t).toISOString().slice(0,10);
 function mount(api){
  const {player,level,grant,persist,now=Date.now}=api;
  const eligible=()=>level()>=21;
  function state(){
   const save=player();
   return save.helixDispatch??={days:{},weeks:{},story:[]};
  }
  function full(s,d){return Boolean(s.days[d]?.paid);}
  function completed(s,w){
   return Object.entries(s.days).filter(([d,v])=>v.paid&&week(Number(d)*DAY)===w).length;
  }
  function credit(n){return grant(n)!==false;}
  function record(id,count,t=now(),standard=true){
   const n=now(),g=groups.findIndex(x=>x[2].includes(id));
   if(!eligible()||g<0||(!standard&&id!=='reconDaily')||!Number.isFinite(count)||count<=0||!Number.isFinite(t)||t>n||t<n-7*DAY)return false;
   const s=state(),d=isoDay(t),w=week(t),bit=1<<g;
   const row=s.days[d]??={mask:0,paid:false};
   const prev=row.mask;row.mask|=bit;
   let changed=prev!==row.mask;
   if(!row.paid&&(row.mask&(row.mask-1))!==0&&credit(1)){row.paid=true;changed=true;}
   if(!s.weeks[w]&&completed(s,w)>=DAYS&&credit(2)){s.weeks[w]=true;changed=true;}
   if(changed){
    const keep=isoDay(n)-14;
    for(const k of Object.keys(s.days))if(Number(k)<keep)delete s.days[k];
    for(const k of Object.keys(s.weeks))if(Number(k)<week(n)-2)delete s.weeks[k];
    persist();
   }
   return changed;
  }
  function claimStory(){
   if(!eligible())return false;
   const s=state(),hq=level();
   const ready=story.map((_,i)=>i+21).filter(l=>l<=hq&&!s.story.includes(l));
   if(!ready.length||!credit((ready.includes(30)?2:0)+ready.length))return false;
   s.story.push(...ready);persist();return true;
  }
  function card(t=now()){
   if(!eligible())return '';
   const hq=Math.min(30,level()),s=state(),d=isoDay(t),w=week(t),row=s.days[d];
   const ready=story.some((_,i)=>i+21<=hq&&!s.story.includes(i+21)), beat=story[hq-21];
   return '<section class="vhd-dispatch" aria-label="Helix Dispatch"><small>CHAPTER TWO · SOLO OPERATIONS</small><h2>Helix Dispatch</h2>'+
    '<p><strong>HQ '+hq+' · '+beat[0]+'</strong><br>'+beat[1]+'</p>'+
    '<h3>Daily field orders</h3><p>Finish two different orders on the same UTC day for 1 crystal. No claim needed.</p><ul>'+
    groups.map(([name,hint],i)=>'<li><strong>'+name+'</strong><span>'+hint+'</span><b>'+((row?.mask&(1<<i))?'Done':'Open')+'</b></li>').join('')+
    '</ul><p>'+ (full(s,d)?'Daily crystal delivered. ':'')+'Weekly objective: '+Math.min(DAYS,completed(s,w))+' / '+DAYS+' field days · 2 crystals'+(s.weeks[w]?' delivered':'')+
    '. Resets '+iso(MON+(w+1)*WEEK)+' at 00:00 UTC.</p>'+
    '<button type="button" data-vhd="map">Open World Map</button>'+ (ready?' <button type="button" data-vhd="story">Claim unlocked briefings</button>':'')+
    '<details><summary>Chapter briefings · '+s.story.length+' / 10 claimed</summary><ol>'+
    story.map(([name],i)=>'<li>HQ '+(i+21)+' · '+(i+21<=hq?name+(s.story.includes(i+21)?' · Claimed':' · Reward ready'):'Locked')+'</li>').join('')+
    '</ol></details></section>';
  }
  return {record,claimStory,card};
 }
 function install(grant){
  const dispatch=mount({player:()=>save,level:()=>level('core'),persist,grant});
  const previousDaily=recordDaily, previousRender=renderEvents;
  recordDaily=function(id,count=1,t=Date.now(),standard=true){
   const result=previousDaily.apply(this,arguments);dispatch.record(id,count,t,standard);return result;
  };
  renderEvents=function(){
   const html=previousRender.apply(this,arguments);
   return eventView==='calendar'&&html.includes('<footer class="vxp-reward-footer">')
    ?html.replace('<footer class="vxp-reward-footer">',dispatch.card()+'<footer class="vxp-reward-footer">'):html;
  };
  document.addEventListener('click',e=>{
   const act=e.target.closest('[data-vhd]')?.dataset.vhd;
   if(screen!=='events'||!act)return;
   if(act==='map'){closeNavGroup();openMainTab('map');if(mapLayer!=='city')changeMapLayer('city');}
   if(act==='story'&&dispatch.claimStory()){sync();render();}
  });
  return dispatch;
 }
 window.ViceHelixDispatch={mount,install};
})();
