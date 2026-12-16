/* Cobalt Switchyard — isometric data freight interchange. */
(() => {
 'use strict';
 const T=Math.PI*2;
 const p=(x,y,z)=>[450+(x-y)*.873,571+(x+y)*.43-z];
 const c=(g,pts,fill,ink,width=1)=>{g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));if(fill){g.closePath();g.fillStyle=fill;g.fill();}if(ink){g.lineWidth=width;g.lineJoin='round';g.strokeStyle=ink;g.stroke();}};
 const line=(g,pts,ink,width)=>c(g,pts.map(v=>p(...v)),null,ink,width);
 const shapes={
  base:['#14253d','#47678b','#203953'], deck:['#254560','#638bb0','#2b5275'],
  steel:['#1c3857','#73a4ca','#315b81'], glass:['#18465e','#67e5ee','#2e96ad'],
  cap:['#234563','#c6eaff','#497ca1'], orange:['#61445a','#ffc56b','#dc994e'],
  dark:['#0a172a','#283a59','#152641'], freight:['#28436e','#798efa','#4e66ba']
 };
 const C=(g,a,b,colors)=>{const q=g.createLinearGradient(...a,...b);colors.forEach((v,i)=>q.addColorStop(i/(colors.length-1),v));return q;};
 function ring(x,y,w,d,r,z){
  const res=[];
  for(const [cx,cy,start] of [[x+w-r,y+d-r,0],[x+r,y+d-r,Math.PI/2],[x+r,y+r,Math.PI],[x+w-r,y+r,Math.PI*1.5]])
   for(let i=0;i<=4;i++){const a=start+i*Math.PI/8;res.push([cx+r*Math.cos(a),cy+r*Math.sin(a),z]);}
  return res;
 }
 function hull(g,x,y,z,w,d,h,r,type){
  const [shadow,top,lit]=shapes[type],a=ring(x,y,w,d,r,z+3),b=ring(x,y,w,d,r,z+h-5),crown=ring(x+3,y+3,w-6,d-6,Math.max(2,r-2),z+h);
  // Front-facing arcs only; neighboring segments share the same vertical gradient.
  for(let i=0;i<10;i++){
   const j=i+1,shade=i<5?shadow:lit,A=p(...a[i]),B=p(...b[i]);
   c(g,[p(...a[i]),p(...a[j]),p(...b[j]),p(...b[i])],C(g,A,B,[shadow,shade]));
  }
  c(g,b.map(v=>p(...v)),C(g,p(x,y,z+h),p(x+w,y+d,z+h),[shadow,lit]));
  c(g,crown.map(v=>p(...v)),C(g,p(x,y,z+h),p(x+w,y+d,z+h),[lit,top,lit]),top+'9c',1.25);
 }
 function pip(g,x,y,z,r,color){
  const [X,Y]=p(x,y,z);g.beginPath();g.ellipse(X,Y,r,r*.65,0,0,T);g.fillStyle=color;g.fill();
 }
 function section(g,x,y,w,d,n,t,hi){
  hull(g,x-10,y-8,35,w+20,d+16,13,13,'dark');
  hull(g,x,y,48,w,d,100,19,'steel');
  hull(g,x-4,y-3,142,w+8,d+6,15,17,'cap');
  for(let i=0;i<n;i++){
   const xx=x+21+i*(w-42)/Math.max(1,n-1);
   line(g,[[xx,y+d+.2,69],[xx,y+d+.2,127]],'#0b2541',hi?13:16);
   line(g,[[xx,y+d+.6,84+8*Math.sin(t*2+i)],[xx,y+d+.6,120]],i%3?'#63baff':'#b6fff1',hi?2.4:3.4);
   if(hi)pip(g,xx,y+d+1,76,2.2,i%3?'#63baff':'#b6fff1');
  }
  hull(g,x+19,y+17,155,w-38,d-33,9,9,'glass');
  for(let i=0;i<5;i++)line(g,[[x+28+i*(w-56)/4,y+25,165],[x+28+i*(w-56)/4,y+d-25,165]],'#caffff93',1.3);
 }
 function tug(g,x,y,back,small){
  hull(g,x,y,35,small?54:75,small?23:30,13,8,'dark');
  hull(g,x+3,y+2,47,small?22:31,small?19:25,20,6,'glass');
  hull(g,x+(small?27:35),y+3,47,small?23:34,small?18:22,14,6,'orange');
  pip(g,back?x:x+(small?53:73),y+12,48,4,'#effffa');
 }
 function draw(g,seconds,detail){
  const t=Number.isFinite(seconds)?Math.max(0,seconds):0,hi=detail!==false;
  g.save();
  const floor=g.createRadialGradient(450,600,8,450,600,330);floor.addColorStop(0,'#24579578');floor.addColorStop(1,'#24579500');g.fillStyle=floor;g.fillRect(120,270,660,630);
  hull(g,-194,-173,-1,388,346,20,42,'base');
  hull(g,-184,-164,19,368,328,17,38,'deck');
  for(const y of [-15,104]){
   line(g,[[-176,y-12,37],[169,y-12,37]],'#101d33',7);
   line(g,[[-176,y+12,37],[169,y+12,37]],'#101d33',7);
   for(let i=-163;i<170;i+=hi?18:33)line(g,[[i,y-13,37],[i,y+13,37]],'#6591bd',hi?2:3.2);
  }
  for(const x of [-145,-61,22,103]){
   pip(g,x,135,37,3,'#6dfafd');pip(g,x,-142,37,3,'#75aaff');
  }
  section(g,-161,-136,147,105,7,t,hi);
  section(g,5,-136,154,105,7,t+.9,hi);
  // Warm roof windows and darker bridge trusses separate dispatch from cargo.
  hull(g,-105,-86,161,203,53,16,11,'dark');
  hull(g,-104,-85,175,202,51,27,12,'glass');
  hull(g,-109,-89,198,212,60,11,13,'cap');
  for(let i=-89;i<96;i+=hi?16:29)line(g,[[i,-33,178],[i,-33,198]],'#183456',hi?1.5:2.8);
  // Steel loading apron and short parked containers.
  hull(g,-147,35,36,295,39,13,8,'dark');
  for(let i=0;i<4;i++){
   const x=-133+i*71,active=.6+.4*Math.cos(1.6*t-i);
   hull(g,x,39,48,55,25,18,6,i%2?'steel':'freight');
   g.globalAlpha=active;line(g,[[x+6,65,57],[x+26,65,57]],i%2?'#ffe3ad':'#97f7fb',3);g.globalAlpha=1;
  }
  if(hi){
   // Two powered rolling service doors above the apron.
   for(const [i,x] of [-138,60].entries()){
    const opened=Math.pow(.5+.5*Math.sin(t*.7+i*2.9),2),a=44+31*opened;
    hull(g,x,-35,38,67,14,44,3,'dark');
    for(const edge of [x,x+64])hull(g,edge,-23,37,5,8,46,2,'cap');
    hull(g,x,-25,77,69,11,9,3,'steel');
    for(let h=a;h<76;h+=6)line(g,[[x+6,-19,h],[x+61,-19,h]],'#83a9c4',2);
    line(g,[[x+5,-18,a],[x+62,-18,a]],opened>.5?'#7df6ce':'#ffc77e',2.7);
    pip(g,x+58,-19,83,3,opened>.5?'#94ffe7':'#ffbd74');
   }
  }
  const u=(.31+t*.13)%2,v=(1.31+t*.095)%2;
  tug(g,-162+265*(1-Math.abs(u-1)),-23,u>1,false);
  tug(g,-169+275*(1-Math.abs(v-1)),92,v>1,true);
  // Ground-facing exterior status bar, kept legible at small icon scale.
  hull(g,-89,140,34,180,11,15,5,'dark');
  for(let i=0;i<8;i++){
   const x=-77+i*21;
   g.globalAlpha=.52+.48*Math.cos(t*2-i*.63)**2;
   line(g,[[x,153,45],[x+11,153,45]],i===6?'#ffc57d':'#7effff',3.3);
  }
  g.restore();return true;
 }
 window.ViceSwitchyardHQ={draw};
})();
