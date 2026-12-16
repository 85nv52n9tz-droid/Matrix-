// Coordinates and orbital timing match vice-3d/cyberverse-orbit.html.
const cyberverseSilhouette = new Path2D();
cyberverseSilhouette.ellipse(445, 320, 334, 311, 0, 0, Math.PI * 2);
cyberverseSilhouette.moveTo(183, 485);
cyberverseSilhouette.lineTo(726, 485);
cyberverseSilhouette.lineTo(782, 558);
cyberverseSilhouette.lineTo(847, 686);
cyberverseSilhouette.lineTo(777, 701);
cyberverseSilhouette.lineTo(731, 777);
cyberverseSilhouette.lineTo(694, 858);
cyberverseSilhouette.lineTo(633, 837);
cyberverseSilhouette.lineTo(593, 790);
cyberverseSilhouette.lineTo(501, 834);
cyberverseSilhouette.lineTo(453, 888);
cyberverseSilhouette.lineTo(407, 836);
cyberverseSilhouette.lineTo(305, 795);
cyberverseSilhouette.lineTo(245, 854);
cyberverseSilhouette.lineTo(189, 839);
cyberverseSilhouette.lineTo(163, 743);
cyberverseSilhouette.lineTo(102, 713);
cyberverseSilhouette.lineTo(42, 688);
cyberverseSilhouette.lineTo(109, 554);
cyberverseSilhouette.closePath();


// A readable fixed presentation for reduced-motion; normal mode keeps the pose anchored.
function hqOrbitTime(seconds){return reducedEffects.matches?.75:seconds*2.7;}

