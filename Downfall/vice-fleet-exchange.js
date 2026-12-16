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
 // Wrap trim onto actual hull surfaces: these register from front, rear and above.
 function applique(pts,depth,trim='seam',fill='vent'){
  const c=pts.reduce((a,p)=>a.map((v,i)=>v+p[i]/pts.length),[0,0,0]);
  const sunk=pts.map(([x,y,z])=>[x,y,z-depth]);
  const inner=pts.map(p=>p.map((v,i)=>c[i]+.73*(v-c[i])));
  for(let i=0;i<pts.length;i++){
   const j=(i+1)%pts.length;face([pts[i],pts[j],inner[j],inner[i]],trim);
   face([pts[i],sunk[i],sunk[j],pts[j]],'dark');
  }
  face(inner,fill,fill==='emitter');
 }
 const facet=(s,a,trim,fill)=>applique(side(s,a),.011,trim,fill);
 const navDiode=(x,y,z,n,scale,mat='emitter')=>{
  const sign=Math.sign(n)||1,w=.025*scale,h=.018*scale;
  applique([[x,y-w,z],[x+n*.011,y-w*.56,z+h],[x+n*.011,y+w*.56,z+h],[x,y+w,z]],.006,mat==='emitter'?'edge':'steel',mat);
  face([[x+sign*.002,y-w*.73,z],[x+sign*.002,y+w*.73,z],[x+sign*.004,y+w*.43,z-h*.67],[x+sign*.004,y-w*.43,z-h*.67]],mat,mat==='emitter');
 };
 // Visible assemblies: lower collars, outer casing, crack line, and powered core.
 function mount(x,y,z,w,length,mat='steel',vertical=false){
  const angles=Array.from({length:10},(_,i)=>TAU*i/10);
  const rings=[[-.5,.79],[-.37,1],[.30,1],[.44,.75],[.51,.72]].map(([f,r])=>angles.map(a=>{
   const u=w*r*Math.cos(a),v=w*r*Math.sin(a),l=length*f;
   return vertical?[x+u,y+v,z+l]:[x+u,y+l,z+v];
  }));
  loft(rings,['nacelle',mat,'steel','edge','vent','dark']);
  const tip=(f,r)=>angles.map(a=>{
   const u=w*r*Math.cos(a),v=w*r*Math.sin(a),l=length*f;
   return vertical?[x+u,y+v,z+l]:[x+u,y+l,z+v];
  });
  face(tip(.53,.61),'vent');
  face(tip(.55,.46),mat==='glass'?'glass':'emitter',mat!=='glass');
 }
 function line(s,a,b,width,mat='emitter'){
  const dx=b[0]-a[0],dy=b[1]-a[1],m=Math.hypot(dx,dy)||1,u=-dy*width/m,v=dx*width/m;
  face(side(s,[[a[0]-u,a[1]-v,a[2]],[a[0]+u,a[1]+v,a[2]],[b[0]+u,b[1]+v,b[2]],[b[0]-u,b[1]-v,b[2]]]),mat,mat==='emitter');
 }
 function ribBay(s,a,b,width,count,kind){
  // Add real channel walls and slats above a shadowed floor, rather than a texture.
  const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;
  const px=-dy/l,py=dx/l;
  const p=(t,w,z)=>[a[0]+dx*t+px*w,a[1]+dy*t+py*w,a[2]+(b[2]-a[2])*t+z];
  const deck=[p(0,-width,0),p(1,-width,0),p(1,width,0),p(0,width,0)];
  armor(side(s,deck),.022,'vent');
  for(const sign of [-1,1]){
   const q=sign*width*.78;
   armor(side(s,[p(.03,q-.006,.011),p(.96,q-.006,.011),p(.96,q+.006,.011),p(.03,q+.006,.011)]),.025,kind);
  }
  for(let i=0;i<count;i++){
   const t=(i+.65)/(count+.3),w=width*.65;
   armor(side(s,[p(t-.025,-w,.010),p(t+.020,-w,.015),p(t+.096,w,.017),p(t+.047,w,.012)]),.016,i%2?'edge':'steel');
  }
  line(s,p(.07,-width*.66,.033),p(.31,-width*.66,.033),.006,kind==='glass'?'emitter':'seam');
 }
 function stator(x,y,z,w,h,kind){
  const n=14,ring=(step,r)=>(shape(x+step,y,z,w*r,h*r,n));
  const bands=[ring(0,1),ring(-.021,1.05),ring(-.029,.77),ring(.007,.61)];
  for(let k=1;k<bands.length;k++)for(let i=0;i<n;i++){
   const j=(i+1)%n,a=bands[k-1],b=bands[k];
   face([a[i],a[j],b[j],b[i]],k===2&&i%4===0?kind:k===3?'vent':'steel');
  }
  face(ring(.005,.61),'vent');
  const edge=ring(.002,.54),hub=ring(-.009,.18);
  for(let i=0;i<n;i+=2)face([edge[i],edge[(i+1)%n],hub[(i+3)%n],hub[(i+1)%n]],i%4===0?'seam':'nacelle');
  face(ring(-.010,.168),'emitter',true);
 }
 if(id==='exchange-comet'){
  vent(-.394,0,.167,.055,.086);
  strip(.38,0,.113,.018,.081,'emitter');
  applique([[.306,0,.128],[.384,.031,.093],[.533,0,.069],[.384,-.031,.093]],.011,'glass','steel');
  tube([r(-.57,.15,.08,.026),r(-.46,.22,.122,.024),r(-.24,.246,.142,.028),r(.08,.214,.137,.034),r(.32,.142,.09,.016),r(.51,.07,.05),r(.68,.008,.013)]);
  glass([r(-.24,.11,.048,.162),r(-.12,.124,.077,.167),r(.08,.093,.055,.164),r(.29,.024,.018,.117)]);
  for(const s of [-1,1]){
   armor(side(s,[[.27,.14,.083],[.015,.355,.11],[-.36,.565,.092],[-.489,.438,.106],[-.55,.19,.082]]),.12,'glassDark');
   tube([[-.43,s*.39,.116,.06,.043],[-.275,s*.387,.169,.089,.10],[-.12,s*.304,.159,.057,.074],[.14,s*.207,.107,.014,.018]],['glassDark','glass','steel','edge'],9);
   vent(-.410,s*.239,.141,.029,.083,s*.46);
   ribs(s,-.11,.275,.210,'glass');
   facet(s,[[.258,.167,.117],[.155,.256,.137],[-.286,.511,.136],[-.331,.516,.133],[-.245,.463,.135]],'glass','edge');
   facet(s,[[-.289,.453,.163],[-.368,.500,.141],[-.433,.437,.157],[-.354,.410,.173]],'edge','glassDark');
   navDiode(.469,s*.037,.075,1,.64);
   navDiode(-.568,s*.13,.064,-1,.61);
   mount(-.07,s*.208,.159,.046,.082,'glass',true);
   mount(-.291,s*.318,.153,.069,.106,'glass');
   line(s,[.222,.178,.134],[-.144,.363,.176],.010);
   line(s,[-.144,.363,.176],[-.32,.521,.152],.009);
   line(s,[-.278,.387,.209],[-.409,.445,.158],.009,'seam');
   facet(s,[[-.364,.299,.188],[-.350,.342,.193],[-.418,.399,.177],[-.451,.365,.158]],'glass','glassDark');
   // Waveguide cooling underneath the wing crystal.
   ribBay(s,[-.291,.441,.167],[-.055,.315,.175],.040,5,'glass');
   stator(-.581,s*.072,.026,.058,.050,'glass');
  }
 }else if(id==='exchange-boreal'){
  vent(-.458,0,.145,.078,.075);
  impeller(-.01,0,.237,.051);
  applique([[.191,-.085,.180],[.26,-.067,.164],[.27,.067,.164],[.191,.085,.180]],.01,'amber','vent');
  tube([r(-.59,.245,.095,.013),r(-.51,.305,.139,.016),r(-.28,.328,.155,.024),r(.09,.323,.154,.024),r(.26,.284,.135,.021),r(.385,.19,.11,.019)]);
  glass([r(-.34,.105,.04,.167),r(-.23,.144,.066,.178),r(.016,.142,.058,.176),r(.166,.079,.036,.161)]);
  for(const s of [-1,1]){
   armor(side(s,[[.38,.26,.026],[.277,.43,.024],[-.405,.455,.024],[-.59,.345,.023],[-.46,.26,.018]]),.19,'nacelle');
   for(const x of [-.44,-.30,-.16,-.02,.12,.24])armor(side(s,[[x+.04,.404,.01],[x+.038,.457,.01],[x-.035,.457,.01],[x-.036,.406,.01]]),.12,'vent');
   impeller(-.229,s*.348,.130,.064);
   vent(.035,s*.348,.143,.031,.094,s*.025);
   strip(-.118,s*.238,.158,.014,.055,'amber');
   for(const x of [-.34,-.16,.023,.20])
    facet(s,[[x-.045,.405,.109],[x+.046,.405,.109],[x+.059,.421,.103],[x-.054,.421,.103]],'seam','amber');
   navDiode(.325,s*.308,.091,1,1.15);
   navDiode(-.545,s*.335,.099,-1,1.05,'amber');
   for(const x of [-.365,-.205,-.045,.115])mount(x,s*.421,.016,.046,.09,'edge');
   mount(-.472,s*.272,.112,.054,.102,'steel',true);
   line(s,[.255,.397,.123],[-.435,.414,.116],.013,'amber');
   line(s,[-.356,.294,.159],[-.11,.29,.163],.01,'emitter');
   facet(s,[[.085,.291,.159],[.154,.286,.160],[.159,.347,.150],[.079,.371,.151]],'edge','dark');
   // Heavy intake cages behind the shoulder blower.
   ribBay(s,[-.501,.274,.152],[-.325,.29,.148],.036,5,'amber');
   ribBay(s,[.01,.325,.156],[.243,.327,.131],.038,6,'steel');
   stator(-.592,s*.245,.015,.056,.062,'amber');
  }
  tube([r(.26,.164,.142,.024),r(.365,.167,.144,.024),r(.455,.13,.114,.024),r(.55,.083,.081,.024),r(.677,.008,.012,.024)],['steel','edge','dark','steel','nacelle'],18);
  for(let i=0;i<7;i++){
   const p=(x,r,b)=>[x,Math.cos(i*TAU/7+b)*r,.024+Math.sin(i*TAU/7+b)*r];
   armor([p(.344,.150,-.14),p(.378,.198,.13),p(.547,.106,.51),p(.586,.074,.53),p(.473,.126,.29)],.027,'amber');
  }
 }else if(id==='exchange-phantom'){
  vent(-.421,0,.134,.072,.085);
  strip(.272,0,.105,.013,.065,'emitter');
  applique([[.355,-.029,.073],[.48,-.012,.044],[.528,0,.04],[.48,.012,.044],[.355,.029,.073]],.008,'nacelle','glassDark');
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
   facet(s,[[.237,.197,.107],[.142,.277,.094],[-.369,.514,.088],[-.42,.52,.078],[-.315,.456,.099]],'edge','glassDark');
   facet(s,[[-.381,.26,.136],[-.465,.288,.117],[-.528,.269,.107],[-.423,.235,.13]],'nacelle','emitter');
   navDiode(.473,s*.054,.052,1,.55,'glassDark');
   navDiode(-.520,s*.307,.12,-1,.67);
   // Vertical splitters and deep recessed rear boxes keep wedges readable edge-on.
   armor(side(s,[[-.54,.40,.085],[-.474,.519,.086],[-.436,.484,.242],
     [-.365,.401,.18],[-.28,.323,.107]]),.039,'nacelle');
   line(s,[-.476,.472,.197],[-.371,.401,.189],.012,'glass');
   tube([[-.586,s*.311,.053,.046,.047],[-.544,s*.323,.075,.069,.06],
     [-.426,s*.321,.077,.066,.057],[-.28,s*.279,.088,.035,.033]],['vent','dark','edge','steel'],10);
   mount(-.291,s*.207,.127,.049,.095,'nacelle',true);
   mount(-.13,s*.26,.111,.034,.074,'edge',true);
   line(s,[.164,.252,.118],[-.333,.488,.081],.006,'emitter');
   line(s,[-.398,.319,.149],[-.502,.296,.124],.01,'glass');
   facet(s,[[-.502,.212,.118],[-.551,.242,.105],[-.536,.284,.105],[-.466,.245,.137]],'nacelle','vent');
   // Low-observable shutters, with sparse approach lights rather than full glow.
   ribBay(s,[-.388,.367,.139],[-.095,.280,.143],.037,7,'nacelle');
   line(s,[-.399,.421,.126],[-.329,.394,.151],.009,'emitter');
   stator(-.594,s*.311,.053,.040,.041,'glassDark');
  }
 }else{
  impeller(-.443,0,.164,.077);
  strip(.336,0,.108,.013,.062,'amber');
  applique([[.38,-.034,.089],[.461,-.021,.071],[.52,0,.053],[.461,.021,.071],[.38,.034,.089]],.009,'amber','edge');
  tube([r(-.62,.10,.077,.025),r(-.49,.151,.109,.041),r(-.25,.16,.107,.044),r(.018,.138,.102,.036),r(.25,.122,.092,.031),r(.455,.071,.074,.018),r(.643,.018,.025,.009)]);
  glass([r(-.15,.084,.028,.145),r(-.053,.094,.068,.164),r(.105,.072,.061,.137),r(.276,.034,.02,.114)]);
  for(const s of [-1,1]){
   armor(side(s,[[.31,.062,.055],[.13,.246,.05],[-.158,.277,.046],[-.398,.121,.072]]),.106,'amber');
   armor(side(s,[[-.123,.129,.147],[.049,.188,.154],[.082,.163,.154],[-.059,.10,.156]]),.052,'steel');
   thrust(-.622,s*.045,.034,.034,.041);
   impeller(-.182,s*.208,.108,.052);
   vent(.135,s*.135,.098,.024,.045,s*.42);
   strip(-.294,s*.116,.145,.013,.038,'amber');
   facet(s,[[.23,.131,.110],[.149,.223,.103],[-.069,.24,.102],[-.109,.218,.109],[-.01,.2,.111]],'amber','dark');
   facet(s,[[-.183,.159,.13],[-.244,.142,.118],[-.288,.125,.114],[-.215,.11,.125]],'seam','amber');
   navDiode(.498,s*.032,.066,1,.56);
   navDiode(-.540,s*.09,.092,-1,.75);
   // Independent saddle pylons hold the hover drums below the deck.
   armor(side(s,[[-.572,.082,.076],[-.534,.146,.09],[-.32,.158,.081],[-.271,.095,.063]]),.133,'steel');
   armor(side(s,[[.185,.078,.069],[.252,.124,.063],[.423,.111,.057],[.487,.064,.049]]),.112,'edge');
   tube([[-.533,s*.104,-.070,.043,.033],[-.451,s*.126,-.073,.057,.051],[-.314,s*.117,-.066,.044,.045],
     [-.269,s*.097,-.047,.024,.03]],['amber','steel','nacelle','vent'],10);
   line(s,[-.532,.144,.105],[-.327,.154,.096],.011,'emitter');
   mount(-.335,s*.142,.114,.047,.096,'edge',true);
   mount(.102,s*.164,.136,.04,.075,'steel',true);
   mount(.395,s*.073,.065,.043,.074,'nacelle',true);
   line(s,[-.115,.223,.128],[.117,.214,.123],.01,'amber');
   line(s,[.086,.139,.148],[-.089,.166,.148],.009,'emitter');
   // Copper-backed radiator between the forward and aft hover drums.
   ribBay(s,[-.245,.182,.141],[.119,.193,.158],.033,6,'amber');
  }
  for(const [x,wx,r] of [[-.411,.194,.15],[.385,.151,.116]]){
   const ring=(rad,z)=>Array.from({length:14},(_,i)=>[x+wx*rad*Math.cos(i*TAU/14),r*rad*Math.sin(i*TAU/14),z]);
   const rr=[[.7,-.019],[.91,.016],[1,-.026],[.964,-.066],[.81,-.10],[.676,-.065]].map(k=>ring(...k));
   for(let j=0;j<rr.length;j++)for(let i=0;i<14;i++){const k=(i+1)%14,q=(j+1)%rr.length;face([rr[j][i],rr[j][k],rr[q][k],rr[q][i]],j===0?'amber':j===1?'steel':j===5?'emitter':'dark',j===5);}
   const upper=ring(.59,.034),belly=ring(.74,-.075);
   for(let i=0;i<14;i+=2){
    const j=(i+1)%14,k=(i+2)%14;
    face([rr[1][i],rr[1][j],upper[j],upper[i]],'edge');
    face([rr[5][i],rr[5][j],belly[k],belly[j]],'nacelle');
    face([rr[5][i],rr[5][j],belly[j],belly[i]],i%4===0?'emitter':'vent',i%4===0);
   }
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
// Fixed, sculpted close-up assemblies. These do not add faces to the
// lightweight traveling geometry or change any ship's business rules.
window.ViceFleetFinish=function(id,face,loft){
 const tau=Math.PI*2;
 const ring=(x,y,z,w,h,n=14)=>Array.from({length:n},(_,i)=>{
  const a=(i+.5)*tau/n;return [x,y+Math.cos(a)*w,z+Math.sin(a)*h];
 });
 function join(a,b,ink){
  a.forEach((p,i)=>{const j=(i+1)%a.length;face([p,a[j],b[j],b[i]],typeof ink==='function'?ink(i):ink);});
 }
 const body=(rows,colors)=>loft(rows.map(a=>ring(...a)),colors);
 function prism(top,thickness,ink='steel',rim='edge'){
  const c=top.reduce((a,b)=>a.map((v,i)=>v+b[i]/top.length),[0,0,0]);
  const deck=top.map(p=>p.map((v,i)=>v*.8+c[i]*.2+(i===2?thickness*.20:0)));
  const floor=top.map(([x,y,z])=>[x,y,z-thickness]);
  join(floor,top,'dark');join(top,deck,rim);face(deck,ink);face(floor.slice().reverse(),'dark');
 }
 function optical(x,y,z,w,h,forward=1,lit='glass'){
  const sample=(d,k)=>ring(x+d*forward,y,z,w*k,h*k);
  const shell=sample(-.064,.70),shoulder=sample(-.031,1.03),bezel=sample(0,1),rim=sample(.008,.72),lens=sample(-.019,.625);
  join(shell,shoulder,'nacelle');join(shoulder,bezel,'steel');join(bezel,rim,'seam');join(rim,lens,'vent');
  face(lens,lit,lit==='emitter');
  face(sample(-.015,.23),'emitter',true);
 }
 function tier(x,y,z,w,h,reach,trim='edge'){
  // A terminal has an open shaded pocket, housed within three large bevels.
  const q=(u,v,d)=>[x+u,y+v,z+d],outer=[q(-reach,-w,0),q(reach*.64,-w,0),q(reach,-w*.43,0),
   q(reach,w*.43,0),q(reach*.64,w,0),q(-reach,w,0)];
  const shoulder=outer.map(([a,b,c])=>[(a-x)*.84+x,(b-y)*.91+y,c+h]);
  const lip=shoulder.map(([a,b,c])=>[(a-x)*.78+x,(b-y)*.71+y,c+.003]);
  const well=lip.map(([a,b,c])=>[(a-x)*.93+x,(b-y)*.82+y,c-h*.52]);
  join(outer,shoulder,'nacelle');join(shoulder,lip,trim);join(lip,well,'dark');face(well,'vent');
  for(let i=0;i<4;i++){
   const a=-reach*.44+i*reach*.26,b=w*(i===3?.34:.36);
   face([q(a,-b,h*.77),q(a+reach*.092,-b,h*.82),q(a+reach*.092,b,h*.82),q(a,b,h*.77)],i===1?'emitter':'steel',i===1);
  }
 }
 function collar(x,y,z,w,h,direction=-1,ink='edge'){
  const a=(d,r)=>ring(x+d*direction,y,z,w*r,h*r,16);
  const mount=a(-.060,.86),bend=a(-.022,1.12),edge=a(.008,1),mouth=a(.010,.75),dark=a(-.031,.62),core=a(-.056,.56);
  join(mount,bend,'nacelle');join(bend,edge,'steel');join(edge,mouth,i=>i%4===1?ink:'seam');join(mouth,dark,'vent');join(dark,core,'dark');face(core,'emitter',true);
  const support=a(-.043,.19);
  for(let i=0;i<16;i+=4){
   const j=i+1;face([mouth[i],dark[j],support[j],support[i]],'nacelle');
  }
  face(support,'glassDark');
 }
 function rail(stations,ink='steel',n=8){
  body(stations.map(a=>[...a.slice(0,5),n]),[ink]);
 }
 function lensCrest(x,y,z,r,w,ink='glass'){
  const ringAt=(s,d)=>Array.from({length:14},(_,i)=>[x+r*s*Math.cos(tau*i/14),y+w*s*Math.sin(tau*i/14),z+d]);
  const gasket=ringAt(1,-.009),outer=ringAt(1.03,.015),crown=ringAt(.77,.035),lens=ringAt(.64,.032);
  join(gasket,outer,'dark');join(outer,crown,'edge');join(crown,lens,'steel');
  face(lens,ink,ink==='emitter');
  const badge=ringAt(.27,.033);face(badge,'emitter',true);
 }
 // Weathered ceramic inserts and recessed charge rails are geometry, not an
 // image overlay. Leave open space between them so the silhouettes stay legible.
 function inset(polygon,raise,trim,material){
  const center=polygon.reduce((a,b)=>a.map((v,i)=>v+b[i]/polygon.length),[0,0,0]);
  const ring=(factor,up)=>polygon.map(([x,y,z])=>[
   center[0]+(x-center[0])*factor,center[1]+(y-center[1])*factor,z+up
  ]);
  const foot=ring(1,-.018),wall=ring(1,0),top=ring(.86,raise),lip=ring(.74,raise+.003),bed=ring(.70,raise*.47);
  join(foot,wall,'vent');join(wall,top,'nacelle');join(top,lip,trim);join(lip,bed,'dark');
  face(bed,material);
 }
 function laminate(polygon,depth,palette){
  const center=polygon.reduce((a,b)=>a.map((v,i)=>v+b[i]/polygon.length),[0,0,0]);
  const ring=(scale,z)=>polygon.map(([x,y,h])=>[
   center[0]+(x-center[0])*scale,center[1]+(y-center[1])*scale,h+z
  ]);
  const root=ring(.78,-depth),skirt=ring(1,0),bevel=ring(.96,depth*.43),cap=ring(.71,depth*.73);
  join(root,skirt,'dark');join(skirt,bevel,palette[0]);join(bevel,cap,palette[1]);face(cap,palette[2]);
 }
 function coolant(x,y,z,length,width,k,ink){
  const f=(u,v,h=0)=>[x+u*length,y+v*width+k*u,z+h-.012*u];
  inset([f(-.5,-1),f(.43,-1),f(.5,-.56),f(.5,.56),f(.43,1),f(-.5,1)],.026,ink,'vent');
  for(let j=0;j<4;j++){
   const u=-.33+j*.19;
   const p=[f(u,-.57,.022),f(u+.076,-.52,.028),f(u+.13,.49,.029),f(u+.052,.59,.023)];
   prism(p,.009,j===2?'glass':'steel',j===2?'seam':'edge');
  }
 }
 switch(id){
 case 'classic':
  // The starter remains a recognizable twin-engine packet courier.
  tier(-.285,0,.159,.074,.027,.096,'steel');
  for(const s of [-1,1]){
   optical(.437,s*.086,.075,.023,.018,1);
   collar(-.659,s*.302,.058,.056,.056,-1,'amber');
   rail([[-.493,s*.332,.159,.011,.012],[-.37,s*.362,.185,.019,.019],
    [-.228,s*.33,.165,.019,.018],[-.13,s*.268,.136,.011,.012]],'amber');
   // The starter courier gets two copper-tipped intake fairings and a
   // louver assembly near each swept tip, not another raised centre cap.
   const p=(x,y,z)=>[x,s*y,z];
   laminate([p(-.354,.466,.072),p(-.244,.514,.073),p(-.117,.415,.123),p(.068,.261,.137),
      p(-.016,.241,.134),p(-.228,.398,.113)],.032,['edge','steel','amber']);
   coolant(-.243,s*.402,.117,.159,.044,-s*.125,'steel');
   prism([p(-.495,.324,-.024),p(-.449,.419,-.015),p(-.256,.421,-.039),
      p(-.212,.337,-.057),p(-.296,.284,-.067)],.039,'nacelle','edge');
  }
  break;
 case 'mint':
  // Split outer reader jaws lead into the existing round tray. Small
  // raised metal latch underneath, no filled circle over the clear disk.
  for(const s of [-1,1]){
   optical(.395,s*.245,.116,.038,.028,1,'glass');
   rail([[.415,s*.112,.172,.022,.019],[.487,s*.173,.170,.032,.029],
    [.436,s*.245,.139,.028,.026],[.39,s*.267,.12,.014,.013]],'steel');
   collar(-.478,s*.478,-.061,.065,.072,-1,'glass');
  }
  lensCrest(-.283,0,.548,.051,.037,'glassDark');
  break;
 case 'jade-wing':
  // Positive space in the canopy, darker ribs cut across the long swept petal.
  for(const s of [-1,1]){
   optical(.359,s*.102,.096,.031,.019,1,'emitter');
   rail([[-.431,s*.39,.189,.015,.017],[-.335,s*.423,.217,.020,.020],
    [-.191,s*.389,.212,.020,.020],[-.034,s*.289,.169,.016,.015]],'amber');
   collar(-.653,s*.260,.018,.046,.049,-1,'glass');
   const p=(x,y,z)=>[x,s*y,z];
   // The Jade's wing receives separated mechanical leaf lobes with a graphite
   // spine beneath the iridescent, chamfered ceramic edge.
   body([[-.493,s*.466,.112,.022,.021],[-.397,s*.509,.165,.053,.050],
     [-.275,s*.481,.211,.054,.064],[-.160,s*.383,.212,.057,.065],
     [-.050,s*.278,.185,.042,.045],[.090,s*.209,.144,.018,.018]],['glassDark']);
   laminate([p(.065,.202,.169),p(-.075,.304,.224),p(-.223,.419,.269),
      p(-.356,.509,.208),p(-.294,.463,.251),p(-.105,.289,.230)],.023,['steel','glass','amber']);
   coolant(-.300,s*.315,.136,.164,.048,-s*.060,'steel');
  }
  tier(-.222,0,.156,.055,.030,.094,'glassDark');
  break;
 case 'stormbyte':
  for(const s of [-1,1]){
   prism([[.418,s*.129,.103],[.357,s*.178,.158],[.200,s*.217,.182],[.193,s*.151,.168],[.363,s*.104,.121]],.027,'nacelle');
   optical(.453,s*.109,.092,.031,.022,1);
   collar(-.65,s*.166,.014,.061,.052,-1,'amber');
   const p=(x,y,z)=>[x,s*y,z];
   // Stormbyte's shoulders frame a dark, clearly readable cooling channel.
   laminate([p(-.418,.253,.162),p(-.290,.346,.217),p(-.101,.369,.242),
     p(.079,.281,.197),p(.107,.230,.194),p(-.083,.268,.242),p(-.294,.252,.219)],.043,['edge','steel','nacelle']);
   coolant(-.158,s*.306,.216,.245,.052,-s*.043,'seam');
   optical(.331,s*.218,.112,.024,.027,1,'glass');
   prism([p(-.407,.180,-.089),p(-.353,.285,-.070),p(-.140,.298,-.082),p(-.080,.187,-.096)],.035,'steel','edge');
  }
  tier(-.361,0,.145,.071,.044,.113,'steel');
  break;
 case 'arc':
  for(const s of [-1,1]){
   // Split router wings stay visibly separate; the charge pods have bright tips.
   rail([[.281,s*.162,.034,.012,.014],[.268,s*.192,.052,.024,.035],
    [.194,s*.233,.064,.027,.033],[.155,s*.268,.051,.015,.018]],'steel');
   optical(.288,s*.197,.062,.014,.027,1,'emitter');
   optical(-.388,s*.526,.175,.027,.026,-1,'glass');
  }
  collar(-.625,0,-.003,.08,.091,-1,'edge');
  break;
 case 'violet':
  // Stepped battery ends and a shaded front lock give each cache row a purpose.
  for(const [x,w,z] of [[-.38,.427,.157],[.02,.51,.194],[.34,.372,.161]]){
   lensCrest(x-.032,0,z+.109,.043,w*.24,'glassDark');
   for(const s of [-1,1]){
    optical(x+.111,s*w*.762,z-.047,.018,.018,1,'glass');
    prism([[x-.106,s*w*.88,z-.01],[x-.026,s*w*.96,z-.025],[x+.081,s*w*.91,z-.019],[x+.085,s*w*.76,z+.014],[x-.074,s*w*.76,z+.021]],.017,'nacelle');
   }
  }
  collar(-.675,0,-.014,.112,.072,-1,'glass');
  break;
 case 'crown':
  // Gold flagship: a deliberate data bus, recessed wafer locks and a
  // broad, layered bumper show cleanly in the front and rear views.
  for(const s of [-1,1]){
   prism([[.554,s*.136,.095],[.604,s*.185,.069],[.536,s*.289,.060],[.497,s*.315,.068],[.445,s*.228,.102]],.035,'steel','seam');
   optical(.590,s*.136,.061,.036,.029,1,'glass');
   collar(-.673,s*.255,-.068,.059,.054,-1,'amber');
   rail([[.308,s*.334,.104,.010,.015],[.159,s*.382,.144,.018,.017],
    [-.139,s*.413,.162,.020,.019],[-.366,s*.401,.133,.013,.015]],'amber');
  }
  tier(-.544,0,.091,.114,.047,.079,'amber');
  break;
 case 'solar-comet':
  for(const s of [-1,1]){
   rail([[.421,s*.100,.131,.014,.016],[.231,s*.147,.175,.020,.018],
    [.076,s*.188,.203,.020,.020],[-.101,s*.215,.242,.009,.014]],'amber');
   optical(.411,s*.107,.117,.023,.020,1,'emitter');
   collar(-.694,s*.333,.05,.057,.056,-1,'amber');
  }
  collar(-.729,0,.004,.080,.059,-1,'amber');
  break;
 case 'exchange-comet':
  for(const s of [-1,1]){
   optical(.395,s*.071,.083,.033,.019,1);
   collar(-.619,s*.073,.026,.051,.049,-1,'glass');
   // Crystalline shoulder strips reinforce the swept blue interceptor profile.
   prism([[.111,s*.274,.140],[-.115,s*.345,.192],[-.202,s*.387,.199],[-.271,s*.451,.180],[-.23,s*.429,.176],[-.04,s*.324,.174]],.023,'glass','edge');
   // Broad comet tiles make the blue facets visible without extra pin lights.
   const p=(x,y,z)=>[x,s*y,z];
   laminate([p(.145,.190,.157),p(-.002,.309,.181),p(-.244,.454,.165),p(-.357,.467,.143),
      p(-.225,.355,.198),p(-.113,.303,.206),p(.009,.211,.169)],.034,['nacelle','steel','glassDark']);
   laminate([p(-.114,.280,.211),p(-.241,.352,.224),p(-.295,.401,.204),
      p(-.230,.393,.195),p(-.172,.357,.207),p(-.092,.298,.197)],.037,['edge','glass','steel']);
   coolant(-.390,s*.233,.126,.150,.045,-s*.073,'edge');
  }
  tier(-.383,0,.174,.058,.028,.073,'steel');
  break;
 case 'exchange-boreal':
  for(const s of [-1,1]){
   optical(.391,s*.254,.059,.053,.046,1,'emitter');
   collar(-.629,s*.245,.016,.056,.063,-1,'steel');
   rail([[-.479,s*.387,.123,.021,.023],[-.31,s*.41,.145,.025,.025],
    [-.088,s*.407,.145,.025,.025],[.163,s*.382,.133,.019,.022]],'steel');
  }
  break;
 case 'exchange-phantom':
  for(const s of [-1,1]){
   optical(.365,s*.101,.079,.020,.015,1,'glassDark');
   collar(-.599,s*.059,.017,.044,.041,-1,'glassDark');
   prism([[-.493,s*.383,.123],[-.427,s*.422,.183],[-.377,s*.410,.186],[-.353,s*.374,.164],[-.451,s*.334,.139]],.023,'dark','steel');
  }
  break;
 case 'exchange-spectral':
  for(const s of [-1,1]){
   optical(.418,s*.067,.069,.024,.018,1,'emitter');
   collar(-.646,s*.045,.034,.032,.037,-1,'amber');
   rail([[-.466,s*.119,.119,.015,.012],[-.31,s*.155,.142,.017,.020],
    [-.151,s*.184,.153,.019,.019],[.031,s*.158,.172,.009,.011]],'steel');
   // Copper heat shield and deep runners strengthen the hoverbike profile
   // while retaining the gap round both hover drums.
   const p=(x,y,z)=>[x,s*y,z];
   laminate([p(-.342,.134,.129),p(-.226,.211,.156),p(-.058,.236,.158),
      p(.112,.197,.162),p(.093,.155,.161),p(-.139,.169,.168)],.028,['nacelle','steel','amber']);
   rail([[-.566,s*.129,-.050,.024,.028],[-.418,s*.167,-.092,.035,.030],
    [-.209,s*.192,-.077,.030,.034],[-.040,s*.154,-.060,.023,.027],
    [.146,s*.117,-.042,.018,.020]],'steel',10);
   coolant(-.205,s*.190,.164,.169,.038,s*.058,'amber');
  }
  lensCrest(-.411,0,.165,.065,.055,'glassDark');
  break;
 }
};
})();
