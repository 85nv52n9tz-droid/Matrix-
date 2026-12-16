/* Elite March cosmetic meshes; coordinate axes match the shared signature renderer. */
(()=>{
 'use strict';
 const skins=window.ViceFleetParts??={};
 const sheared=(face,top,thickness,skin='steel')=>{
  const sole=top.map(([x,y,z])=>[x,y,z-thickness]);
  face(top,skin);
  for(let i=0;i<top.length;i++){const j=(i+1)%top.length;
   face([top[i],sole[i],sole[j],top[j]],i===0?'edge':'dark');
  }
  face(sole.reverse(),'dark');
 };
 const round=(x,w,h,z,y,TAU,count=6,turn=0)=>Array.from({length:count},(_,i)=>{
  const a=turn+i*TAU/count;return [x,y+Math.cos(a)*w,z+Math.sin(a)*h];
 });
 const plates=['steel','edge','dark','dark','dark','edge'];
 Object.assign(skins,{
  'jade-wing'({face,loft,armorRing,TAU,detail=false}){
   if(detail){
    const r=(x,w,h,z)=>round(x,w,h,z,0,TAU,12,TAU/24);
    loft([r(-.58,.062,.041,.006),r(-.53,.108,.081,.009),r(-.35,.174,.105,.024),
          r(-.145,.201,.118,.035),r(.103,.178,.103,.033),r(.334,.125,.073,.025),
          r(.497,.077,.049,.016),r(.615,.035,.029,.012),r(.676,.007,.009,.009)],
         ['steel','edge','steel','nacelle','dark','edge']);
   }else loft([armorRing(-.53,.09,.075),armorRing(-.21,.19,.104),armorRing(.27,.14,.09),armorRing(.66,.021,.025)],plates);
   for(const s of [-1,1]){
    const p=(x,y,z)=>[x,s*y,z];
    if(detail){
     const w=(x,y,z,ry,rz)=>round(x,ry,rz,z,s*y,TAU,12,TAU/24);
     loft([w(-.447,.401,.051,.015,.014),w(-.375,.437,.055,.103,.027),
           w(-.282,.396,.059,.184,.036),w(-.13,.319,.062,.252,.047),
           w(.036,.224,.048,.166,.039),w(.211,.151,.052,.081,.028),
           w(.352,.096,.045,.016,.012)],['nacelle','steel','edge','dark','dark','nacelle']);
    }else sheared(face,[p(.35,.09,.065),p(.07,.28,.035),p(-.13,.58,.095),p(-.35,.60,.068),p(-.44,.39,.012),p(-.20,.12,.043)],.05,'nacelle');
    face([p(.17,.21,.053),p(-.13,.54,.102),p(-.24,.55,.099),p(-.03,.31,.052)],'amber');
    face([p(-.14,.52,.101),p(-.25,.55,.10),p(-.34,.54,.087),p(-.22,.49,.091)],'emitter',true);
    const r=(x,w,h)=>round(x,w,h,.04,s*.265,TAU,5);
    loft([r(-.61,.071,.071),r(-.31,.089,.074),r(-.07,.047,.044)],['nacelle','steel','edge','dark','dark']);
    face(r(-.615,.042,.046),'emitter',true);
   }
   face([[.34,-.048,.080],[.34,.048,.080],[.02,.075,.145],[.02,-.075,.145]],'glass');
   face([[.02,-.075,.145],[.02,.075,.145],[-.20,.054,.106],[-.20,-.054,.106]],'glassDark');
   if(detail){
    for(const s of [-1,1]){
     const p=(x,y,z)=>[x,s*y,z];
     const hinge=(x,w,h,z,y)=>round(x,w,h,z,s*y,TAU,14,TAU/28);
     loft([hinge(-.192,.036,.041,.095,.279),hinge(-.137,.065,.057,.103,.266),
           hinge(-.008,.058,.062,.118,.226),hinge(.083,.043,.044,.115,.184),
           hinge(.131,.025,.027,.105,.159)],['edge','steel','nacelle']);
     face([p(-.126,.257,.159),p(-.053,.220,.180),p(.024,.195,.174),
           p(-.048,.209,.177),p(-.126,.239,.162)],'emitter',true);
     sheared(face,[p(.24,.16,.089),p(.03,.325,.096),p(-.14,.548,.129),p(-.306,.562,.117),
                   p(-.210,.490,.117),p(.012,.291,.090)],.018,'steel');
     face([p(.14,.220,.105),p(-.109,.505,.134),p(-.196,.530,.132),p(-.093,.420,.123)],'emitter',true);
     const r=(x,y,w,h,z)=>round(x,w,h,z,s*y,TAU,8,TAU/16);
     loft([r(-.327,.425,.059,.029,.096),r(-.22,.474,.058,.053,.116),r(-.13,.491,.043,.052,.132),r(-.074,.485,.017,.018,.119)],['nacelle','steel','edge','dark']);
     const bay=[p(-.273,.460,.166),p(-.188,.514,.174),p(-.099,.474,.165),p(-.145,.437,.153)];
     sheared(face,bay,.021,'dark');
     face([p(-.245,.462,.170),p(-.184,.496,.176),p(-.124,.471,.168),p(-.151,.444,.158)],'glass',true);
     const e=(x,y,w,h,z)=>round(x,w,h,z,s*y,TAU,12,TAU/24);
     loft([e(-.619,.26,.056,.059,.016),e(-.558,.266,.076,.075,.015),e(-.412,.263,.071,.079,.013),e(-.214,.214,.035,.041,.022)],['dark']);
     const shell=e(-.639,.26,.053,.053,.016),lip=e(-.645,.26,.041,.044,.016),inner=e(-.575,.26,.026,.028,.016);
     loft([shell,lip,inner],['steel','edge','vent']);face(inner,'emitter',true);
     loft([e(-.578,.272,.038,.044,.064),e(-.52,.284,.061,.059,.073),
           e(-.377,.29,.062,.058,.076),e(-.275,.276,.033,.033,.07)],['nacelle']);
     face([p(-.529,.252,.131),p(-.381,.255,.134),p(-.337,.291,.130),p(-.502,.304,.131)],'glassDark');
     face([p(-.492,.270,.135),p(-.399,.267,.137),p(-.371,.289,.134),p(-.479,.292,.135)],'glass',true);
     // Jade's stepped petal tip: a swept upturned spar and a separate exposed rim.
     loft([r(-.462,.484,.025,.025,.092),r(-.403,.525,.057,.044,.124),
           r(-.299,.554,.066,.042,.138),r(-.211,.555,.040,.055,.181),
           r(-.134,.520,.012,.025,.229)],['nacelle','glassDark','steel','edge','dark']);
     sheared(face,[p(-.431,.508,.133),p(-.296,.597,.151),p(-.214,.571,.198),p(-.196,.557,.218),
                   p(-.269,.540,.182),p(-.352,.538,.15)],.027,'steel');
     face([p(-.407,.519,.144),p(-.30,.584,.155),p(-.229,.569,.198),p(-.244,.558,.185)],'emitter',true);
     loft([e(-.31,.334,.031,.027,-.035),e(-.186,.298,.051,.052,-.065),
           e(.052,.195,.039,.04,-.067),e(.178,.139,.017,.020,-.037)],['steel']);
    }
    sheared(face,[[.48,0,.085],[.30,-.047,.111],[.20,-.031,.129],[.23,0,.137],[.20,.031,.129],[.30,.047,.111]],.018,'edge');
   }
  },
  stormbyte({face,loft,armorRing,TAU,detail=false}){
   if(detail){
    const r=(x,w,h,z)=>round(x,w,h,z,0,TAU,12,TAU/24);
    loft([r(-.665,.089,.065,.004),r(-.615,.14,.087,.002),r(-.48,.19,.113,.015),
          r(-.26,.222,.136,.028),r(-.018,.239,.139,.028),r(.221,.231,.109,.019),
          r(.418,.186,.077,.014),r(.565,.128,.049,.011),r(.645,.084,.031,.008),
          r(.685,.018,.013,.007)],['steel','steel','edge','nacelle','dark','edge']);
   }else loft([armorRing(-.64,.12,.1),armorRing(-.35,.21,.14),armorRing(.22,.23,.112),armorRing(.63,.09,.035)],plates);
   for(const s of [-1,1]){
    const p=(x,y,z)=>[x,s*y,z];
    if(detail){
     const w=(x,y,z,ry,rz)=>round(x,ry,rz,z,s*y,TAU,10,TAU/20);
     loft([w(-.402,.246,.034,.024,.016),w(-.344,.297,.039,.146,.041),
           w(-.242,.333,.047,.159,.060),w(-.105,.343,.047,.185,.067),
           w(.026,.255,.031,.107,.058),w(.206,.238,.043,.102,.049),
           w(.319,.221,.059,.107,.032),w(.453,.149,.056,.034,.022),
           w(.485,.13,.049,.009,.009)],['edge','steel','nacelle','dark','nacelle','edge']);
    }else sheared(face,[p(.46,.13,.058),p(.32,.33,.03),p(.015,.34,.025),p(-.11,.51,.07),p(-.33,.45,.065),p(-.38,.185,.08)],.073,'edge');
    face([p(.38,.17,.072),p(.28,.31,.042),p(.057,.313,.04),p(-.10,.467,.075),p(-.14,.442,.075),p(.014,.286,.043)],'emitter',true);
    face([p(-.12,.17,.076),p(-.31,.335,.074),p(-.43,.31,.091),p(-.25,.17,.105)],'vent');
    loft([armorRing(-.54,.08,.05,.09).map(([x,y,z])=>[x,y+s*.155,z]),
          armorRing(-.24,.075,.046,.087).map(([x,y,z])=>[x,y+s*.155,z])],plates);
    face(round(-.546,.047,.025,.085,s*.155,TAU),'emitter',true);
   }
   face([[-.646,-.064,-.031],[-.646,.064,-.031],[-.646,.05,.043],[-.646,-.05,.043]],'emitter',true);
   face([[.27,-.072,.112],[.27,.072,.112],[-.085,.102,.186],[-.085,-.102,.186]],'glass');
   face([[-.085,-.102,.186],[-.085,.102,.186],[-.29,.039,.137],[-.29,-.039,.137]],'glassDark');
   if(detail){
    for(const s of [-1,1]){
     const p=(x,y,z)=>[x,s*y,z];
     const shoulder=(x,w,h,z,y)=>round(x,w,h,z,s*y,TAU,14,TAU/28);
     loft([shoulder(-.353,.038,.036,.106,.184),shoulder(-.259,.071,.059,.139,.181),
           shoulder(-.101,.067,.060,.153,.172),shoulder(.048,.052,.049,.135,.155),
           shoulder(.139,.030,.024,.108,.133)],['steel','edge','dark']);
     face([p(-.247,.172,.199),p(-.109,.160,.214),p(-.044,.153,.204),
           p(-.118,.138,.204),p(-.240,.146,.193)],'glass',true);
     // Floating lightning rails follow the existing squared-off shoulders.
     sheared(face,[p(.404,.151,.104),p(.305,.320,.094),p(.074,.338,.098),p(-.108,.463,.132),
                   p(-.218,.437,.125),p(-.025,.309,.092),p(.271,.293,.087)],.034,'steel');
     face([p(.355,.221,.109),p(.289,.321,.101),p(.071,.346,.105),p(-.118,.454,.140),p(-.165,.442,.137),
           p(.058,.329,.105),p(.277,.306,.103)],'emitter',true);
     const r=(x,y,w,h,z)=>round(x,w,h,z,s*y,TAU,10,TAU/20);
     loft([r(-.585,.165,.079,.062,.096),r(-.511,.166,.091,.067,.103),r(-.341,.169,.083,.060,.105),
           r(-.247,.166,.055,.032,.104)],['nacelle','edge','dark','steel']);
     face(r(-.588,.048,.035,.097,.096),'emitter',true);
     const sump=[p(-.442,.214,.159),p(-.288,.261,.173),p(-.111,.235,.143),p(-.196,.191,.147),p(-.376,.174,.152)];
     sheared(face,sump,.032,'dark');
     face([p(-.398,.213,.164),p(-.282,.243,.175),p(-.143,.226,.15),p(-.208,.201,.154),p(-.37,.188,.156)],'glassDark');
     // Forward rams each carry a broad dark tunnel visible head-on.
     loft([r(.13,.237,.066,.076,.091),r(.273,.230,.090,.082,.072),
           r(.415,.197,.078,.073,.049),r(.496,.163,.047,.047,.053)],['steel','nacelle','edge','dark']);
     const mouth=r(.502,.164,.043,.036,.052), rimLip=r(.488,.165,.055,.05,.053), inlet=r(.466,.165,.034,.026,.054);
     for(let j=0;j<mouth.length;j++){
      const n=(j+1)%mouth.length;
      face([mouth[j],mouth[n],rimLip[n],rimLip[j]],'seam');
      face([mouth[j],mouth[n],inlet[n],inlet[j]],j%2?'nacelle':'edge');
     }
     face(inlet,'vent');
     face([p(.491,.132,.064),p(.491,.196,.064),p(.483,.189,.075),p(.483,.137,.075)],'emitter',true);
     const b=(x,y,w,h,z)=>round(x,w,h,z,s*y,TAU,14,TAU/28);
     loft([b(-.618,.164,.071,.063,.01),b(-.527,.177,.092,.086,-.016),b(-.374,.188,.103,.098,-.028),
           b(-.113,.184,.081,.074,-.042),b(.177,.141,.038,.046,-.035)],['steel']);
     const shell=b(-.637,.164,.069,.06,.01),lip=b(-.639,.164,.053,.045,.01),inner=b(-.576,.164,.037,.030,.010);
     loft([shell,lip,inner],['edge','vent','vent']);face(inner,'emitter',true);
     loft([b(-.574,.189,.048,.034,-.071),b(-.507,.222,.073,.067,-.091),
           b(-.344,.235,.078,.071,-.108),b(-.21,.214,.038,.045,-.106)],['glassDark']);
     loft([b(-.488,.222,.052,.046,-.126),b(-.416,.231,.065,.059,-.13),
           b(-.321,.229,.056,.052,-.133),b(-.285,.223,.032,.026,-.129)],['edge']);
     face([p(-.427,.191,-.184),p(-.33,.191,-.181),p(-.314,.242,-.182),p(-.427,.250,-.183)],'glass',true);
     face([p(-.314,.144,-.128),p(-.174,.131,-.127),p(.055,.103,-.104),p(-.114,.081,-.108)],'glass',true);
    }
    sheared(face,[[.546,0,.101],[.445,-.073,.103],[.282,-.089,.123],[.207,0,.144],[.282,.089,.123],[.445,.073,.103]],.028,'edge');
    face([[.449,0,.110],[.340,-.024,.124],[.272,0,.141],[.340,.024,.124]],'glass');
   }
  },
  'rift-wake'({face,loft,armorRing,TAU,detail}){
   const bevel=(rim,rise,thickness,top='cipher-metal',rimInk='cipher-chrome')=>{
    const c=rim.reduce((p,q)=>p.map((n,i)=>n+q[i]/rim.length),[0,0,0]);
    const cap=rim.map(([x,y,z])=>[c[0]+(x-c[0])*.81,c[1]+(y-c[1])*.81,z+rise]);
    const sole=rim.map(([x,y,z])=>[x,y,z-thickness]);
    face(cap,top);
    for(let i=0;i<rim.length;i++){const j=(i+1)%rim.length;
     face([rim[i],rim[j],cap[j],cap[i]],i%3===1?'cipher-dark':rimInk);
     if(detail||i%2===0)face([sole[i],sole[j],rim[j],rim[i]],'cipher-dark');
    }
    return cap;
   };
   const stern=(x,w,h,z=0)=>armorRing(x,w,h,z).map(([px,y,pz])=>[px+.045*Math.abs(y)/Math.max(.01,w)+.02*(pz-z)/h,y,pz]);
   loft([stern(-.704,.038,.034,-.041),stern(-.659,.11,.074,-.039),
         stern(-.554,.175,.101,-.032),armorRing(-.32,.24,.12,-.025),
         armorRing(.14,.205,.108,-.024),armorRing(.32,.168,.11,-.018),
         armorRing(.49,.114,.079,-.024),armorRing(.65,.063,.050,-.026),armorRing(.758,.012,.012,-.011)],
        ['cipher-dark','cipher-metal','cipher-dark','dark','cipher-dark','cipher-metal']);
   for(const side of [-1,1]){
    const v=(x,y,z)=>[x,side*y,z];
    bevel([v(.54,.165,.04),v(.26,.34,.045),v(-.32,.51,.05),v(-.48,.451,.039),v(-.546,.388,.024),v(-.557,.322,.009),v(-.42,.18,-.003)],.038,.073);
    // Keep the established swept tail, but replace the forward plate with
    // curved armour sections. The core and both roots have a real gap.
    bevel([v(.25,.36,.090),v(.23,.493,.103),v(-.27,.635,.076),v(-.45,.605,.057),v(-.491,.559,.042),v(-.457,.522,.034),v(-.31,.425,.047),v(.02,.349,.072)],.030,.055,
      'cipher-metal','cipher-chrome');
    face([v(.235,.464,.123),v(-.261,.599,.098),v(-.30,.57,.087),v(.19,.43,.115)],'cipher-lit',true);
    const bladeSides=detail?13:7;
    const blade=(x,y,z,ry,rz)=>round(x,ry,rz,z,side*y,TAU,bladeSides,TAU/(2*bladeSides));
    const wing=[blade(.06,.442,.083,.116,.068),blade(.24,.437,.111,.097,.079),
          blade(.38,.402,.119,.074,.061),blade(.53,.352,.106,.052,.048),blade(.642,.309,.086,.031,.029),
          blade(.696,.296,.067,.007,.010)];
    loft(detail?wing:[wing[0],wing[1],wing[3],wing[5]],['cipher-metal','cipher-metal','cipher-chrome','cipher-gunmetal','cipher-dark','cipher-dark']);
    const ridge=(x,y,z,ry,rz)=>round(x,ry,rz,z,side*y,TAU,detail?7:4,TAU/14);
    const shoulderArmor=[ridge(-.03,.237,.104,.069,.079),ridge(.15,.214,.138,.066,.082),
          ridge(.33,.185,.124,.050,.062),ridge(.48,.155,.093,.028,.036),
          ridge(.56,.139,.062,.008,.012)];
    loft(detail?shoulderArmor:[shoulderArmor[0],shoulderArmor[2],shoulderArmor[4]],['cipher-gunmetal','cipher-metal','cipher-chrome','cipher-dark','cipher-dark']);
    // Side glazing sits between curved metal shoulders, not on top of the hull.
    face([v(.17,.141,.147),v(.307,.132,.135),v(.425,.118,.111),v(.385,.115,.095),v(.254,.128,.112)],'cipher-prism');
    face([v(.17,.142,.148),v(.307,.133,.136),v(.365,.124,.123),v(.299,.130,.130)],'cipher-lit',true);
    if(detail){
     bevel([v(.37,.390,.168),v(.43,.357,.158),v(.55,.323,.128),v(.49,.321,.138),v(.37,.359,.164)],.018,.036,'cipher-metal','cipher-chrome');
     bevel([v(.43,.184,.139),v(.51,.156,.111),v(.573,.146,.087),v(.49,.135,.11),v(.39,.153,.141)],.013,.033,'cipher-gunmetal','cipher-chrome');
     for(let k=0;k<3;k++){
      const x=.25+k*.028,y=.39-k*.007,z=.175-k*.003;
      face([v(x,y-.021,z),v(x+.029,y+.019,z-.005),v(x+.045,y+.018,z-.008),v(x+.014,y-.02,z-.002)],'cipher-dark');
     }
    }
    bevel([v(.18,.19,.068),v(-.12,.266,.19),v(-.45,.27,.224),v(-.54,.277,.155),v(-.594,.239,.121),v(-.574,.197,.091),v(-.52,.155,.075)],.023,.071,
      'cipher-gunmetal','cipher-chrome');
    const panel=bevel([v(.33,.355,.069),v(.14,.453,.146),v(-.09,.537,.153),v(-.35,.535,.075),v(-.16,.403,.061)],.022,.048,
      'cipher-gunmetal','cipher-chrome');
    if(detail){
     // Inset-looking service hatch and two small status ticks on the same
     // triangle of the shoulder. No decoration on the smoothed blade tips.
     const at=(u,w,h=.0025)=>panel[1].map((n,d)=>n+
      (panel[2][d]-n)*u+(panel[0][d]-n)*w+(d===2?h:0));
     const plaque=(u,w,du,dw,h)=>[at(u,w,h),at(u+du,w,h),
      at(u+du,w+dw,h),at(u,w+dw,h)];
     face(plaque(.16,.10,.36,.16,.003),'cipher-chrome');
     face(plaque(.18,.12,.32,.12,.0043),'cipher-dark');
     for(let i=0;i<2;i++)face(plaque(.25+i*.105,.143,.050,.042,.0056),'relay-inlay',true);
    }
    // A curved nacelle and a real inset nozzle rather than an emissive
    // polygon stuck to a flat cap. The insert sits forward of the rim.
    const segments=detail?22:9;
    const r=(x,w,h,y=.41,z=.056)=>round(x,w,h,z,side*y,TAU,segments,TAU/(2*segments));
    const skin=(a,b,ink)=>{
     for(let i=0;i<segments;i++){const j=(i+1)%segments;face([a[i],a[j],b[j],b[i]],ink,ink==='cipher-lit');}
    };
    const tip=r(-.25,.064,.073,.402,.044), shoulder=r(-.438,.096,.102,.406,.052);
    const rear=r(-.567,.092,.099), collar=r(-.628,.078,.084,.413,.054);
    const lip=r(-.644,.066,.070,.413,.054), throat=r(-.644,.050,.054,.413,.054);
    const inside=r(-.562,.038,.043,.410,.054);
    skin(tip,shoulder,'cipher-metal');skin(shoulder,rear,'cipher-gunmetal');
    if(detail){skin(rear,collar,'cipher-metal');skin(collar,lip,'cipher-chrome');}
    else skin(rear,lip,'cipher-chrome');
    skin(lip,throat,'cipher-chrome');skin(throat,inside,'cipher-dark');
    if(detail){
     // Small metallic stator fins stand in the dark exhaust recess.
     const stator=r(-.630,.049,.052,.413,.054),root=r(-.571,.035,.038,.410,.054);
     for(let i=1;i<segments;i+=4){
      const j=(i+1)%segments,k=(i+2)%segments;
      face([stator[i],stator[j],root[k],root[j]],'cipher-chrome');
     }
     const seam=r(-.575,.040,.045,.410,.054),mount=r(-.567,.039,.044,.410,.054);
     skin(seam,mount,'relay-collar');
     const inner=r(-.558,.027,.031,.410,.054);
     skin(inside,inner,'cipher-lit');
     face(r(-.554,.023,.027,.410,.054),'cipher-prism');
     const gasket=r(-.603,.081,.086,.412,.055),glow=r(-.596,.085,.090,.411,.055);
     for(let i=0;i<segments;i+=2){
      const j=(i+1)%segments;
      face([gasket[i],gasket[j],glow[j],glow[i]],'cipher-lit',true);
     }
     // Maintenance slots follow the nacelle skin instead of floating on
     // a flat plate. Keep the whole rim and the violet glass uninterrupted.
     const point=(a,b,j,t,u,lift=.0024)=>{
      const i=(j+segments)%segments,k=(i+1)%segments;
      return a[i].map((n,d)=>n+(a[k][d]-n)*u+
       (b[i][d]+(b[k][d]-b[i][d])*u-n-(a[k][d]-n)*u)*t+
       (d===2?lift:0));
     };
     for(const j of [3,5,7]){
      const patch=(t0,t1,u0,u1,lift)=>[
       point(shoulder,rear,j,t0,u0,lift),point(shoulder,rear,j,t0,u1,lift),
       point(shoulder,rear,j,t1,u1,lift),point(shoulder,rear,j,t1,u0,lift)];
      face(patch(.25,.69,.10,.90,.0028),'cipher-chrome');
      face(patch(.29,.65,.23,.82,.0041),'vent');
     }
     face([point(rear,collar,5,.20,.34),point(rear,collar,5,.20,.76),
      point(rear,collar,5,.49,.76),point(rear,collar,5,.49,.34)],'relay-inlay',true);
    }else face(inside,'cipher-lit',true);
    if(detail){
     // Individually bevelled foil scales, recesses, and illuminated conduit.
     for(let i=0;i<4;i++){
      const x=.12-i*.097,y=.354+i*.041,z=.121+i*.007;
      bevel([v(x,y,z),v(x-.088,y+.045,z+.012),v(x-.165,y+.035,z+.006),v(x-.075,y-.012,z)],.011,.012,
        i%2?'cipher-gunmetal':'cipher-metal','cipher-chrome');
     }
     for(let i=0;i<5;i++){
      const x=-.09-i*.048;
      face([v(x,.194,.20+i*.005),v(x-.03,.253,.217+i*.003),
        v(x-.045,.253,.219+i*.004),v(x-.017,.197,.202+i*.005)],'vent');
     }
     face([v(.095,.209,.142),v(-.13,.293,.211),v(-.406,.295,.225),v(-.379,.286,.222),v(-.131,.282,.206)],'cipher-lit',true);
     bevel([v(.28,.199,.065),v(.18,.265,.095),v(.058,.271,.107),v(.122,.177,.079)],.024,.026);
    }
   }
   if(detail){
    // Keel assemblies are visible on banked views without touching the
    // approved upper glass, silhouette or nozzle openings.
    for(const side of [-1,1]){
     const rail=(x,w,h,y,z)=>round(x,w,h,z,side*y,TAU,14,TAU/28);
     loft([rail(.38,.015,.014,.126,-.039),rail(.212,.041,.034,.156,-.058),
      rail(-.132,.054,.051,.204,-.076),rail(-.409,.062,.054,.259,-.082),
      rail(-.523,.030,.035,.292,-.059)],['cipher-gunmetal']);
     for(let j=0;j<3;j++){
      const x=-.16-j*.060,y=.206+j*.011,z=-.129;
      face([[x,side*(y-.021),z],[x-.024,side*(y-.020),z-.004],
       [x-.035,side*(y+.021),z-.004],[x-.014,side*(y+.021),z]],'cipher-dark');
     }
     face([[-.27,side*.236,-.122],[-.408,side*.278,-.137],
      [-.459,side*.286,-.122],[-.321,side*.245,-.125]],'relay-inlay');
    }
   }
   if(detail){
    // Pair of heavy relay couplers on the back deck; leave the central
    // violet core and the two exhaust openings untouched.
    for(const s of [-1,1]){
     const pod=(x,w,h,y,z)=>round(x,w,h,z,s*y,TAU,16,TAU/32);
     loft([pod(-.521,.019,.021,.146,.128),pod(-.464,.036,.045,.154,.163),
      pod(-.339,.041,.047,.157,.175),pod(-.254,.019,.025,.154,.149)],['cipher-metal']);
     for(const x of [-.43,-.384]){
      loft([pod(x-.016,.037,.043,.156,.170),pod(x-.011,.043,.051,.156,.172),
       pod(x+.006,.044,.053,.156,.173),pod(x+.014,.038,.046,.156,.172)],['relay-collar']);
     }
     const latch=(x,w,h)=>pod(x,w,h,.145,.128);
     face(latch(-.524,.013,.013),'relay-inlay',true);
     // Small rail-mounted status windows and shaped cable boots follow the
     // curved coupler, away from the violet glass and the exhaust rims.
     const q=(x,y,z)=>[x,s*y,z];
     const backplane=bevel([q(-.476,.171,.199),q(-.427,.188,.209),
        q(-.324,.188,.207),q(-.336,.158,.220),q(-.450,.149,.215)],
        .014,.028,'cipher-dark','cipher-chrome');
     const at=(u,w,d)=>backplane[0].map((n,k)=>n+(backplane[1][k]-n)*u+(backplane[3][k]-n)*w+(k===2?d:0));
     for(let i=0;i<3;i++){
      const w=.18+i*.18;
      face([at(.20,w,.004),at(.45,w,.004),at(.45,w+.095,.004),at(.20,w+.095,.004)],i===1?'relay-inlay':'cipher-lit',true);
     }
    }
   }
   // Rounded ceramic-glass relay vessel, nested into two dark retaining
   // collars. All the glass shares one continuous finish in the renderer.
   const n=detail?20:12;
   const narrow=([x,y,z])=>[x*.79,y*.67,.104+(z-.104)*.63];
   function glassRing(x,wy,hz,z=.151){
    return Array.from({length:n},(_,i)=>{
     const t=TAU*i/n;return narrow([x,Math.cos(t)*wy,z+Math.sin(t)*hz]);
    });
   }
   function jacket(a,b,material){
    for(let i=0;i<n;i++){const j=(i+1)%n;face([a[i],a[j],b[j],b[i]],material);}
   }
   const body=[
    glassRing(-.338,.010,.013,.151),glassRing(-.313,.061,.058,.157),
    glassRing(-.248,.116,.102,.157),glassRing(-.130,.141,.131,.156),
    glassRing(.055,.143,.135,.157),glassRing(.213,.117,.109,.151),
    glassRing(.306,.071,.070,.142),glassRing(.347,.016,.018,.134)
   ];
   const rows=detail?body:body.filter((_,i)=>[0,2,3,5,6,7].includes(i));
   for(let i=1;i<rows.length;i++)jacket(rows[i-1],rows[i],'relay-glass');
   face(body[0],'relay-glass');face(body.at(-1),'relay-glass');
   if(detail){
    // Inlays sit down on the curved shoulders of the glass, leaving the
    // centre of the smooth lens clear. Follow the same rings as the shell.
    const point=(ring,j,u,offset)=>{
     const a=ring[j],b=ring[(j+1)%n],t=TAU*(j+u)/n;
     return a.map((v,i)=>v+(b[i]-v)*u+(i===1?Math.cos(t)*offset:i===2?Math.sin(t)*offset:0));
    };
    for(const [j,low,high] of [[2,.32,.73],[7,.27,.68]]){
     for(let i=2;i<5;i++){
      const a=body[i],b=body[i+1];
      const l0=i===2?low+.09:low,l1=i===4?low+.09:low;
      face([point(a,j,l0,.0022),point(a,j,high,.0022),point(b,j,high,.0022),
        point(b,j,l1,.0022)],'relay-collar');
      face([point(a,j,l0+.075,.0034),point(a,j,low+.18,.0034),
        point(b,j,low+.18,.0034),point(b,j,l1+.075,.0034)],'relay-inlay');
     }
    }
    // Recessed-looking central service plate between the round exhausts.
    // The extra part stays inside the existing stern silhouette.
    const pad=bevel([[-.423,-.116,.068],[-.584,-.103,.054],[-.634,-.070,.025],
     [-.634,.070,.025],[-.584,.103,.054],[-.423,.116,.068]],.023,.071,'cipher-gunmetal','cipher-chrome');
    const rail=(u,w,h)=>pad[2].map((v,d)=>{
     const rear=v+(pad[3][d]-v)*u,fore=pad[0][d]+(pad[5][d]-pad[0][d])*u;
     return rear+(fore-rear)*w+(d===2?h:0);
    });
    for(let i=0;i<3;i++){
     const w=.29+i*.153;
     face([rail(.17,w,.003),rail(.83,w,.003),rail(.83,w+.071,.003),rail(.17,w+.071,.003)],'vent');
     face([rail(.20,w+.071,.004),rail(.80,w+.071,.004),rail(.80,w+.095,.004),rail(.20,w+.095,.004)],'cipher-chrome');
    }
   }
   // Dark rubber seals, bright trimmed shoulders and a recessed docking bed.
   bevel([[.26,-.075,.082],[.18,-.144,.092],[-.205,-.146,.090],[-.302,-.084,.075],
          [-.302,.084,.075],[-.205,.146,.090],[.18,.144,.092],[.26,.075,.082]].map(narrow),.014,.025,'cipher-dark','cipher-gunmetal');
   const collar=(x,w,h,z)=>{
    const start=glassRing(x-.025,w*.94,h*.93,z),ridge=glassRing(x-.009,w,h,z);
    const crest=glassRing(x+.010,w,h,z),end=glassRing(x+.027,w*.93,h*.94,z);
    jacket(start,ridge,'relay-collar');jacket(ridge,crest,'relay-collar');jacket(crest,end,'cipher-dark');
    if(detail)jacket(glassRing(x-.002,w+.001,h+.001,z),glassRing(x+.006,w+.001,h+.001,z),'relay-inlay');
   };
   collar(-.282,.104,.087,.156);
   collar(.264,.107,.087,.145);
   if(detail){
    // Distinct longitudinal service rails hug the sides below the glass crest.
    for(const side of [-1,1]){
     const v=(x,y,z)=>narrow([x,side*y,z]);
     bevel([v(.219,.108,.184),v(.112,.151,.166),v(-.095,.157,.166),v(-.218,.123,.182),
            v(-.161,.117,.179),v(.071,.130,.185)],.009,.015,'cipher-gunmetal','relay-collar');
     face([v(.174,.126,.180),v(.077,.145,.174),v(-.070,.147,.174),v(-.107,.140,.174),v(.069,.139,.176)],
      'relay-inlay',true);
    }
    // Raised containment collar below the prism and a sculpted nose cap.
    bevel([[.17,-.098,.066],[.30,-.078,.077],[.407,-.053,.069],[.51,0,.055],
           [.407,.053,.069],[.30,.078,.077],[.17,.098,.066]],.032,.041,'cipher-chrome','cipher-metal');
    face([[.303,-.023,.106],[.400,-.016,.097],[.461,0,.083],[.400,.016,.097],[.303,.023,.106]],'cipher-prism');
    face([[.348,-.010,.105],[.410,-.006,.096],[.442,0,.089],[.410,.006,.096],[.348,.010,.105]],'cipher-lit',true);
   }
  },
  'solar-comet'({face,loft,armorRing,TAU,detail=false}){
   const r=(x,w,h,z=0)=>round(x,w,h,z,0,TAU,detail?16:8,detail?TAU/32:TAU/16);
   const hull=detail?[r(-.662,.101,.065,-.002),r(-.614,.165,.108,.009),
      r(-.521,.219,.155,.019),r(-.373,.268,.173,.030),r(-.195,.279,.174,.034),
      r(-.015,.241,.149,.039),r(.164,.184,.119,.043),r(.332,.128,.091,.035),
      r(.478,.078,.061,.028),r(.599,.044,.038,.020),r(.68,.014,.018,.016)]
     :[r(-.65,.133,.11),r(-.41,.26,.17,.027),r(-.18,.275,.166,.03),r(.26,.14,.105,.04),r(.68,.014,.026,.016)];
   loft(hull,
    ['edge','steel','steel','edge','dark','dark','dark','nacelle']);
   for(const s of [-1,1]){
    const p=(x,y,z)=>[x,s*y,z];
    if(detail){
     const w=(x,y,z,ry,rz)=>round(x,ry,rz,z,s*y,TAU,12,TAU/24);
     loft([w(-.628,.348,.063,.021,.014),w(-.550,.343,.084,.117,.043),
           w(-.431,.331,.091,.123,.061),w(-.255,.280,.072,.125,.055),
           w(-.079,.231,.065,.113,.048),w(.099,.169,.053,.071,.032),
           w(.229,.132,.044,.016,.012)],['amber','edge','steel','nacelle','dark','amber']);
    }else sheared(face,[p(.20,.144,.062),p(-.11,.378,.092),p(-.52,.465,.13),p(-.61,.35,.095),p(-.40,.16,.042)],.073,'amber');
    face([p(-.08,.324,.097),p(-.48,.431,.138),p(-.53,.395,.129),p(-.22,.30,.089)],'seam');
    face([p(.39,.082,.106),p(.47,.055,.086),p(.51,.048,.079),p(.42,.069,.103)],'emitter',true);
    face([p(-.12,.16,.173),p(-.36,.175,.179),p(-.42,.115,.178),p(-.2,.106,.192)],'vent');
   }
   face(r(-.656,.105,.083),'emitter',true);
   face([[-.13,-.072,.19],[-.13,.072,.19],[.15,.049,.142],[.15,-.049,.142]],'glass');
   face([[-.43,-.076,.18],[-.43,.076,.18],[-.15,.067,.20],[-.15,-.067,.20]],'amber');
   if(detail){
    // Recessed heat channels and bright ceramic fins on either side of the core.
    for(const side of [-1,1]){
     const p=(x,y,z)=>[x,y*side,z];
     const collar=(x,w,h,z,y)=>round(x,w,h,z,side*y,TAU,14,TAU/28);
     loft([collar(-.530,.032,.031,.125,.219),collar(-.432,.071,.055,.154,.230),
           collar(-.287,.074,.059,.147,.215),collar(-.141,.058,.047,.127,.184),
           collar(-.032,.028,.024,.112,.146)],['amber','steel','edge']);
     face([p(-.429,.207,.208),p(-.299,.190,.208),p(-.199,.171,.184),
           p(-.288,.161,.197),p(-.417,.178,.198)],'emitter',true);
     const cooling=[p(-.545,.315,.151),p(-.465,.393,.163),p(-.241,.333,.142),
                    p(-.089,.244,.130),p(-.262,.218,.127),p(-.471,.252,.145)];
     sheared(face,cooling,.025,'steel');
     face([p(-.495,.311,.156),p(-.438,.361,.168),p(-.244,.313,.147),
           p(-.135,.248,.136),p(-.253,.237,.136),p(-.446,.273,.152)],'glassDark');
     for(const [x,y,z] of [[-.394,.323,.165],[-.307,.292,.156],[-.223,.264,.145]]){
      const q=(u,v,h)=>p(x+u,y+v,z+h);
      sheared(face,[q(-.021,-.039,.012),q(.025,-.023,.021),q(.024,.034,.019),q(-.031,.020,.008)],.014,'amber');
     }
     const b=(x,y,w,h,z)=>round(x,w,h,z,side*y,TAU,14,TAU/28);
     loft([b(-.631,.209,.053,.048,-.048),b(-.536,.226,.082,.075,-.063),b(-.327,.227,.094,.082,-.074),
           b(-.099,.211,.063,.060,-.080),b(.164,.140,.033,.039,-.050)],['steel']);
     const rim=b(-.652,.209,.051,.045,-.048),throat=b(-.655,.209,.040,.036,-.048),deep=b(-.603,.209,.025,.022,-.048);
     loft([rim,throat,deep],['edge','vent','vent']);face(deep,'emitter',true);
     loft([b(-.585,.248,.034,.030,-.077),b(-.515,.274,.061,.055,-.094),
           b(-.321,.275,.072,.064,-.104),b(-.169,.230,.043,.046,-.097)],['dark']);
     loft([b(-.513,.281,.051,.050,-.098),b(-.46,.312,.061,.057,-.103),
           b(-.344,.312,.065,.061,-.105),b(-.308,.286,.042,.043,-.101)],['amber']);
     face([p(-.462,.355,-.142),p(-.347,.363,-.146),p(-.327,.367,-.111),p(-.451,.370,-.112)],'emitter',true);
     // Split gold breech collars: an open luminous cylinder within each swept shoulder.
     const bells=[b(-.682,.333,.061,.062,.05),b(-.635,.335,.087,.088,.062),
       b(-.53,.332,.087,.085,.072),b(-.376,.302,.05,.055,.076)];
     loft(bells,['amber','steel','edge','dark']);
     const lipO=b(-.686,.333,.055,.056,.05), lipI=b(-.684,.333,.037,.039,.05);
     for(let i=0;i<lipO.length;i++){const j=(i+1)%lipO.length;face([lipO[i],lipO[j],lipI[j],lipI[i]],i%3?'vent':'seam');}
     face(lipI,'emitter',true);
     // Broad radiator bank makes the thermal flagship's upper hull readable in profile.
     const heatFoot=[p(-.466,.113,.189),p(-.516,.220,.186),p(-.498,.263,.174),
       p(-.218,.232,.181),p(-.125,.165,.191),p(-.19,.103,.204)];
     sheared(face,heatFoot,.042,'vent');
     for(let i=0;i<5;i++){
      const x=-.434+i*.052,y=.235-i*.016,a=.209+Math.sin((i+1)*.53)*.021;
      sheared(face,[p(x-.015,y-.104,a),p(x+.011,y-.103,a),p(x+.029,y,a-.020),p(x+.006,y+.019,a-.025)],.027,i%2?'amber':'steel');
      face([p(x-.009,y-.088,a+.002),p(x+.005,y-.087,a+.002),p(x+.019,y-.004,a-.014),p(x+.008,y+.001,a-.016)],'emitter',true);
     }
     sheared(face,[p(-.54,.44,.143),p(-.35,.416,.158),p(-.16,.345,.149),p(-.42,.389,.146)],.024,'edge');
     face([p(.224,.093,.151),p(.37,.073,.125),p(.53,.027,.093),p(.31,.05,.141)],'amber');
    }
    loft([r(-.655,.132,.11),r(-.695,.108,.095),r(-.714,.093,.07)],['dark','edge','steel','amber']);
    face(r(-.716,.069,.054),'emitter',true);
    const core=[[-.332,-.076,.206],[-.225,-.092,.219],[-.109,-.068,.229],[-.069,0,.235],[-.109,.068,.229],[-.225,.092,.219],[-.332,.076,.206],[-.373,0,.207]];
    sheared(face,core,.033,'dark');
    face(core.map(([x,y,z])=>[x,y*.68,z+.007]),'emitter',true);
   }
  }
 });
})();
