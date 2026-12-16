/* Each march skin's turntable uses the detailed model, separate from the map. */
(()=>{
 'use strict';
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 let dialog,canvas,slider,toggle,rear,front,running,frame,previous,heading,skinId,skinTint,mode,flightButton,clock=0;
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
  const flight=mode==='flight',pos={x:w*.50,y:h*.56},moving=flight&&running;
  const scale=flight?Math.min(w*.31,h*.50):Math.min(w*.55,h*.78);
  const yaw=heading+(moving?.18*Math.sin(clock*1.4):0),bend=moving?.28*Math.sin(clock*1.5):0;
  if(flight&&typeof drawMarchWake==='function'){
   g.save();g.translate(pos.x,pos.y-6);g.rotate(yaw);
   drawMarchWake(g,skinId,clock,moving,skinTint,scale*.77,bend);g.restore();
  }
  ViceSignature.draw(g,pos,yaw,clock,moving,skinTint,false,bend,skinId,
   {detail:true,still:!running,size:scale,tilt:flight?.64:.58});
 }
 function renderFrame(now){
  if(!dialog.open||!running){frame=0;return;}
  if(previous){const dt=Math.min(40,now-previous);clock+=dt/1000;heading=(heading+dt*(mode==='flight'?.00052:.00075))%(Math.PI*2);}
  previous=now;
  slider.value=String((Math.round(heading*180/Math.PI)+360)%360);
  draw();
  frame=requestAnimationFrame(renderFrame);
 }
 function setRunning(value){
  running=value;
  toggle.textContent=running?(mode==='flight'?'Pause flight':'Pause rotation'):(mode==='flight'?'Play flight':'Rotate ship');
  previous=0;
  if(frame){cancelAnimationFrame(frame);frame=0;}
  if(running)frame=requestAnimationFrame(renderFrame);
  else if(dialog?.open)draw();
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
   dialog.innerHTML='<form method="dialog" class="cipher-inspector"><header><div><small>VIP 7 / MARCH SKIN</small><h2 id="cipherInspectorTitle">Cipher Relay</h2></div><button aria-label="Close ship inspection" autofocus>×</button></header><canvas width="640" height="402" aria-label="3D Cipher Relay ship with silver plated wings and a violet relay core"></canvas><div class="cipher-inspector-controls"><label for="cipherHeading">Turn the ship</label><input id="cipherHeading" type="range" min="0" max="359" value="327"><div class="cipher-view-actions"><button type="button" data-cipher-spin>Pause rotation</button><button type="button" data-cipher-front>Front view</button><button type="button" data-cipher-rear>Rear view</button></div></div><div class="cipher-mode"><button type="button" data-cipher-flight aria-pressed="false">Flight view</button><small>Watch the ship bank and see its engine wake.</small></div><p>Full-detail view. On the map the same ship uses simpler plating.</p></form>';
   document.body.append(dialog);
   canvas=dialog.querySelector('canvas');slider=dialog.querySelector('input');toggle=dialog.querySelector('[data-cipher-spin]');rear=dialog.querySelector('[data-cipher-rear]');front=dialog.querySelector('[data-cipher-front]');flightButton=dialog.querySelector('[data-cipher-flight]');
   toggle.onclick=()=>setRunning(!running);
   flightButton.onclick=()=>{mode=mode==='flight'?'inspect':'flight';flightButton.setAttribute('aria-pressed',String(mode==='flight'));flightButton.textContent=mode==='flight'?'Inspect view':'Flight view';setRunning(mode==='flight'&&!motion.matches);};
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
  mode='inspect';clock=0;flightButton.textContent='Flight view';flightButton.setAttribute('aria-pressed','false');heading=skinId==='nightglass-comet'?Math.atan2(181,-230):-.58;slider.value=String((Math.round(heading*180/Math.PI)+360)%360);
  draw();setRunning(!motion.matches);
 }
 document.addEventListener('click',event=>{const button=event.target instanceof Element&&event.target.closest('[data-cipher-inspect]');if(button)open(button);});
})();
