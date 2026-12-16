/* Frostline Relay — an original winter data-centre diorama. */
(() => {
 'use strict';
 const TAU=Math.PI*2,A=-.43,C=Math.cos(A),S=Math.sin(A);
 const p=(x,y,z)=>[450+(x*C-y*S)*1.18,590+(x*S+y*C)*.61-z];
 const yv=v=>v[0]*S+v[1]*C;
 const m=[];const fac=(v,k)=>m.push({v,k});
 const palette={
  deep:['#121e31','#263b56'], basalt:['#30495f','#59758b'], ice:['#267296','#61bfd5'],
  snow:['#9fcee5','#f9fdff'], powder:['#80b6d2','#e2f7ff'],
  metal:['#182844','#497190'], panel:['#324f65','#749eb3'], rim:['#443234','#b98962'],
  brass:['#765332','#e1b570'], red:['#711e39','#ce5962'], pine:['#0c3d42','#2e786a'],
  pineHi:['#17595d','#73a89f'], glass:['#116782','#51c5d5'], black:['#081522','#15243b']
 };
 const tint={
  teal:'#6dffe8',mint:'#8cf5b7',gold:'#ffdb87',redLit:'#ff7185',cobalt:'#6ccfff',
  warm:'#fff0b8',cool:'#d6fcff',window:'#95d8ff',fog:'#8abbdd'
 };
 const N=8,ang=Math.PI/8;
 const ring=(x,y,z,a,b,n=N,offset=ang)=>Array.from({length:n},(_,i)=>[
  x+a*Math.cos(i*TAU/n+offset),y+b*Math.sin(i*TAU/n+offset),z]);
 const boxRing=(x,y,z,a,b,cut=.19)=>[
  [-1,-1+cut],[-1+cut,-1],[1-cut,-1],[1,-1+cut],[1,1-cut],[1-cut,1],[-1+cut,1],[-1,1-cut]
 ].map(([u,v])=>[x+u*a,y+v*b,z]);
 function body(rings,skins,cap){
  for(let j=1;j<rings.length;j++){const a=rings[j-1],b=rings[j];
   for(let i=0;i<a.length;i++){const n=(i+1)%a.length;
    fac([a[i],a[n],b[n],b[i]],skins[Math.min(j-1,skins.length-1)]);}
  }
  if(cap)fac(rings.at(-1),cap);
 }
 const tower=(x,y,profile,wall,cap,n=N,offset=ang)=>body(profile.map(([z,a,b])=>ring(x,y,z,a,b,n,offset)),wall,cap);
 const bevel=(x,y,z,w,d,h,wall='metal',top='panel')=>body([
  boxRing(x,y,z,w*.94,d*.94),boxRing(x,y,z+Math.min(8,h*.23),w,d),
  boxRing(x,y,z+h*.8,w,d),boxRing(x,y,z+h,w*.89,d*.9)],['deep',wall,'basalt'],top);
 const roof=(x,y,z,w,d,h)=>body([boxRing(x,y,z,w,d),boxRing(x,y,z+5,w*1.05,d*1.06),
  boxRing(x,y,z+h,w*.88,d*.89)],['powder','snow'],'snow');
 let seed=90427;
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const skirt=(x,y,z,w,d)=>fac([[x-w,y-d,z],[x+w,y-d,z],[x+w,y+d,z],[x-w,y+d,z]],'powder');
 // Snow-bound cliff. A band of blue ice and dark service cavities separates stone tiers.
 tower(0,0,[[-36,242,202],[-19,261,223],[4,278,231],[28,284,234],[46,273,224]],
  ['deep','basalt','ice','powder'],'snow',12,Math.PI/12);
 for(let i=0;i<11;i++){
  const a=(i+.22)*TAU/11,r=225+rand()*45,x=Math.cos(a)*r,y=Math.sin(a)*(r*.79);
  if(y<-194)continue;
  tower(x,y,[[0,18+rand()*14,17],[16,24+rand()*13,18],[33+rand()*12,22,18]],['ice','basalt'],'powder',5,a);
 }
 // Raised cruciform landing deck and embedded telemetry traces in the snow.
 bevel(0,0,45,155,118,18,'metal','black');
 for(const s of [-1,1]){
  bevel(s*180,16,45,35,74,9,'basalt','panel');
  bevel(s*132,119,45,49,23,10,'basalt','panel');
  bevel(s*69,162,44,34,25,9,'basalt','black');
  for(let i=0;i<4;i++){
   const x=s*(34+i*23);
   fac([[x-6,54,65],[x+7,54,65],[x+8,97,65],[x-4,97,65]],i===2?'warm':'teal');
  }
  for(let i=0;i<6;i++){
   const y=-27+i*16,x=s*188;
   fac([[x-9,y-2,55],[x+9,y-2,55],[x+9,y+2,55],[x-9,y+2,55]],i%3?'teal':'gold');
  }
 }
 // North tower and snow-loaded data-tree roofs. Server windows and alternating optical lanes stay visible on the facade.
 const tx=-12,ty=-22;
 tower(tx,ty,[[62,121,110],[78,128,109],[123,113,94],[139,101,87]],['metal','rim','panel'],'black');
 tower(tx,ty,[[139,91,77],[191,84,72],[210,74,65]],['metal','panel'],'black');
 tower(tx,ty,[[209,63,54],[251,55,47],[271,47,39]],['metal','glass'],'black');
 tower(tx,ty,[[270,38,32],[305,32,28],[320,24,21]],['rim','glass'],'black');
 for(const [z,a,b] of [[123,113,94],[190,88,73],[249,67,56],[303,41,36]]){
  tower(tx,ty,[[z, a, b],[z+4,a+6,b+4],[z+11,a+3,b+2],[z+15,a*.84,b*.85]],
   ['rim','powder','snow'],'snow');
 }
 // Vertical racks and individual status LEDs on the forward face of every tier.
 for(const [y,base,width,count] of [[60,85,70,6],[42,146,57,6],[23,216,40,5],[7,273,26,3]]){
  for(let i=0;i<count;i++){
   const x=tx-width+(i+.5)*width*2/count;
   fac([[x-8,y,base],[x+8,y,base],[x+8,y,base+28],[x-8,y,base+28]],'black');
   for(let k=0;k<4;k++){
    const z=base+5+k*5;
    fac([[x-4,y+.6,z],[x+5,y+.6,z],[x+5,y+.6,z+2],[x-4,y+.6,z+2]],(i+k)%5===0?'gold':k===0?'cobalt':'teal');
   }
  }
 }
 // The star is a packet beacon, not a flat tree topper.
 const diamond=(x,y,b,r,h)=>{
  const eq=ring(x,y,b+h*.50,r,r*.87,4,Math.PI/4),tip=[x,y,b+h],foot=[x,y,b];
  for(let i=0;i<4;i++){fac([eq[i],eq[(i+1)%4],tip],i%2?'gold':'warm');fac([foot,eq[(i+1)%4],eq[i]],'brass');}
 };
 tower(tx,ty,[[315,13,11],[341,9,9]],['rim'],'gold',6,0);
 diamond(tx,ty,332,30,56);
 // Raised router cottages, individual rack vents, steel bridge, and snow-loaded satellite dishes.
 for(const [x,y,w,d,h,k] of [[-145,48,30,34,57,'red'],[124,45,33,38,80,'metal'],[-111,-86,32,30,95,'panel'],[120,-86,34,27,69,'red']]){
  bevel(x,y,52,w,d,h,k,'metal');roof(x,y,52+h,w,d,12);
  for(let i=0;i<3;i++){
   const xx=x-18+i*15,z=65+(i%2)*5;
   fac([[xx-4,y+d+1,z],[xx+4,y+d+1,z],[xx+4,y+d+1,z+11],[xx-4,y+d+1,z+11]],i===2?'warm':'gold');
  }
  tower(x-8,y-1,[[h+65,4,4],[h+93,3,3]],['rim'],'warm',5);
 }
 bevel(69,55,63,19,34,40,'red','black');roof(69,55,103,19,34,9);
 for(let i=0;i<4;i++){const z=69+i*6;fac([[51,87,z],[85,87,z],[85,87,z+2],[51,87,z+2]],i%2?'mint':'warm');}
 // Entry arch and data garland. Small warm/red rectangles read as lights even at phone scale.
 bevel(11,105,61,45,27,21,'metal','panel');
 bevel(-21,104,81,8,22,39,'rim','brass');bevel(42,104,81,8,22,39,'rim','brass');
 roof(11,103,120,48,26,9);
 for(let i=0;i<15;i++){
  const a=(i/14)*Math.PI,x=10+34*Math.cos(a),z=91+30*Math.sin(a),y=132;
  fac([[x-2.9,y,z-3.1],[x+2.9,y,z-3.1],[x+2.9,y,z+3.1],[x-2.9,y,z+3.1]],i%4===0?'redLit':i%2?'warm':'mint');
 }
 // Fir silhouettes are 3D tiers, with a dusting on the tops. A few instrument crates complete the snow scene.
 function fir(x,y,h){
  tower(x,y,[[45,4,4],[h+20,3,3]],['rim'],'brass',6);
  for(let i=0;i<3;i++){
   const z=49+h*(.21+i*.25),w=(1-i*.24)*h*.34;
   tower(x,y,[[z,w,w*.9],[z+h*.15,w*.66,w*.58],[z+h*.29,2,2]],['pine','pineHi'],null,7,.2);
   tower(x,y,[[z+h*.17,w*.51,w*.44],[z+h*.29,2.3,2]],['snow'],'snow',7,.2);
  }
 }
 for(const [x,y,h] of [[-210,54,68],[-196,101,50],[-201,-83,64],[-180,-137,48],
  [200,39,74],[210,88,57],[185,-110,60],[137,159,57],[-155,150,51]])fir(x,y,h);
 for(let i=0;i<21;i++){
  const a=rand()*TAU,r=166+rand()*65,x=Math.cos(a)*r,y=Math.sin(a)*r*.75;
  if(Math.abs(x)<110&&y>64)continue;
  if(i%3===0)bevel(x,y,46,5+rand()*10,6+rand()*7,5+rand()*9,i%2?'red':'brass','snow');
  else skirt(x,y,47,2+rand()*8,1+rand()*4);
 }
 // Surface layering on the retaining wall: iced conduits, seams and lit intake grilles.
 for(let i=0;i<9;i++){
  const x=-176+44*i,y=219*Math.sqrt(1-(x/291)**2),z=11;
  fac([[x-8,y-1,z-8],[x+8,y-1,z-8],[x+8,y-1,z+6],[x-8,y-1,z+6]],i%3===0?'metal':'basalt');
  fac([[x-5,y,z-4],[x+5,y,z-4],[x+5,y,z-2],[x-5,y,z-2]],i%2?'cobalt':'cool');
 }
 // Snow drifts on each plaza edge break up the manufactured geometry.
 for(const [x,y,w,d] of [[-92,202,28,9],[90,194,35,9],[-162,137,14,9],[173,137,16,12],[-227,10,12,15],[209,-19,20,10]]){
  tower(x,y,[[46,w,d],[49,w*.91,d*.92],[54,w*.61,d*.63]],['powder','snow'],'snow',7,.2);
 }
 // Wrapped battery caches with visible bows. VICE hardware, not resource drops.
 for(const [x,y,w,c] of [[-122,148,12,'red'],[-105,150,8,'pine'],[143,134,11,'red'],[152,147,6,'pine']]){
  bevel(x,y,49,w,w*.76,w*1.02,c,c);
  const z=49+w*1.02+.4;
  fac([[x-w*.8,y-2,z],[x+w*.8,y-2,z],[x+w*.8,y+2,z],[x-w*.8,y+2,z]],'gold');
  fac([[x-2,y-w*.63,z+.2],[x+2,y-w*.63,z+.2],[x+2,y+w*.63,z+.2],[x-2,y+w*.63,z+.2]],'brass');
  fac([[x-8,y-5,z+1],[x+1,y,z+5],[x-6,y+4,z+2]],'gold');
  fac([[x+8,y-4,z+1],[x-1,y,z+5],[x+6,y+4,z+2]],'gold');
 }
 const norm=(a,b,c)=>{const x=b.map((q,i)=>q-a[i]),y=c.map((q,i)=>q-a[i]);
  return [x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]];};
 const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
 const blend=(a,b,t)=>'rgb('+a.map((x,i)=>Math.round(x+(b[i]-x)*t)).join(',')+')';
 const pigments=Object.fromEntries(Object.entries(palette).map(([k,colors])=>[k,colors.map(rgb)]));
 const staticFaces=m.map(({v,k})=>{
  const xy=v.map(a=>p(...a)),extent=xy.reduce((s,a,i)=>s+a[0]*xy[(i+1)%xy.length][1]-xy[(i+1)%xy.length][0]*a[1],0);
  const n=norm(...v),len=Math.hypot(...n)||1;
  const light=Math.max(.06,Math.min(.96,.25+.70*Math.abs((n[0]*-.47+n[1]*-.34+n[2]*.78)/len)));
  const depth=v.reduce((s,a)=>s+yv(a)*.85+a[2]*.53,0)/v.length;
  return {xy,extent,depth,k,light};
 }).filter(a=>Math.abs(a.extent)>.33).sort((a,b)=>a.depth-b.depth);
 function poly(g,pts,fill){g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=fill;g.fill();}
 const stack=new Map();
 function baked(detail){
  const key=detail?740:230;
  if(stack.has(key))return stack.get(key);
  const c=document.createElement('canvas');c.width=c.height=key;
  const g=c.getContext('2d');if(!g)return null;
  g.scale(key/900,key/900);
  for(const a of staticFaces){
   const colors=pigments[a.k];
   poly(g,a.xy,tint[a.k]||(colors?blend(colors[0],colors[1],a.light):'#1a3349'));
   // Fine joins only on the broad armour, not on ice, glass, snow or lights.
   if(detail&&Math.abs(a.extent)>280&&['metal','panel','rim','basalt'].includes(a.k)){
    g.lineWidth=.8;g.strokeStyle='#101c30a0';g.stroke();
   }
  }
  stack.set(key,c);return c;
 }
 const flakes=Array.from({length:44},()=>[155+rand()*588,154+rand()*560,1.4+rand()*3.0,.23+rand()*.46,rand()*TAU]);
 const orb=(seconds,r=258)=>{const a=seconds*TAU/7.6+.48;
  return {a,x:r*Math.cos(a),y:r*.82*Math.sin(a),z:137+8*Math.sin(a*2)};};
 function halo(g,x,y,r,c,alpha=.66){const h=g.createRadialGradient(x,y,0,x,y,r);h.addColorStop(0,c);h.addColorStop(1,c+'00');g.save();g.globalAlpha=alpha;g.fillStyle=h;g.fillRect(x-r,y-r,r*2,r*2);g.restore();}
 function drone(g,t,o,detail,still){
  const [x,y]=p(o.x,o.y,o.z),q=p(o.x-4*Math.sin(o.a),o.y+4*Math.cos(o.a),o.z),yaw=Math.atan2(q[1]-y,q[0]-x);
  g.save();g.translate(x,y);g.rotate(yaw);
  if(detail&&!still){g.fillStyle='#8cf7ff48';g.beginPath();g.moveTo(-16,0);g.quadraticCurveTo(-47,14,-65,5);g.quadraticCurveTo(-45,-10,-16,-3);g.fill();}
  poly(g,[[-23,-8],[-12,-14],[21,-13],[34,-3],[22,7],[-17,10]],'#754934');
  poly(g,[[-23,-10],[-13,-19],[19,-18],[34,-8],[24,2],[-19,4]],'#e9ba68');
  poly(g,[[-8,-11],[6,-15],[20,-12],[22,-6],[10,-3],[-7,-5]],'#244a62');
  poly(g,[[21,-10],[31,-8],[21,0],[17,-2]],'#c8ffed');
  for(const yy of [-13,6]){
   poly(g,[[-27,yy-4],[-10,yy-6],[-5,yy],[-10,yy+5],[-29,yy+3]],'#435d72');
   g.fillStyle='#9cfeed';g.fillRect(-28,yy,7,2.6);
  }
  if(detail){g.fillStyle='#fff0aa';g.fillRect(1,-7,5,2.3);g.fillRect(8,-7,5,2.3);}
  g.restore();
  if(detail&&!still){
   const b=p(o.x,o.y,57);
   const beam=g.createLinearGradient(x,y,b[0],b[1]);beam.addColorStop(0,'#8dffee48');beam.addColorStop(1,'#68ffe700');
   poly(g,[[x-2,y+2],[b[0]-17,b[1]],[b[0]+11,b[1]+7]],beam);
  }
 }
 function pulsePath(g,t,detail,still){
  // An illuminated data signal travels along the foreground diagnostics rail.
  for(const side of [-1,1]){
   const rail=[[side*197,28,55],[side*187,85,56],[side*170,131,57],[side*93,162,56]];
   const xy=rail.map(x=>p(...x));
   if(detail){
    g.save();g.lineCap='round';g.lineJoin='round';g.beginPath();xy.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.strokeStyle='#244a60';g.lineWidth=4;g.stroke();
    g.strokeStyle='#77e6cc57';g.lineWidth=1.6;g.stroke();g.restore();
   }
   const n=still?.33:(t*.72+(side===1?.38:0))%3,k=Math.floor(n),f=n-k;
   const [x1,y1]=xy[k], [x2,y2]=xy[k+1],x=x1+(x2-x1)*f,y=y1+(y2-y1)*f;
   if(detail)halo(g,x,y,12,'#69ffe5',.60);
   g.fillStyle=side===1?'#ffd887':'#adfff1';g.beginPath();g.ellipse(x,y,detail?4.7:6,detail?2.6:4,.25,0,TAU);g.fill();
  }
 }
 function auroraCurtains(g,t,detail){
  const curtains=[
   {x:0,y:236,w:680,ink:'#5fffe3',low:'#98ffa0',phase:0},
   {x:43,y:276,w:590,ink:'#c0a6ff',low:'#62baff',phase:1.75}
  ];
  g.save();g.globalCompositeOperation='screen';
  for(const c of curtains){
   const x0=450-c.w/2+c.x/3;
   const curve=u=>c.y+44*Math.sin(u*5.3+t*.36+c.phase)+27*Math.cos(u*9.5-t*.45+c.phase)-110*Math.sin(u*Math.PI);
   const drop=u=>55+43*Math.sin(u*Math.PI)*(1+.30*Math.sin(u*17-t*.78));
   const yBand=g.createLinearGradient(0,c.y-143,0,c.y+82);
   yBand.addColorStop(0,c.ink+'00');yBand.addColorStop(.4,c.ink+'6b');yBand.addColorStop(.72,c.low+'4e');yBand.addColorStop(1,c.low+'00');
   g.beginPath();
   const points=detail?36:18;
   for(let i=0;i<=points;i++){const u=i/points,x=x0+c.w*u,y=curve(u);i?g.lineTo(x,y):g.moveTo(x,y);}
   for(let i=points;i>=0;i--){const u=i/points;g.lineTo(x0+c.w*u,curve(u)+drop(u));}
   g.closePath();g.fillStyle=yBand;g.fill();
   if(detail){
    g.lineWidth=1.2;
    for(let i=0;i<32;i++){
     const u=(i+.33)/32,x=x0+c.w*u,y=curve(u),d=drop(u);
     g.globalAlpha=.13+.14*Math.sin(u*Math.PI)*Math.sin(i*1.7+t*.8)**2;
     g.strokeStyle=c.ink;g.beginPath();g.moveTo(x,y+4);g.quadraticCurveTo(x+6,y+d*.52,x+11,y+d*.93);g.stroke();
    }
    g.globalAlpha=1;
   }
  }
  g.restore();
 }
 function draw(g,seconds,detail=true,still=false,variant='relay'){
  const t=still?0:seconds,q=orb(t),canvas=baked(detail);
  if(!canvas)return;
  g.save();
  if(variant==='aurora')auroraCurtains(g,t,detail);
  if(detail){halo(g,450,560,279,'#3c739f',.35);halo(g,412,274,214,'#1a8394',.30);}
  g.save();g.translate(450,663);g.scale(1,.32);halo(g,0,0,340,'#050c17',.81);g.restore();
  const behind=yv([q.x,q.y,0])<0;
  if(behind)drone(g,t,q,detail,still);
  g.drawImage(canvas,0,0,900,900);
  pulsePath(g,t,detail,still);
  const star=p(tx,ty,371);
  halo(g,star[0],star[1],detail?45:24,variant==='aurora'?'#a9fff1':'#ffd16d',still?.42:.40+.13*Math.sin(t*2.5));
  if(detail){
   for(const [x,y,r,v,f] of flakes){
    const y2=154+((y-154+t*(12+v*19))%568+568)%568,x2=x+(still?0:Math.sin(t*.68+f)*16);
    if(Math.abs(x2-450)>300-35*(y2/900))continue;
    g.globalAlpha=v;g.fillStyle='#f5fcff';g.beginPath();g.arc(x2,y2,r*.71,0,TAU);g.fill();
   }
   g.globalAlpha=1;
  }
  if(!behind)drone(g,t,q,detail,still);
  g.restore();
 }
 window.ViceFrostlineHQ={draw};
})();
