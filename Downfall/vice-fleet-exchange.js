/* Alternate Exchange cosmetic hulls for the local isometric fleet renderer. */
(()=>{
'use strict';
const faceted=['steel','edge','nacelle','dark','dark','edge'];
const stealth=['dark','nacelle','vent','dark','vent','nacelle'];
const polar=(TAU,x,y,z,w,h,n=6)=>Array.from({length:n},(_,i)=>[x,y+w*Math.cos(i*TAU/n),z+h*Math.sin(i*TAU/n)]);
function plate(face,p,thickness,top='nacelle',rim='edge'){
 const q=p.map(([x,y,z])=>[x,y,z-thickness]);
 face(p,top);face(q.slice().reverse(),'dark');
 p.forEach((v,i)=>{const j=(i+1)%p.length;face([v,p[j],q[j],q[i]],i%2?rim:'dark');});
}
const side=(sign,points)=>points.map(([x,y,z])=>[x,sign*y,z]);
// Rounded showcase meshes are independent of the low-poly traveling models.
function roundedKit({face,loft,TAU},id){
 const shape=(x,y,z,w,h,n=14)=>Array.from({length:n},(_,i)=>[x,y+w*Math.cos(i*TAU/n),z+h*Math.sin(i*TAU/n)]);
 const tube=(rows,mat=faceted,n=14)=>loft(rows.map(a=>shape(...a,n)),mat);
 const r=(x,w,h,z=0)=>[x,0,z,w,h];
 const glass=(rows)=>tube(rows,['glass','glassDark','glass','edge'],12);
 const thrust=(x,y,z,w,h)=>{face(shape(x,y,z,w,h),'vent');face(shape(x-.006,y,z,w*.69,h*.69,12),'emitter',true);};
 function armor(p,h,mat){
  const [cx,cy]=p.reduce(([x,y],[u,v])=>[x+u/p.length,y+v/p.length],[0,0]);
  const rings=[[.84,-.60],[1,-.32],[1,.17],[.84,.48]].map(([k,d])=>p.map(([x,y,z])=>[cx+(x-cx)*k,cy+(y-cy)*k,z+h*d]));
  for(let j=1;j<rings.length;j++)for(let i=0;i<p.length;i++){
   const t=(i+1)%p.length,a=rings[j-1],b=rings[j];face([a[i],a[t],b[t],b[i]],['dark','nacelle','edge'][j-1]);
  }
  face(rings[0].slice().reverse(),'dark');face(rings[3],mat);
 }
 // Inset intakes and shrouded fans supply readable mechanical layering.
 function vent(x,y,z,w,l,rotation=0){
  const c=Math.cos(rotation),s=Math.sin(rotation),p=(u,v,d)=>[x+u*c-v*s,y+u*s+v*c,z+d];
  armor([p(-l,-w,0),p(l,-w,0),p(l,w,0),p(-l,w,0)],.032,'edge');
  face([p(-l*.73,-w*.67,.018),p(l*.73,-w*.67,.018),p(l*.73,w*.67,.018),p(-l*.73,w*.67,.018)],'vent');
  for(let i=-2;i<=2;i++){const u=l*i*.25;
   face([p(u-l*.048,-w*.56,.021),p(u+l*.048,-w*.56,.028),p(u+l*.124,w*.56,.028),p(u+l*.015,w*.56,.021)],i%2?'steel':'nacelle');
  }
 }
 function impeller(x,y,z,r){
  const p=(a,f,d)=>[x+r*f*Math.cos(a),y+r*f*Math.sin(a),z+d];
  const ring=(r,d)=>Array.from({length:12},(_,i)=>p(i*TAU/12,r,d));
  const edge=ring(1,.008), bevel=ring(1.16,-.02), hole=ring(.8,.006);
  face(ring(.83,-.003),'vent');
  for(let i=0;i<12;i++){const j=(i+1)%12;
   face([edge[i],edge[j],bevel[j],bevel[i]],'nacelle');
   face([edge[i],edge[j],hole[j],hole[i]],i%3?'edge':'amber');
  }
  for(let i=0;i<5;i++){const a=i*TAU/5;face([p(a,.22,.01),p(a+.31,.76,.012),p(a+.66,.71,.016),p(a+.82,.33,.009)],'steel');}
  face(ring(.21,.013),'emitter',true);
 }
 function ribs(s,x,y,z,mat){
  for(let i=0;i<3;i++){
   const q=x-i*.043,k=y+i*.039,a=z-i*.018;
   armor(side(s,[[q+.035,k-.065,a],[q+.045,k+.009,a-.016],[q-.05,k+.053,a-.02],[q-.063,k+.026,a-.008]]),.031,mat);
  }
 }
 const strip=(x,y,z,w,l,m='seam')=>face([[x-l,y-w,z],[x+l,y-w,z],[x+l,y+w,z],[x-l,y+w,z]],m);
 if(id==='exchange-comet'){
  vent(-.394,0,.167,.055,.086);
  strip(.38,0,.113,.018,.081,'emitter');
  tube([r(-.57,.15,.08,.026),r(-.46,.22,.122,.024),r(-.24,.246,.142,.028),r(.08,.214,.137,.034),r(.32,.142,.09,.016),r(.51,.07,.05),r(.68,.008,.013)]);
  glass([r(-.24,.11,.048,.162),r(-.12,.124,.077,.167),r(.08,.093,.055,.164),r(.29,.024,.018,.117)]);
  for(const s of [-1,1]){
   armor(side(s,[[.27,.14,.083],[.015,.355,.11],[-.36,.565,.092],[-.489,.438,.106],[-.55,.19,.082]]),.12,'glassDark');
   tube([[-.43,s*.39,.116,.06,.043],[-.275,s*.387,.169,.089,.10],[-.12,s*.304,.159,.057,.074],[.14,s*.207,.107,.014,.018]],['glassDark','glass','steel','edge'],9);
   thrust(-.579,s*.072,.026,.06,.052);
   vent(-.410,s*.239,.141,.029,.083,s*.46);
   ribs(s,-.11,.275,.210,'glass');
  }
 }else if(id==='exchange-boreal'){
  vent(-.458,0,.145,.078,.075);
  impeller(-.01,0,.237,.051);
  tube([r(-.59,.245,.095,.013),r(-.51,.305,.139,.016),r(-.28,.328,.155,.024),r(.09,.323,.154,.024),r(.26,.284,.135,.021),r(.385,.19,.11,.019)]);
  glass([r(-.34,.105,.04,.167),r(-.23,.144,.066,.178),r(.016,.142,.058,.176),r(.166,.079,.036,.161)]);
  for(const s of [-1,1]){
   armor(side(s,[[.38,.26,.026],[.277,.43,.024],[-.405,.455,.024],[-.59,.345,.023],[-.46,.26,.018]]),.19,'nacelle');
   for(const x of [-.44,-.30,-.16,-.02,.12,.24])armor(side(s,[[x+.04,.404,.01],[x+.038,.457,.01],[x-.035,.457,.01],[x-.036,.406,.01]]),.12,'vent');
   thrust(-.588,s*.245,.015,.058,.065);
   impeller(-.229,s*.348,.130,.064);
   vent(.035,s*.348,.143,.031,.094,s*.025);
   strip(-.118,s*.238,.158,.014,.055,'amber');
  }
  tube([r(.26,.164,.142,.024),r(.365,.167,.144,.024),r(.455,.13,.114,.024),r(.55,.083,.081,.024),r(.677,.008,.012,.024)],['steel','edge','dark','steel','nacelle'],18);
  for(let i=0;i<7;i++){
   const p=(x,r,b)=>[x,Math.cos(i*TAU/7+b)*r,.024+Math.sin(i*TAU/7+b)*r];
   armor([p(.344,.150,-.14),p(.378,.198,.13),p(.547,.106,.51),p(.586,.074,.53),p(.473,.126,.29)],.027,'amber');
  }
 }else if(id==='exchange-phantom'){
  vent(-.421,0,.134,.072,.085);
  strip(.272,0,.105,.013,.065,'emitter');
  tube([r(-.56,.145,.077,.01),r(-.39,.232,.10,.018),r(-.14,.244,.118,.026),r(.125,.182,.105,.022),r(.38,.091,.069,.005),r(.68,.008,.012)],stealth);
  glass([r(-.202,.106,.038,.112),r(-.094,.118,.062,.125),r(.084,.089,.047,.117),r(.277,.018,.013,.079)]);
  for(const s of [-1,1]){
   armor(side(s,[[.46,.071,.047],[.24,.228,.067],[-.49,.597,.035],[-.39,.417,.044],[-.56,.313,.066],[-.30,.133,.094]]),.106,'dark');
   armor(side(s,[[.22,.212,.107],[-.39,.507,.095],[-.504,.355,.114],[-.26,.19,.128]]),.04,'nacelle');
   armor(side(s,[[-.36,.29,.119],[-.49,.373,.22],[-.55,.319,.09]]),.035,'edge');
   face(side(s,[[.11,.274,.11],[-.44,.531,.087],[-.425,.513,.092],[.092,.27,.112]]),'emitter',true);
   thrust(-.566,s*.059,.017,.05,.048);
   vent(-.37,s*.356,.144,.028,.074,s*.56);
   ribs(s,.028,.213,.127,'nacelle');
  }
 }else{
  impeller(-.443,0,.164,.077);
  strip(.336,0,.108,.013,.062,'amber');
  tube([r(-.62,.10,.077,.025),r(-.49,.151,.109,.041),r(-.25,.16,.107,.044),r(.018,.138,.102,.036),r(.25,.122,.092,.031),r(.455,.071,.074,.018),r(.643,.018,.025,.009)]);
  glass([r(-.15,.084,.028,.145),r(-.053,.094,.068,.164),r(.105,.072,.061,.137),r(.276,.034,.02,.114)]);
  for(const s of [-1,1]){
   armor(side(s,[[.31,.062,.055],[.13,.246,.05],[-.158,.277,.046],[-.398,.121,.072]]),.106,'amber');
   armor(side(s,[[-.123,.129,.147],[.049,.188,.154],[.082,.163,.154],[-.059,.10,.156]]),.052,'steel');
   thrust(-.622,s*.045,.034,.034,.041);
   impeller(-.182,s*.208,.108,.052);
   vent(.135,s*.135,.098,.024,.045,s*.42);
   strip(-.294,s*.116,.145,.013,.038,'amber');
  }
  for(const [x,wx,r] of [[-.411,.194,.15],[.385,.151,.116]]){
   const ring=(rad,z)=>Array.from({length:14},(_,i)=>[x+wx*rad*Math.cos(i*TAU/14),r*rad*Math.sin(i*TAU/14),z]);
   const rr=[[.7,-.019],[.91,.016],[1,-.026],[.964,-.066],[.81,-.10],[.676,-.065]].map(k=>ring(...k));
   for(let j=0;j<rr.length;j++)for(let i=0;i<14;i++){const k=(i+1)%14,q=(j+1)%rr.length;face([rr[j][i],rr[j][k],rr[q][k],rr[q][i]],j===0?'amber':j===1?'steel':j===5?'emitter':'dark',j===5);}
  }
 }
}
Object.assign(window.ViceFleetParts??={}, {
 'exchange-comet'({face,loft,armorRing,TAU,detail=false}){
  if(detail)return roundedKit({face,loft,TAU},'exchange-comet');
  loft([armorRing(-.54,.12,.082),armorRing(-.23,.25,.14),armorRing(.22,.16,.11),armorRing(.68,.01,.012)],faceted);
  for(const s of [-1,1]){
   const tip=[-.39,.52,.11];
   const root1=[.20,.13,.09],root2=[-.22,.23,.13],root3=[-.55,.12,.055],crest=[-.25,.33,.24];
   face(side(s,[root1,tip,crest]),'glass');
   face(side(s,[tip,root3,crest]),'edge');
   face(side(s,[root3,root2,crest]),'glassDark');
   face(side(s,[root2,root1,crest]),'steel');
   face(side(s,[root1,root2,root3,tip]),'dark');
   face(side(s,[[.19,.139,.099],[-.34,.47,.123],[-.38,.48,.122],[-.16,.242,.123]]),'emitter',true);
   face(polar(TAU,-.545,s*.065,.004,.038,.039),'emitter',true);
  }
  face([[-.22,0,.218],[.14,.096,.119],[.47,0,.073],[.14,-.096,.119]],'glassDark');
  face([[-.22,0,.218],[.14,.096,.119],[.42,0,.084]],'glass');
  if(detail)for(const s of [-1,1]){
   plate(face,side(s,[[.12,.177,.14],[-.262,.428,.161],[-.349,.444,.15],[-.265,.326,.247]]),.016,'seam','glassDark');
   const fin=(x,y,z)=>side(s,[[x,y,z],[x-.09,y+.017,z-.021],[x-.065,y+.053,z-.060],[x+.014,y+.037,z-.041]]);
   for(let i=0;i<4;i++)face(fin(-.175-i*.045,.319+i*.026,.234-i*.023),'vent');
   for(const r of [.041,.051])face(polar(TAU,-.55-r*.14,s*.065,.004,r,r,8),r<.05?'emitter':'edge',r<.05);
  }
 },
 'exchange-boreal'({face,loft,armorRing,TAU,detail=false}){
  if(detail)return roundedKit({face,loft,TAU},'exchange-boreal');
  loft([armorRing(-.57,.25,.12),armorRing(-.36,.33,.16),armorRing(.19,.30,.16),armorRing(.37,.183,.12)],faceted);
  for(const s of [-1,1]){
   plate(face,side(s,[[.36,.24,.06],[.28,.42,.075],[-.46,.43,.072],[-.59,.26,.053]]),.103,'nacelle','edge');
   face(side(s,[[.25,.30,.086],[.25,.38,.082],[-.41,.39,.081],[-.44,.31,.083]]),'vent');
   face(side(s,[[.12,.31,.09],[.1,.35,.09],[-.36,.35,.087],[-.35,.31,.087]]),'amber');
   face(side(s,[[-.57,.19,.08],[-.58,.32,.07],[-.59,.32,-.018],[-.58,.19,-.009]]),'emitter',true);
  }
  loft([polar(TAU,.315,0,.021,.156,.146),polar(TAU,.49,0,.021,.103,.097),polar(TAU,.68,0,.021,.009,.012)],['edge','steel','edge','dark','nacelle','steel']);
  for(let i=0;i<6;i++){
   const a=i*TAU/6;
   const p=(x,r,b)=>[x,Math.cos(a+b)*r,.021+Math.sin(a+b)*r];
   face([p(.34,.15,-.09),p(.36,.169,.22),p(.55,.082,.42),p(.55,.067,.14)],i%2?'glassDark':'amber');
  }
  face([[-.31,-.13,.163],[-.31,.13,.163],[.005,.14,.174],[.17,0,.224],[.005,-.14,.174]],'glass');
  if(detail){
   const lip=(x,r)=>polar(TAU,x,0,.021,r,r,12), bands=[lip(.364,.170),lip(.385,.172),lip(.402,.155)];
   for(let i=0;i<12;i++){const j=(i+1)%12;
    face([bands[0][i],bands[1][i],bands[1][j],bands[0][j]],i%3===0?'emitter':'steel',i%3===0);
    face([bands[1][i],bands[2][i],bands[2][j],bands[1][j]],'edge');
   }
   for(const s of [-1,1])for(let i=0;i<6;i++){
    const x=-.40+i*.10;
    face(side(s,[[x,.305,.091],[x+.029,.31,.091],[x+.04,.389,.094],[x+.017,.394,.094]]),'seam');
   }
  }
 },
 'exchange-phantom'({face,loft,armorRing,TAU,detail=false}){
  if(detail)return roundedKit({face,loft,TAU},'exchange-phantom');
  loft([armorRing(-.51,.17,.075),armorRing(-.26,.248,.10),armorRing(.2,.142,.074),armorRing(.68,.009,.011)],stealth);
  for(const s of [-1,1]){
   plate(face,side(s,[[.47,.093,.049],[.13,.31,.055],[-.49,.596,.027],[-.39,.407,.051],[-.57,.32,.048],[-.33,.14,.059]]),.046,'dark','nacelle');
   face(side(s,[[.33,.139,.056],[-.45,.547,.041],[-.335,.37,.061],[-.15,.246,.068]]),'nacelle');
   face(side(s,[[-.51,.30,.069],[-.34,.33,.084],[-.52,.421,.20]]),'vent');
   face(side(s,[[-.51,.315,.069],[-.35,.344,.085],[-.52,.421,.20]]),'edge');
   face(side(s,[[.26,.192,.064],[-.411,.515,.046],[-.400,.489,.050],[.18,.224,.064]]),'amber',true);
  }
  face(polar(TAU,-.515,0,.015,.12,.049),'emitter',true);
  face([[-.19,-.095,.109],[-.19,.095,.109],[-.025,.071,.151],[.28,0,.078],[-.025,-.071,.151]],'glassDark');
  if(detail){
   for(const s of [-1,1]){
    plate(face,side(s,[[.53,.085,.045],[.05,.31,.068],[-.40,.543,.044],[-.26,.394,.066],[-.06,.254,.087]]),.020,'dark','edge');
    for(let i=0;i<5;i++){
     const x=.035-i*.071,y=.286+i*.040,z=.079-i*.005;
     face(side(s,[[x,y,z],[x-.025,y+.016,z],[x-.079,y-.030,z+.004],[x-.054,y-.047,z+.004]]),'vent');
    }
    face(side(s,[[-.506,.323,.078],[-.414,.353,.108],[-.52,.423,.204],[-.522,.394,.150]]),'dark');
   }
   face([[-.18,-.073,.12],[-.18,.073,.12],[-.025,.059,.158],[.23,0,.10],[-.025,-.059,.158]],'glass');
   face([[-.025,-.009,.161],[-.025,.009,.161],[.229,0,.104]],'seam');
  }
 },
 'exchange-spectral'({face,loft,armorRing,TAU,detail=false}){
  if(detail)return roundedKit({face,loft,TAU},'exchange-spectral');
  loft([armorRing(-.59,.12,.10),armorRing(-.23,.162,.11),armorRing(.24,.106,.115),armorRing(.59,.035,.049)],['edge','steel','dark','dark','vent','steel']);
  for(const s of [-1,1]){
   plate(face,side(s,[[.31,.079,.043],[.13,.223,.033],[-.16,.245,.023],[-.39,.134,.044]]),.072,'amber','nacelle');
   face(side(s,[[-.094,.134,.13],[.05,.197,.155],[.077,.187,.16],[-.052,.122,.135]]),'steel');
   face(side(s,[[.43,.048,.087],[.26,.102,.124],[.29,.078,.133],[.46,.036,.075]]),'emitter',true);
  }
  for(const [x,wx,r] of [[-.42,.155,.128],[.385,.125,.085]]){
   const ring=(rad,z)=>Array.from({length:8},(_,i)=>[x+wx*rad*Math.cos(i*TAU/8),r*rad*Math.sin(i*TAU/8),z]);
   const out=ring(1,-.012), inside=ring(.67,-.009), base=ring(1,-.09);
   out.forEach((v,i)=>{const j=(i+1)%out.length;face([v,out[j],inside[j],inside[i]],i%2?'emitter':'amber',i%2===1);face([v,base[i],base[j],out[j]],'dark');});
  }
  face([[-.27,-.073,.112],[-.27,.073,.112],[-.145,.081,.158],[.065,.050,.177],[.065,-.050,.177],[-.145,-.081,.158]],'glassDark');
  face([[-.59,-.076,.023],[-.59,.076,.023],[-.59,.064,-.041],[-.59,-.064,-.041]],'emitter',true);
  if(detail){
   for(const [x,wx,wy,z] of [[-.42,.157,.138,.059],[.385,.127,.094,.061]]){
    const ring=(r,zz,i)=>[x+wx*r*Math.cos(i*TAU/16),wy*r*Math.sin(i*TAU/16),zz],pylon=(i)=>[x+wx*.70*Math.cos(i*TAU/16),wy*.70*Math.sin(i*TAU/16),.013];
    for(let i=0;i<16;i++){
     face([ring(1,z,i),ring(1,z,i+1),ring(.72,z+.014,i+1),ring(.72,z+.014,i)],i%4===1?'emitter':'steel',i%4===1);
     if(i%4===1)face([ring(.72,z+.014,i),ring(.72,z+.014,i+1),pylon(i+1),pylon(i)],'edge');
    }
   }
   for(const s of [-1,1])for(let i=0;i<4;i++){
    const x=-.13+i*.059;
    face(side(s,[[x,.117,.094],[x+.024,.120,.098],[x+.032,.188,.062],[x+.005,.192,.062]]),'vent');
   }
  }
 }
});
})();