const hqOrbits={
 standard:{count:14,rx:425,ry:126,tilt:48,rate:.84,width:13,gap:.20,lamp:'bar',metal:'#bd8f55',rail:1},
 cyberverse:{count:16,rx:414,ry:147,tilt:65,rate:.78,width:11,gap:.22,lamp:'fin',metal:'#9271bd',rail:0},
 jade:{count:18,rx:412,ry:102,tilt:-48,rate:-.78,width:15,gap:.32,lamp:'grid',metal:'#45825a',rail:1},
 aurora:{count:11,rx:423,ry:168,tilt:-67,rate:.93,width:10,gap:.42,lamp:'crystal',metal:'#54a3bc',rail:1},
 rift:{count:9,rx:430,ry:139,tilt:79,rate:-.92,width:16,gap:.49,lamp:'prism',metal:'#8858aa',rail:0},
 'solar-throne':{count:10,rx:420,ry:120,tilt:35,rate:.64,width:18,gap:.27,lamp:'crown',metal:'#c79440',rail:2},
 'exchange-aurora':{count:14,rx:402,ry:174,tilt:42,rate:-.83,width:13,gap:.23,lamp:'double',metal:'#83a5a9',rail:1},
 'exchange-forge':{count:11,rx:416,ry:108,tilt:-10,rate:.64,width:18,gap:.19,lamp:'bolts',metal:'#a16644',rail:2},
 'exchange-lens':{count:13,rx:422,ry:130,tilt:-79,rate:.77,width:9,gap:.35,lamp:'lens',metal:'#6379b3',rail:2},
 'exchange-ember':{count:9,rx:417,ry:143,tilt:30,rate:-.73,width:18,gap:.38,lamp:'vent',metal:'#b47954',rail:1}
};
const hqRingArtwork=Object.fromEntries(Object.keys(hqOrbits).map(id=>{
 const image=new Image();
 image.src='assets/hq-orbits/'+id+'.webp';
 return [id,image];
}));
function cyberverseOrbitPoint(angle,orbit,offset=0){
 const x=Math.cos(angle);
 return [450+(orbit.rx+offset)*x,337+(orbit.ry+offset*.27)*Math.sin(angle)+orbit.tilt*x];
}
function drawHqRingDetail(g,length,orbit,ink){
 const x=length*.50,w=orbit.width;
 g.fillStyle=ink;g.strokeStyle=ink;
 switch(orbit.lamp){
  case 'bar':g.fillRect(length*.14,-3,length*.64,5);g.fillRect(length*.21,5,length*.45,2);break;
  case 'fin':
  case 'crown':
   g.beginPath();g.moveTo(x-length*.23,-w);g.lineTo(x,-w*(orbit.lamp==='crown'?2.4:1.9));g.lineTo(x+length*.24,-w);g.fill();break;
  case 'grid':for(let j=0;j<4;j++)g.fillRect(length*(.14+j*.18),-6,length*.10,11);break;
  case 'crystal':
  case 'prism':
   g.beginPath();g.moveTo(length*.19,0);g.lineTo(x,-w*1.7);g.lineTo(length*.82,0);g.lineTo(x,w*.95);g.closePath();g.fill();
   g.fillStyle='#f4efff';g.fillRect(x-2,-w*.64,4,w*.97);break;
  case 'double':g.fillRect(length*.13,-7,length*.69,3);g.fillRect(length*.21,4,length*.60,3);break;
  case 'bolts':for(const at of [.19,.5,.81]){g.beginPath();g.arc(length*at,0,w*.24,0,Math.PI*2);g.fill();}break;
  case 'lens':g.beginPath();g.ellipse(x,0,length*.28,w*.74,0,0,Math.PI*2);g.lineWidth=3;g.stroke();break;
  case 'vent':
   for(let i=0;i<4;i++)g.fillRect(length*(.16+i*.17),-w*.45,length*.074,w*.9);
   break;
 }
}
function drawCyberverseRing(g,seconds,front,highlight,ink,orbit,sprite){
 const step=Math.PI*2/orbit.count,leader=seconds*orbit.rate;
 g.save();
 // Join the textured plates with a closed metal band. Clip at the globe's
 // depth axis so a plate crosses from the back to the front without popping.
 const left=-140,right=1040,axis=x=>337+orbit.tilt*(x-450)/orbit.rx;
 g.beginPath();
 g.moveTo(left,axis(left));g.lineTo(right,axis(right));
 g.lineTo(right,front?1000:-300);g.lineTo(left,front?1000:-300);
 g.closePath();g.clip();
 const rim=orbit.width*2.45;
 const trace=(offset,reverse=false)=>{
  const rx=orbit.rx+offset,ry=orbit.ry+offset*.27;
  g.save();g.transform(1,orbit.tilt/rx,0,1,450,337);
  g.moveTo(rx,0);
  g.ellipse(0,0,rx,ry,0,0,reverse?-Math.PI*2:Math.PI*2,reverse);
  g.restore();
 };
 g.beginPath();trace(rim);g.closePath();trace(-rim,true);g.closePath();
 const metal=g.createLinearGradient(0,145,0,525);
 metal.addColorStop(0,orbit.metal);metal.addColorStop(.53,'#292538');metal.addColorStop(1,orbit.metal);
 g.fillStyle=metal;g.fill('evenodd');
 for(const offset of [-rim,rim]){
  g.beginPath();trace(offset);g.closePath();
  g.strokeStyle=ink+(offset>0?'bb':'78');g.lineWidth=highlight*.9;g.stroke();
 }
 if(orbit.rail){
  g.beginPath();trace(0);g.closePath();
  g.strokeStyle=ink+'72';g.lineWidth=highlight*.6;g.stroke();
 }
 for(let i=0;i<orbit.count;i++){
  const angle=leader+i*step,end=angle+step*(1-orbit.gap);
  const [x,y]=cyberverseOrbitPoint(angle,orbit),[u,v]=cyberverseOrbitPoint(end,orbit);
  const length=Math.hypot(u-x,v-y),w=orbit.width;
  g.save();g.translate(x,y);g.rotate(Math.atan2(v-y,u-x));
  if(sprite?.complete&&sprite.naturalWidth){
   const height=w*4.50,span=Math.max(length+10,height*.69);
   g.drawImage(sprite,(length-span)/2,-height*.52,span,height);
   if(i===0){
    g.fillStyle='#fff6ed';g.shadowColor=ink;g.shadowBlur=10;
    g.fillRect(length*.29,-2,Math.max(4,length*.42),4);
   }
  }else{
   const plate=g.createLinearGradient(0,-w,0,w);
   plate.addColorStop(0,orbit.metal);plate.addColorStop(.48,'#211d32');plate.addColorStop(1,orbit.metal);
   g.beginPath();g.moveTo(0,-w*.52);
   g.quadraticCurveTo(length*.44,-w*1.06,length*.86,-w*.86);
   g.quadraticCurveTo(length,-w*.63,length,0);
   g.quadraticCurveTo(length,w*.70,length*.85,w*.72);
   g.quadraticCurveTo(length*.39,w*1.01,0,w*.52);
   g.quadraticCurveTo(-w*.1,0,0,-w*.52);g.closePath();
   g.fillStyle=plate;g.fill();g.strokeStyle=ink+'b0';g.lineWidth=highlight*.46;g.stroke();
   drawHqRingDetail(g,length,orbit,i<2?'#fff4ff':ink);
  }
  g.restore();
 }
 for(let i=0;i<6;i++){
  const a=leader-i*.10*Math.sign(orbit.rate);
  const [x,y]=cyberverseOrbitPoint(a,orbit);
  g.fillStyle=i===0?'#fff9ec':ink+Math.round((1-i*.14)*230).toString(16).padStart(2,'0');
  g.beginPath();g.arc(x,y,Math.max(6,highlight*1.75)+8-i,0,Math.PI*2);g.fill();
 }
 g.restore();
}

