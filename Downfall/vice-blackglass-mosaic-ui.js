(function(){
'use strict';
const dlg=document.getElementById('blackglassMosaicDialog'), api=window.ViceBlackglassMosaic;
if(!dlg||!api)return;
const model=api.create({player:()=>save,persist:()=>persist(),grant:r=>{
 (typeof giveEventSupplies==='function'?giveEventSupplies:give)(r.pack);const ps=premiumState();ps.balance+=r.cores;
 for(const [id,n] of Object.entries(r.items))ps.stock[id]=(ps.stock[id]||0)+n;
}});
const practice=false;
function setUpRehearsal(){
 if(!practice||!save.classId||save.blackglassMosaic?.rehearsal===true)return;
 const f=model.view(), progress={}, days={};
 for(const tile of f.tiles)if(tile.kind!=='days')progress[tile.kind]=tile.goal;
 days[Math.floor(f.start/86400000)]=1;days[Math.floor(f.start/86400000)+1]=1;
 save.blackglassMosaic={start:f.start,p:progress,seen:{},days,tiles:{},chests:{},rehearsal:true};
 persist();
}
const esc=v=>htmlText(String(v??'')), n=v=>new Intl.NumberFormat('en-GB').format(v);
const art='assets/events/signal-siege/';
const readyMark='<svg class="mx-pip" viewBox="0 0 24 24" aria-hidden="true"><path class="mx-pip-edge" d="M12 1.6 21 7v10l-9 5.4L3 17V7Z"/><path class="mx-pip-base" d="M12 3.7 19.1 8v8l-7.1 4.3L4.9 16V8Z"/><path class="mx-pip-lit" d="m5 8 7-4.3L19 8l-7 4.1Z"/><path class="mx-pip-facet" d="m12 12.1 7-4.1v8l-7 4.2Z"/><path class="mx-pip-core" d="m12 7 4.4 5-4.4 5-4.4-5Z"/></svg>';
const vaultTrail='<svg class="mx-vault-trail" viewBox="0 0 340 104" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="mx-flow" x1="98%" x2="3%" y1="0" y2="100%"><stop stop-color="#ffeac1"/><stop offset=".32" stop-color="#e8b1ff"/><stop offset=".73" stop-color="#f88c72"/><stop offset="1" stop-color="#faab99" stop-opacity=".05"/></linearGradient><linearGradient id="mx-dock-metal" x1="0" x2="0" y1="0" y2="100%"><stop stop-color="#d0a186"/><stop offset=".38" stop-color="#623e54"/><stop offset="1" stop-color="#21152a"/></linearGradient></defs><path class="mx-trail-haze" d="M313 47v12l-14 14h-27l-16 13H94L79 92H16"/><path class="mx-trail-rail" d="M313 47v12l-14 14h-27l-16 13H94L79 92H16"/><path class="mx-trail-edge" d="M313 47v12l-14 14h-27l-16 13H94L79 92H16"/><path class="mx-trail-thread" d="M321 46v17l-15 16h-31l-15 12H97l-15 6H30M306 49v7l-12 11h-28l-15 13H100l-14 6H21"/><path class="mx-trail-flow" d="M313 47v12l-14 14h-27l-16 13H94L79 92H16"/><path class="mx-trace-mark" d="M318 54h12m-24 11h8l8-6m-51 22 7-5h15m-61 19h16l3-3M112 78h15m-27 1h4m-62 9h22m-25 8h7m93-15v-6h12m35 17v6h18"/><path class="mx-trail-dock" d="m306 48 4-4h9l4 4-4 5h-9Z M247 82h7l4 4-4 4h-7l-4-4Z M74 88h7l4 4-4 4h-7l-4-4Z"/><circle cx="314.5" cy="48.5" r="1.4"/><circle cx="291" cy="73" r="1.25"/><circle cx="250.5" cy="86" r="1.25"/><circle cx="77.5" cy="92" r="1.25"/></svg>';
const framePipe='<span class="mx-conduit" aria-hidden="true"></span>';
const stamp=new Intl.DateTimeFormat('en-GB',{timeZone:'UTC',weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
const missionArt=['board','gather','research','scan','assault','exchange','construction','recon','contract','training','rally','daily-cache','facility','campaign','missions'];
const missionTone=['74 194 181','239 147 74','156 199 131','102 207 140','249 143 103','217 141 244','236 173 106','131 175 229','240 193 127','117 229 182','232 196 102','172 214 146','232 163 96','235 145 122','167 176 244'];
const dests=[{}, {map:'City Map'}, {research:'Research',map:'Scout Targets'}, {map:'City Map'}, {map:'City Map'},{inventory:'Inventory',missions:'Ops Daily'},{hideout:'HQ Campus',map:'Gather'},{map:'City Map'},{contracts:'Meridian Dispatch'},{yard:'Viruses'},{alliance:'Alliance Gifts',weekly:'Weekly Contracts'},{missions:'Ops Daily'},{hideout:'HQ Campus',research:'Research',map:'Gather'},{map:'City Map'},{}];
let selected='',feedback='',phaseNow='',launch=null,anim='';
const rewardText=r=>n(r.cores)+' Prism Core'+(r.cores===1?'':'s')+' · '+n(r.pack[0])+' Parts · '+n(r.pack[1])+' Data · '+n(r.pack[2])+' Cells'+(r.items.damage?' · Construction Accelerator · Instant Compile · Pulse Overdrive':'');
function status(s){return s.phase==='active'?'Play ends':s.phase==='claim'?'Claim by':s.phase==='scheduled'?'Opens':'Event ended';}
function readableClock(at){const m=Math.max(0,Math.ceil((at-Date.now())/60000)), h=Math.floor(m/60);return h>=24?Math.floor(h/24)+'d '+h%24+'h':h?h+'h '+m%60+'m':Math.max(1,m)+'m';}
function timerAt(s){return s.phase==='active'?s.end:s.phase==='claim'?s.deadline:s.phase==='scheduled'?s.start:0;}
function count(s){return s.tiles.filter(t=>t.ready).length+s.chests.filter(c=>c.ready).length;}
const labelFor=s=>status(s)+' '+stamp.format(timerAt(s))+' UTC';
function card(){
 if(!save.classId)return '';
 setUpRehearsal();
 const s=model.view(), ready=count(s), mail=eventMailFor('mosaic').length;
 const idle=s.phase!=='active';
 const band=idle?(window.ViceSpecialRibbon?.(s.phase==='scheduled'?'Not open yet':'Event ended',s.phase==='claim'?labelFor(s):s.phase==='scheduled'?labelFor(s):'Check Mail for earned prizes')||''):'';
 const label=timerAt(s)?status(s)+' '+stamp.format(timerAt(s))+' UTC':'Rewards are in Mail';
 const mark=v=>v?'<b class="mx-notify" aria-label="'+v+' ready">'+v+'</b>':'';
 return '<article class="vxp-signature mx-event-card'+(idle?' vx-inactive-event':'')+'"'+(idle?' data-vx-inactive="true"':'')+'><div class="vx-signature-copy"><span class="vx-kicker">'+(practice?'REHEARSAL · SEPARATE SAVE':'GLOBAL EVENT · PERSONAL BOARD')+'</span><span class="mx-card-crystal" aria-hidden="true"></span><h2 class="mx-word"><span>Prism</span><strong>Fracture</strong></h2><p>Reveal fifteen fragments of a lost city. Complete rows and columns to open caches.</p><span class="vx-status">'+label+'</span><div class="mx-card-actions vx-special-actions">'+(['active','claim'].includes(s.phase)?'<button type="button" data-mx-open>'+(idle?'View claims':'Open Prism Fracture')+' '+mark(ready)+'</button>':'')+(mail?'<button type="button" data-mx-mail>Rewards in Mail '+mark(mail)+'</button>':'')+'</div></div>'+band+'</article>';
}
function cardTile(t){
 if(t.collected)return '<div class="mx-revealed" data-mx-revealed="'+t.id+'" aria-hidden="true"></div>';
 const state=t.ready?'ready':t.count?'progress':'locked';
 return '<button type="button" class="mx-tile" data-mx-pick="t'+t.id+'" data-state="'+state+'" style="--mx-tile-hue:'+missionTone[t.id]+'" aria-label="'+esc(t.name+', '+(t.ready?'ready to reveal':t.count+' of '+t.goal))+'">'+
 '<img src="'+art+'tile-'+missionArt[t.id]+'.webp" alt="">'+(t.ready?readyMark:'')+'</button>';
}
function chest(c){
 const state=c.claimed?'opened':c.ready?'ready':'locked';
 const kind=c.id===8?'grand':c.id<5?'row':'column';
 const variant=c.id===8?'violet':c.id<5?'jade':'';
 const file=variant?'rotation/'+variant+'-'+(c.claimed?'open':'cache')+'-'+(c.id===8?4:c.id):c.claimed?'chest-open-2':'cache-2';
 const src=art+file+'.webp', mask=variant?' style="--mx-chest-mask:url('+art+file+'-mask.svg)"':'';
 return '<button type="button" class="mx-chest mx-'+kind+'" data-mx-pick="c'+c.id+'" data-state="'+state+'" aria-label="'+esc(c.name+', '+(c.claimed?'already collected':c.ready?'ready to open':c.have+' of '+c.need+' tiles revealed'))+'"><span class="mx-chest-art"'+mask+'><img alt="" src="'+src+'"></span>'+(c.ready?readyMark:'')+'</button>';
}
function panel(s){
 const i=Number(selected.slice(1));if(selected[0]==='c'){
  const c=s.chests[i];
  const line=i===8?'Reveal all 15 fragments to unlock the Grand Reliquary.':i<5?'Reveal all three tiles in row '+(i+1)+'.':'Reveal all five tiles in column '+(i-4)+'.';
  return '<div class="mx-popup-art mx-popup-vault" aria-hidden="true"><img src="assets/nav-command/prism.webp" alt=""></div><b id="mx-pop-title">'+c.name+'</b><small>'+line+'</small><p>'+esc(rewardText(c.reward))+'</p><button data-mx-claim-chest="'+i+'" '+(!c.ready?'disabled':'')+'>'+(c.claimed?'Already collected':c.ready?'Open and collect':'Locked · '+c.have+' / '+c.need)+'</button>';
 }
 const t=s.tiles[i], more=Object.entries(dests[i]).map(([key,name])=>'<button class="mx-secondary" type="button" data-mx-go="'+key+'">'+name+'</button>').join('');
 return '<div class="mx-popup-art" aria-hidden="true"><img src="'+art+'tile-'+missionArt[t.id]+'.webp" alt=""></div><b id="mx-pop-title">'+t.name+'</b><small>'+esc(t.description)+'</small>'+
  '<div class="mx-detail-actions">'+(t.collected?'<span class="mx-complete">Fragment revealed</span>':t.ready?'<button type="button" data-mx-claim-tile="'+i+'">Reveal tile</button>':'<span class="mx-complete">'+n(t.count)+' / '+n(t.goal)+'</span>')+(t.collected||t.ready||s.phase!=='active'?'':more)+'</div>';
}
// Translate only the text: its original space and the board layout stay intact.
function centerBrief(){
 if(!dlg.open)return;
 const brief=dlg.querySelector('.mx-brief'),head=dlg.querySelector('.mx-top'),frame=dlg.querySelector('.mx-frame');
 if(!brief||!head||!frame)return;
 const previous=Number(brief.dataset.offset)||0;
 const current=brief.getBoundingClientRect(),top=head.getBoundingClientRect().bottom;
 const trim=parseFloat(window.getComputedStyle(frame,'::before').top)||0;
 const bottom=frame.getBoundingClientRect().top+trim;
 const offset=bottom-top>=current.height+6?Math.round(((top+bottom-current.height)/2-(current.top-previous))*2)/2:0;
 if(offset!==previous){
  brief.dataset.offset=String(offset);
  brief.style.setProperty('--mx-brief-offset',offset+'px');
 }
}
if(window.ResizeObserver)new window.ResizeObserver(centerBrief).observe(dlg);
window.addEventListener?.('resize',centerBrief);
function paint(focus=false){
 const s=model.view(), done=s.tiles.filter(t=>t.collected).length, limit=timerAt(s), scroll=dlg.scrollTop;phaseNow=s.phase;
 dlg.innerHTML='<div class="mx-stage" '+(selected?'inert':'')+'><header class="mx-top"><span class="mx-hero-crystal" aria-hidden="true"></span><div><small>'+(practice?'REHEARSAL · SEPARATE SAVE':'VICE / SPECIAL EVENT')+'</small><h2 id="mosaicTitle" class="mx-word"><span>Prism</span> <strong>Fracture</strong></h2><p>'+status(s)+(limit?' <time data-mx-clock="'+limit+'" datetime="'+new Date(limit).toISOString()+'" title="'+stamp.format(limit)+' UTC">'+readableClock(limit)+'</time>':'')+'</p></div><button type="button" data-mx-close aria-label="Close Prism Fracture">×</button></header>'+
 '<section class="mx-inner"><p class="mx-brief" id="mx-brief">Complete missions to reveal fragments. Finish any row or column to open a chest. Reveal all 15 to unlock the Grand Reliquary.</p><div class="mx-frame" aria-describedby="mx-brief" aria-label="'+done+' of 15 fragments revealed"><div class="mx-tiles">'+s.tiles.map(cardTile).join('')+framePipe+'</div><div class="mx-east">'+s.chests.slice(0,5).map(chest).join('')+'</div><div class="mx-south">'+s.chests.slice(5,8).map(chest).join('')+'</div>'+chest(s.chests[8])+vaultTrail+'</div>'+
 '<button type="button" class="mx-vault-banner" data-mx-preview="c8" aria-label="Preview Grand Reliquary rewards"><strong class="mx-reliquary-word">Grand Reliquary</strong><span>Reveal all 15 fragments</span></button></section></div>'+
 (selected?'<div class="mx-veil" data-mx-dismiss><section class="mx-detail" role="dialog" aria-modal="true" aria-labelledby="mx-pop-title"><button type="button" class="mx-pop-x" aria-label="Close preview" data-mx-dismiss>×</button>'+panel(s)+'</section></div>':'')+
 '<span class="'+(feedback.startsWith('Collected:')?'mx-receipt':'mx-sr')+'" role="status">'+esc(feedback)+'</span>';
 dlg.scrollTop=scroll;centerBrief();
 if(anim){dlg.querySelector(anim[0]==='t'?'[data-mx-revealed="'+anim.slice(1)+'"]':'[data-mx-pick="'+anim+'"]')?.classList.add('mx-just-opened');anim='';}
 if(focus&&selected)dlg.querySelector('.mx-pop-x')?.focus({preventScroll:true});
}
function open(b){
 if(!save.classId||dlg.open)return;
 launch=b;setUpRehearsal();model.enter();
 selected='';feedback='';paint();
 dlg.showModal();dlg.scrollTop=0;centerBrief();dlg.querySelector('[data-mx-close]')?.focus({preventScroll:true});
}
function go(k){
 dlg.close();closeNavGroup();
 if(k==='contracts'||k==='weekly'){window.ViceContractsHub?.open();if(k==='weekly')document.querySelector('[data-vch-tab="weekly"]')?.click();return;}
 openMainTab(k);if(k==='map'&&mapLayer!=='city')changeMapLayer('city');
 if(k==='alliance')document.querySelector('[data-ac="page"][data-ac-value="gifts"]')?.click();
}
document.addEventListener('click',e=>{
 const b=e.target.closest?.('button[data-mx-open],button[data-mx-mail]');if(!b)return;
 if(b.hasAttribute('data-mx-mail')){openEventMail('mosaic');return;}open(b);
});
dlg.addEventListener('close',()=>{if(launch?.isConnected)launch.focus({preventScroll:true});launch=null;});
function reveal(id){
 if(!model.claimTile(id))return false;
 anim='t'+id;
 const count=model.view().chests.filter(c=>c.ready).length;
 feedback=count?count+' cache'+(count===1?' is':'s are')+' ready to open.':'Fragment revealed.';
 dismiss(anim);if(typeof sync==='function')sync();return true;
}
function collectChest(id){
 if(!model.claimChest(id))return false;
 anim='c'+id;
 feedback='Collected: '+rewardText(model.view().chests[id].reward)+'.';
 dismiss(anim);if(typeof sync==='function')sync();return true;
}
function dismiss(returnTo=selected){
 const prior=returnTo;selected='';paint();
 (dlg.querySelector('[data-mx-pick="'+prior+'"]')||dlg.querySelector('.mx-tile[data-state="ready"],[data-mx-close]'))?.focus({preventScroll:true});
}
dlg.addEventListener('cancel',e=>{if(selected){e.preventDefault();dismiss();}});
dlg.addEventListener('click',e=>{
 if(e.target.matches?.('[data-mx-dismiss]')){dismiss();return;}
 const b=e.target.closest?.('button');if(!b||b.disabled)return;
 const d=b.dataset;
 if(d.mxClose!==undefined){dlg.close();return;}
 if(d.mxDismiss!==undefined){dismiss();return;}
 if(d.mxPreview){selected=d.mxPreview;feedback='';paint(true);return;}
 if(d.mxPick){
  if(d.mxPick.startsWith('t')&&reveal(Number(d.mxPick.slice(1))))return;
  if(d.mxPick.startsWith('c')&&collectChest(Number(d.mxPick.slice(1))))return;
  selected=d.mxPick;feedback='';paint(true);return;
 }
 if(d.mxGo&&['map','research','inventory','hideout','contracts','weekly','yard','alliance','missions'].includes(d.mxGo)){go(d.mxGo);return;}
 if(d.mxClaimTile!==undefined){reveal(Number(d.mxClaimTile));return;}
 if(d.mxClaimChest!==undefined){collectChest(Number(d.mxClaimChest));return;}
});
let queued=false;
function record(...a){
 if(!save.classId)return false;
 const changed=model.record(...a);
 if(changed&&dlg.open&&!queued){queued=true;requestAnimationFrame(()=>{queued=false;if(dlg.open)paint();});}
 return changed;
}
setInterval(()=>{if(!dlg.open)return;if(model.view().phase!==phaseNow)paint();else{const timer=dlg.querySelector('[data-mx-clock]');if(timer)timer.textContent=readableClock(Number(timer.dataset.mxClock));}},1000);
window.ViceMosaicEvent={card,record,archive:t=>save.classId?model.archive(t):[],claimReady:(t)=>save.classId?count(model.view(t)):0};
})();
