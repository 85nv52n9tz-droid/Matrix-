/* Blackglass Comet: an obsidian and violet solid hull based on the event illustration. */
(()=>{'use strict';const parts=window.ViceFleetParts??={};
parts['nightglass-comet']=({face,loft,TAU,detail=false})=>{
 const R=(x,w,b,z)=>[[x,-w*.52,z+b],[x,w*.52,z+b],[x,w,z+b*.36],[x,w*.83,z-b*.51],[x,w*.47,z-b*.92],[x,-w*.47,z-b*.92],[x,-w*.83,z-b*.51],[x,-w,z+b*.36]];
 loft([R(-.64,.09,.056,.008),R(-.49,.155,.104,.013),R(-.19,.201,.147,.024),R(.13,.177,.125,.029),R(.38,.116,.087,.020),R(.60,.052,.048,.003),R(.81,.006,.012,-.014)],['steel','cipher-metal','cipher-gunmetal','dark','dark','dark','cipher-gunmetal','cipher-metal']);
 const cap=(outline,depth,scale,mat,bevel='edge')=>{
  const center=outline[0].map((_,k)=>outline.reduce((n,v)=>n+v[k],0)/outline.length);
  const base=outline.map(([x,y,z])=>[x,y,z-depth]);
  const top=outline.map(([x,y,z])=>[center[0]+(x-center[0])*scale,center[1]+(y-center[1])*scale,z+.009]);
  outline.forEach((p,i)=>{const j=(i+1)%outline.length;face([base[i],base[j],outline[j],p],'cipher-gunmetal');face([p,outline[j],top[j],top[i]],bevel);});
  face(top,mat);face(base.slice().reverse(),'dark');return top;
 };
 const hood=[[.63,0,.072],[.33,-.094,.115],[-.055,-.112,.168],[-.26,-.071,.150],[-.28,0,.147],[-.26,.071,.150],[-.055,.112,.168],[.33,.094,.115]];
 cap(hood,.026,.96,'cipher-gunmetal','seam');
 const panels=[[.59,0,.085],[.33,-.078,.132],[-.035,-.097,.183],[-.216,-.064,.176],[-.247,0,.177],[-.216,.064,.176],[-.035,.097,.183],[.33,.078,.132]];
 const crest=[.038,0,.216];
 panels.forEach((a,i)=>face([a,panels[(i+1)%panels.length],crest],i===0||i===6?'glass':'glassDark'));
 const strip=(a,b,w,material,glow=false)=>{const d=Math.hypot(b[0]-a[0],b[1]-a[1])||1,ox=(a[1]-b[1])*w/d,oy=(b[0]-a[0])*w/d;const point=(p,s)=>[p[0]+s*ox,p[1]+s*oy,p[2]+.003];face([point(a,-1),point(b,-1),point(b,1),point(a,1)],material,glow);};
 for(const side of [-1,1]){
  const v=(x,y,z)=>[x,y*side,z];
  strip(v(.58,0,.085),v(.33,.078,.132),.005,'emitter',true);
  strip(v(.33,.078,.132),v(-.033,.097,.183),.004,'emitter',true);
  strip(v(.77,.012,.007),v(.55,.060,.046),.006,'emitter',true);
  strip(v(.55,.060,.046),v(.31,.119,.085),.005,'cipher-chrome');
  const wings=[v(.35,.155,.08),v(.13,.32,.134),v(-.105,.535,.104),v(-.27,.651,.006),v(-.47,.594,.008),v(-.43,.335,.116),v(-.29,.18,.104)];
  cap(wings,.069,.965,'cipher-metal','cipher-chrome');
  strip(v(-.446,.589,.020),v(-.27,.639,.014),.012,'amber');
  strip(v(-.27,.639,.014),v(-.112,.527,.113),.009,'amber');
  strip(v(-.108,.515,.114),v(.095,.324,.149),.006,'seam');
  strip(v(.27,.193,.109),v(.114,.323,.151),.007,'amber');
  // Sculpted shoulder panels with a darker service channel.
  cap([v(.21,.202,.111),v(.079,.307,.160),v(-.132,.442,.131),v(-.229,.434,.127),v(-.146,.284,.164),v(.075,.17,.127)],.021,.95,'cipher-chrome','cipher-metal');
  cap([v(-.158,.453,.123),v(-.284,.532,.061),v(-.394,.551,.041),v(-.358,.434,.106),v(-.243,.369,.153)],.018,.94,'cipher-metal','cipher-chrome');
  const pod=(x,wy,wz,y=.265,z=.012,num=detail?20:8)=>Array.from({length:num},(_,i)=>v(x,y+wy*Math.cos(i*TAU/num),z+wz*Math.sin(i*TAU/num)));
  const shell=[pod(.197,.058,.053),pod(.063,.118,.107),pod(-.296,.118,.104),pod(-.539,.098,.088),pod(-.588,.084,.070)];
  loft(shell,['cipher-chrome','cipher-metal','cipher-gunmetal','cipher-gunmetal','dark','dark','steel']);
  const join=(a,b,ink,glow=false)=>a.forEach((p,i)=>{const j=(i+1)%a.length;face([p,a[j],b[j],b[i]],ink,glow);});
  const edge=pod(-.609,.080,.066),lip=pod(-.612,.058,.051),ring=pod(-.616,.048,.041),inner=pod(-.605,.037,.033),core=pod(-.602,.025,.023);
  join(shell.at(-1),edge,'cipher-chrome');join(edge,lip,'amber');join(lip,ring,'emitter',true);join(ring,inner,'dark');join(inner,core,'glass');face(core,'emitter',true);
  // Violet collector windows remain visible in the nose-quarter view.
  const intake=(cx,cy,cz,r,ry)=>Array.from({length:detail?16:8},(_,i)=>{const a=i*TAU/(detail?16:8);return v(cx+Math.cos(a)*r,cy,cz+Math.sin(a)*ry);});
  const rim=intake(-.112,.383,.035,.105,.066),well=intake(-.112,.388,.035,.081,.050),glow=intake(-.112,.392,.035,.068,.043),shaft=intake(-.112,.397,.035,.057,.033);
  join(rim,well,'cipher-chrome');join(well,glow,'glassDark');join(glow,shaft,'emitter',true);face(shaft,'cipher-gunmetal');
  // Warm metal channels on the tapered trailing fins.
  const base=[v(-.19,.235,.104),v(-.37,.276,.139),v(-.63,.418,.234),v(-.872,.463,.312),v(-.69,.422,.159),v(-.415,.348,.081)];
  cap(base,.042,.96,'cipher-gunmetal','cipher-chrome');
  strip(v(-.285,.258,.135),v(-.849,.454,.307),.007,'amber');
  strip(v(-.450,.347,.134),v(-.703,.426,.193),.007,'glass');
  strip(v(-.487,.373,.139),v(-.637,.421,.183),.004,'emitter',true);
  if(detail){
   const bay=[v(.064,.183,.138),v(-.031,.21,.154),v(-.268,.224,.147),v(-.416,.202,.110)];
   cap(bay,.015,.95,'vent','cipher-chrome');
   for(let i=0;i<5;i++){
    const x=-.055-i*.055,y=.207+i*.002,z=.159-i*.004;
    face([v(x+.016,y-.013,z),v(x+.012,y+.022,z-.007),v(x-.007,y+.023,z-.007),v(x-.004,y-.012,z)],i%2?'cipher-metal':'cipher-chrome');
   }
   strip(v(.022,.189,.155),v(-.36,.204,.144),.004,'emitter',true);
   for(let i=0;i<4;i++){
    const x=.025-i*.061,y=.346+i*.036,z=.145-i*.013;
    face([v(x,y,z),v(x-.064,y+.035,z-.015),v(x-.08,y+.033,z-.015),v(x-.016,y-.002,z)],'seam');
   }
   for(let i=0;i<3;i++){
    const x=.16-i*.061,y=.132+i*.011,z=.138+i*.008;
    face([v(x,y,z),v(x-.026,y+.017,z-.005),v(x-.037,y+.014,z-.006),v(x-.012,y-.003,z)],i===1?'emitter':'amber',i===1);
   }
  }
 }
};})();