function drawCyberverseHq(g,sprite,x,y,size,seconds,skin,settings={}){
 const still=settings.still??(reducedEffects.matches||seconds===0);
 const detail=!settings.map||size>=184;
 if((skin.id==='frostline-relay'||skin.id==='frostline-aurora')&&window.ViceFrostlineHQ){
  // Map callers already lift the nominal center by .43 × size. The
  // snow-covered model's base lands at ~.80; anchor its bottom to the site.
  g.save();g.translate(x-size*.5,y-size*(settings.map?.37:.555));g.scale(size/900,size/900);
  window.ViceHackingHQ?.deck?.(skin.id,g,still?0:seconds/2.7,detail,false);
  window.ViceFrostlineHQ.draw(g,seconds/2.7,detail,still,skin.id==='frostline-aurora'?'aurora':'relay');
  window.ViceHackingHQ?.deck?.(skin.id,g,still?0:seconds/2.7,detail,true);
  g.restore();return;
 }

 if(window.ViceHackingHQ?.has(skin.id)){
  g.save();g.translate(x-size*.5,y-size*.53);g.scale(size/900,size/900);
  window.ViceHackingHQ.draw(skin.id,g,still?0:seconds/2.7,detail);
  g.restore();return;
 }
 const orbit=hqOrbits[skin.id]||hqOrbits.standard,ink=skin.color,spriteRing=hqRingArtwork[skin.id];
 g.save();g.translate(x-size*.5,y-size*.5);g.scale(size/900,size/900);
 const highlight=Math.max(3,550/size);
 g.save();g.globalAlpha=.83;drawCyberverseRing(g,seconds,false,highlight,ink,orbit,spriteRing);g.restore();
 g.save();
 if(skin.id==='cyberverse')g.clip(cyberverseSilhouette);
 if(skin.id==='standard'&&window.ViceBreakwaterHQ)window.ViceBreakwaterHQ.draw(g,seconds);
 else if(sprite)g.drawImage(sprite,0,0,900,900);
 g.restore();
 drawCyberverseRing(g,seconds,true,highlight,ink,orbit,spriteRing);
 g.restore();
}
