/* Midnight Kernel — timestamp observatory with a twelve-second celebration cycle. */
(() => {
 'use strict';
 const T=Math.PI*2;
 const path=(g,pts,fill,ink,width=1)=>{
  g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));
  if(fill){g.closePath();g.fillStyle=fill;g.fill();}if(ink){g.strokeStyle=ink;g.lineWidth=width;g.stroke();}
 };
 function ellipse(g,x,y,rx,ry,fill,ink,width=1){
  g.beginPath();g.ellipse(x,y,rx,ry,0,0,T);
  if(fill){g.fillStyle=fill;g.fill();}if(ink){g.strokeStyle=ink;g.lineWidth=width;g.stroke();}
 }
 function grad(g,x1,y1,x2,y2,colors){
  const f=g.createLinearGradient(x1,y1,x2,y2);colors.forEach((c,i)=>f.addColorStop(i/(colors.length-1),c));return f;
 }
 function halo(g,x,y,r,ink){
  const f=g.createRadialGradient(x,y,0,x,y,r);f.addColorStop(0,ink);f.addColorStop(1,'#00000000');
  g.fillStyle=f;g.fillRect(x-r,y-r,2*r,2*r);
 }
 function drum(g,x,y,r,h,k,body,top,trim){
  const ry=r*k;
  g.beginPath();g.ellipse(x,y,r,ry,0,0,Math.PI);
  g.lineTo(x-r,y-h);g.ellipse(x,y-h,r,ry,0,Math.PI,0,true);g.lineTo(x+r,y);
  g.closePath();g.fillStyle=grad(g,x-r,y,x+r,y,body);g.fill();
  ellipse(g,x,y-h,r,ry,grad(g,x-r,y-h-ry,x+r,y-h+ry,top),trim,2);
 }
 const brass=['#423452','#8c613c','#e0b57a','#79533c','#28243e'];
 const alloy=['#15142b','#353351','#5b5374','#2c2e4b','#15162d'];
 const ink=['#393954','#20263e','#100f28'];
 function lights(g,x,y,r,k,count,t,scale=1){
  for(let i=0;i<count;i++){
   const a=T*i/count,b=.60+.36*Math.cos(t*1.4-i*.28);
   g.globalAlpha=b;ellipse(g,x+r*Math.cos(a),y+r*k*Math.sin(a),3.5*scale,2*scale,i%4?'#ffe3af':'#91f9f7');
  }
  g.globalAlpha=1;
 }
 function pod(g,x,y,h,t,detail){
  drum(g,x,y,68,23,.31,alloy,ink,'#676380');
  drum(g,x,y-15,53,h,.28,alloy,ink,'#d6b694');
  const top=y-15-h;
  for(let j=0;j<(detail?5:3);j++){
   const xx=x+(j-((detail?5:3)-1)*.5)*(detail?15:22);
   g.fillStyle='#101e34';g.fillRect(xx-4,top+19,8,h*.63);
   const sht=h*.50*(.75+.25*Math.cos(t*2.3+j));
   g.fillStyle=j%2?'#ffe5ae':'#98f1ef';g.fillRect(xx-1.4,top+22,2.8,sht);
  }
  drum(g,x,top+8,54,10,.27,brass,['#675579','#2f344e'],'#ffe2a0');
  ellipse(g,x,top-3,31,10,'#0c2a36','#b6efe6',2);
  ellipse(g,x,top-4,17,5,'#7ed3cb','#c8fffa',1);
 }
 function sparks(g,t,detail){
  const phase=t%12;
  if(phase<9.65)return;
  const f=(phase-9.65)/2.35;
  for(const [x,y,offset,ink] of [[226,262,0,'#ffd899'],[694,228,.15,'#abfff6'],[608,163,.28,'#f9b7ee']]){
   const u=(f-offset)/(1-offset);if(u<=0||u>=1)continue;
   const r=18+96*Math.pow(u,.8);
   g.globalAlpha=(1-u)**1.5*.86;
   for(let i=0;i<(detail?19:11);i++){
    const a=T*i/(detail?19:11)+offset*3,cs=Math.cos(a),sn=Math.sin(a);
    const d=r*(.79+.21*Math.sin(i*25)),end=[x+d*cs,y+d*sn+u*u*42];
    path(g,[[x+d*.62*cs,y+d*.62*sn+u*u*28],end],null,ink,detail?2.2:3.2);
    ellipse(g,end[0],end[1],2.8,2.8,ink);
   }
  }
  g.globalAlpha=1;
 }
 function draw(g,seconds,detail){
  const t=Number.isFinite(seconds)?Math.max(0,seconds):0,hi=detail!==false;
  g.save();
  halo(g,453,424,342,'#2133589e');halo(g,452,652,340,'#7544785b');
  ellipse(g,450,670,301,109,'#071124ac');
  drum(g,450,660,278,37,.35,alloy,ink,'#8d82a5');
  drum(g,450,634,260,21,.34,brass,['#494367','#162135','#101a33'],'#ffe3ad');
  ellipse(g,450,607,238,79,null,'#a296ca81',2);
  ellipse(g,450,604,221,70,null,'#44849e91',2);
  lights(g,450,605,246,.332,hi?54:24,t);
  for(const s of [-1,1]){
   const x=450+s*170;
   path(g,[[450,552],[450+s*97,572],[x,581],[x,600]],null,'#58607d',17);
   path(g,[[450,550],[450+s*97,570],[x,579],[x,598]],null,'#edc991',3);
   pod(g,x,584,139,t+s,hi);
  }
  drum(g,450,595,131,38,.31,brass,['#766479','#25334a'],'#f1d69b');
  drum(g,450,570,117,144,.31,alloy,ink,'#d1b994');
  lights(g,450,556,118,.29,hi?28:14,t);
  for(const side of [-1,1]){
   for(let i=0;i<3;i++){
    const x=450+side*(55+i*16),y=534-i*3,h=31-i*4;
    g.beginPath();g.roundRect(x-4,y,8,h,2);g.fillStyle='#100f23';g.fill();
    path(g,[[x+1,y+3],[x+1,y+h-4]],null,i===0?'#e5bb7b':'#716280',2.4);
   }
   const x=450+side*156;
   path(g,[[x,631],[x+side*31,631],[x+side*54,622],[x+side*82,622]],null,'#d1ad7c8c',2);
   ellipse(g,x,631,4.5,2.1,'#edc991');
  }
  // The brass bezel sits forward of the central glazed tower.
  halo(g,450,354,202,'#edbe7856');
  ellipse(g,450,342,127,131,'#131125','#6c5f8f',4);
  ellipse(g,450,351,124,122,grad(g,326,220,581,473,brass),'#fff0be',3.5);
  ellipse(g,450,351,109,106,grad(g,343,242,547,467,['#68739c','#20324e','#12172d']),'#321e44',4);
  ellipse(g,450,351,99,97,grad(g,388,246,519,432,['#204960','#0b3040','#10253e','#121a32']),'#b4f4e8',2.7);
  // Reflected glazing, independent of hands.
  g.save();g.beginPath();g.ellipse(450,351,97,95,0,0,T);g.clip();
  path(g,[[343,387],[471,232],[514,246],[363,414]],'#d1f5f014');
  path(g,[[353,419],[520,247],[529,252],[358,434]],'#fdffff19');
  g.restore();
  for(let i=0;i<60;i++){
   if(!hi&&i%5)continue;
   const a=i*T/60-Math.PI/2,l=i%5?6:13;
   path(g,[[450+(87-l)*Math.cos(a),351+(87-l)*Math.sin(a)],[450+87*Math.cos(a),351+87*Math.sin(a)]],null,i%5?'#6bb5bc':'#fff2c5',i%5?1.5:3);
  }
  function hand(a,len,w,color){const cs=Math.cos(a),sn=Math.sin(a);path(g,[[450-12*cs,351-12*sn],[450+len*cs,351+len*sn]],null,color,w);}
  const phase=t%12, remaining=Math.max(0,9.65-phase);
  g.font='bold 13px monospace';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#cceae5';
  for(let i=0;i<4;i++){const a=i*T/4-Math.PI/2;g.fillText(['12','03','06','09'][i],450+64*Math.cos(a),351+64*Math.sin(a));}
  hand(-remaining*T/120-Math.PI/2,43,7,'#c5fff1');
  hand(-remaining*T/10-Math.PI/2,69,5,'#ffe5ac');
  ellipse(g,450,351,9,9,'#fff5c4','#ac9167',2);
  const digits=phase>=9.65?'00:00':'00:'+String(Math.ceil(9.65-phase)).padStart(2,'0');
  g.beginPath();g.roundRect(382,468,136,41,8);g.fillStyle='#12152c';g.fill();g.lineWidth=2;g.strokeStyle='#ddbc83';g.stroke();
  g.font='bold 26px monospace';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#caffea';g.fillText(digits,450,489);
  for(const s of [-1,1]){
   const x=450+s*66;
   path(g,[[x,228],[x+s*11,199],[x+s*11,181]],null,'#a7a4c3',3);
   halo(g,x+s*11,180,20,'#eac88476');ellipse(g,x+s*11,180,4,4,'#ffffce');
  }
  sparks(g,t,hi);g.restore();return true;
 }
 window.ViceMidnightHQ={draw};
})();
