(()=>{
'use strict';
const content=document.getElementById('content'),facilityBody=document.getElementById('breakwaterFacilityBody');
const atlas={
  core:['city',0,0,'#b783ff'],salvage:['city',100,0,'#ffb75c'],server:['city',0,100,'#75c9ff'],cells:['city',100,100,'#62f4ed'],
  lab:['campus',0,0,'#be83ff'],bunks:['campus',100,0,'#6df1e9'],yard:['campus',0,100,'#cce878'],synapse:['campus',100,100,'#ff7d85'],
  loom:['prestige',0,0,'#d5a9ff'],aegis:['prestige',100,0,'#f9cd77'],dynamo:['prestige',0,100,'#a5e2ff']
};
const obsidianInteriorAtlas=Object.freeze({
 synapse:['obsidian-workrooms',0,0,'#ff9b78'],
 aegis:['obsidian-workrooms',100,0,'#ffd291'],
 loom:['obsidian-workrooms',0,100,'#9fe7cd'],
 dynamo:['obsidian-workrooms',100,100,'#a6ddff']
});
const labAtlas={
 'Glass Nursery':['labs',0,0], 'Bastion Foundry':['labs',100,0], 'Relay Spire':['labs',0,100],
 'Replication Cradle':['labs',100,100], 'Crimson Crucible':['elabs',0,0], 'Eclipse Spire':['elabs',100,0]
};
function setArt(stage,entry,isLab=false){
 if(!entry)return;
 const [name,x,y,accent]=entry;
 const base=isLab?'--virus-lab-':'--vice-fac-';
 stage.style.setProperty(base+'art','url("assets/vice-interiors/'+name+'.webp")');
 stage.style.setProperty(base+'pos',x+'% '+y+'%');
 if(isLab)stage.style.setProperty('--virus-lab-size','200% 200%');
 else {stage.dataset.viceFacility='1';stage.style.setProperty('--vice-fac-accent',accent);}
}

if(!content)return;
const one=(el,s)=>el.querySelector(s), t=(el,s)=>one(el,s)?.textContent.trim()||'';
function add(stage,role,title,status,detail,action){
 if(!stage||!title||stage.dataset.viceHero)return false;
 stage.dataset.viceHero='1';
 const copy=document.createElement('div');copy.className='vice-bld-copy';
 for(const [tag,cls,value] of [['span','vice-bld-role',role],['h2','vice-bld-title',title],['span','vice-bld-status',status],['div','vice-bld-detail',detail]]){
  if(!value)continue;
  const el=document.createElement(tag);el.className=cls;el.textContent=value;copy.append(el);
 }
 if(action){if(action.matches('button'))action.classList.add('vice-bld-action');copy.append(action);}
 stage.append(copy);return true;
}
function render(){
 for(const room of [...content.querySelectorAll('.hq-facility-detail'),...(facilityBody?.querySelectorAll('.hq-facility-detail')||[])]){
  const solo=room.matches('.solo-room'),stage=one(room,solo?'.solo-room-art':'.interior-stage');
  const source=one(room,solo?'.solo-room-caption':'.facility-title'),button=one(room,'[data-build]');
  const action=one(room,'.oc-build-panel')||button;
  if(!source||!stage||stage.dataset.viceHero)continue;
  const role=t(room,solo?'.solo-room-caption small':'.facility .eyebrow'),state=t(room,solo?'.solo-room-caption > b':'.facility .tag');
  const req=room.querySelector('.facility .warning,.solo-room-spec .warning')?.textContent.trim()||'';
  if(add(stage,role?'HQ BUILDING / '+role:'HQ BUILDING',t(source,'h2'),state,req,action)){
   source.classList.add('vice-bld-old-title');
   const id=room.dataset.room||stage.dataset.move;
   const workshop=room.dataset.chapterInterior&&obsidianInteriorAtlas[id];
   setArt(stage,workshop||atlas[id]);
   if(workshop)stage.dataset.obsidianWorkroom=id;
   if(room.dataset.chapterArt){stage.dataset.ocChapterArt='1';stage.style.setProperty('--vice-fac-accent','var(--oc-room-accent)');}
   if((room.matches('.oc-matched-room')||room.dataset.chapterPalette===id)&&atlas[id]){
    stage.dataset.ocPalette=id;
    const ink=room.dataset.chapterPalette?globalThis.ViceObsidianCampus?.breakwaterBuilding(id)?.[4]:room.style.getPropertyValue('--room-ink');
    if(ink)stage.style.setProperty('--vice-fac-accent',ink);
    const scene=document.createElement('span');scene.className='oc-palette-scene';scene.setAttribute('aria-hidden','true');stage.prepend(scene);
   }
   const copy=one(stage,'.vice-bld-copy'), desc=one(room,solo?'.solo-room-controls>p':'.facility-title small');
   if(desc){desc.classList.add('vice-bld-summary');copy.insertBefore(desc,action||null);}
   const extras=[...room.querySelectorAll('[data-power],.solo-room-extra button')];
   if(extras.length){const row=document.createElement('div');row.className='vice-bld-secondary';for(const control of extras)row.append(control);copy.append(row);}
   const crew=one(room,solo?'.solo-room-production':'.crew.split');
   if(crew){crew.classList.add('vice-bld-crew');copy.append(crew);}
   const requirements=one(room,'.solo-room-requirements:has([data-facility]),.hq-prereqs');
   if(requirements){
    requirements.classList.add('vice-bld-req');
    for(const target of requirements.querySelectorAll('button[data-facility]')){
     const id=target.dataset.facility,ink=soloCampusLots.find(lot=>lot.id===id)?.ink||atlas[id]?.[3]||'#a6b5db';
     const reqRow=target.closest('li')||target;
     reqRow.classList.add('vice-bld-req-row');reqRow.style.setProperty('--req-ink',ink);
    }
   }
   for(const wrap of room.querySelectorAll('.solo-room-actions,.solo-room-extra'))if(!wrap.children.length)wrap.hidden=true;
   if(solo){const dock=one(room,'.solo-room-dock');const visible=dock&&[...dock.querySelectorAll('button,details,.solo-room-production')].some(e=>!e.closest('[hidden]'));if(dock&&!visible)dock.hidden=true;}
  }
 }
 for(const lab of content.querySelectorAll('.virus-dossier')){
  const stage=one(lab,'.virus-tier-stage'),head=one(lab,'.virus-dossier-head');if(!head||!stage||stage.dataset.viceHero)continue;
  const info=t(lab,'.virus-lab-detail > p:not(.virus-tier-denied)').split(' · ').filter(part=>!/^Lab Lv[.] /.test(part)).join(' · '), gate=t(lab,'.virus-tier-denied').replace(/^Access denied\s*·\s*/,'');
  const name=t(head,'small'), upgrade=one(lab,'[data-upgrade-virus-lab]');
  const cost=upgrade?.textContent.trim().split(' · ')[1];if(cost){upgrade.textContent='Upgrade lab';upgrade.title='Cost: '+cost;upgrade.setAttribute('aria-label','Upgrade lab. Cost: '+cost);}
  if(add(stage,'VIRUS LAB / '+name,t(head,'h2'),[t(head,':scope > b'),info].filter(Boolean).join(' · '),gate,upgrade)){
   head.classList.add('vice-bld-old-title');setArt(stage,labAtlas[name],true);
   if(cost){const label=document.createElement('small');label.className='vice-lab-cost';label.textContent=cost;upgrade.after(label);}
  }
 }
}
const observer=new MutationObserver(render);observer.observe(content,{childList:true,subtree:true});
if(facilityBody)observer.observe(facilityBody,{childList:true,subtree:true});
render();
})();
