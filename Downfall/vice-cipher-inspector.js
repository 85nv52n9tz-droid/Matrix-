/* Each march skin's turntable uses the detailed model, separate from the map. */
(()=>{
 'use strict';
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 let dialog,canvas,slider,toggle,rear,front,running,frame,previous,heading,skinId,skinTint;
 function draw(){
  const g=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
  const bg=g.createRadialGradient(w*.51,h*.42,h*.08,w*.51,h*.46,w*.53);
  bg.addColorStop(0,skinTint+'38');bg.addColorStop(.48,'#1a2441');bg.addColorStop(1,'#090e20');
  g.fillStyle=bg;g.fillRect(0,0,w,h);
  g.save();g.translate(w*.50,h*.71);g.scale(1,.31);
  for(const [r,ink] of [[.30,skinTint+'61'],[.35,'#7486bf40'],[.42,'#7585a826']]){
   g.beginPath();g.ellipse(0,0,w*r,w*r,0,0,2*Math.PI);g.strokeStyle=ink;g.lineWidth=1.5;g.stroke();
  }
  g.restore();
  ViceSignature.draw(g,{x:w*.50,y:h*.59},heading,0,false,skinTint,false,0,skinId,
   {detail:true,size:Math.min(w*.55,h*.78),tilt:.58});
 }
 function renderFrame(now){
  if(!dialog.open||!running){frame=0;return;}
  if(previous)heading=(heading+Math.min(40,now-previous)*.00075)%(Math.PI*2);
  previous=now;
  slider.value=String((Math.round(heading*180/Math.PI)+360)%360);
  draw();
  frame=requestAnimationFrame(renderFrame);
 }
 function setRunning(value){
  running=value;
  toggle.textContent=running?'Pause rotation':'Rotate ship';
  previous=0;
  if(frame){cancelAnimationFrame(frame);frame=0;}
  if(running)frame=requestAnimationFrame(renderFrame);
 }
 function open(button){
  const id=button.dataset.cipherInspect,card=button.closest('article');
  if(!window.ViceSignature?.has(id)||dialog?.open||!card)return;
  skinId=id;
  const tint=card.style.getPropertyValue('--skin-color').trim();
  skinTint=/^#[0-9a-f]{6}$/i.test(tint)?tint:'#d595ff';
  if(!dialog){
   dialog=document.createElement('dialog');
   dialog.id='cipherInspector';
   dialog.setAttribute('aria-labelledby','cipherInspectorTitle');
   dialog.innerHTML='<form method="dialog" class="cipher-inspector"><header><div><small>VIP 7 / MARCH SKIN</small><h2 id="cipherInspectorTitle">Cipher Relay</h2></div><button aria-label="Close ship inspection" autofocus>×</button></header><canvas width="640" height="402" aria-label="3D Cipher Relay ship with silver plated wings and a violet relay core"></canvas><div class="cipher-inspector-controls"><label for="cipherHeading">Turn the ship</label><input id="cipherHeading" type="range" min="0" max="359" value="327"><div class="cipher-view-actions"><button type="button" data-cipher-spin>Pause rotation</button><button type="button" data-cipher-front>Front view</button><button type="button" data-cipher-rear>Rear view</button></div></div><p>Full-detail view. On the map the same ship uses simpler plating.</p></form>';
   document.body.append(dialog);
   canvas=dialog.querySelector('canvas');slider=dialog.querySelector('input');toggle=dialog.querySelector('[data-cipher-spin]');rear=dialog.querySelector('[data-cipher-rear]');front=dialog.querySelector('[data-cipher-front]');
   toggle.onclick=()=>setRunning(!running);
   slider.oninput=()=>{setRunning(false);heading=Number(slider.value)*Math.PI/180;draw();};
   const pose=angle=>{setRunning(false);heading=angle*Math.PI/180;slider.value=String(angle);draw();};
   front.onclick=()=>pose(57);
   rear.onclick=()=>pose(247);
   dialog.addEventListener('close',()=>setRunning(false));
  }
  const name=card.querySelector('h2')?.textContent||'March skin';
  dialog.querySelector('h2').textContent=name;
  dialog.querySelector('small').textContent=(button.dataset.shipTier||'Standard')+' / MARCH SKIN';
  canvas.setAttribute('aria-label','3D model of '+name);
  dialog.showModal();
  heading=-.58;slider.value='327';
  draw();setRunning(!motion.matches);
 }
 document.addEventListener('click',event=>{const button=event.target instanceof Element&&event.target.closest('[data-cipher-inspect]');if(button)open(button);});
})();
