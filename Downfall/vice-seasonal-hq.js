/* Seasonal HQs: shared 900px model space, no image or timer dependencies. */
(()=>{
 'use strict';
 const TAU=Math.PI*2,ids=new Set(['easter','anniversary']);
 function paint(gr,stops){stops.forEach(([p,c])=>gr.addColorStop(p,c));return gr;}
 const linear=(g,a,b,c,d,stops)=>paint(g.createLinearGradient(a,b,c,d),stops);
 const radial=(g,x,y,a,b,stops)=>paint(g.createRadialGradient(x,y,a,x,y,b),stops);
 function oval(g,x,y,w,h){g.beginPath();g.ellipse(x,y,w,h,0,0,TAU);}
 function fillOval(g,x,y,w,h,ink){oval(g,x,y,w,h);g.fillStyle=ink;g.fill();}
 const metals={
  spring:[[0,'#1e3850'],[.15,'#719698'],[.32,'#f5ead8'],[.44,'#b5b5c6'],[.61,'#425977'],[.78,'#a3d0cc'],[.91,'#778997'],[1,'#2e4860']],
  gold:[[0,'#20152b'],[.15,'#62412f'],[.33,'#ffdb83'],[.44,'#9b6437'],[.62,'#3c2836'],[.77,'#d89345'],[.91,'#694536'],[1,'#1c1d30']]
 };
 function plinth(g,x,y,w,h,d,style){
  const stops=metals[style];
  g.beginPath();g.moveTo(x-w,y);
  g.bezierCurveTo(x-w,y+h*.72,x-w*.58,y+h,x,y+h);
  g.bezierCurveTo(x+w*.58,y+h,x+w,y+h*.72,x+w,y);
  g.lineTo(x+w,y+d);
  g.bezierCurveTo(x+w,y+d+h*.72,x+w*.58,y+d+h,x,y+d+h);
  g.bezierCurveTo(x-w*.58,y+d+h,x-w,y+d+h*.72,x-w,y+d);
  g.closePath();g.fillStyle=linear(g,x-w,0,x+w,0,stops);g.fill();
  oval(g,x,y,w,h);
  const colors=style==='spring'?[[0,'#46717b'],[.5,'#93b3be'],[1,'#485c7a']]:[[0,'#2d223d'],[.5,'#7d5347'],[1,'#333251']];
  g.fillStyle=linear(g,0,y-h,0,y+h,colors);g.fill();g.lineWidth=2;
  g.strokeStyle=style==='spring'?'#e1f1e8bd':'#ffd495b8';g.stroke();
 }
 function terminals(g,y,w,h,count,t,style){
  for(let i=0;i<count;i++){
   const a=(i+.5)*TAU/count,s=Math.sin(a),c=Math.cos(a);
   g.beginPath();g.moveTo(450+c*w*.88,y+s*h*.88);g.lineTo(450+c*w*.96,y+s*h*.96);
   g.lineWidth=2.6;g.strokeStyle=(i+Math.floor(t*4))%7===0?'#fffce4':style==='spring'?'#9deee4':'#e8b67e';g.stroke();
  }
 }
 function leaf(g,i,t,front){
  const a=i*TAU/7+.21,frontAmount=Math.sin(a),side=Math.cos(a),h=88+24*Math.cos(a*.7);
  if((frontAmount>=0)!==front)return;
  const bend=.94+.14*Math.sin(t*.80+i*.65),x=450+side*113,y=594+frontAmount*40;
  g.save();g.translate(x,y);g.rotate(side*.56);g.scale(bend,1);
  g.beginPath();g.moveTo(-33,8);g.bezierCurveTo(-96,-37,-84,-124,-20,-h-24);
  g.bezierCurveTo(23,-h-38,70,-h+10,66,-56);g.bezierCurveTo(64,-12,27,18,-33,8);g.closePath();
  g.fillStyle=linear(g,-87,-70,71,-23,[[0,'#33475f'],[.25,'#729e9c'],[.44,'#eef3e5'],[.63,'#acb9d1'],[.86,'#8c759a'],[1,'#4a526f']]);g.fill();
  g.strokeStyle='#d8f9ebcc';g.lineWidth=2;g.stroke();
  g.beginPath();g.moveTo(0,-h-20);g.bezierCurveTo(-10,-h*1.03,24,-57,3,-10);
  g.strokeStyle='#f3fff1bd';g.lineWidth=2;g.stroke();
  g.beginPath();g.moveTo(-38,-29);g.bezierCurveTo(-47,-44,-41,-62,-37,-72);
  g.strokeStyle='#84ffe2b8';g.lineWidth=3;g.stroke();g.restore();
 }
 function egg(g,t){
  g.save();g.translate(0,Math.sin(t*.75)*7);
  const shell=()=>{
   g.beginPath();g.moveTo(450,252);g.bezierCurveTo(520,252,601,383,594,472);
   g.bezierCurveTo(588,556,524,582,450,583);g.bezierCurveTo(376,582,312,556,306,472);
   g.bezierCurveTo(299,383,380,252,450,252);g.closePath();
  };
  shell();g.fillStyle=linear(g,313,340,595,475,[[0,'#688597'],[.17,'#b0ccc6'],[.33,'#f4ede6'],[.45,'#d0c8e5'],[.69,'#91babd'],[.86,'#6d749c'],[1,'#435570']]);g.fill();
  g.save();shell();g.clip();
  const core=radial(g,447,441,11,146,[[0,'#bafff4'],[.29,'#6dcebb'],[.54,'#5597a1'],[.91,'#52618f14'],[1,'#52618f00']]);
  g.fillStyle=core;g.fillRect(307,254,290,330);
  for(let k=0;k<3;k++){
   g.beginPath();
   for(let i=0;i<=82;i++){
    const u=i/82,x=305+290*u,y=400+k*43+Math.sin(u*TAU+1.9+k*.8)*19;
    if(i)g.lineTo(x,y);else g.moveTo(x,y);
   }
   g.lineWidth=k===1?5:2;g.strokeStyle=k===1?'#f0edffe6':'#f9f2ff90';g.stroke();
  }
  for(let i=0;i<12;i++){
   const a=i*TAU/12+t*.23,x=450+56*Math.cos(a),y=443+36*Math.sin(a);
   fillOval(g,x,y,i%4===0?4:2.3,i%4===0?4:2.3,i%4===0?'#f8fff4':'#76f0e2');
  }
  fillOval(g,450,443,22,23,radial(g,444,438,1,26,[[0,'#fffaff'],[.62,'#91eadf'],[1,'#387982']]));
  g.restore();
  shell();g.strokeStyle='#def7f1db';g.lineWidth=2.5;g.stroke();
  g.beginPath();g.moveTo(431,268);g.bezierCurveTo(389,285,338,371,333,447);g.strokeStyle='#fffff2a0';g.lineWidth=5;g.stroke();
  g.restore();
 }
 function springScanner(g,t){
  for(const side of [-1,1]){
   const baseX=450+side*182;
   plinth(g,baseX,642,39,12,11,'spring');
   const endX=baseX-side*19,headY=597+7*Math.sin(t*.82+side*.55);
   g.beginPath();g.moveTo(baseX,637);g.quadraticCurveTo(baseX+side*12,605,endX,headY);
   g.strokeStyle='#4c617d';g.lineWidth=11;g.stroke();
   g.strokeStyle='#c4d4d3';g.lineWidth=5;g.stroke();
   fillOval(g,endX,headY,17,11,linear(g,endX-17,headY,endX+17,headY,metals.spring));
   const lensX=endX-side*9;
   fillOval(g,lensX,headY,6,4,'#baffea');
   const ray=g.createLinearGradient(lensX,headY,450+side*35,headY-51);
   ray.addColorStop(0,'#78f8dc8f');ray.addColorStop(1,'#78f8dc00');
   g.beginPath();g.moveTo(lensX,headY);g.lineTo(450+side*35,headY-51);
   g.strokeStyle=ray;g.lineWidth=3;g.stroke();
  }
 }
 function easter(g,t,detail){
  fillOval(g,450,711,318,95,radial(g,450,691,6,308,[[0,'#68eec261'],[.59,'#90cccd29'],[1,'#8cc7c800']]));
  plinth(g,450,679,294,55,28,'spring');plinth(g,450,663,268,47,18,'spring');terminals(g,661,241,43,30,t,'spring');
  plinth(g,450,628,174,37,33,'spring');plinth(g,450,605,139,30,23,'spring');
  for(let i=0;i<7;i++)leaf(g,i,t,false);
  egg(g,t);
  for(let i=0;i<7;i++)leaf(g,i,t,true);
  if(detail)springScanner(g,t);
  for(let i=0;i<11;i++){
   const a=i*2.399,r=165+i*8,p=(t*.22+i/11)%1,x=450+Math.cos(a+p*.9)*r,y=575-p*360+Math.sin(a)*37;
   const glow=Math.sin(Math.PI*p),d=1.75+glow*2.7;
   g.globalAlpha=.26+.54*glow;fillOval(g,x,y,d,d,i%3===0?'#f9bfff':'#b5fff1');
  }
  g.globalAlpha=1;
 }
 function ribbon(g,t,front){
  for(let j=0;j<3;j++){
   const a=t*(j===1?-.42:.33)+j*1.25,rotation=(j-.9)*.39;
   g.save();g.translate(450,405+j*31);g.rotate(rotation);
   const rx=217+j*17,ry=58+j*10,beg=front?0:Math.PI,end=front?Math.PI:TAU;
   g.beginPath();g.ellipse(0,0,rx,ry,0,beg,end);
   g.strokeStyle=j===1?'#af7e573f':'#fdb96567';g.lineWidth=11;g.stroke();
   g.strokeStyle=j===1?'#fcbc8286':'#ffcc88a6';g.lineWidth=2;g.stroke();
   for(let k=0;k<5;k++){
    const p=a+k*TAU/5;if((Math.sin(p)>0)!==front)continue;
    const x=Math.cos(p)*rx,y=Math.sin(p)*ry;
    fillOval(g,x,y,k===0?9:5,k===0?6:3,k===0?'#fff5bd':'#ffd08b');
   }
   g.restore();
  }
 }
 function spire(g,x,y,h,w,t,i){
  g.save();g.translate(x,y);
  g.beginPath();g.moveTo(-w,0);g.bezierCurveTo(-w,-h*.55,-w*.75,-h*.85,0,-h);
  g.bezierCurveTo(w*.75,-h*.85,w,-h*.55,w,0);g.bezierCurveTo(w,17,-w,17,-w,0);g.closePath();
  g.fillStyle=linear(g,-w,0,w,0,metals.gold);g.fill();
  g.beginPath();g.moveTo(0,-h*.89);g.quadraticCurveTo(w*.24,-h*.59,w*.34,-h*.15);g.strokeStyle='#ffdc91d6';g.lineWidth=2;g.stroke();
  fillOval(g,w*.33,-h*.17-((t*.31+i*.13)%1)*h*.52,3,4,'#fff6d2');g.restore();
 }
 function jubileeCore(g,t){
  const y=380+Math.sin(t*.55)*6;
  fillOval(g,450,y,109,111,radial(g,427,y-24,5,124,[[0,'#fff6bc'],[.24,'#edaf57'],[.48,'#947351'],[.67,'#584357'],[.88,'#28273d'],[1,'#d88d54']]));
  g.save();oval(g,450,y,109,111);g.clip();
  for(let k=0;k<6;k++){
   const z=y-82+k*29;
   g.beginPath();g.ellipse(450,z,109,13,-.16,0,TAU);g.strokeStyle=k%2===0?'#ffe39ec0':'#ffb88173';g.lineWidth=k%2===0?3.5:1.5;g.stroke();
  }
  g.restore();
  oval(g,450,y,109,111);g.strokeStyle='#ffd695b8';g.lineWidth=2.5;g.stroke();
  g.save();g.translate(450,y);g.rotate(t*.19);
  const nodes=Array.from({length:8},(_,i)=>[Math.cos(i*TAU/8)*55,Math.sin(i*TAU/8)*55]);
  g.beginPath();nodes.forEach(([x,z],i)=>i?g.lineTo(x,z):g.moveTo(x,z));g.closePath();g.strokeStyle='#ffe0a0';g.lineWidth=3;g.stroke();
  for(const [x,z] of nodes)fillOval(g,x,z,4,4,'#fff3bd');
  fillOval(g,0,0,24,24,radial(g,0,0,2,25,[[0,'#fff3bd'],[.55,'#f9bc69'],[1,'#9a554d']]));
  g.restore();
 }
 function anniversary(g,t){
  fillOval(g,450,709,316,91,radial(g,450,690,0,316,[[0,'#ffa9576f'],[.63,'#b8773927'],[1,'#ba743100']]));
  plinth(g,450,685,289,54,28,'gold');plinth(g,450,667,264,48,19,'gold');terminals(g,667,236,43,36,t,'gold');
  plinth(g,450,630,181,37,34,'gold');plinth(g,450,603,147,28,22,'gold');
  spire(g,340,597,163,30,t,0);spire(g,560,597,163,30,t,1);
  ribbon(g,t,false);jubileeCore(g,t);ribbon(g,t,true);
  spire(g,363,631,116,28,t,2);spire(g,537,631,116,28,t,3);
  for(let i=0;i<15;i++){
   const p=(i/15+t*.20)%1,a=i*TAU*.381+t*.1,x=450+Math.cos(a)*(68+p*232),y=571-p*347+Math.sin(a)*40;
   g.globalAlpha=.8*Math.sin(p*Math.PI);fillOval(g,x,y,2+p*3,2+p*3,i%4===0?'#ecbfff':'#ffcd87');
  }
  g.globalAlpha=1;
 }
 function draw(id,g,seconds,detail=true){
  if(!ids.has(id))return false;
  const t=Number.isFinite(seconds)?seconds:0;
  g.save();if(id==='easter')easter(g,t,detail);else anniversary(g,t);g.restore();return true;
 }
 window.ViceSeasonalHQ={has:id=>ids.has(id),draw};
})();
