/* Packet Citadel: cached, hand-modelled curved scene. All dimensions share
 * the HQ stage coordinate system; moving packets stay crisp over the tile. */
(() => {
 'use strict';
 const TAU=Math.PI*2;
 const fills=new Map();
 const routes=[
  [[178,497],[202,538],[279,565],[329,527],[386,469]],
  [[712,478],[690,521],[633,547],[576,505],[518,442]],
  [[262,423],[310,452],[354,432],[407,397]],
  [[419,657],[488,652],[508,631],[486,603],[497,560],[460,501]]
 ];
 function grad(g,x1,y1,x2,y2,stops){const a=g.createLinearGradient(x1,y1,x2,y2);stops.forEach(([x,c])=>a.addColorStop(x,c));return a;}
 function dot(g,x,y,r,col){g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,TAU);g.fill();}
 function oval(g,x,y,rx,ry,col){g.fillStyle=col;g.beginPath();g.ellipse(x,y,rx,ry,0,0,TAU);g.fill();}
 function halo(g,x,y,r,col){const a=g.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,col);a.addColorStop(1,col.slice(0,7)+'00');oval(g,x,y,r,r,a);}
 function wire(g,points,col,w){g.beginPath();g.moveTo(...points[0]);points.slice(1).forEach(([x,y])=>g.lineTo(x,y));g.lineWidth=w;g.strokeStyle=col;g.stroke();}
 function box(g,x,y,w,h,r,c){g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill();}
 function drum(g,x,y,rx,ry,thick,pal){
  const [left,middle,right,top,edge]=pal;
  g.fillStyle=grad(g,x-rx,y,x+rx,y,[[0,left],[.24,middle],[.57,right],[.92,middle],[1,left]]);
  g.beginPath();g.moveTo(x-rx,y);g.lineTo(x-rx,y+thick);g.ellipse(x,y+thick,rx,ry,0,Math.PI,0,true);g.lineTo(x+rx,y);g.ellipse(x,y,rx,ry,0,0,Math.PI);g.closePath();g.fill();
  oval(g,x,y,rx,ry,top);
  g.beginPath();g.ellipse(x,y,rx-.9,ry-.6,0,0,TAU);g.strokeStyle=edge;g.lineWidth=2;g.stroke();
 }
 const pad=['#0a1925','#35545d','#5b8587','#263e4a','#739c9c'];
 const band=['#123b3b','#35827d','#94e3c4','#407f78','#98f6db'];
 const steel=['#18282e','#4c6a73','#a1c6be','#304650','#b3ded2'];
 const cover=['#061e26','#1b5656','#429c89','#123d47','#67d5bc'];
 function panel(g,x,y,w,h,count,accent,detail){
  box(g,x,y,w,h,7,grad(g,x,y,x+w,y,[[0,'#061417'],[.55,'#143e43'],[1,'#071b22']]));
  const stride=(h-10)/count;
  for(let i=0;i<count;i++){
   const py=y+6+i*stride;
   box(g,x+6,py,w-12,Math.min(4,stride*.49),2,i%3===0?accent:'#538b87');
   if(detail){dot(g,x+w-4,py,1.6,i%4===1?'#ffdf86':'#95ffe0');dot(g,x+4,py,1.4,'#92e6fc');}
  }
 }
 function bank(g,x,ground,s,variant,detail){
  g.save();g.translate(x,ground);g.scale(s,s);
  drum(g,0,-6,71,26,16,pad);
  drum(g,0,-108,54,20,98,cover);
  drum(g,0,-108,55,20,8,steel);
  drum(g,0,-120,43,14,10,band);
  drum(g,0,-128,28,9,7,pad);
  panel(g,-36,-96,72,70,7,variant?'#e3bd81':'#5cffcc',detail);
  if(detail){
   for(const z of [-1,1]){
    box(g,z*44-3,-88,6,54,3,'#6acac0');
    for(let i=0;i<4;i++)dot(g,z*44,-87+i*16,2.2,'#bddee1');
   }
   for(let i=0;i<4;i++)box(g,-19+i*10,-131,5,13,1,'#4a8991');
  }
  g.restore();
 }
 function glass(g,x,y,s,detail){
  g.save();g.translate(x,y);g.scale(s,s);
  const shape=()=>{
   g.beginPath();g.moveTo(-102,-4);
   g.bezierCurveTo(-91,-89,-80,-191,-34,-235);g.bezierCurveTo(-11,-261,11,-261,34,-235);
   g.bezierCurveTo(80,-191,91,-89,102,-4);g.bezierCurveTo(94,27,-94,27,-102,-4);g.closePath();
  };
  shape();g.fillStyle=grad(g,-99,-50,101,-61,[[0,'#12323c'],[.17,'#1b786d'],[.37,'#b5ffd2'],[.48,'#46cfa9'],[.62,'#217b69'],[.84,'#194b5c'],[1,'#0e273a']]);g.fill();
  g.save();shape();g.clip();
  const shade=grad(g,0,-242,0,5,[[0,'#10234781'],[.24,'#ffffff00'],[.74,'#09132717'],[1,'#091327ad']]);g.fillStyle=shade;g.fillRect(-110,-260,220,284);
  g.globalAlpha=.76;
  for(let i=0;i<(detail?12:5);i++){
   const py=-24-i*14,scale=Math.sqrt(Math.max(.1,(py+249)/249));
   oval(g,0,py,82*scale,11*scale,i%4===0?'#cbffdcbd':'#16574ea1');
   if(detail)for(let j=0;j<5;j++)dot(g,(j-2)*16*scale,py+6,1.5,j%3?'#c4fff5':'#e5d384');
  }
  g.globalAlpha=1;
  const ray=grad(g,-47,0,-8,0,[[0,'#e4ffed00'],[.52,'#e4ffedb2'],[1,'#e4ffed00']]);
  g.beginPath();g.moveTo(-25,-236);g.bezierCurveTo(-58,-184,-77,-101,-66,-32);g.bezierCurveTo(-58,-92,-44,-180,-17,-237);g.closePath();g.fillStyle=ray;g.fill();
  g.restore();
  shape();g.strokeStyle='#a9f9dc';g.lineWidth=2.3;g.stroke();
  g.restore();
 }
 function scene(detail){
  const key=detail?'detail':'map';if(fills.has(key))return fills.get(key);
  const c=document.createElement('canvas');c.width=c.height=detail?900:430;
  const g=c.getContext('2d');g.scale(c.width/900,c.height/900);
  g.lineJoin='round';g.lineCap='round';
  halo(g,450,492,340,'#32f6be23');
  g.save();g.translate(450,667);g.scale(1,.29);halo(g,0,0,364,'#041318c4');g.restore();
  drum(g,450,613,313,115,34,pad);
  drum(g,450,601,304,108,21,steel);
  drum(g,450,584,310,102,14,cover);
  oval(g,450,580,289,93,grad(g,300,470,520,670,[[0,'#264c4e'],[.37,'#335f61'],[.75,'#1b4146'],[1,'#102b34']]));
  for(let i=0;i<2;i++){
   g.beginPath();g.ellipse(450,582,288-i*17,92-i*7,0,0,TAU);
   g.strokeStyle=i?'#4f9c8d':'#62e2be';g.lineWidth=i?2:3;g.stroke();
  }
  if(detail)for(let i=0;i<27;i++){
   const a=i*TAU/27;
   const x=450+Math.cos(a)*286,y=590+Math.sin(a)*91;
   oval(g,x,y,5,2.5,i%4?'#9eebd7':'#ffe09a');
   if(Math.sin(a)>.25)box(g,x-4,y+23,8,3,1.5,'#476f65');
  }
  for(const r of routes){
   wire(g,r,'#102a36',13);wire(g,r,'#4f7f80',10);wire(g,r,'#74e5bf',3);
  }
  bank(g,270,517,.85,true,detail);bank(g,640,511,.86,false,detail);
  let x=455;
  drum(g,x,527,132,43,33,pad);
  drum(g,x,501,119,37,40,steel);
  drum(g,x,455,109,32,50,cover);
  drum(g,x,446,118,32,12,band);
  glass(g,x,440,1,detail);
  drum(g,x,441,106,28,12,steel);
  // Restore the curved visible shell above the collar’s back edge.
  glass(g,x,426,.935,detail);
  drum(g,x,462,107,24,15,pad);
  panel(g,x-68,467,136,52,6,'#40ffd0',detail);
  for(const sign of [-1,1]){
   const bx=x+sign*76;
   box(g,bx-8,437,17,57,7,'#6c9f9e');
   box(g,bx-4,440,9,41,4,'#b3ffe9');
  }
  bank(g,199,606,.89,false,detail);bank(g,690,601,1.0,true,detail);
  // Service canopy and small loading rails give a human scale to the campus.
  drum(g,450,648,63,23,15,steel);
  drum(g,450,628,55,18,18,cover);
  box(g,423,632,54,18,7,'#101e28');
  box(g,431,637,38,7,3,'#c7f5af');
  if(detail){
   for(let j=0;j<6;j++){box(g,360+j*36,672,9,3,1.5,'#e8bf75');}
   for(const [bx,by] of [[321,613],[562,622],[596,603],[801,589],[131,579]]){
    box(g,bx-8,by-9,16,12,3,'#305161');box(g,bx-6,by-11,12,5,3,'#9bdae3');
   }
  }
  fills.set(key,c);return c;
 }
 function point(path,phase){
  const k=phase*(path.length-1),i=Math.min(Math.floor(k),path.length-2),u=k-i;
  return path[i].map((a,j)=>a+(path[i+1][j]-a)*u);
 }
 function draw(g,seconds,detail=true){
  const t=Number.isFinite(seconds)?Math.max(0,seconds):0;
  g.save();g.drawImage(scene(detail),0,0,900,900);
  for(const [i,r] of routes.entries()){
   const v=(t*(.26+i*.021)+i*.225)%1,x=point(r,v);
   for(let j=4;j>=0;j--){const [px,py]=point(r,Math.max(0,v-j*.019));dot(g,px,py,Math.max(2,6.3-j*.9),j===0?'#dcfff0':'#42d9aa'+(9-j).toString(16)+'7');}
   halo(g,x[0],x[1],18,'#41ffc474');
  }
  const a=(t*.79+.52)%TAU,dx=450+230*Math.cos(a),dy=532+72*Math.sin(a);
  if(Math.sin(a)>0){
   oval(g,dx,dy+14,15,4,'#09222b82');
   oval(g,dx,dy,15,7,'#88bfce');oval(g,dx,dy-4,10,4,'#e1f7dd');
   dot(g,dx-12,dy+1,2.5,'#3bffd2');dot(g,dx+11,dy+1,2.5,'#ffcf77');
  }
  halo(g,451,211,27+4*Math.sin(t*2),'#78ffbf73');
  dot(g,451,211,3.2,'#eaffea');
  g.restore();
 }
 window.VicePacketRefined={draw};
})();
