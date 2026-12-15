/* VIP fleet hulls. Dimensions follow the existing march-flight axes. */
(() => {
  function plate(loft, outline, bottom, top, materials, bevel = .82) {
    loft([
      outline.map(([x,y]) => [x*bevel,y*bevel,bottom]),
      outline.map(([x,y]) => [x,y,(top+bottom)*.5]),
      outline.map(([x,y]) => [x*bevel,y*bevel,top])
    ], materials);
  }
  function oval(n, wx, wy, TAU, phase=0) {
    return Array.from({length:n},(_,i) => {
      const a=phase+i*TAU/n;
      return [wx*Math.cos(a),wy*Math.sin(a)];
    });
  }
  const TAU=2*Math.PI;
  const curve=(x,p)=>Math.sign(x)*Math.abs(x)**p;
  function tube(x,y,z,w,h,n=14,p=.82){
    return Array.from({length:n},(_,i)=>{
      const a=(i+.5)*TAU/n;
      return [x,y+w*curve(Math.cos(a),p),z+h*curve(Math.sin(a),p)];
    });
  }
  const shroud=Array.from({length:14},(_,i)=>i<7?'steel':'dark');
  function hollowEngine(face,loft,x,y,z,w,h){
    const ring=(xx,r)=>tube(xx,y,z,w*r,h*r,14,.9);
    const a=ring(x,1),b=ring(x-.025,1.03),c=ring(x-.031,.76),d=ring(x+.030,.64);
    for(let i=0;i<a.length;i++){
      const j=(i+1)%a.length;
      face([a[i],a[j],b[j],b[i]],'steel');
      face([b[i],b[j],c[j],c[i]],'edge');
      face([c[i],c[j],d[j],d[i]],'vent');
    }
    face(ring(x+.039,.61),'emitter',true);
    face(ring(x+.042,.22),'glassDark');
  }
  function wing(loft,side,stations){
    const n=14, colors=Array.from({length:n},(_,i)=>i<7?'nacelle':'dark');
    const rings=stations.map(([y,x,chord,z,depth])=>Array.from({length:n},(_,i)=>{
      const a=(i+.5)*TAU/n;
      return [x+chord*curve(Math.cos(a),.82),side*y,z+depth*Math.sin(a)];
    }));
    loft(rings,colors);
  }
  function join(face,a,b,material,glow=false){
    for(let i=0;i<a.length;i++){
      const j=(i+1)%a.length;
      face([a[i],a[j],b[j],b[i]],typeof material==='function'?material(i):material,typeof glow==='function'?glow(i):glow);
    }
  }
  function volumeArc(face,loft){
    loft([
      tube(-.59,0,.003,.095,.108),tube(-.48,0,.007,.164,.125),
      tube(-.33,0,.024,.201,.142),tube(.02,0,.048,.195,.136),
      tube(.32,0,.031,.142,.103),tube(.50,0,.012,.105,.078),
      tube(.63,0,.004,.060,.035),tube(.67,0,.003,.027,.022)
    ],shroud);
    loft([tube(-.25,0,.133,.085,.033),tube(-.13,0,.157,.128,.077),tube(.075,0,.159,.121,.078),tube(.28,0,.13,.101,.050),tube(.40,0,.092,.021,.022)],['glass','glass','glassDark']);
    for(const s of [-1,1]){
      const p=(x,y,z)=>[x,s*y,z];
      // Separate sweep volumes have unequal Z and radii to leave a visible notch.
      wing(loft,s,[[.102,.01,.325,.019,.115],[.185,-.072,.271,.016,.132],[.28,-.144,.230,.011,.133],[.39,-.227,.201,.006,.119],[.49,-.285,.169,.029,.093],[.58,-.327,.108,.057,.066],[.64,-.344,.049,.08,.035],[.655,-.353,.019,.088,.016]]);
      wing(loft,s,[[.111,.24,.136,-.033,.066],[.188,.266,.126,-.027,.087],[.26,.258,.108,-.019,.072],[.333,.225,.076,.004,.044],[.363,.198,.039,.020,.022]]);
      loft([tube(-.56,s*.40,.053,.072,.077),tube(-.48,s*.40,.062,.094,.096),tube(-.33,s*.372,.077,.099,.107),tube(-.11,s*.32,.080,.064,.068),tube(.015,s*.285,.075,.031,.037)],shroud);
      hollowEngine(face,loft,-.561,s*.40,.053,.071,.075);
      loft([tube(-.35,s*.49,.125,.030,.037,10),tube(-.23,s*.456,.148,.047,.045,10),tube(-.04,s*.378,.152,.036,.041,10),tube(.15,s*.256,.125,.017,.023,10)],['edge','steel','edge','dark']);
      face([p(-.30,.487,.177),p(-.17,.439,.195),p(.028,.363,.184),p(.04,.347,.180),p(-.17,.421,.194),p(-.31,.472,.176)],'emitter',true);
      for(let i=0;i<4;i++){
        const x=-.34+i*.059,y=.319-i*.022,z=.177-i*.003;
        face([p(x,y,z),p(x+.031,y-.012,z),p(x+.037,y+.043,z+.012),p(x+.010,y+.058,z+.015)],'vent');
      }
      loft([tube(-.42,s*.18,.105,.041,.039,10),tube(-.30,s*.18,.168,.047,.055,10),tube(-.18,s*.17,.178,.040,.058,10),tube(-.06,s*.15,.153,.028,.027,10)],['dark','edge','steel','amber']);
      face([p(-.302,.166,.223),p(-.186,.154,.237),p(-.162,.174,.229),p(-.280,.187,.227)],'emitter',true);
      loft([tube(-.38,s*.529,.105,.054,.052,10),tube(-.29,s*.545,.182,.053,.080,10),
        tube(-.13,s*.469,.194,.052,.073,10),tube(.031,s*.370,.148,.033,.034,10)],['steel','amber','steel','edge','dark']);
      hollowEngine(face,loft,-.381,s*.529,.105,.043,.044);
      for(let i=0;i<4;i++){
        const x=-.36+i*.055,y=.528-i*.021,z=.213+Math.sin((i+1)*.49)*.057;
        loft([tube(x-.012,s*y,z,.032,.012,6),tube(x+.013,s*(y-.014),z-.005,.039,.015,6)],['vent','edge','dark']);
      }
    }
    hollowEngine(face,loft,-.594,0,.008,.086,.093);
    face([[.405,-.028,.103],[.405,.028,.103],[.61,.017,.041],[.61,-.017,.041]],'seam');
  }
  function volumeMint(face,loft){
    const o=(x,y,z)=>[x,y,z],n=20;
    const ring=(w,h,z,dx=0,dy=0)=>oval(n,w,h,TAU,TAU/(2*n)).map(([x,y])=>o(x+dx,y+dy,z));
    const shell=[
      ring(.25,.19,-.225),ring(.357,.275,-.183),ring(.455,.382,-.12),
      ring(.520,.436,-.045),ring(.531,.446,.067),ring(.505,.421,.145),
      ring(.467,.392,.185),ring(.397,.336,.188),ring(.367,.306,.156),ring(.327,.266,.051)
    ];
    for(let k=1;k<shell.length;k++){
      const rim=k===7,lower=k<3,inside=k>7;
      join(face,shell[k-1],shell[k],i=>inside?'vent':lower?'dark':rim?(i%5===1?'amber':'edge'):(i%5===0?'nacelle':'steel'));
    }
    face(shell.at(-1),'dark');
    face(shell[0].slice().reverse(),'vent');
    // A recessed optical disk sits below its raised head, with real exposed sidewalls.
    const platter=[ring(.325,.264,.053),ring(.315,.258,.068),ring(.284,.230,.086),ring(.256,.210,.088),ring(.216,.174,.092)];
    for(let k=1;k<platter.length;k++)join(face,platter[k-1],platter[k],i=>k===2&&i%5===0?'emitter':k%2?'steel':'glassDark',i=>k===2&&i%5===0);
    face(platter.at(-1),'glassDark');
    const spindle=[ring(.129,.107,.09),ring(.134,.113,.145),ring(.095,.080,.184),ring(.095,.080,.343),ring(.121,.100,.375),ring(.118,.093,.423),ring(.087,.077,.46),ring(.048,.041,.488)];
    for(let k=1;k<spindle.length;k++)join(face,spindle[k-1],spindle[k],i=>k===5?(i%4===0?'glassDark':'emitter'):k>5?'glass':k===3?'vent':'edge',i=>k===5&&i%4!==0);
    face(spindle.at(-1),'glass');
    // Proud twin actuator pylons carry the optical head across open air.
    loft([tube(-.43,0,.14,.124,.059,12),tube(-.395,0,.255,.124,.129,12),tube(-.315,0,.391,.109,.093,12),tube(-.225,0,.457,.095,.080,12),tube(-.10,0,.485,.101,.082,12),tube(.025,0,.482,.079,.062,12),tube(.118,0,.465,.048,.046,12)],['steel','edge','dark','steel']);
    const eye=[ring(.085,.070,.439,.09),ring(.112,.088,.465,.09),ring(.107,.082,.503,.09),ring(.083,.064,.533,.09),ring(.043,.036,.548,.09)];
    for(let k=1;k<eye.length;k++)join(face,eye[k-1],eye[k],k===2?'amber':k===3?'edge':'steel');
    face(eye.at(-1),'glass',true);
    face(ring(.047,.039,.431,.09),'emitter',true);
    const bottom=[ring(.26,.203,-.207),ring(.205,.162,-.264),ring(.168,.134,-.286),ring(.142,.111,-.283),ring(.121,.092,-.238)];
    for(let k=1;k<bottom.length;k++)join(face,bottom[k-1],bottom[k],i=>k===1?'steel':k===2?'edge':k===3&&i%2?'emitter':'dark',i=>k===3&&i%2===1);
    face(bottom.at(-1),'glassDark');
    for(const s of [-1,1]){
      wing(loft,s,[[.304,-.04,.21,.041,.081],[.43,-.055,.18,-.026,.082],[.50,-.062,.14,-.101,.064],[.565,-.059,.119,-.09,.071]]);
      loft([tube(-.472,s*.478,-.061,.077,.091),tube(-.353,s*.514,-.041,.116,.115),tube(-.14,s*.524,-.035,.128,.126),tube(.11,s*.519,-.033,.125,.119),tube(.311,s*.455,-.019,.072,.086),tube(.400,s*.376,-.004,.041,.046)],shroud);
      hollowEngine(face,loft,-.473,s*.478,-.061,.073,.079);
      loft([tube(-.37,s*.504,.062,.056,.045,10),tube(-.282,s*.524,.116,.074,.050,10),tube(-.11,s*.531,.146,.072,.061,10),tube(.045,s*.516,.126,.070,.053,10),tube(.20,s*.476,.08,.039,.044,10)],['edge','amber','steel','dark']);
      for(let j=0;j<5;j++){
        const x=-.31+j*.099, y=s*(.575+.025*Math.sin(j*.8)), z=.09+.025*Math.sin(j*.8);
        loft([tube(x-.010,y,z,.018,.027,6),tube(x+.013,y+s*.012,z+.006,.021,.036,6)],['nacelle','vent','steel','edge']);
      }
      face([[.26,s*.44,.061],[.33,s*.418,.038],[.351,s*.39,.058],[.281,s*.404,.083]],'emitter',true);
    }
  }
  function volumeViolet(face,loft){
    loft([tube(-.65,0,-.013,.138,.088),tube(-.52,0,.008,.196,.103),tube(-.22,0,.046,.20,.142),tube(.26,0,.032,.169,.136),tube(.50,0,.018,.111,.085),tube(.67,0,-.002,.03,.030)],shroud);
    for(const [x,w,h] of [[-.38,.427,.162],[.02,.510,.192],[.34,.372,.161]]){
      const pod=(y,chord,z,depth)=>Array.from({length:14},(_,i)=>{
        const a=(i+.5)*TAU/14;
        return [x+chord*curve(Math.cos(a),.57),y,z+depth*curve(Math.sin(a),.70)];
      });
      loft([pod(-w,.054,.039,.056),pod(-w*.9,.119,.052,.094),pod(-w*.58,.143,h-.072,.111),pod(0,.140,h-.056,.120),pod(w*.58,.143,h-.072,.111),pod(w*.9,.119,.052,.094),pod(w,.054,.039,.056)],shroud);
      const size=w*.47;
      const capsule=(y,r,z)=>[x+r*Math.cos(y),size*Math.sin(y),z];
      loft([.0,1,2,3].map(k=>Array.from({length:12},(_,i)=>capsule(i*TAU/12,[.091,.102,.088,.061][k],h+[.044,.060,.090,.099][k]))),['glassDark','edge','glass']);
      face(Array.from({length:12},(_,i)=>[x+.058*Math.cos(i*TAU/12),size*.94*Math.sin(i*TAU/12),h+.100]),'glassDark');
      for(const s of [-1,1]){
        loft([tube(x-.128,s*w*.69,h-.013,.050,.044,10),tube(x-.04,s*w*.69,h+.019,.060,.049,10),tube(x+.092,s*w*.65,h+.014,.047,.034,10)],['nacelle','steel','edge','dark']);
        loft([tube(x-.105,s*w*.72,h+.044,.025,.034,10),tube(x-.04,s*w*.72,h+.102,.029,.049,10),tube(x+.054,s*w*.65,h+.097,.032,.046,10),tube(x+.101,s*w*.62,h+.05,.020,.027,10)],['amber','nacelle','steel','edge']);
        face([[x-.037,s*w*.69,h+.150],[x+.050,s*w*.61,h+.143],[x+.053,s*w*.654,h+.143],[x-.037,s*w*.734,h+.151]],'emitter',true);
        face([[x-.132,s*w*.75,h-.021],[x-.132,s*w*.62,h-.021],[x-.132,s*w*.62,h+.016],[x-.132,s*w*.75,h+.016]],'emitter',true);
        face([[x-.08,s*w*.746,h+.058],[x+.041,s*w*.704,h+.060],[x+.051,s*w*.672,h+.062],[x-.063,s*w*.671,h+.066]],'seam');
        for(let j=0;j<3;j++){
          const y=s*(.085+j*w*.105);
          face([[x-.054,y-.013,h+.104],[x+.027,y-.013,h+.104],[x+.027,y+.013,h+.104],[x-.054,y+.013,h+.104]],j%2?'seam':'emitter',j%2===0);
        }
      }
    }
    hollowEngine(face,loft,-.65,0,-.013,.13,.083);
  }
  Object.assign(window.ViceFleetParts??={},{
    mint({face,loft,armorRing,TAU,detail=false}) {
      if(detail)return volumeMint(face,loft);
      const outline=oval(12,.61,.56,TAU);
      plate(loft,outline,-.105,.115,['dark','steel','edge','nacelle']);
      plate(loft,oval(8,.31,.31,TAU,TAU/16),.11,.255,['steel','seam','glassDark','edge']);
      face(oval(8,.178,.178,TAU).map(([x,y])=>[x,y,.257]),'glass',true);
      for(let i=0;i<4;i++){
        const a=TAU*(i+.5)/4,c=Math.cos(a),s=Math.sin(a);
        face([[.39,-.038],[.498,-.038],[.52,.038],[.39,.038]].map(([r,t])=>[r*c-t*s,r*s+t*c,.111]),'emitter',true);
      }
      loft([armorRing(-.62,.14,.045,-.017),armorRing(-.43,.18,.061,-.017)],['dark','vent','steel','edge']);
      if(detail){
        const r=(a,radius,z)=>[radius*Math.cos(a)*1.09,radius*Math.sin(a),z];
        for(let i=0;i<16;i++){
          const a=i*TAU/16,b=a+TAU*.054;
          face([r(a,.450,.112),r(b,.450,.112),r(b,.496,.071),r(a,.496,.071)],i%4===2?'emitter':'steel',i%4===2);
          face([r(a,.411,.116),r(a+.11,.411,.116),r(a+.11,.438,.116),r(a,.438,.116)],'vent');
        }
        plate(loft,oval(12,.174,.174,TAU),.254,.29,['glassDark','glass','seam','glass'],.82);
        face(oval(12,.142,.142,TAU).map(([x,y])=>[x,y,.291]),'glass');
      }
    },
    arc({face,loft,armorRing,detail=false}) {
      if(detail)return volumeArc(face,loft);
      loft([armorRing(-.55,.13,.087),armorRing(-.35,.228,.11),armorRing(.26,.19,.14,.036),armorRing(.67,.063,.035,.004)],['steel','nacelle','dark','edge']);
      for(const s of [-1,1]){
        const swept=[[-.55,s*.13],[-.47,s*.48],[-.19,s*.62],[.02,s*.54],[.21,s*.27],[.40,s*.16]];
        plate(loft,swept,-.105,.098,['nacelle','dark','steel','edge'],.91);
        face([[-.47,s*.40,.091],[-.22,s*.51,.091],[.08,s*.37,.089],[.025,s*.32,.098]],'emitter',true);
        face([[-.50,s*.24,-.036],[-.50,s*.39,-.034],[-.50,s*.35,.035],[-.50,s*.25,.04]],'vent');
      }
      face([[.09,-.13,.152],[.09,.13,.152],[.43,.068,.108],[.49,0,.093],[.43,-.068,.108]],'glass',true);
      if(detail)for(const s of [-1,1]){
        const p=(x,y,z)=>[x,s*y,z];
        loft([armorRing(-.54,.056,.042,.09),armorRing(-.38,.088,.066,.123),armorRing(-.10,.074,.053,.131),armorRing(.15,.030,.03,.085)].map(r=>r.map(([x,y,z])=>p(x,y+.37,z))),['steel','edge','nacelle','dark']);
        face([p(-.545,.337,.066),p(-.545,.399,.066),p(-.545,.398,.115),p(-.545,.338,.115)],'emitter',true);
        for(let i=0;i<4;i++){
          const x=-.36+i*.075;
          face([p(x,.391,.186-i*.006),p(x+.035,.390,.182-i*.006),p(x+.029,.425,.160-i*.007),p(x-.006,.427,.164-i*.007)],'vent');
        }
        face([p(-.23,.477,.112),p(-.37,.544,.099),p(-.50,.478,.104),p(-.37,.466,.112)],'seam');
      }
    },
    violet({face,loft,armorRing,detail=false}) {
      if(detail)return volumeViolet(face,loft);
      loft([armorRing(-.63,.155,.064),armorRing(-.47,.20,.097),armorRing(.44,.19,.101),armorRing(.67,.041,.03)],['dark','steel','nacelle','edge']);
      for (const [x,w,h] of [[-.38,.43,.18],[.02,.51,.22],[.34,.37,.175]]) {
        const o=[[x-.14,-w*.75],[x-.08,-w],[x+.065,-w],[x+.135,-w*.66],[x+.135,w*.66],[x+.065,w],[x-.08,w],[x-.14,w*.75]];
        loft([o.map(([px,y])=>[px,y,-.075]),o.map(([px,y])=>[px,y*.82,h])],['nacelle','edge','dark','steel']);
        face([[x-.065,-w*.48,h+.003],[x+.055,-w*.48,h+.003],[x+.064,w*.48,h+.003],[x-.065,w*.48,h+.003]],'glassDark');
        for(const s of [-1,1])face([[x-.066,s*w*.50,h+.006],[x+.065,s*w*.50,h+.006],[x+.058,s*w*.65,h+.006],[x-.068,s*w*.65,h+.006]],'emitter',true);
        if(detail){
          const lid=[[x-.066,-w*.44],[x+.040,-w*.44],[x+.068,-w*.28],[x+.068,w*.28],[x+.040,w*.44],[x-.066,w*.44],[x-.079,w*.28],[x-.079,-w*.28]];
          plate(loft,lid,h+.007,h+.044,['steel','edge','glassDark','nacelle'],1);
          face(lid.map(([px,y])=>[x+(px-x)*.89,y*.88,h+.045]),'glassDark');
          for(let q=-1;q<=1;q++){
            const y=q*w*.24;
            face([[x-.033,y-.016,h+.046],[x+.038,y-.016,h+.046],[x+.038,y+.016,h+.046],[x-.033,y+.016,h+.046]],q===0?'glass':'vent',q===0);
          }
          for(const s of [-1,1])for(let i=0;i<3;i++){
            const y=s*w*(.45+i*.07);
            face([[x-.12,y,h+.009],[x-.088,y,h+.009],[x-.086,y+s*.019,h+.009],[x-.122,y+s*.019,h+.009]],'seam');
          }
        }
      }
    },
    crown({face,loft,armorRing,detail=false}) {
      const wafer=[[-.65,-.40],[-.43,-.57],[.30,-.52],[.62,-.33],[.67,.0],[.62,.33],[.30,.52],[-.43,.57],[-.65,.40]];
      const fillet=(outline,z0,z1,layers,roll=.38,ink='amber')=>{
        const blend=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
        const rim=outline.flatMap((p,i)=>{
          const a=blend(p,outline.at(i-1),roll),b=blend(p,outline[(i+1)%outline.length],roll);
          return Array.from({length:4},(_,j)=>blend(blend(a,p,j/3),blend(p,b,j/3),j/3));
        });
        const span=z1-z0;
        loft(layers.map(([s,z])=>rim.map(([x,y])=>[x*s,y*s,z0+span*z])),[ink]);
      };
      const roll=[[.84,0],[.94,.09],[.987,.24],[1,.43],[.993,.66],[.97,.82],[.914,.95],[.84,1]];
      if(detail){
        fillet(wafer,-.139,.081,roll,.46);
        const bridge=[[-.526,-.17],[-.34,-.257],[.20,-.225],[.416,-.149],[.559,0],[.416,.149],[.20,.225],[-.34,.257],[-.526,.17]];
        fillet(bridge,.021,.222,[[.97,0],[1,.21],[.985,.43],[.936,.62],[.839,.80],[.698,.94],[.56,1]],.42,'steel');
        const canopy=[[-.264,-.082],[-.123,-.104],[.114,-.082],[.285,0],[.114,.082],[-.123,.104],[-.264,.082],[-.315,0]];
        fillet(canopy,.184,.251,[[1,0],[.97,.48],[.82,.81],[.59,1]],.42,'glassDark');
        face([[-.227,-.049,.252],[-.103,-.056,.252],[.147,-.041,.245],
              [.197,0,.241],[.147,.041,.245],[-.103,.056,.252],[-.227,.049,.252]],'glass',true);
      }else{
        plate(loft,wafer,-.12,.045,['edge','dark','steel','nacelle'],.96);
        loft([armorRing(-.46,.225,.025,.069),armorRing(-.25,.26,.1,.111),armorRing(.32,.18,.07,.115),armorRing(.53,.065,.022,.064)],['steel','edge','nacelle','dark']);
      }
      for(const s of [-1,1]){
        loft([armorRing(-.49,.036,.03,.071).map(([x,y,z])=>[x,y+s*.33,z]),armorRing(-.34,.078,.048,.161).map(([x,y,z])=>[x,y+s*.37,z]),armorRing(-.18,.035,.038,.25).map(([x,y,z])=>[x,y+s*.41,z])],['steel','edge','dark','amber']);
        face([[-.43,s*.28,.051],[-.43,s*.36,.051],[.40,s*.29,.048],[.47,s*.22,.047]],'emitter',true);
      }
      face([[-.21,-.12,.214],[-.21,.12,.214],[.24,.086,.19],[.39,0,.157],[.24,-.086,.19]],'glass',true);
      if(detail){
        const die=[[-.38,-.24],[-.24,-.30],[.20,-.30],[.34,-.22],[.39,0],[.34,.22],[.20,.30],[-.24,.30],[-.38,.24]];
        fillet(die,.047,.116,[[.89,0],[.98,.28],[1,.55],[.97,.79],[.88,1]],.36,'steel');
        for(const side of [-1,1]){
          const p=(x,y,z)=>[x,y*side,z];
          // Cargo-side dock: a rounded pod has a gasket, protected floor and stanchions.
          const rails=(x,y,z,w,h)=>tube(x,side*y,z,w,h,16,1);
          loft([rails(-.53,.33,.043,.037,.051),rails(-.446,.365,.054,.105,.061),
                rails(-.28,.37,.065,.121,.067),rails(.12,.349,.064,.105,.066),
                rails(.37,.282,.057,.070,.053),rails(.466,.233,.041,.021,.029)],['steel']);
          const tray=[p(-.432,.354,.124),p(-.284,.410,.136),p(.107,.382,.132),
                      p(.271,.308,.113),p(.11,.289,.117),p(-.29,.308,.123)];
          face(tray,'glassDark');
          face([p(-.376,.357,.127),p(-.255,.385,.137),p(.064,.367,.138),p(.191,.323,.125),
                p(.066,.324,.132),p(-.253,.341,.128)],'glass',true);
          for(const x of [-.262,.09]){
            loft([rails(x-.031,.346,.117,.067,.021),rails(x,.346,.125,.073,.029),
                  rails(x+.029,.346,.118,.066,.021)],['amber']);
          }
          // Deep stern exhaust bell and belly runner are visible as the ship rolls.
          loft([rails(-.647,.255,-.062,.057,.057),rails(-.552,.264,-.065,.087,.064),
                rails(-.408,.256,-.092,.087,.073),rails(-.165,.229,-.105,.072,.064),
                rails(.146,.208,-.093,.069,.057),rails(.389,.173,-.066,.025,.023)],['dark']);
          hollowEngine(face,loft,-.653,side*.255,-.066,.058,.052);
          loft([armorRing(-.52,.038,.026,.076),armorRing(-.37,.043,.039,.174),armorRing(-.18,.023,.031,.28)].map(r=>r.map(([x,y,z])=>[x,y+side*.419,z])),['edge','amber','steel','glassDark']);
          face([p(-.369,.426,.207),p(-.195,.426,.274),p(-.203,.446,.266),p(-.369,.452,.200)],'emitter',true);
          face([p(.402,.116,.091),p(.523,.224,.070),p(.615,.167,.074),p(.503,.083,.105)],'steel');
        }
        face([[.393,0,.161],[.415,-.075,.117],[.529,-.048,.111],[.595,0,.088],[.529,.048,.111],[.415,.075,.117]],'amber');
        face([[.475,-.022,.120],[.545,-.018,.109],[.566,0,.102],[.545,.018,.109],[.475,.022,.120]],'emitter',true);
      }
    }
  });
})();
