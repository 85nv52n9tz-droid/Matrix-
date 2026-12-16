/* Lightweight, fully local 3D fleet renderer. Cosmetic only. */
window.ViceSignature=(()=>{
 'use strict';
 let faces=[];
 const TAU=2*Math.PI;
 const palette={
  nacelle:[84,112,143],steel:[126,156,187],edge:[105,142,176],dark:[37,57,83],
  amber:[255,165,44],glass:[35,185,226],glassDark:[29,98,154],emitter:[255,199,91],
  seam:[165,190,209],vent:[28,42,59],
  'cipher-metal':[117,127,165],'cipher-gunmetal':[56,64,101],'cipher-chrome':[158,168,204],
  'cipher-dark':[22,22,44],'cipher-lit':[183,67,255],'cipher-prism':[105,44,212],
  'relay-glass':[79,47,128],'relay-collar':[153,138,189],'relay-inlay':[199,105,255]
 };
 function face(points,material,glow=false){faces.push({points,material,glow});}
 function loft(rings,colors){
  for(let j=1;j<rings.length;j++){
   const a=rings[j-1],b=rings[j];
   for(let i=0;i<a.length;i++){const n=(i+1)%a.length;face([a[i],b[i],b[n],a[n]],colors[i%colors.length]);}
  }
  face(rings[0].slice().reverse(),'dark');face(rings.at(-1),'vent');
 }
 function armorRing(x,w,h,z=0){
  return [[x,-w*.62,z+h],[x,w*.62,z+h],[x,w,z+h*.22],[x,w*.72,z-h*.70],[x,-w*.72,z-h*.70],[x,-w,z+h*.22]];
 }
 function buildClassic(detail=false){
 loft([armorRing(-.49,.16,.095),armorRing(-.28,.27,.13),armorRing(.06,.245,.15),armorRing(.40,.115,.082),armorRing(.66,.024,.024,-.006)],
 ['steel','edge','dark','dark','dark','edge']);
 for(const side of [-1,1]){
  const v=(x,y,z)=>[x,y*side,z];
  const wing=[v(.28,.16,.061),v(.005,.31,.055),v(-.20,.60,.02),v(-.405,.52,.02),v(-.47,.27,.069)];
  const sole=wing.map(([x,y,z])=>[x,y,z-.063]);
  if(detail){
   const center=v(-.18,.35,.047);
   // Three nested edge rings turn the old sheet into a rolled airfoil.
   const radii=[[.90,-.068],[.986,-.046],[1,-.028],[.978,-.006],[.91,.017],[.76,.033]];
   const rings=radii.map(([scale,rise])=>wing.map(([x,y,z])=>[
    center[0]+(x-center[0])*scale,center[1]+(y-center[1])*scale,z+rise]));
   for(let j=1;j<rings.length;j++)for(let i=0;i<wing.length;i++){
    const n=(i+1)%wing.length;face([rings[j-1][i],rings[j-1][n],rings[j][n],rings[j][i]],j<3?'dark':j===3?'edge':'steel');
   }
   face(rings[0],'vent');face(rings.at(-1),'nacelle');
   const upper=rings.at(-1);
   // Enamel inlay follows the upper skin rather than being lost inside it.
   const trim=(u,v,h)=>upper[1].map((x,i)=>x+(upper[2][i]-x)*u+
    (upper[4][i]-x)*v+(i===2?h:0));
   face([trim(.06,.21,.002),trim(.61,.14,.002),trim(.58,.24,.002),trim(.085,.31,.002)],'amber');
   face([trim(.17,.38,.0025),trim(.33,.34,.0025),trim(.31,.42,.0025),trim(.17,.46,.0025)],'vent');
   // Raised shoulder spar carries a recessed inspection grille.
   const spar=(x,y,z,ry,rz)=>Array.from({length:12},(_,i)=>{
    const t=TAU*i/12;return v(x,y+ry*Math.cos(t),z+rz*Math.sin(t));
   });
   loft([spar(-.50,.245,.079,.012,.012),spar(-.38,.273,.097,.044,.043),
    spar(-.14,.242,.108,.047,.049),spar(.15,.196,.104,.036,.037),
    spar(.35,.142,.081,.011,.012)],['steel']);
  }else{
   face(wing,'nacelle');
   for(let i=0;i<wing.length;i++)face([wing[i],sole[i],sole[(i+1)%wing.length],wing[(i+1)%wing.length]],i===1?'amber':'dark');
  }
  face([v(.13,.22,.061),v(-.175,.527,.031),v(-.30,.49,.04),v(-.05,.25,.063)],'amber');
  face([v(-.10,.29,.066),v(-.23,.42,.052),v(-.28,.40,.056),v(-.17,.28,.068)],'vent');
  face([v(.33,.137,.081),v(.48,.091,.066),v(.50,.070,.068),v(.35,.103,.088)],'emitter',true);
  const count=detail?18:7;
  const ring=(x,w,h)=>Array.from({length:count},(_,i)=>[x,side*.302+w*Math.cos(i*TAU/count),.058+h*Math.sin(i*TAU/count)]);
  if(detail){
   const rows=[ring(-.656,.062,.064),ring(-.626,.083,.084),ring(-.55,.106,.112),ring(-.26,.102,.105),ring(-.07,.067,.064)];
   const join=(a,b,ink)=>a.forEach((p,i)=>{const n=(i+1)%count;face([p,a[n],b[n],b[i]],ink);});
   for(let i=1;i<rows.length;i++)join(rows[i-1],rows[i],i===1?'seam':'steel');
   const bore=ring(-.656,.048,.051), throat=ring(-.634,.043,.046), well=ring(-.591,.037,.040);
   join(rows[0],bore,'seam');join(bore,throat,'dark');join(throat,well,'vent');
   const recess=ring(-.586,.028,.030),glow=ring(-.583,.021,.024);
   join(well,recess,'amber');join(recess,glow,'nacelle');face(glow,'emitter',true);
   const ribA=ring(-.642,.047,.050),ribB=ring(-.609,.040,.042);
   for(let i=1;i<count;i+=3){
    const j=(i+1)%count;face([ribA[i],ribA[j],ribB[j],ribB[i]],'edge');
   }
   face(rows.at(-1),'steel');
   for(let i=0;i<3;i++){
    const x=-.18-i*.045,y=.334+i*.036,z=.056-i*.003;
    face([v(x,y-.010,z),v(x-.026,y+.025,z-.002),v(x-.042,y+.025,z-.001),v(x-.015,y-.010,z+.001)],'vent');
   }
  }else{
   loft([ring(-.65,.073,.073),ring(-.55,.106,.112),ring(-.26,.102,.105),ring(-.07,.067,.064)],['nacelle','steel','steel','dark','dark','dark','nacelle']);
   face(ring(-.656,.047,.047).reverse(),'emitter',true);
  }
  if(detail){
   // Exposed heat sinks on each engine: separate ceramic seats, slotted
   // nickel fins, and an amber fluid line tucked below the lamps.
   const gasket=(x,w,h,y,z)=>Array.from({length:14},(_,i)=>{
    const t=TAU*i/14;return v(x,y+w*Math.cos(t),z+h*Math.sin(t));
   });
   loft([gasket(-.518,.029,.019,.352,.139),gasket(-.474,.063,.045,.365,.159),
    gasket(-.288,.057,.043,.373,.163),gasket(-.246,.020,.017,.377,.143)],['dark']);
   for(let i=0;i<5;i++){
    const x=-.459+i*.035,y=.364+i*.003;
    loft([gasket(x-.013,.053,.023,y,.175),gasket(x-.007,.048,.034,y,.184),
     gasket(x+.007,.048,.034,y,.184),gasket(x+.013,.049,.026,y,.177)],['steel']);
   }
   loft([gasket(-.551,.024,.016,.354,.142),gasket(-.516,.022,.019,.411,.142),
    gasket(-.43,.015,.017,.431,.137),gasket(-.255,.013,.015,.417,.122),
    gasket(-.208,.017,.013,.373,.115)],['amber']);
   // Hatch geometry is a real bevel with the dark gasket below the raised cap.
   const plate=[v(.13,.283,.089),v(.02,.360,.08),v(-.118,.42,.068),v(-.147,.377,.079),v(.016,.272,.099)];
   const pCenter=v(-.02,.318,.086);
   const cap=plate.map((p)=>p.map((x,i)=>pCenter[i]+(x-pCenter[i])*.78+(i===2?.028:0)));
   face(plate,'vent');face(cap,'steel');
   for(let i=0;i<plate.length;i++){const j=(i+1)%plate.length;face([plate[i],plate[j],cap[j],cap[i]],'edge');}
   const lock=(u,w,h)=>cap[0].map((q,i)=>q+(cap[1][i]-q)*u+(cap[4][i]-q)*w+(i===2?h:0));
   face([lock(.17,.14,.002),lock(.44,.15,.002),lock(.43,.31,.002),lock(.15,.30,.002)],'amber');
   face([lock(.22,.16,.003),lock(.37,.17,.003),lock(.37,.28,.003),lock(.22,.27,.003)],'vent');
   // Three separate P-port indicators and a machined keeper bar on each hatch.
   for(let i=0;i<3;i++){
    const u=.16+i*.10;
    face([lock(u,.39,.005),lock(u+.051,.39,.005),lock(u+.053,.47,.005),lock(u,.47,.005)],i===2?'amber':'glass',i!==2);
   }
   face([lock(.13,.51,.003),lock(.39,.50,.003),lock(.38,.55,.003),lock(.12,.56,.003)],'seam');
   for(const x of [-.603,-.570]){
    const band=(px,w,h)=>gasket(px,w,h,.302,.058);
    loft([band(x-.008,.098,.101),band(x-.004,.101,.105),
     band(x+.004,.101,.105),band(x+.008,.097,.101)],['edge']);
   }
   // Warm guide lamps sit on the cheek of the existing nose plate.
   const cheek=(x,y,z)=>v(x,y,z);
   face([cheek(.349,.087,.115),cheek(.435,.071,.100),cheek(.464,.061,.094),cheek(.370,.072,.114)],'vent');
   face([cheek(.365,.080,.117),cheek(.416,.070,.108),cheek(.426,.066,.106),cheek(.378,.073,.114)],'emitter',true);
   // A stepped manifold connects the amber coolant pipe to the engine spine.
   loft([gasket(-.493,.021,.017,.300,.175),gasket(-.448,.030,.027,.313,.188),
    gasket(-.386,.031,.027,.325,.187),gasket(-.358,.013,.013,.332,.177)],['nacelle']);
   for(let k=0;k<2;k++){
    const x=-.451+k*.038;
    loft([gasket(x-.008,.026,.022,.310+k*.008,.187),gasket(x-.003,.031,.027,.311+k*.008,.189),
     gasket(x+.003,.031,.027,.312+k*.008,.189),gasket(x+.008,.026,.022,.313+k*.008,.187)],['seam']);
   }
  }else face([v(-.51,.335,.155),v(-.30,.336,.16),v(-.26,.315,.160),v(-.48,.31,.169)],'seam');
 }
 const glassA=[[-.12,-.105,.146],[-.12,.105,.146],[.27,.082,.122],[.27,-.082,.122]];
 const glassB=[[-.035,-.066,.236],[-.035,.066,.236],[.19,.04,.182],[.19,-.04,.182]];
 if(detail){
  const canopy=(x,w,h,z)=>Array.from({length:16},(_,i)=>{
   const t=TAU*i/16;return [x,w*Math.cos(t),z+h*Math.sin(t)];
  });
  loft([canopy(-.152,.014,.014,.148),canopy(-.093,.071,.042,.174),
   canopy(-.005,.084,.064,.190),canopy(.105,.070,.058,.182),
   canopy(.219,.045,.031,.148),canopy(.283,.009,.008,.126)],['glass']);
  // Three raised battery cells in a rear-deck well.
  for(let i=0;i<3;i++){
   const y=(i-1)*.068;
   const cell=(x,w,h,z)=>Array.from({length:10},(_,k)=>{
    const t=TAU*k/10;return [x,y+w*Math.cos(t),z+h*Math.sin(t)];
   });
   loft([cell(-.518,.013,.008,.111),cell(-.477,.031,.024,.122),
    cell(-.327,.033,.028,.145),cell(-.292,.017,.015,.152)],['dark']);
   const connector=cell(-.513,.010,.009,.111);
   face(connector,'emitter',true);
   loft([cell(-.437,.032,.022,.124),cell(-.423,.033,.024,.126),
    cell(-.403,.033,.026,.130),cell(-.395,.031,.023,.131)],['seam']);
  }
  for(const side of [-1,1]){
   const p=(x,y,z)=>[x,y*side,z];
   face([p(-.103,.068,.145),p(-.005,.090,.155),p(.171,.066,.136),p(.116,.064,.128)],'seam');
   face([p(-.041,.095,.159),p(.027,.089,.155),p(.024,.085,.154),p(-.039,.091,.158)],'emitter',true);
  }
 }else{
  face(glassB,'glass');
  for(let i=0;i<4;i++)face([glassA[i],glassB[i],glassB[(i+1)%4],glassA[(i+1)%4]],i===2?'glass':'glassDark');
 }
 // Paint the stripe on the two nose plates, instead of sorting it as a
 // floating face. Its visibility now matches the actual section of hull.
 faces[12].marking='nose';faces[18].marking='nose-tip';
 face([[-.44,-.08,.108],[-.44,.08,.108],[-.26,.07,.149],[-.26,-.07,.149]],'vent');
 }
 buildClassic();
 const schemes={
  classic:['#fa9631','#49cce3',0,'#758eac'],
  mint:['#47e69b','#bdfbe1',2,'#386b68'],
  arc:['#35bcff','#cefbff',5,'#435c9b'],
  violet:['#bc73f4','#f4bbff',8,'#70579f'],
  crown:['#ffad39','#fff1ab',10,'#977041'],
  'jade-wing':['#8ee653','#b9ffc9',2,'#486d56'],
  stormbyte:['#499eff','#bbdfff',4,'#405e92'],
  'rift-wake':['#b876ff','#dec4ff',7,'#644480'],
  'solar-comet':['#ffb234','#fff2a0',10,'#904b44'],
  'exchange-comet':['#72caff','#e1fcff',4,'#4c7a98'],
  'exchange-boreal':['#54e7ad','#d6ff96',5,'#467a58'],
  'exchange-phantom':['#fb74c8','#ffe5fb',7,'#705375'],
  'exchange-spectral':['#ff9864','#ffe4ae',7,'#8d674b'],
  'nightglass-comet':['#ba5aff','#e3abff',9,'#352d49']
 };
 const rgbHex=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
 const blend=(a,b,m)=>a.map((c,i)=>c*(1-m)+b[i]*m);
 const patterns={
  classic:'service',mint:'radial',arc:'circuit',violet:'segmented',crown:'wafer',
  'jade-wing':'circuit',stormbyte:'segmented','rift-wake':'radial','solar-comet':'wafer',
  'exchange-comet':'radial','exchange-boreal':'service','exchange-phantom':'circuit','exchange-spectral':'segmented','nightglass-comet':'segmented'
 };
 const plateArea=points=>{
  let area=0;
  for(let i=0;i<points.length;i++){
   const a=points[i],b=points[(i+1)%points.length];
   area+=a[0]*b[1]-b[0]*a[1];
  }
  return Math.abs(area)*.5;
 };
 // The event art mixes cool gunmetal with warm inlays; do not recolor those inlays with the exhaust tint.
 const nightglassColors={steel:[71,72,91],edge:[121,113,142],nacelle:[57,53,76],dark:[23,21,34],vent:[27,24,42],seam:[105,97,124],amber:[177,133,71],emitter:[205,91,255],glass:[108,29,168],glassDark:[48,19,87],'cipher-chrome':[124,116,149],'cipher-metal':[81,76,104],'cipher-gunmetal':[47,42,62]};
 const meshes=new Map();
 function compile(id,geometry,detail=false){
  const scheme=schemes[id]||schemes.classic;
  const [accent,glass,tier,metal]=scheme;
  const a=rgbHex(accent),b=rgbHex(glass),base=rgbHex(metal);
  const chrome={amber:a,emitter:blend(a,b,.43),glass:b,glassDark:blend([21,37,63],b,.38)};
  // Engraving follows the biggest upper hull plates, never separate geometry.
  const details=new Map(geometry.map((f,i)=>({f,i,area:plateArea(f.points)}))
   .filter(({f,area})=>!f.glow&&!f.marking&&area>.013&&f.points.some(p=>p[2]>.035)&&(['steel','nacelle','edge','amber'].includes(f.material)||id==='nightglass-comet'&&['cipher-metal','cipher-chrome'].includes(f.material)))
   .sort((a,b)=>b.area-a.area).slice(0,3+Math.floor(tier/2)).map(({i},slot)=>[i,slot]));
  return {id,accent,glass,tier,pattern:patterns[id],order:detail?null:window.ViceMeshOrder?.compile(geometry),faces:geometry.map((f,i)=>({
   ...f,detail:details.get(i),color:(id==='nightglass-comet'&&nightglassColors[f.material])||chrome[f.material]||blend(palette[f.material]??palette.steel,base,id==='classic'?.17:.39)
  }))};
 }
 meshes.set('classic',compile('classic',faces));
 function meshFor(id,detail=false){
  const key=detail?id+':showcase':id;
  if(meshes.has(key))return meshes.get(key);
  const builder=id==='classic'?()=>buildClassic(detail):window.ViceFleetParts?.[id];
  if(!builder)return null;
  faces=[];
  builder({face,loft,armorRing,TAU,detail:key!==id});
  if(detail)window.ViceFleetFinish?.(id,face,loft);
  const result=compile(id,faces,detail);
  meshes.set(key,result);
  return result;
 }
 const light=[-.38,-.50,.78],reflected=[-.24,.145,.96];
 const rgb=(base,k,white=0)=>'rgb('+base.map((v,i)=>Math.min(255,Math.round(v*k+white*[.88,.96,1][i]))).join(',')+')';
 const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
 function strokePath(g,pts,ink,width){
  g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));
  g.strokeStyle=ink;g.lineWidth=width;g.stroke();
 }
 function stampPanel(g,pts,pattern,slot,tier,accent,glass,visibility){
  const cx=pts.reduce((sum,p)=>sum+p[0],0)/pts.length,cy=pts.reduce((sum,p)=>sum+p[1],0)/pts.length;
  const toward=(a,m)=>[cx+(a[0]-cx)*m,cy+(a[1]-cy)*m];
  g.save();g.globalAlpha*=visibility;
  // Fine inset panel seam: draw it in plate space so nothing floats.
  const seam=pts.map(p=>toward(p,.79));
  strokePath(g,[...seam,seam[0]],'#111b2da6',.52);
  const [a,b]=pts.map(p=>toward(p,.68));
  const at=f=>[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f];
  const ink=slot%2===0?accent:glass;
  if(pattern==='circuit'||pattern==='wafer'){
   const kick=toward(at(.71),.52);
   strokePath(g,[at(.10),at(.51),kick,toward(at(.93),.60)],ink+'cb',tier>=8?.86:.74);
   if(tier>=8)strokePath(g,[toward(at(.17),.59),toward(at(.48),.59)],glass+'a2',.54);
  }else if(pattern==='radial'){
   strokePath(g,[at(.10),toward(at(.33),.67),toward(at(.67),.67),at(.90)],ink+'ca',.76);
  }else{
   for(let i=0;i<(tier>=7?4:3);i++){
    const start=at(.23+i*.13);
    strokePath(g,[start,toward(start,pattern==='segmented'?.57:.69)],i===0?ink+'cb':'#101c2be2',i===0?.83:.74);
   }
  }
  if(tier>=5){
   const pip=toward(pts.at(-1),.51),r=tier>=9?.92:.72;
   g.beginPath();g.arc(pip[0],pip[1],r,0,TAU);g.fillStyle=glass+'cb';g.fill();
  }
  g.restore();
 }
 function paintNose(g,pts,marking,diffuse){
  const lerp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
  const uv=(x,y)=>lerp(lerp(pts[0],pts[1],x),lerp(pts[3],pts[2],x),y);
  const tip=marking==='nose-tip',u0=tip?0:.56,u1=tip?.73:1;
  const band=[uv(u0,.41),uv(u1,.41),uv(u1,.59),uv(u0,.59)];
  g.beginPath();band.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();
  // Smooth specular change, with a strong minimum colour like enamel.
  g.fillStyle=rgb([255,177,62],.87+.16*diffuse,9);g.fill();
  strokePath(g,[uv(u0,.43),uv(u1,.43)],'#fff1b9be',.43);
 }
 // Reuse the inspection hull on the map at small raster size. Cache only
 // headings and coarse turn banks; flight position, wake and bob stay live.
 const mapHullTiles=new Map(),mapHullAngle=TAU/72,mapHullPx=128,mapHullOrigin=64;
 function drawMapHull(g,p,heading,t,animate,tint,bend,id){
  const bin=Math.round(heading/mapHullAngle);
  const angle=bin*mapHullAngle,bank=animate?Math.round(clamp(bend*.8,-.36,.36)/.17)*.17:0;
  const key=id+':'+((bin%72+72)%72)+':'+bank;
  let c=mapHullTiles.get(key);
  if(c)mapHullTiles.delete(key);
  else{
   c=document.createElement('canvas');c.width=c.height=mapHullPx;
   const tile=c.getContext('2d');if(!tile)return false;
   draw(tile,{x:mapHullOrigin,y:mapHullOrigin},angle,0,false,tint,false,0,id,{detail:true,bank});
  }
  mapHullTiles.set(key,c);
  if(mapHullTiles.size>126)mapHullTiles.delete(mapHullTiles.keys().next().value);
  g.save();g.translate(p.x,p.y+(animate?Math.sin(t*4)*-1.55:0));
  g.rotate(heading-angle);g.drawImage(c,-mapHullOrigin,-mapHullOrigin);g.restore();return true;
 }
 function draw(g,p,heading,t,animate,tint,traveling,bend=0,skinId='classic',settings=null){
  const liveNightglass=Boolean(settings?.onMap&&skinId==='nightglass-comet');
  if(settings?.onMap&&!liveNightglass&&drawMapHull(g,p,heading,t,animate,tint,bend,skinId))return true;
  const mesh=meshFor(skinId,settings?.detail&&!liveNightglass);
  if(!mesh)return false;
  const {accent,glass,tier,pattern}=mesh,accentRGB=rgbHex(accent);
  const size=settings?.size||49,tilt=settings?.tilt||.68,rise=Math.sqrt(1-tilt*tilt);
  const yaw=Math.atan2(Math.sin(heading)/tilt,Math.cos(heading));
  const bank=settings?.bank??(animate?clamp(bend*.8,-.36,.36)+Math.sin(t*2.6)*.052:0);
  const pitch=animate?.037*Math.sin(t*3.1):0;
  const [cy,sy,cr,sr,cp,sp]=[Math.cos(yaw),Math.sin(yaw),Math.cos(bank),Math.sin(bank),Math.cos(pitch),Math.sin(pitch)];
  const bob=animate?Math.sin(t*4)*1.55:0;
  const lift=5.5+bob;
  const transform=([x,y,z])=>{
   const wy=y*cr-z*sr,wz=y*sr+z*cr;
   const u=x*cp-wz*sp,w=x*sp+wz*cp;
   return [u*cy-wy*sy,u*sy+wy*cy,w];
  };
  const cam=([x,y,z])=>[x,y*tilt-z*rise,y*rise+z*tilt];
  const project=v=>{
   const [x,y,z]=cam(v),perspective=1/(1-z*.155);
   return [p.x+x*size*perspective,p.y-lift+y*size*perspective,z];
  };
  g.save();
  g.translate(p.x,p.y+3);g.rotate(heading);g.scale(28*size/49,12*size/49);
  const shadow=g.createRadialGradient(0,0,0,0,0,1);
  shadow.addColorStop(0,'#030710b9');shadow.addColorStop(1,'#03071000');
  g.fillStyle=shadow;g.fillRect(-1,-1,2,2);g.restore();
  if(tier>=7){
   const [x,y]=project(transform([-.08,0,-.08]));
   g.save();g.translate(x,y);g.rotate(heading);g.scale(22*size/49,9*size/49);
   const aura=g.createRadialGradient(0,0,0,0,0,1);
   aura.addColorStop(0,accent+(tier===10?'63':'42'));aura.addColorStop(1,accent+'00');
   g.fillStyle=aura;g.fillRect(-1,-1,2,2);g.restore();
  }
  if(traveling){
   for(const side of [-1,1]){
    const [x,y]=project(transform([-.64,side*.302,.058]));
    const tail=(animate?22+4*Math.sin(t*7+side):21);
    g.save();g.translate(x,y);g.rotate(heading);
    const fire=g.createLinearGradient(2,0,-tail,0);
    fire.addColorStop(0,'#fff5c8ed');fire.addColorStop(.21,tint+'bd');fire.addColorStop(.62,tint+'4d');fire.addColorStop(1,tint+'00');
    g.fillStyle=fire;g.beginPath();g.moveTo(2,-2);
    g.bezierCurveTo(-tail*.26,-4,-tail*.69,-2,-tail,0);
    g.bezierCurveTo(-tail*.69,2,-tail*.26,4,2,2);g.closePath();g.fill();
    g.restore();
   }
  }
  if((skinId==='rift-wake'||settings?.detail&&!liveNightglass)&&window.ViceCipherSurface?.render(g,mesh,p,size,lift,yaw,bank,pitch,tilt,rise,settings?.still?2:settings?.poster?1:0))return;
  const mapped=mesh.faces.map(({points,color,material,glow,detail,marking})=>{
   const vs=points.map(transform),pts=vs.map(project);
   const [a,b,c]=vs,ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];
   const nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;
   const mag=Math.hypot(nx,ny,nz)||1;
   const diffuse=Math.abs((nx*light[0]+ny*light[1]+nz*light[2])/mag);
   const specular=Math.pow(Math.min(1,Math.abs((nx*reflected[0]+ny*reflected[1]+nz*reflected[2])/mag)),5);
   const gold=material==='amber',canopy=material==='glass'||material==='glassDark'||material==='cipher-prism';
   const anodized=material==='cipher-metal'||material==='cipher-gunmetal'||material==='cipher-chrome';
   const bright=glow?1.12:gold?.64+.37*diffuse:anodized?.38+.84*diffuse:.39+.65*diffuse;
   const sheen=glow?0:(canopy?108:anodized?137:gold?66:77)*(.18+.82*specular)*(1+tier*.017);
   const glossy=canopy||gold||anodized||material==='steel'||material==='edge'||material==='nacelle';
   return {pts,z:pts.reduce((sum,q)=>sum+q[2],0)/pts.length,fill:rgb(color,bright,sheen*.36),glow,color,bright,sheen,glossy,canopy,detail,marking,diffuse,anodized,material};
  });
  g.save();g.lineJoin='round';g.lineWidth=.45;
  let coreFinish=null;
  function smoothCore(){
   if(coreFinish)return coreFinish;
   const [a,b]=project(transform([.013,0,.178]));
   const phase=.5+.5*Math.sin(yaw*.9+.55),radius=size*.43;
   const coat=g.createRadialGradient(a-radius*.44,b-radius*(.47+phase*.17),radius*.035,a,b,radius);
   coat.addColorStop(0,'#e5d3f5');coat.addColorStop(.19,'#a282be');coat.addColorStop(.38,'#75539d');
   coat.addColorStop(.64,'#4c3376');coat.addColorStop(.85,'#301c55');coat.addColorStop(1,'#1a132d');
   return coreFinish=coat;
  }
  const panelsFinish=panel=>panel.finish!==undefined;
  const paint=panel=>{
   const {pts,fill,glow,color,bright,sheen,glossy,canopy,detail,marking,diffuse,anodized,material}=panel;
   g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();
   if(material==='relay-glass'){
    // Same pixels on adjacent strips, no dark outline between them.
    const coat=smoothCore();g.fillStyle=coat;g.fill();
    g.strokeStyle=coat;g.lineWidth=.28;g.stroke();return;
   }
   if(material==='relay-collar'||material==='relay-inlay'){
    g.fillStyle=material==='relay-inlay'?'#bd77f7':rgb(color,.49+.54*diffuse,12);
    g.fill();g.strokeStyle=g.fillStyle;g.lineWidth=.22;g.stroke();return;
   }
   if(panelsFinish(panel)){g.fillStyle=panel.finish;}else if(glossy&&!glow){
    const lx=Math.min(...pts.map(q=>q[0])),ly=Math.min(...pts.map(q=>q[1]));
    const rx=Math.max(...pts.map(q=>q[0])),ry=Math.max(...pts.map(q=>q[1]));
    const glint=g.createLinearGradient(lx,ly,rx,ry);
    glint.addColorStop(0,rgb(color,bright*.67,sheen*.18));
    glint.addColorStop(canopy?.39:.29,rgb(color,bright*1.16,sheen));
    if(anodized)glint.addColorStop(.36,rgb(blend(color,[74,85,148],.48),bright*.75,sheen*.29));
    glint.addColorStop(canopy?.52:.44,rgb(color,bright*.85,sheen*.32));
    glint.addColorStop(.71,rgb(blend(color,accentRGB,.18+tier*.013),bright*.92,sheen*.30));
    glint.addColorStop(1,rgb(color,bright*.50,0));
    g.fillStyle=panel.finish=glint;
   }else g.fillStyle=panel.finish=fill;
   g.fill();g.lineWidth=skinId==='rift-wake'?.24:.45;g.strokeStyle=glow?glass+'b3':skinId==='rift-wake'&&anodized?g.fillStyle:'#15273c9b';g.stroke();
   if(marking)paintNose(g,pts,marking,diffuse);
   if(detail!==undefined){
    const visibility=clamp((plateArea(pts)-7)/25,0,1);
    if(visibility>0)stampPanel(g,pts,pattern,detail,tier,accent,glass,visibility);
   }
  };
  if(mesh.order&&window.ViceMeshOrder){
   // Transform the camera into hull space. Split surfaces are painted in
   // depth order without changing the plate's original finish or decoration.
   const u=rise*sy/.155,wy=rise*cy/.155,w=tilt/.155;
   const wz=-u*sp+w*cp,eye=[u*cp+w*sp,wy*cr+wz*sr,-wy*sr+wz*cr];
   ViceMeshOrder.walk(mesh.order,eye,piece=>{
    const original=mapped[piece.index];
    if(!piece.partial){paint(original);return;}
    const fragment=piece.pts.map(v=>project(transform(v)));
    g.save();g.beginPath();fragment.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.clip();
    paint(original);g.restore();
   },piece=>mapped[piece.index].z);
  }else{
   mapped.sort((a,b)=>a.z-b.z);
   mapped.forEach(paint);
  }
  g.restore();
 }
 const posters=new Map();
 function poster(id='classic'){
  if(posters.has(id))return posters.get(id);
  const mesh=meshFor(id,true);
  if(!mesh)return '';
  const canvas=document.createElement('canvas');
  canvas.width=320;canvas.height=224;
  const g=canvas.getContext('2d');
  if(!g)return '';
  const glow=g.createRadialGradient(166,114,8,166,114,130);
  glow.addColorStop(0,mesh.accent+(mesh.tier>=8?'8c':'68'));glow.addColorStop(.57,mesh.accent+'30');glow.addColorStop(1,mesh.accent+'00');
  g.fillStyle=glow;g.fillRect(0,0,320,224);
  g.save();g.translate(160,166);g.scale(1,.24);
  g.beginPath();g.ellipse(0,0,104,90,0,0,TAU);g.strokeStyle=mesh.accent+'69';g.lineWidth=2.2;g.stroke();
  g.restore();
  g.scale(3.45,3.45);
  draw(g,{x:47,y:36},id==='nightglass-comet'?Math.atan2(181,-230):-.54,0,false,mesh.accent,false,0,id,{detail:true,poster:true});
  const url=canvas.toDataURL('image/png');
  posters.set(id,url);
  return url;
 }
 return {draw,poster,has:id=>Boolean(meshFor(id))};
})();
