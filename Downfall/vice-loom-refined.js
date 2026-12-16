/* Zero-Day Loom: smooth chrome, glass vessel, and counter-rotating gimbals. */
(()=>{
 'use strict';
 const TAU=2*Math.PI;
 const stops=(gradient,colors)=>{colors.forEach(([at,color])=>gradient.addColorStop(at,color));return gradient;};
 const lg=(g,x,y,u,v,colors)=>stops(g.createLinearGradient(x,y,u,v),colors);
 const rg=(g,x,y,r,R,colors)=>stops(g.createRadialGradient(x,y,r,x,y,R),colors);
 const ellipse=(g,x,y,w,h)=>{g.beginPath();g.ellipse(x,y,w,h,0,0,TAU);};
 const cylinderGradient=(g,x,w)=>lg(g,x-w,0,x+w,0,[[0,'#15172f'],[.12,'#443e62'],[.27,'#b4aac6'],[.38,'#565777'],[.53,'#292e4e'],[.66,'#606481'],[.78,'#b9a5d1'],[.89,'#5e486f'],[1,'#211a38']]);
 function flange(g,x,y,w,h,d){
  g.beginPath();g.moveTo(x-w,y);
  g.bezierCurveTo(x-w,y+h*.78,x-w*.62,y+h,x,y+h);
  g.bezierCurveTo(x+w*.62,y+h,x+w,y+h*.78,x+w,y);
  g.lineTo(x+w,y+d);
  g.bezierCurveTo(x+w,y+d+h*.78,x+w*.62,y+d+h,x,y+d+h);
  g.bezierCurveTo(x-w*.62,y+d+h,x-w,y+d+h*.78,x-w,y+d);
  g.closePath();g.fillStyle=cylinderGradient(g,x,w);g.fill();
  ellipse(g,x,y,w,h);
  g.fillStyle=lg(g,0,y-h,0,y+h,[[0,'#302c4e'],[.43,'#77738e'],[.68,'#40425d'],[1,'#222541']]);g.fill();
  g.strokeStyle='#b9acd7aa';g.lineWidth=2;g.stroke();
 }
 function filigree(g,x,y,w,h,seconds){
  for(let i=0;i<32;i++){
   const a=(i+.5)*TAU/32,c=Math.cos(a),s=Math.sin(a);
   g.beginPath();g.moveTo(x+c*w*.81,y+s*h*.81);g.lineTo(x+c*w*.88,y+s*h*.88);
   g.strokeStyle=i%4===0?'#e0bef9':'#8d9ac6';g.lineWidth=i%4===0?3:1.2;g.stroke();
  }
  const px=x+Math.cos(seconds*.5)*w*.86,py=y+Math.sin(seconds*.5)*h*.86;
  ellipse(g,px,py,5,3);g.fillStyle='#f7d7ff';g.fill();
 }
 function spinRing(g,t,front,variant){
  const tilt=(variant?-.72:.63)+Math.sin(t*.21+variant)*.16;
  const rx=variant?233:203,ry=variant?74:97;
  const cy=423+variant*29,shift=t*(variant?-.31:.43);
  g.save();g.translate(450,cy);g.rotate(tilt);
  g.beginPath();g.ellipse(0,0,rx,ry,0,front?0:Math.PI,front?Math.PI:TAU);
  g.lineWidth=19;g.strokeStyle=lg(g,-rx,-ry,rx,ry,[[0,'#232541'],[.2,'#675d8d'],[.36,'#b9a7d9'],[.5,'#4c426c'],[.73,'#81739d'],[1,'#302542']]);g.stroke();
  g.lineWidth=2.2;g.strokeStyle=front?'#e2b7f8da':'#7f61aeaa';g.stroke();
  g.beginPath();g.ellipse(0,0,rx-8,ry-5,0,front?0:Math.PI,front?Math.PI:TAU);g.strokeStyle='#8260a8';g.lineWidth=3;g.stroke();
  for(let i=0;i<(variant?3:4);i++){
   const a=shift+i*TAU/(variant?3:4),s=Math.sin(a);
   if((s>=0)!==front)continue;
   const c=Math.cos(a),length=variant?30:36;
   g.save();g.translate(c*rx,s*ry);g.rotate(Math.atan2(c*ry,-s*rx));
   const frame=lg(g,-length,0,length,0,[[0,'#262041'],[.25,'#8171a0'],[.5,'#d9cee3'],[.78,'#685984'],[1,'#302443']]);
   g.beginPath();g.roundRect(-length,-13,length*2,26,8);g.fillStyle=frame;g.fill();
   g.beginPath();g.roundRect(-length*.7,-7,length*1.4,14,4);g.fillStyle='#211c40';g.fill();
   g.fillStyle=variant?'#b7baff':'#efbbff';g.fillRect(-length*.57,-2,length*1.14,4);
   g.restore();
  }
  g.restore();
 }
 function glassPath(g){
  g.beginPath();g.moveTo(450,245);
  g.bezierCurveTo(535,245,576,286,566,339);
  g.bezierCurveTo(555,398,490,415,484,466);
  g.bezierCurveTo(487,504,543,528,548,565);
  g.bezierCurveTo(557,614,506,640,450,640);
  g.bezierCurveTo(394,640,343,614,352,565);
  g.bezierCurveTo(357,528,413,504,416,466);
  g.bezierCurveTo(410,415,345,398,334,339);
  g.bezierCurveTo(324,286,365,245,450,245);
  g.closePath();
 }
 function vessel(g,t){
  g.save();glassPath(g);g.clip();
  g.fillStyle=lg(g,333,0,567,0,[[0,'#8e6eb2d9'],[.11,'#b6a0dbbe'],[.31,'#413d68e8'],[.54,'#241e44'],[.68,'#3b2863'],[.88,'#8e64a8'],[1,'#cbb3eeec']]);
  g.fillRect(325,241,251,403);
  const bloom=rg(g,451,459,0,163,[[0,'#f0aafa9c'],[.3,'#9546df51'],[1,'#9128f800']]);g.fillStyle=bloom;g.fillRect(325,241,251,403);
  // A continuously wound pair of data filaments converges at the throat.
  for(let lane=0;lane<2;lane++){
   g.beginPath();
   for(let i=0;i<=86;i++){
    const k=i/86,y=295+k*309,env=4+72*Math.pow(Math.abs(k-.53)*1.64,1.35);
    const x=450+env*Math.sin(k*TAU*1.46+t*.43+lane*Math.PI);
    if(i)g.lineTo(x,y);else g.moveTo(x,y);
   }
   g.lineWidth=lane?2.0:3.4;g.strokeStyle=lane?'#947ef1d4':'#f7caffd6';g.stroke();
  }
  for(let i=0;i<17;i++){
   const k=(i/17+t*.09)%1,y=291+k*318;
   const r=4+45*Math.pow(Math.abs(k-.52)*1.7,1.3),x=450+r*Math.cos(i*2.399+t*.55);
   ellipse(g,x,y,i%4===0?4:2.2,i%4===0?3.6:1.9);g.fillStyle=i%4===0?'#ffd7ff':'#bba2f8dc';g.fill();
  }
  g.strokeStyle='#fff3ff91';g.lineWidth=5;
  g.beginPath();g.moveTo(410,263);g.bezierCurveTo(365,274,350,299,354,326);g.bezierCurveTo(352,362,389,394,419,436);g.stroke();
  g.strokeStyle='#f0c7ff50';g.lineWidth=3;
  g.beginPath();g.moveTo(485,487);g.bezierCurveTo(493,518,540,543,532,579);g.bezierCurveTo(525,606,492,620,470,621);g.stroke();
  g.restore();
  glassPath(g);g.strokeStyle='#d8b9f0df';g.lineWidth=2.5;g.stroke();
 }
 function coupler(g,t){
  for(const side of [-1,1]){
   const x=450+side*155,y=613;
   flange(g,x,y,32,9,9);flange(g,x,y-12,25,8,9);
   const reach=18+15*(.5+.5*Math.sin(t*.74)),tip=x-side*(33+reach);
   g.beginPath();g.moveTo(x,y-14);g.quadraticCurveTo(x-side*23,y-49,tip,y-42);
   g.strokeStyle='#342548';g.lineWidth=16;g.stroke();
   g.strokeStyle='#a889c5';g.lineWidth=8;g.stroke();
   g.strokeStyle='#cfc0e9';g.lineWidth=2;g.stroke();
   ellipse(g,tip,y-42,9.5,6);g.fillStyle='#d099f3';g.fill();
   ellipse(g,tip,y-43,4.2,3);g.fillStyle='#fff1fd';g.fill();
  }
 }
 function draw(g,seconds,detail=true){
  const t=Number.isFinite(seconds)?seconds:0;
  g.save();
  ellipse(g,450,700,319,102);g.fillStyle=rg(g,450,688,3,319,[[0,'#a485db57'],[.55,'#6258bb22'],[1,'#6258bb00']]);g.fill();
  flange(g,450,682,284,56,28);flange(g,450,666,257,48,20);
  ellipse(g,450,664,232,43);g.strokeStyle='#bba0f6af';g.lineWidth=3;g.stroke();
  filigree(g,450,664,239,43,t);
  flange(g,450,640,156,35,27);flange(g,450,618,108,25,25);
  spinRing(g,t,false,0);spinRing(g,t,false,1);
  vessel(g,t);
  if(detail)coupler(g,t);
  flange(g,450,604,76,22,14);
  flange(g,450,250,76,18,16);
  flange(g,450,237,55,14,12);
  spinRing(g,t,true,0);spinRing(g,t,true,1);
  ellipse(g,450,228,29,9);g.fillStyle=rg(g,450,228,2,32,[[0,'#f6d9ff'],[.45,'#b28cf4'],[1,'#51466f00']]);g.fill();
  g.restore();
 }
 window.ViceLoomRefined={draw};
})();
