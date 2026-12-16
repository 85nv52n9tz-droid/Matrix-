/* Harvest Archive: a procedural, transparent 900 × 900 HQ cosmetic. */
(()=>{
 'use strict';
 const TAU=Math.PI*2, OX=450, OY=632;
 const pt=(x,y,z=0)=>[OX+(x-y)*.855,OY+(x+y)*.40-z];
 const bronze=['#21151b','#673725','#cd8247','#f5c382','#92512d','#3b2429'];
 const iron=['#181722','#4f3738','#8b6052','#c58e68','#604236','#201a24'];
 const gold=['#3a2024','#9a5e29','#e2a646','#fff1a5','#ae6628','#462921'];
 const mix=(a,b,t)=>a+(b-a)*t;
 function gradient(g,x,y,x2,y2,colors,stops=[0,.19,.38,.56,.76,1]){
  const grd=g.createLinearGradient(x,y,x2,y2);colors.forEach((c,i)=>grd.addColorStop(stops[i],c));return grd;
 }
 function radial(g,x,y,r,a,b){
  const grd=g.createRadialGradient(x,y,0,x,y,r);grd.addColorStop(0,a);grd.addColorStop(1,b);return grd;
 }
 function oval(g,x,y,rx,ry,fill,stroke,w=1){
  g.beginPath();g.ellipse(x,y,rx,ry,0,0,TAU);
  if(fill){g.fillStyle=fill;g.fill();}if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke();}
 }
 function line(g,p,ink,w=1){
  g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));
  g.strokeStyle=ink;g.lineWidth=w;g.stroke();
 }
 function plate(g,p,fill,stroke){
  g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();
  g.fillStyle=fill;g.fill();if(stroke){g.strokeStyle=stroke;g.lineWidth=1.4;g.stroke();}
 }
 function wall(g,x,y,z0,z1,r0,r1,c){
  const [xx,y0]=pt(x,y,z0),y1=y0-z1+z0,a=r0*1.21,b=r1*1.21,h=y0-y1;
  g.beginPath();g.moveTo(xx-a,y0);
  g.bezierCurveTo(xx-mix(a,b,.12),y0-h*.28,xx-mix(a,b,.91),y1+h*.30,xx-b,y1);
  g.ellipse(xx,y1,b,r1*.565,0,Math.PI,0,false);
  g.bezierCurveTo(xx+mix(a,b,.91),y1+h*.3,xx+mix(a,b,.12),y0-h*.28,xx+a,y0);
  g.ellipse(xx,y0,a,r0*.565,0,0,Math.PI);g.closePath();
  g.fillStyle=gradient(g,xx-Math.max(a,b),y0,xx+Math.max(a,b),y0,c);g.fill();
  oval(g,xx,y1,b,r1*.565,gradient(g,xx-b,y1-r1*.565,xx+b,y1+r1*.565,[c[0],c[3],c[4]],[0,.41,1]),'#f4be7769',1.6);
  g.beginPath();g.ellipse(xx,y0,a,r0*.565,0,0,Math.PI);g.strokeStyle='#141523a3';g.lineWidth=1.6;g.stroke();
 }
 function silo(g,x,y,h,t,seed,detail){
  wall(g,x,y,14,27,37,37,iron);wall(g,x,y,27,47,29,33,bronze);
  wall(g,x,y,47,h-32,33,32,bronze);
  for(const z of [50,h-38])wall(g,x,y,z,z+4,34,34,gold);
  for(const angle of [.17,.41,.65,.89,1.13,1.37,1.61]){
   const p=z=>pt(x+Math.cos(angle)*33,y+Math.sin(angle)*33,z);
   line(g,[p(57),p(h-41)],'#302231ba',2.0);
  }
  const [a,b]=pt(x+25,y+26,h*.58);
  plate(g,[[a-15,b-12],[a+11,b-17],[a+11,b+30],[a-15,b+33]],'#101821','#b57a58');
  const fill=Math.sin(t*1.4+seed)*.28+.60;
  g.fillStyle=gradient(g,a,b+26,a,b-8,['#795235','#ffd97e'],[0,1]);g.fillRect(a-10,b+24-(fill*28),14,fill*28);
  if(detail)for(let i=0;i<4;i++)line(g,[[a+6,b+22-i*8],[a+10,b+22-i*8]],'#e3bb8d68');
  wall(g,x,y,h-32,h-13,32,25,bronze);wall(g,x,y,h-13,h-7,25,16,gold);
  const [dx,dy]=pt(x,y,h-7);
  oval(g,dx,dy,13.5,5.5,'#1a222a','#ffe19e',1.1);
  const beat=.5+.4*Math.sin(t*2.45+seed);
  oval(g,dx,dy,6+beat*3,2.8,'rgba(255,211,113,'+(.48+beat*.42)+')');
 }
 function glass(g,t,detail){
  const x=OX,y=OY-327;
  const shell=g.createRadialGradient(x-21,y-37,1,x+8,y+7,83);
  for(const [v,c] of [[0,'#fffbc8'],[.14,'#ffe0a2'],[.30,'#d89348'],[.50,'#70492e'],[.78,'#352632'],[1,'#132028']])shell.addColorStop(v,c);
  g.save();
  g.beginPath();g.moveTo(x-71,y+39);g.bezierCurveTo(x-77,y-12,x-47,y-63,x,y-72);g.bezierCurveTo(x+47,y-63,x+77,y-10,x+71,y+39);g.quadraticCurveTo(x,y+70,x-71,y+39);g.closePath();
  g.fillStyle=shell;g.fill();g.strokeStyle='#ffdc97';g.lineWidth=1.4;g.stroke();g.clip();
  oval(g,x-11,y+1,61,53,radial(g,x-17,y-11,68,'#ffbc528f','#a9511800'));
  for(const sign of [-1,1]){
   g.beginPath();g.moveTo(x,y+34);g.quadraticCurveTo(x+sign*27,y+4,x+sign*17,y-43);g.strokeStyle='#ffe5aa';g.lineWidth=2.2;g.stroke();
   for(let i=0;i<5;i++){
    const b=y-33+i*12,a=x+sign*(16+i*1.1);
    g.beginPath();g.moveTo(a,b+7);g.quadraticCurveTo(a+sign*22,b-20,a+sign*34,b-10);g.quadraticCurveTo(a+sign*26,b+7,a,b+7);
    g.fillStyle=i===1?'#fff0bbb5':'#fbd27494';g.fill();
    if(detail)line(g,[[a,b+7],[a+sign*20,b-4],[a+sign*33,b-10]],'#ffc581a0');
   }
  }
  const p=t*.56;
  g.beginPath();g.ellipse(x,y+15,48,18,-.31,p,p+TAU*.74);
  g.strokeStyle='rgba(255,232,161,'+(.72+.20*Math.sin(t*1.2))+')';g.lineWidth=3.0;g.stroke();
  for(let i=0;i<4;i++){const u=(t*.27+i*.253)%1;oval(g,x+58*u-29,y+36-92*u,2.2+Math.sin(u*Math.PI)*1.9,2.2,'#ffedb6d1');}
  g.restore();
 }
 function archive(g,t,detail){
  wall(g,0,0,14,35,118,118,iron);wall(g,0,0,35,48,119,112,gold);
  wall(g,0,0,48,85,112,98,bronze);wall(g,0,0,85,95,99,102,gold);
  wall(g,0,0,95,195,102,88,bronze);
  for(let k=0;k<7;k++){
   const a=mix(.12,Math.PI/2-.12,k/6),[x,y]=pt(Math.cos(a)*95,Math.sin(a)*95,147);
   plate(g,[[x-9,y-25],[x+9,y-28],[x+8,y+31],[x-8,y+35]],'#271f29','#ffcc8965');
   const phase=(t*.75+k*.13)%1;
   for(let j=0;j<3;j++){
    const dy=13*j;line(g,[[x-4,y-13+dy],[x+4,y-15+dy]],phase>j/3?'#ffd27c':'#6d4d3c',j===0?2.6:1.9);
   }
  }
  wall(g,0,0,195,210,90,97,iron);wall(g,0,0,210,225,97,101,gold);wall(g,0,0,225,250,101,85,bronze);
  wall(g,0,0,250,270,85,60,iron);glass(g,t,detail);
  const [x,y]=pt(0,0,183);
  plate(g,[[x-45,y-8],[x+39,y-7],[x+42,y+25],[x-45,y+26]],'#1b1820','#e3a269');
  const a=Math.sin(t*1.85)*.44+.55;
  g.fillStyle='#302e30';g.fillRect(x-34,y+7,68,7);
  g.fillStyle=gradient(g,x-35,y,x+36,y,['#98552d','#ffce70','#fff3af'],[0,.42,1]);g.fillRect(x-34,y+7,68*a,7);
  if(detail){
   g.fillStyle='#fbdca7';g.font='bold 8px monospace';g.fillText('HARVEST LOADING',x-34,y+3);
   for(let i=0;i<5;i++)line(g,[[x+21+i*3,y+19],[x+21+i*3,y+21]],'#b79269',1);
  }
 }
 function pod(g,x,y,t,id){
  wall(g,x,y,17,31,39,37,iron);wall(g,x,y,31,58,31,34,bronze);wall(g,x,y,58,65,34,33,gold);
  const [a,b]=pt(x,y,65);oval(g,a,b,23,10,'#111e26','#d89859',2);
  for(let i=0;i<3;i++){
   const p=t*.85+i*TAU/3;
   g.beginPath();g.ellipse(a,b,19,8,0,p,p+.7);g.strokeStyle=id?'#adffbf':'#ffbc5d';g.lineWidth=2.5;g.stroke();
  }
  oval(g,a,b,6,3,id?'#b6edb5':'#ffe79e');
 }
 function leaf(g,x,y,r,phase,color,detail){
  g.save();g.translate(x,y);g.rotate(phase);
  g.beginPath();g.moveTo(-r,1);g.quadraticCurveTo(-r*.32,-r*.82,r,0);g.quadraticCurveTo(r*.11,r*.79,-r,1);
  g.fillStyle=color;g.fill();if(detail)line(g,[[-r+1,1],[r*.82,0]],'#ffdea3ba',.8);g.restore();
 }
 function fiber(g,x,y,n,seed,detail){
  const [a,b]=pt(x,y,16);
  for(let i=0;i<n;i++){
   const span=(i-(n-1)*.5)*8,xx=a+span,yy=b+Math.abs(span)*.16;
   const h=29+8*Math.sin(i*1.16+seed),lean=13*Math.sin(i*2.1+seed);
   g.beginPath();g.moveTo(xx,yy);g.quadraticCurveTo(xx+lean*.22,yy-h*.7,xx+lean,yy-h);
   g.strokeStyle='#977c51';g.lineWidth=1.2;g.stroke();
   leaf(g,xx+lean,yy-h,6.3,lean*.06-.95,['#d78349','#e5ad5e','#9e5947','#b18c52'][(i+seed)%4],detail);
   if(detail)leaf(g,xx+lean*.38,yy-h*.70,4.8,lean*.07+.42,'#d18849',true);
  }
 }
 function orbit(g,t,detail,near){
  for(const [j,r] of [275,239].entries()){
   const n=detail?8:5;
   for(let i=0;i<n;i++){
    const a=i/n*TAU+t*(j?-.33:.24)+.45*j;
    if((Math.sin(a)>0)!==near)continue;
    g.save();g.globalAlpha=.65+.30*(.5+.5*Math.sin(a*3+t));
    leaf(g,OX+Math.cos(a)*r,OY+Math.sin(a)*r*.338-67+j*15,j?7.7:11,a+.64,i%3?'#e59c54':'#ffcd74',detail);
    g.restore();
   }
  }
 }
 const traces=[
  [[-142,-62],[-87,-62],[-52,-24],[0,-24]],[[-31,-134],[-31,-84],[9,-43],[9,0]],
  [[119,-61],[61,-61],[33,-33],[6,-33]],[[47,133],[47,79],[21,53],[21,21]],
  [[125,36],[94,36],[69,12],[29,12]],[[-109,90],[-64,90],[-36,62],[-36,16]]
 ].map(trace=>trace.map(v=>pt(...v,4)));
 function draw(g,seconds=0,detail=true){
  const t=Number.isFinite(seconds)?Math.max(0,seconds):0;g.save();
  oval(g,OX,OY+50,330,121,radial(g,OX,OY+24,299,'#331d30ba','#2c243600'));
  oval(g,OX,OY+12,319,126,gradient(g,OX-310,OY-70,OX+310,OY+105,['#211925','#66503e','#583942','#191d29'],[0,.33,.62,1]),'#bc9369',2.1);
  oval(g,OX,OY+8,300,109,'#292731','#ecb17565',2);
  oval(g,OX,OY+7,281,97,gradient(g,OX-279,OY-40,OX+279,OY+82,['#26212c','#565048','#252631'],[0,.43,1]),'#1e242e',1.6);
  g.save();g.beginPath();g.ellipse(OX,OY+7,277,95,0,0,TAU);g.clip();
  for(let k=-6;k<=6;k++){
   const r=k*34;line(g,[pt(r,-194,1),pt(r,194,1)],'#daa77e38');line(g,[pt(-194,r,1),pt(194,r,1)],'#daa77e38');
  }
  for(const [i,q] of traces.entries()){
   line(g,q,'#151d25',10);line(g,q,'#c79756',5);line(g,q,'#584333',2);
   const u=((i*.25+t*.72)%1)*(q.length-1),j=Math.min(q.length-2,Math.floor(u));
   const x=mix(q[j][0],q[j+1][0],u-j),y=mix(q[j][1],q[j+1][1],u-j);
   oval(g,x,y,9,6,radial(g,x,y,9,'#ffdfa4ee','#ffca6800'));oval(g,x,y,2,1.8,'#ffdfa4');
  }g.restore();
  orbit(g,t,detail,false);
  silo(g,-134,-49,193,t,2,detail);silo(g,-38,-138,175,t,0,detail);silo(g,69,-145,145,t,5,detail);
  for(const [x,y,n,id] of [[-163,-43,7,1],[-87,-151,6,2],[54,-160,5,3]])fiber(g,x,y,n,id,detail);
  archive(g,t,detail);
  silo(g,124,8,153,t,1,detail);silo(g,-100,108,135,t,3,detail);
  pod(g,43,146,t,0);pod(g,130,73,t,1);
  for(const [x,y,n,id] of [[-107,143,9,4],[0,159,6,1],[146,111,7,2],[154,24,6,3]])fiber(g,x,y,n,id,detail);
  orbit(g,t,detail,true);g.restore();
 }
 window.ViceHarvestHQ={draw};
})();
