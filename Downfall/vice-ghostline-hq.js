/* Ghostline Deep: off-grid server observatory, on a dark tidal cliff. */
(()=>{
 'use strict';
 const TAU=Math.PI*2,A=-.46,C=Math.cos(A),S=Math.sin(A), faces=[];
 const p=(x,y,z)=>[450+(x*C-y*S)*1.19,573+(x*S+y*C)*.64-z];
 const depth=([x,y,z])=>(x*S+y*C)*.80+z*.64;
 const face=(v,m)=>faces.push({v,m});
 const rgb=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16));
 const paints=Object.fromEntries(Object.entries({
  core:['#152137','#334b69'],slate:['#122334','#3c5267'],mineral:['#1b3448','#536e86'],
  trim:['#665239','#d2a369'],basalt:['#10192b','#293949'],sea:['#152e48','#286481'],
  deck:['#25394b','#617c89'],alloy:['#18273a','#546d84'],plate:['#1b303d','#547183'],
  vent:['#0a1726','#294257'],bronze:['#593d35','#b57855'],pink:['#4c4878','#a88bd8'],
  pane:['#17435a','#4db6c9'],glazing:['#15405b','#88dfea'],bed:['#143a52','#2687a3'],
  cyan:['#3ea9c5','#b5f7ff'],mint:['#2eb3a6','#9effe5'],pulse:['#a453b3','#efd3ff'],
  gold:['#ab7d4a','#ffdda6'], black:['#07131e','#182c3f']
 }).map(([m,v])=>[m,v.map(rgb)]));
 const ellipse=(x,y,z,rx,ry,n=24,phase=0)=>Array.from({length:n},(_,i)=>{
  const a=phase+i*TAU/n;return [x+Math.cos(a)*rx,y+Math.sin(a)*ry,z];
 });
 const rect=(x,y,z,w,d,cut=.17)=>[
  [-1,-1+cut],[-1+cut,-1],[1-cut,-1],[1,-1+cut],[1,1-cut],[1-cut,1],[-1+cut,1],[-1,1-cut]
 ].map(([a,b])=>[x+a*w,y+b*d,z]);
 function join(a,b,m){for(let i=0;i<a.length;i++){const j=(i+1)%a.length;face([a[i],a[j],b[j],b[i]],typeof m==='function'?m(i):m);}}
 function loft(r,m,cap){
  for(let i=1;i<r.length;i++)join(r[i-1],r[i],m[Math.min(i-1,m.length-1)]);
  if(cap)face(r.at(-1),cap);
 }
 const raft=(x,y,z,w,d,h,m='plate',top='deck')=>loft([
  rect(x,y,z,w*.96,d*.97),rect(x,y,z+4,w,d),
  rect(x,y,z+h*.80,w,d),rect(x,y,z+h,w*.91,d*.9)
 ],['core',m,'alloy'],top);
 const tier=(x,y,profile,m,cap,n=24,phase=0)=>loft(profile.map(([z,w,d])=>ellipse(x,y,z,w,d,n,phase)),m,cap);
 const strip=(x,y,z,w,d,m)=>face([[x-w,y-d,z],[x+w,y-d,z],[x+w,y+d,z],[x-w,y+d,z]],m);
 let seed=710119;
 const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 // Slumped geology wraps the lower server galleries. Bands of mineral remain
 // continuous across facets, but each polygon is broken by a seeded vertical seam.
 const rim=Array.from({length:24},(_,i)=>{const a=(i+.37)*TAU/24,r=.92+random()*.16;return [Math.cos(a)*276*r,Math.sin(a)*224*r];});
 const geol=(z,w,d,rough)=>rim.map(([x,y],i)=>[x*w+Math.sin(i*7.1)*rough,y*d+Math.cos(i*5.3)*rough,z+Math.sin(i*2.2)*rough]);
 const strata=[geol(-84,.60,.59,9),geol(-68,.76,.75,15),geol(-36,.93,.94,14),geol(-17,.96,.98,14),geol(10,1,1,15),geol(28,1.01,.98,11),geol(39,.97,.94,5)];
 for(let j=1;j<strata.length;j++)join(strata[j-1],strata[j],i=>j===3&&i%4!==2?'mineral':(i+j)%4===0?'core':j%2?'basalt':'slate');
 face(strata.at(-1),'basalt');
 for(let i=0;i<18;i++){
  const a=(i+.15)*TAU/18,x=Math.cos(a)*(209+random()*42),y=Math.sin(a)*(163+random()*31);
  if(y>72&&x>-150&&x<170)continue;
  tier(x,y,[[33,14+random()*10,10+random()*12],[48+random()*12,20,14],[61+random()*19,8,8]],['slate','mineral'],'basalt',6,a);
 }
 // Sunken access tunnels in the cliff's forward retaining wall.
 const bluff=(u,z)=>[u,204*Math.sqrt(1-(u/295)**2),z];
 for(const [i,x] of [-171,-126,-80,-31,20,66,110,152].entries()){
  const w=i===4?20:13;face([bluff(x-w,-37),bluff(x+w,-37),bluff(x+w,-5),bluff(x-w,-5)],'vent');
  for(let j=0;j<4;j++){const z=-32+6*j;face([bluff(x-w*.58,z),bluff(x+w*.58,z),bluff(x+w*.58,z+2),bluff(x-w*.58,z+2)],(i+j)%4?'bed':'mint');}
 }
 // Platform and embedded frame under the wide glass volume.
 raft(-7,-11,40,175,141,20,'core','deck');
 raft(13,132,42,126,36,11,'alloy','slate');
 raft(-148,18,43,39,106,9,'plate','deck');
 raft(160,47,41,48,73,11,'plate','deck');
 for(let i=0;i<10;i++){const x=i*21-98;strip(x,153,54,6,2.5,i%4===0?'gold':'alloy');}
 for(const s of [-1,1]){
  raft(s*104,107,51,9,11,22,'core','trim');
  raft(s*174,97,46,15,21,42,'plate','slate');
  for(let i=0;i<4;i++)strip(s*153,67+i*11,55,10,2,i%2?'mint':'cyan');
  for(let i=0;i<5;i++)strip(s*207,65+i*14,54,2.5,5,i%3?'bed':'gold');
 }
 // Raised circles are manufactured, not terrain. A metallic gimbal holds the
 // observation hood; the centre is visibly ribbed transparent glass.
 const cx=-6,cy=-28,n=34;
 tier(cx,cy,[[57,132,103],[76,145,106],[92,153,112],[113,151,112],[128,144,109]],['core','alloy','bronze','slate'],'deck',n);
 tier(cx,cy,[[125,150,112],[132,157,115],[141,160,116],[149,151,111]],['deck','bronze','trim'],'vent',n);
 const dome=[[137,145,108],[151,145,108],[178,139,102],[198,128,94],[218,109,80],[235,80,58],[247,46,36],[251,24,16]].map(([z,w,d])=>ellipse(cx,cy,z,w,d,n,TAU/(2*n)));
 // Warm rack lanterns behind the glass make the observatory's depth legible.
 for(let j=0;j<3;j++)for(let i=0;i<6;i++){
  const x=-91+35*i,y=-68+41*j,h=51+9*((i+j)%3);
  raft(x,y,142,10,9,h,i%2?'plate':'alloy','trim');
  for(let k=0;k<6;k++){
   const z=149+k*7,width=(i+k)%5===0?6:4.2;
   face([[x-width,y+9.8,z],[x+width,y+9.8,z],[x+width,y+9.8,z+2],[x-width,y+9.8,z+2]],k%3===0?'gold':'mint');
  }
 }
 for(let k=1;k<dome.length;k++){
  join(dome[k-1],dome[k],i=>(i+k)%6===2?'glazing':'pane');
  for(let i=0;i<n;i+=2){
   const a=dome[k-1][i],b=dome[k][i],u=dome[k-1][(i+1)%n],v=dome[k][(i+1)%n];
   const lerp=(a,b)=>a.map((c,j)=>c+(b[j]-c)*.11);
   face([[a[0],a[1]+.4,a[2]],[b[0],b[1]+.4,b[2]],lerp(b,v),lerp(a,u)],i%8?'alloy':'cyan');
  }
 }
 face(dome.at(-1),'trim');
 // Mast and overhang: lens head sweeps the upper basin from its own tripod.
 tier(cx,cy,[[251,27,21],[260,34,27],[267,27,23],[273,16,14]],['core','alloy','trim'],'bronze',12);
 tier(cx,cy,[[269,14,13],[279,11,11],[320,9,9]],['slate','bronze'],'cyan',12);
 tier(cx,cy,[[306,14,13],[315,25,20],[325,28,24],[336,18,16]],['plate','alloy','trim'],'pane',14);
 // Heavy coolant pipes run up from the plateau through the gallery wall.
 const feeds=[
  [[-205,38,54],[-174,54,64],[-146,48,80],[-130,47,101],[-106,46,128]],
  [[191,53,58],[164,77,58],[132,92,62],[107,79,85],[98,66,123]],
  [[44,173,50],[31,147,59],[22,126,67],[18,100,84],[27,79,123]]
 ];
 function channel(path,r,m){
  const rims=path.map(([x,y,z])=>ellipse(x,y,z,r,r*.76,11));
  loft(rims,[m,'plate','bed'],null);
 }
 feeds.forEach((path,i)=>channel(path,8,i===1?'bronze':'vent'));
 // Side uplink huts and sensor spires, with optical roof glints.
 for(const [x,y,w,d,h] of [[-176,-57,33,28,50],[156,-83,36,31,84],[183,32,26,26,27],[-122,96,21,24,41]]){
  raft(x,y,52,w,d,h,'core','plate');
  raft(x,y,52+h,w*1.07,d*1.07,9,'alloy','deck');
  for(let i=0;i<5;i++)for(let j=0;j<3;j++){
   const xx=x+(i-2)*w*.26,yy=y+d+.1,z=59+j*Math.min(11,h*.24);
   face([[xx-3.5,yy,z],[xx+3.5,yy,z],[xx+3.5,yy,z+2],[xx-3.5,yy,z+2]],(i+j)%4?'cyan':'gold');
  }
  tier(x-7,y+2,[[h+61,5,4],[h+81,3.8,3.5],[h+92,1.9,1.8]],['vent','bronze'],'mint',6);
 }
 for(const [x,y] of [[-196,116],[-180,132],[-112,169],[103,155],[151,131],[219,10],[-222,-11],[-210,-92]]){
  raft(x,y,43,12,10,10,'vent','slate');
  tier(x,y,[[51,5,5],[65,4,4],[71,3,3]],['alloy','trim'],'gold',7);
 }
 for(let i=0;i<35;i++){
  const x=-174+random()*340,y=-120+random()*282,z=57;
  if(Math.hypot((x-cx)/153,(y-cy)/120)<1.03)continue;
  strip(x,y,z,random()*3+1,random()*2+.5,i%3?'slate':'cyan');
 }
 const bed=faces.map(({v,m},order)=>{
  const xy=v.map(q=>p(...q)),[a,b,c]=v,t=b.map((x,i)=>x-a[i]),u=c.map((x,i)=>x-a[i]);
  const normal=[t[1]*u[2]-t[2]*u[1],t[2]*u[0]-t[0]*u[2],t[0]*u[1]-t[1]*u[0]];
  const d=Math.abs((-.54*normal[0]-.28*normal[1]+.8*normal[2])/(Math.hypot(...normal)||1));
  return {xy,m,order,depth:v.reduce((s,q)=>s+depth(q),0)/v.length,l:.15+.82*d};
 }).sort((a,b)=>a.depth-b.depth||a.order-b.order);
 const blend=(a,b,t)=>'rgb('+a.map((x,i)=>Math.round(x+(b[i]-x)*t)).join(',')+')';
 function poly(g,v){g.beginPath();v.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();}
 const layers=new Map();
 function build(detail){
  const size=detail?820:280;
  if(layers.has(size))return layers.get(size);
  const canvas=document.createElement('canvas');canvas.width=canvas.height=size;
  const ctx=canvas.getContext('2d');if(!ctx)return null;
  ctx.scale(size/900,size/900);
  for(const f of bed){
   const colors=paints[f.m],pane=f.m==='pane'||f.m==='glazing';
   poly(ctx,f.xy);
   const area=Math.abs(f.xy.reduce((sum,[x,y],i)=>sum+x*f.xy[(i+1)%f.xy.length][1]-y*f.xy[(i+1)%f.xy.length][0],0));
   ctx.globalAlpha=pane?(f.m==='glazing'?.48:.68):1;
   ctx.fillStyle=blend(...colors,f.l);
   if((pane||detail&&['slate','deck','plate','bronze','alloy','trim'].includes(f.m))&&area>125){
    const lo=Math.min(...f.xy.map(q=>q[1])),hi=Math.max(...f.xy.map(q=>q[1]));
    if(hi-lo>.8){
     const v=ctx.createLinearGradient(0,lo,0,hi);v.addColorStop(0,blend(...colors,Math.min(1,f.l+.14)));v.addColorStop(.57,blend(...colors,f.l));v.addColorStop(1,blend(...colors,f.l*.62));ctx.fillStyle=v;
    }
   }
   ctx.fill();
   if(detail&&area>320&&!pane){ctx.strokeStyle='#09162879';ctx.lineWidth=.8;ctx.stroke();}
  }
  ctx.globalAlpha=1;layers.set(size,canvas);return canvas;
 }
 function glow(g,x,y,r,color,alpha){
  const h=g.createRadialGradient(x,y,0,x,y,r);h.addColorStop(0,color);h.addColorStop(1,color+'00');
  g.save();g.globalAlpha=alpha;g.fillStyle=h;g.fillRect(x-r,y-r,r*2,r*2);g.restore();
 }
 function path(g,v,stroke,line){g.beginPath();v.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.strokeStyle=stroke;g.lineWidth=line;g.lineCap='round';g.lineJoin='round';g.stroke();}
 function draw(g,seconds=0,detail=true){
  const t=Number.isFinite(seconds)?seconds:0,scene=build(detail);if(!scene)return;
  g.save();
  g.save();g.translate(451,660);g.scale(1,.28);glow(g,0,0,353,'#091320',.79);g.restore();
  if(detail){glow(g,537,565,230,'#397a9d',.16);glow(g,284,389,158,'#655e9a',.14);}
  g.drawImage(scene,0,0,900,900);
  const beamAngle=.78+t*.83;
  const [x,y]=p(cx,cy,325),[u,v]=p(cx+169*Math.cos(beamAngle),cy+137*Math.sin(beamAngle),67);
  if(detail){
   const beam=g.createLinearGradient(x,y,u,v);beam.addColorStop(0,'#78ffe46b');beam.addColorStop(.65,'#58c0d430');beam.addColorStop(1,'#78ffe403');
   poly(g,[[x-4,y+1],[u-29,v+7],[u+29,v+7],[x+4,y+1]]);g.fillStyle=beam;g.fill();
   glow(g,u,v,34,'#73ffe5',.38);glow(g,x,y,42,'#83ffec',.59);
  }
  g.fillStyle="#b7fff0";g.beginPath();g.ellipse(x,y,detail?7:10,detail?3.5:5,-.09,0,TAU);g.fill();
  feeds.forEach((feed,i)=>{
   const projected=feed.map(q=>p(q[0],q[1],q[2]+1.5));
   path(g,projected,'#153443',detail?5:7);
   path(g,projected,i===1?'#ffbe8b':'#6ff5e6',detail?1.4:4);
   const cursor=((t*.9+.7+i*.8)%4+4)%4,j=Math.floor(cursor),f=cursor-j;
   const q=projected[j],r=projected[j+1],xx=q[0]+f*(r[0]-q[0]),yy=q[1]+f*(r[1]-q[1]);
   if(detail)glow(g,xx,yy,14,i===1?'#ffd1ae':'#6ffeff',.62);
   g.fillStyle=i===1?'#ffe3bf':'#c6fff7';g.fillRect(xx-2.1,yy-1.6,4.2,3.2);
  });
  g.restore();
 }
 window.ViceGhostlineHQ={draw};
})();
