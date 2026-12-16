/* Private preview gallery for an equipable cosmetic. No rewards or currency. */
(()=> {
 'use strict';
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let panel,canvas,toggle,status,views,skin='frostline-relay',frame=0,playing=false,view='overview',phase=0,prev=0;
 let camera={x:450,y:450,s:1},travel=null;
 const focus={
  'frostline-relay':[447,451], 'frostline-aurora':[447,388], 'packet-citadel':[450,440], 'zero-day-loom':[450,401],
  'prism-transit':[448,506], 'ghostline-deep':[449,471], 'cobalt-switchyard':[452,466],
  easter:[450,439], 'harvest-archive':[449,460], 'midnight-kernel':[450,395], anniversary:[450,435]
 };
 const scenes={
  'frostline-aurora':['Frostline Aurora','Winter server headquarters under mint and violet aurora curtains','The aurora illuminates the snowy server roofs. Follow the moving ribbons above the mast and the maintenance drone below.'],
  'frostline-relay':['Frostline Relay','Snowbound server headquarters with illuminated data lanes and a circling maintenance drone','Snow on the server decks. A packet beacon on the mast. Follow the maintenance drone around the relay.'],
  'packet-citadel':['Packet Citadel','Emerald server fortress with lit data conduits','Trace emerald packets along the rails from the four server banks to the command core.'],
  'zero-day-loom':['Zero-Day Loom','Smooth violet glass hourglass inside chrome gimbals','Watch the gimbals sweep around the violet glass and the data stream inside.'],
  'prism-transit':['Prism Transit','Neon packet transit exchange', 'Follow the miniature shuttle along its data rails.'],
  'ghostline-deep':['Ghostline Deep','Submerged relay observatory', 'Watch the scan beam sweep across the curved glass and underwater cables.'],
  'cobalt-switchyard':['Cobalt Switchyard','Cobalt server depot', 'Follow the data vehicles beneath the yard’s illuminated roofs.'],
  'easter':['Easter Bloom','Spring seed vault', 'Look for the pearl vault, curved petal fins and moving mint scanner.'],
  'harvest-archive':['Harvest Archive','Autumn data vault', 'Warm copper, amber foliage and the workings of a data harvest.'],
  'midnight-kernel':['Midnight Kernel','New Year clocktower', 'Watch the clock roll to midnight and launch a small celebration.'],
  'anniversary':['Signal Jubilee','Anniversary uplink', 'Gold tracer ribbons stream around the ceremonial uplink.']
 };
 function paint(){
  const g=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
  if(!g)return;
  const gradient=g.createRadialGradient(w*.49,h*.38,15,w*.49,h*.43,w*.62);
  gradient.addColorStop(0,'#264861');gradient.addColorStop(.59,'#131d35');gradient.addColorStop(1,'#090e1e');
  g.fillStyle=gradient;g.fillRect(0,0,w,h);
  const size=Math.min(w*.88,h*1.22)*camera.s,k=size/900;
  g.save();g.translate(w/2-camera.x*k,h/2-camera.y*k);g.scale(k,k);
  if(skin==='frostline-relay'||skin==='frostline-aurora'){
   window.ViceHackingHQ?.deck?.(skin,g,phase,true,false);
   window.ViceFrostlineHQ.draw(g,phase,true,!playing&&!phase,skin==='frostline-aurora'?'aurora':'relay');
   window.ViceHackingHQ?.deck?.(skin,g,phase,true,true);
  }
  else window.ViceHackingHQ.draw(skin,g,phase,true);
  g.restore();
 }
 function loop(now){
  frame=0;
  if(!panel.open)return;
  if(playing&&prev)phase+=(Math.min(45,now-prev))/1000;
  prev=now;
  if(travel){
   travel.started??=now;
   const u=Math.min(1,(now-travel.started)/tweenMs()),smooth=u*u*(3-2*u);
   for(const k of ['x','y','s'])camera[k]=travel.from[k]+(travel.to[k]-travel.from[k])*smooth;
   if(u===1)travel=null;
  }
  paint();schedule();
 }
 const tweenMs=()=>260;
 function schedule(){if(!frame&&panel?.open&&!document.hidden&&(playing||travel))frame=requestAnimationFrame(loop);}
 function updateState(){
  toggle.textContent=playing?'Pause motion':'Play motion';
  toggle.setAttribute('aria-pressed',String(playing));
  status.textContent=(view==='overview'?'Overview':'Detail view')+' · '+(playing?'Motion on':'Motion paused');
  for(const button of views)button.setAttribute('aria-pressed',String(button.dataset.frostView===view));
 }
 function play(flag){
  cancelAnimationFrame(frame);frame=0;prev=0;
  playing=flag;updateState();paint();schedule();
 }
 function select(next,instant=false){
  if(!['overview','detail'].includes(next))return;
  if(view===next&&!instant)return;
  view=next;
  const [x,y]=focus[skin]||[450,450],to=next==='detail'?{x,y,s:1.34}:{x:450,y:450,s:1};
  if(instant||reduced.matches){travel=null;camera=to;paint();}
  else{travel={from:{...camera},to,started:null};schedule();}
  updateState();
 }
 function open(id){
  if(!scenes[id]||!((id==='frostline-relay'||id==='frostline-aurora')?window.ViceFrostlineHQ:window.ViceHackingHQ?.has(id))||panel?.open)return;
  skin=id;
  const [name,alt,brief]=scenes[id];
  if(!panel){
   panel=document.createElement('dialog');panel.id='frostlineGallery';panel.setAttribute('aria-labelledby','frostGalleryTitle');
   panel.innerHTML='<header><div><small>VICE · HQ SKIN PREVIEW</small><h2 id="frostGalleryTitle">Frostline Relay</h2></div><form method="dialog"><button autofocus aria-label="Close HQ skin preview">×</button></form></header>'+
    '<canvas width="744" height="556" role="img" aria-label="Snowbound server headquarters with illuminated data lanes and a circling maintenance drone"></canvas>'+
    '<footer><div class="frost-gallery-controls"><div role="group" aria-label="Inspection framing"><button type="button" data-frost-view="overview" aria-keyshortcuts="1">Overview</button><button type="button" data-frost-view="detail" aria-keyshortcuts="2">Detail</button></div><button type="button" data-frost-play>Pause motion</button></div><small class="frost-gallery-status" role="status"></small><p>Snow on the server decks. A packet beacon on the mast. Follow the maintenance drone around the relay.</p></footer>';
   document.body.append(panel);
   canvas=panel.querySelector('canvas');toggle=panel.querySelector('[data-frost-play]');
   status=panel.querySelector('.frost-gallery-status');views=panel.querySelectorAll('[data-frost-view]');
   toggle.onclick=()=>play(!playing);
   for(const button of views)button.onclick=()=>select(button.dataset.frostView);
   panel.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey||e.repeat||!(e.key==='1'||e.key==='2'))return;
    e.preventDefault();const next=e.key==='1'?'overview':'detail';
    select(next);panel.querySelector('[data-frost-view="'+next+'"]').focus();
   });
   panel.addEventListener('close',()=>{travel=null;play(false);});
  }
  panel.querySelector('h2').textContent=name;
  canvas.setAttribute('aria-label',alt);panel.querySelector('footer p').textContent=brief;
  phase=0;select('overview',true);panel.showModal();play(!reduced.matches);
 }
 document.addEventListener('visibilitychange',()=>{
  if(!panel?.open)return;
  cancelAnimationFrame(frame);frame=0;prev=0;
  if(!document.hidden)schedule();
 });
 reduced.addEventListener?.('change',e=>{
  if(e.matches&&panel?.open){select(view,true);play(false);}
 });
 document.addEventListener('click',e=>{const button=e.target.closest('[data-frostline-open]');if(button)open(button.dataset.frostlineOpen||'frostline-relay');});
})();
