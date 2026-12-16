/* A save-local, economy-neutral operation board. Existing game controls open destinations. */
(()=>{
'use strict';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const int=(v,fallback=0)=>{const x=Number(v);return Number.isFinite(x)?Math.max(0,Math.floor(x)):fallback;};
const routes={hideout:'Open HQ',operator:'Open Equipment',gear:'View required gear',missions:'Open Missions',yard:'Open Virus Labs',research:'Open Research',marches:'View Marches',mail:'Open Dispatch',map:'Open Map'};
const states={ready:'Ready',blocked:'Blocked',active:'In progress',complete:'Complete',claim:'Reward ready'};
const key=v=>typeof v==='string'&&/^[a-z0-9:-]{1,64}$/.test(v)?v:'';
function normalize(c){
 if(!c||!key(c.id)||!c.title)return null;
 const target=int(c.target),current=int(c.current),state=Object.hasOwn(states,c.state)?c.state:'active';
 return {id:c.id,title:String(c.title),detail:String(c.detail??''),state,current,target,route:Object.hasOwn(routes,c.route)?c.route:'',eta:Math.min(8.64e15,int(c.eta)),metric:String(c.metric??'')};
}
function get(s,options){
 const cards=[...new Map((options?.candidates||[]).map(normalize).filter(Boolean).map(c=>[c.id,c])).values()];
 const pin=key(s?.viceFieldGuidePin),hq=int(options?.hq||s?.levels?.core,1);
 if(/^hq:[0-9]+$/.test(pin)&&!cards.some(c=>c.id===pin)){
  const level=Number(pin.slice(3));
  if(hq>=level)cards.push({id:pin,title:'Reach HQ '+level,detail:'HQ '+level+' is complete. Unpin it to follow your next operation.',state:'complete',target:level,current:level,route:'hideout',eta:0,metric:'HQ'});
 }
 return {cards,pin};
}
function card(c,pin){
 const selected=pin===c.id,capped=Math.min(c.target,c.current);
 const caption=c.target?'<div class="vfg-meter"><progress aria-label="'+esc(c.title)+'" value="'+capped+'" max="'+c.target+'"></progress><small>'+esc(c.metric?c.metric+' ':'')+capped+' / '+c.target+'</small></div>':'';
 const destination=c.route==='gear'?'data-open-gear-goal=""':c.route==='missions'?'data-mission-view="daily"':c.route==='hideout'?'data-vfg-hq=""':'data-menu="'+esc(c.route)+'"';
 return '<article class="vfg-task" data-vfg-state="'+c.state+'"><div class="vfg-top"><span class="vfg-chip">'+states[c.state]+'</span>'+(selected?'<small class="vfg-pinned">Pinned</small>':'')+'</div><h3>'+esc(c.title)+'</h3><p>'+esc(c.detail)+'</p>'+caption+(c.eta?'<time datetime="'+new Date(c.eta).toISOString()+'">Expected '+esc(new Date(c.eta).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}))+'</time>':'')+'<div class="vfg-actions">'+(c.route?'<button type="button" '+destination+'>'+routes[c.route]+'</button>':'')+'<button type="button" data-vfg-pin="'+c.id+'" aria-pressed="'+selected+'">'+(selected?'Unpin':'Pin objective')+'</button></div></article>';
}
function snapshot(s){
 if(typeof level!=='function'||typeof constructionProject!=='function')return {hq:s?.levels?.core,candidates:[]};
 const hq=level('core'),next=hq+1,list=[],job=constructionProject('core');
 if(hq<maxHq){
  const gate=constructionGate('core'),gear=hqRequirements(next),facility=facilities.find(f=>f.id==='core');
  const afford=facility&&canPay(buildCost(facility)),needsGear=!job&&gear&&!gear.ready&&(/\d+\/2/.test(gate)||!gate);
  const reason=job?'Kernel Tower upgrade underway.':gate||(!afford&&facility?'Collect '+costText(buildCost(facility))+' for the upgrade.':'The Kernel Tower is ready to upgrade.');
  list.push({id:'hq:'+next,title:'Reach HQ '+next,detail:reason,current:needsGear?gear.count:hq,target:needsGear?gear.slots.length:next,metric:needsGear?'Gear slots':'HQ',state:job?'active':gate||!afford?'blocked':'ready',eta:job?.end,route:needsGear?'gear':'hideout'});
 }
 const d=daily(),done=dailyCompleted(d),claim=dailyChests.filter((c,i)=>done>=dailyChestGoal(c,i,d)&&!d.chests.includes(i)).length;
 const upcoming=dailyChests.map((c,i)=>({...c,goals:dailyChestGoal(c,i,d)})).find((c,i)=>!d.chests.includes(i)&&done<c.goals);
 if(claim||upcoming)list.push({id:'daily-chest',title:claim?'Open available daily chest rewards':'Earn your next daily chest',detail:claim?claim+' '+(claim===1?'chest is':'chests are')+' ready to claim.':(upcoming.goals-done)+' more daily '+(upcoming.goals-done===1?'mission':'missions')+' needed.',current:done,target:upcoming?.goals||done,metric:'Missions',route:'missions',state:claim?'claim':'active'});
 const n=typeof pendingMailRewards==='function'?pendingMailRewards().length:0;
 if(n)list.push({id:'mail-rewards',title:'Collect your dispatch rewards',detail:n+' '+(n===1?'attachment is':'attachments are')+' waiting in your inbox.',current:n,target:n,metric:'Available',route:'mail',state:'claim'});
 const j=Array.isArray(s.marches)?s.marches.filter(m=>Number.isFinite(m.end)&&m.end>Date.now()).sort((a,b)=>a.end-b.end)[0]:null;
 if(j)list.push({id:'march-return',title:'Check your next march',detail:'Your squad is in the field. Open Marches to see its destination and return status.',eta:j.end,route:'marches',state:'active'});
 return {hq,candidates:list};
}
function render(s,options=snapshot(s)){
 const {cards,pin}=get(s,options);
 if(!cards.length&&!pin)return '';
 const pinned=cards.find(c=>c.id===pin);
 return '<section class="vfg-board" aria-labelledby="viceFieldGuideTitle"><div class="vfg-head"><div><small>PERSONAL OPERATIONS</small><h2 id="viceFieldGuideTitle">Field Guide</h2></div><span>'+ (pinned?'1 pinned':'No pin')+'</span></div>'+(pinned?card(pinned,pin):pin?'<div class="vfg-missing">That pinned objective is no longer available.<button type="button" data-vfg-pin="'+pin+'">Clear pin</button></div>':'')+'<details'+(!pinned?' open':'')+'><summary>Other operations</summary><div class="vfg-grid">'+cards.filter(c=>c!==pinned).slice(0,4).map(c=>card(c,pin)).join('')+'</div></details></section>';
}
function handle(s,d,options){
 const id=key(d?.vfgPin);
 if(!id)return false;
 if(s.viceFieldGuidePin===id){delete s.viceFieldGuidePin;return true;}
 if(get(s,options??snapshot(s)).cards.some(c=>c.id===id))s.viceFieldGuidePin=id;
 return true;
}
window.ViceFieldGuide=Object.freeze({render,handle,snapshot});
})();
