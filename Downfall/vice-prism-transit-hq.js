/* Prism Transit, a procedural 900 × 900 isometric HQ diorama. */
(()=>{
'use strict';
const TAU=Math.PI*2;
function draw(g,seconds=0,detail=true){
 const t=Number.isFinite(seconds)?seconds:0;
 const P=([x,y,z])=>[450+(x-y)*.86,487+(x+y)*.44-z];
 const C={top:'#3c647a',front:'#294865',side:'#1c2c50',trim:'#547f96',dark:'#08142a',cyan:'#52eaff',warm:'#ffa85a',mag:'#af6eff',light:'#b2e8fa'};
 const shape=(v,fill,edge)=>{g.beginPath();v.map(P).forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();if(fill){g.fillStyle=fill;g.fill();}if(edge){g.strokeStyle=edge;g.lineWidth=.85;g.stroke();}};
 const line=(v,color,width=1,glow=0)=>{g.beginPath();v.map(P).forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.strokeStyle=color;g.lineWidth=width;g.shadowColor=color;g.shadowBlur=glow;g.stroke();g.shadowBlur=0;};
 function slab(x,y,z,w,d,h,colors=[C.top,C.front,C.side],edge='#426982'){
  const a=[x,y,z],b=[x+w,y,z],c=[x+w,y+d,z],e=[x,y+d,z];
  const b1=[x+w,y,z+h],c1=[x+w,y+d,z+h],e1=[x,y+d,z+h],a1=[x,y,z+h];
  shape([b,c,c1,b1],colors[2],edge);shape([c,e,e1,c1],colors[1],edge);shape([a1,b1,c1,e1],colors[0],edge);
 }
 function lamp(x,y,z,c,r=2.2){
  const [u,v]=P([x,y,z]);g.beginPath();g.arc(u,v,r,0,TAU);g.shadowBlur=r*2.4;g.shadowColor=c;g.fillStyle=c;g.fill();g.shadowBlur=0;
 }
 function train(angle){
  const x=242*Math.cos(angle),y=218*Math.sin(angle),ux=-242*Math.sin(angle),uy=218*Math.cos(angle),l=Math.hypot(ux,uy);
  const u=ux/l,v=uy/l,W=(i,j,z)=>[x+u*i-v*j,y+v*i+u*j,z];
  const boxes=[[-61,-6],[-2,60]];
  for(const [a,b] of boxes){
   const bot=[W(a,-18,15),W(b,-18,15),W(b,18,15),W(a,18,15)];
   const top=[W(a+7,-14,39),W(b-9,-14,39),W(b-9,14,39),W(a+7,14,39)];
   const sides=[0,1,2,3].sort((i,j)=>(P(bot[i])[1]+P(bot[(i+1)%4])[1])-(P(bot[j])[1]+P(bot[(j+1)%4])[1]));
   for(const i of sides){const j=(i+1)%4;shape([bot[i],bot[j],top[j],top[i]],i%2?'#324c78':'#173559','#65a9be');}
   shape(top,'#7489ab','#a7d5e0');
   for(const s of [-1,1]){
    shape([W(a+9,s*16.0,27),W(b-13,s*16.0,27),W(b-15,s*14.7,35),W(a+10,s*14.7,35)],'#071a2d','#3d6a95');
    for(let q=a+14;q<b-13;q+=9)line([W(q,s*15.7,28),W(q+1,s*14.9,34)],q%2?'#4eecff':'#7c91fc',2,3);
    line([W(a+4,s*17.2,21),W(b-5,s*17.2,21)],C.cyan,2,5);
   }
   line([W(a+9,-8,40),W(b-12,-8,40)],'#a5e7e7',1);
  }
  lamp(...W(52,12,25),'#fbcdae',2.6);lamp(...W(52,-12,25),'#fbcdae',2.6);
 }
 g.save();
 const halo=g.createRadialGradient(450,515,40,450,515,352);halo.addColorStop(0,'#204a725c');halo.addColorStop(.67,'#50249533');halo.addColorStop(1,'#0c143100');g.fillStyle=halo;g.fillRect(0,0,900,900);
 // Jagged suspended foundations and utility conduits.
 const rim=[[-277,-160],[-172,-259],[128,-259],[273,-153],[275,117],[161,249],[-137,251],[-277,132]];
 function rimAt(z,scale=1){return rim.map(([x,y])=>[x*scale,y*scale,z]);}
 for(const [z,s,k] of [[-126,.75,'#111525'],[-95,.84,'#242b47'],[-64,.95,'#192940'],[-52,1,'#252e48'],[-36,1.025,'#385d75']]){
  const top=rimAt(z,s),lower=rimAt(z-20,s*.95);
  for(let i=0;i<rim.length;i++){const j=(i+1)%rim.length;shape([lower[i],lower[j],top[j],top[i]],i%2?k:'#152538','#2b495f');}
 }
 shape(rimAt(-34,1.018),'#25364e','#45788a');
 for(let i=0;i<rim.length;i++){const j=(i+1)%rim.length;
  line([rimAt(-31,1.01)[i],rimAt(-31,1.01)[j]],i%2?'#7857dd':'#3b9cb5',3,7);
 }
 for(let i=-170;i<=165;i+=42){
  line([[i,-199,-31],[i,-156,-31],[i+19,-133,-31]],'#243b5c',1.2);
  line([[-190,i,-31],[-142,i,-31],[-119,i+19,-31]],'#243b5c',1.2);
 }
 // Structural stilts beneath the track loop.
 for(let i=0;i<16;i++){const a=i*TAU/16,x=242*Math.cos(a),y=218*Math.sin(a);
  slab(x-9,y-9,-46,18,18,51,['#435377','#202443','#202640']);
  slab(x-14,y-14,-14,28,28,6,['#495d7d','#26344e','#182b40']);
  lamp(x,y,4,i%4===0?C.warm:C.mag,2);
 }
 const rail=(a,r=0,z=5)=>[(242+r)*Math.cos(a),(218+r)*Math.sin(a),z];
 const ring=(r,z,from=0,to=TAU)=>{const n=Math.ceil((to-from)/.05);return Array.from({length:n+1},(_,i)=>rail(from+(to-from)*i/n,r,z));};
 function track(from,to){
  const edge1=ring(20,3,from,to),edge2=ring(-20,3,from,to);
  shape([...edge1,...edge2.reverse()],'#2f425f','#65849c');
  for(let a=Math.ceil(from/.108)*.108;a<to;a+=.108)line([rail(a,-18,5),rail(a,18,5)],'#586584',2.6);
  line(ring(-12,8,from,to),'#86a7c6',3);line(ring(12,8,from,to),'#79a5d2',3);
  line(ring(17,9,from,to),'#805dff',1.5,3);line(ring(-17,9,from,to),'#36bfd4',1.2,4);
  for(let a=Math.ceil(from/.4)*.4;a<to;a+=.4){const w=.055+.014*Math.sin(t*2+a*5);line([rail(a,14,9),rail(a+w,14,9)],C.cyan,2,6);}
 }
 let phase=((t*.46+.54)%TAU+TAU)%TAU;
 const rear=phase>3*Math.PI/4&&phase<7*Math.PI/4;
 track(3*Math.PI/4,7*Math.PI/4);
 if(rear)train(phase);
 // Ground-level operations yard, sorted low-to-high screen depth.
 for(const [x,y,z,w,d,h,ink] of [[-121,-118,-29,35,57,38,C.mag],[104,-81,-28,37,50,52,C.cyan],[-154,32,-27,53,34,23,C.mag],[115,47,-29,34,45,27,C.warm],[-77,128,-29,54,36,29,C.cyan],[45,113,-29,55,37,25,C.mag]]){
  const top=ink===C.warm?'#936c63':ink===C.mag?'#7666a3':'#567e94';
  slab(x,y,z,w,d,h,[top,C.front,C.side]);slab(x+5,y+5,z+h,w-10,d-10,5,[top,C.front,C.side]);
  for(let k=7;k<w-4;k+=8){line([[x+k,y+d+.3,z+7],[x+k,y+d+.3,z+h-6]],'#527990',1.1);lamp(x+k,y+d+.4,z+h-4,ink,1.35);}
  for(let k=5;k<d-4;k+=7)line([[x+w+.7,y+k,z+6],[x+w+.7,y+k,z+h-9]],'#3c6392',1.0);
 }
 // Station podium, passenger hall, twin ventilation banks.
 slab(-110,-86,-29,223,174,54,['#507097','#375771','#2f4068']);
 slab(-115,-88,25,233,178,9,['#779dae','#3f6685','#3b4f81']);
 slab(-101,-73,34,206,149,36,['#395e71','#204763','#273861']);
 for(let j=-83;j<98;j+=15){
  shape([[j,76,45],[j+10,76,45],[j+10,76,65],[j,76,65]],'#386ba6','#5282bf');
  line([[j,76.3,63],[j+10,76.3,63]],C.cyan,1,3);
 }
 for(let j=-56;j<62;j+=13){
  shape([[106,j,41],[106,j+8,41],[106,j+8,65],[106,j,65]],'#355288','#5672a6');
  line([[106.2,j,60],[106.2,j+8,60]],'#8e7fff',1.2,3);
 }
 slab(-109,-80,71,222,164,10,['#668798','#45678b','#353b68']);
 line([[-107,85,79],[110,85,79],[113,-79,79]],C.cyan,2.4,6);
 for(const x of [-86,61]){
  slab(x,-44,81,39,88,14,['#2c4768','#233b58','#192c46']);
  for(let y=-38;y<41;y+=8)line([[x+4,y,96],[x+34,y,96]],'#7391ad',2);
 }
 // Prism transmission tower: layered service decks and transparent optical chamber.
 slab(-43,-39,81,93,82,43,['#3c6682','#254863','#1c3058']);
 slab(-42,-38,124,91,81,7,['#6888aa','#3d6390','#382d5f']);
 const pane=(x,y,z,w,d,h)=>slab(x,y,z,w,d,h,['#588aba','#355b93','#281f65'],'#6594b8');
 pane(-34,-31,131,75,66,79);
 for(const x of [-32,-16,2,20,36]){
  line([[x,35.4,134],[x,35.4,208]],x%2?C.mag:'#70c8ef',1.35,4);
  for(let j=145;j<=197;j+=13)line([[x,35.8,j],[x+7,35.8,j]],'#8dc1f1',.6);
 }
 for(const y of [-28,-14,0,14,28])line([[41.3,y,136],[41.3,y,208]],'#9f89f6',1.5,5);
 const pulse=.47+.53*Math.pow(Math.sin(t*1.6+.65),2);
 const iris=[[3,-7,149],[33,-7,167],[33,-7,188],[3,-7,206],[-27,-7,188],[-27,-7,167]];
 shape(iris,'#2e2b83','#a57ee8');
 shape([[3,-7,159],[23,-7,177],[3,-7,196],[-17,-7,177]],pulse>.64?'#92f2ff':'#987dfa','#c7fcff');
 line([[3,-7,144],[3,-7,209]],'#b2f5ff',1.2,5);
 slab(-43,-40,210,93,84,10,['#6f88b4','#48558a','#272852']);slab(-34,-31,220,74,65,7,['#2e4c82','#414886','#292149']);
 // Overhead terminal gantry and its turbine animation.
 for(const [x,y] of [[-24,-27],[27,23]]){slab(x,y,227,8,8,31,['#607da1','#30425d','#18365b']);lamp(x+4,y+4,260,C.warm,2);}
 slab(-31,-28,252,69,60,7,['#486a8d','#2b4774','#30255e']);
 const rotor=(a,r,z)=>[3+r*Math.cos(a),2+r*Math.sin(a),z];
 line(Array.from({length:33},(_,i)=>rotor(i*TAU/32,32,264)),C.mag,2.5,6);
 for(let i=0;i<5;i++){
  const a=t*1.75+i*TAU/5;
  shape([rotor(a,.5,265),rotor(a+.45,25,265),rotor(a+.77,21,265),rotor(a+.7,7,265)],'#70c9ed','#b3e7f0');
 }
 lamp(3,2,266,C.cyan,4);
 const crystal=Array.from({length:4},(_,i)=>rotor(.68+i*TAU/4+t*.63,16,295));
 const order=crystal.map((v,i)=>i).sort((a,b)=>P(crystal[a])[1]-P(crystal[b])[1]);
 for(const i of order){
  const next=crystal[(i+1)%4];
  shape([crystal[i],next,[3,2,322]],i%2?'#9df0f7':'#958bfa','#bbf8fc');
  shape([crystal[i],next,[3,2,276]],i%2?'#5db6e7':'#6a63ca','#a6e7fe');
 }
 line([[-65,76.6,35],[-65,76.6,53],[-64,76.6,53]],'#a5f7ff',1);
 for(let i=0;i<4;i++)line([[-61+i*5,76.6,38],[-61+i*5,76.6,47]],i%2?C.mag:C.cyan,2.6,3);
 // Service links in front and over the edge, lit but never opaque.
 for(const side of [-1,1]){const x=side*111;
  line([[x,72,52],[x,97,52],[x,121,27],[x,133,27]],'#445f81',5);
  line([[x,72,54],[x,97,54],[x,121,29],[x,133,29]],'#89dfff',1,5);
  slab(x-13,125,11,28,29,14,['#4b5c81','#263450','#2b2349']);lamp(x,138,27,C.mag,2.4);}
 track(-Math.PI/4,3*Math.PI/4);
 if(!rear)train(phase);
 if(detail!==false){
  // Packet crane grips a luminous cartridge and travels over the lower apron.
  const bx=-100,by=65,rz=89;
  for(const x of [bx-33,bx+45]){
   slab(x,by-3,47,8,12,44,['#765b95','#30435e','#64578b']);
   slab(x-2,by-5,90,12,17,5,['#9d92bd','#30435e','#64578b']);
  }
  slab(bx-37,by-4,rz,89,14,5,['#7186ac','#37496d','#55466e']);
  line([[bx-31,by+5,rz+5],[bx+42,by+5,rz+5]],'#72def0',1.5,3);
  const u=.5+.5*Math.sin(t*.58),ride=bx-27+57*u,drop=8+13*Math.pow(Math.cos(t*.58),4);
  slab(ride-7,by-6,rz+4,14,18,10,['#c5a4dc','#534a80','#3d456d']);
  line([[ride,by+2,rz],[ride,by+2,rz-drop]],'#82bbd7',1.8);
  slab(ride-7,by-4,rz-drop-7,14,12,7,['#bcf5ff','#6b7ac6','#7258b3']);
  lamp(ride,by+2,rz-drop+1,C.cyan,2.2);
  for(let i=0;i<24;i++){
   const a=i*2.399,rad=117+(i*31)%168,x=rad*Math.cos(a),y=rad*.76*Math.sin(a);
   const z=-68+((i*17+t*(8+i%5))%84+84)%84;
   g.globalAlpha=.25+.45*Math.pow(Math.sin(t*2+i),2);lamp(x,y,z,i%3===0?C.warm:i%2?C.cyan:C.mag,1.1+i%3*.29);
  }
 }
 g.restore();
}
window.VicePrismTransitHQ={draw};
})();
