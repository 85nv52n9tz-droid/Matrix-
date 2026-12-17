/* Obsidian and Helix use one campus. Native facility actions own all state. */
(function(root){
'use strict';
const lots=Object.freeze([
 ['core','Kernel Tower',50,14,'#e3b4ff','prestige/hq.webp'],
 ['synapse','Synapse Forge',26,32,'#ff9ab7','prestige/synapse.webp'],
 ['aegis','Aegis Armory',74,32,'#ffc17d','prestige/aegis.webp'],
 ['loom','Matter Loom',25,48,'#a5f3de','prestige/loom.webp'],
 ['dynamo','Quantum Dynamo',75,48,'#dfef83','prestige/dynamo.webp'],
 ['salvage','ASIC Miner Rack',18,65,'#a6dfa4','cyberverse-ui/facility-salvage.webp'],
 ['server','NVMe SSD Array',50,65,'#b6acff','cyberverse-ui/facility-server.webp'],
 ['cells','Power Supply',82,65,'#80e0ff','cyberverse-ui/facility-cells.webp'],
 ['lab','Compiler Lab',18,85,'#f0b5ff','cyberverse-ui/facility-lab.webp'],
 ['bunks','LAN Switch',50,85,'#dead9b','cyberverse-ui/facility-bunks.webp'],
 ['yard','Payload Sandbox',82,85,'#5ff1b7','cyberverse-ui/facility-yard.webp']
]);
const breakwater=Object.freeze([
 ['core','Kernel Tower',50,16,'#ffda96','cyberverse-ui/breakwater-buildings/core.webp'],
 ['salvage','ASIC Miner Rack',25,36,'#a6dfa4','cyberverse-ui/breakwater-buildings/salvage.webp'],
 ['server','NVMe SSD Array',76,36,'#b6acff','cyberverse-ui/breakwater-buildings/server.webp'],
 ['cells','Power Supply',25,56,'#80e0ff','cyberverse-ui/breakwater-buildings/cells.webp'],
 ['lab','Compiler Lab',76,56,'#f0b5ff','cyberverse-ui/breakwater-buildings/lab.webp'],
 ['bunks','LAN Switch',25,76,'#8affc8','cyberverse-ui/breakwater-buildings/bunks.webp'],
 ['yard','Payload Sandbox',77,76,'#ffc68b','cyberverse-ui/breakwater-buildings/yard.webp']
]);
const breakwaterBuilding=id=>breakwater.find(lot=>lot[0]===id);
// One native SVG coordinate system per building keeps the effects on the artwork at any viewport size.
const artDimensions={salvage:[364,265],cells:[355,328],core:[354,428],lab:[353,337],bunks:[270,410],server:[347,333],yard:[361,318]};
// Lots are registered to the flat terraces in the full-frame 2:3 painting.
const obsidianLots=Object.freeze({
 core:[46.8,16.4],synapse:[29,34.2],aegis:[71,34.2],loom:[29,50.1],dynamo:[71,50.1],
 salvage:[21,65.3],server:[50,65.3],cells:[77,65.3],lab:[23,80.1],bunks:[50,80.1],yard:[75,80.1]
});
const obsidianNewArt=Object.freeze({
 core:['prestige/obsidian-facilities/kernel-violet-keep.webp','#edbcff'],
 synapse:['prestige/obsidian-facilities/synapse.webp','#ffa07a'],
 aegis:['prestige/obsidian-facilities/aegis.webp','#ffcb83'],
 loom:['prestige/obsidian-facilities/loom.webp','#91e7ce'],
 dynamo:['prestige/obsidian-facilities/dynamo.webp','#97dfff']
});
const obsidianBuildingArt=id=>obsidianNewArt[id]||null;
function powerSupplySmoke(){
 const paint='<defs><radialGradient id="oc-exhaust-soft"><stop stop-color="#d9e3df" stop-opacity=".70"/><stop offset=".42" stop-color="#b6c6c2" stop-opacity=".56"/><stop offset=".76" stop-color="#8faaa7" stop-opacity=".23"/><stop offset="1" stop-color="#829e9d" stop-opacity="0"/></radialGradient><radialGradient id="oc-exhaust-core"><stop stop-color="#eef0e4" stop-opacity=".62"/><stop offset=".47" stop-color="#d4dbd1" stop-opacity=".29"/><stop offset="1" stop-color="#8ea5a1" stop-opacity="0"/></radialGradient></defs>';
 const stacks=[[176,20,5.8,-.38,1],[259,27,6.5,-1.8,.87]];
 return paint+stacks.map(([x,y,seconds,phase,size],stack)=>'<g class="oc-smokestack" data-stack="'+stack+'" transform="translate('+x+' '+y+')">'+Array.from({length:6},(_,i)=>{
  const pace=(seconds+i%3*.42).toFixed(2),delay=(phase-i*1.02).toFixed(2),drift=(21+stack*6+i%3*8)+'px',rise=-(72+i%4*8+stack*5)+'px';
  return '<g class="oc-smoke-puff" style="--smoke-life:'+pace+'s;--smoke-delay:'+delay+'s;--smoke-drift:'+drift+';--smoke-rise:'+rise+'"><g transform="scale('+size+')"><ellipse cx="-3" cy="-2" rx="15" ry="10" fill="url(#oc-exhaust-soft)"/><ellipse cx="5" cy="-8" rx="15" ry="12" fill="url(#oc-exhaust-soft)"/><ellipse cx="-5" cy="-10" rx="11" ry="12" fill="url(#oc-exhaust-soft)"/><ellipse cx="11" cy="-5" rx="11" ry="8" fill="url(#oc-exhaust-soft)"/><ellipse cx="-3" cy="-6" rx="11" ry="8" fill="url(#oc-exhaust-core)"/><ellipse cx="6" cy="-12" rx="9" ry="7" fill="url(#oc-exhaust-core)"/></g></g>';
 }).join('')+'</g>').join('');
}
function facilityFx(id){
 const rotor=(x,y,rx,ry,color,i)=>{
  const key='oc-fan-'+id+'-'+i;
  const gradient='<defs><radialGradient id="'+key+'-well" cx="46%" cy="38%" r="76%"><stop stop-color="#526266"/><stop offset=".62" stop-color="#1e2b2f"/><stop offset="1" stop-color="#080f14"/></radialGradient><linearGradient id="'+key+'-blade" x1="0%" x2="100%" y1="100%" y2="0%"><stop stop-color="#283233"/><stop offset=".54" stop-color="'+color+'"/><stop offset=".76" stop-color="#cadbd2"/><stop offset="1" stop-color="#54655c"/></linearGradient><radialGradient id="'+key+'-hub" cx="33%" cy="26%" r="78%"><stop stop-color="#f5f6df"/><stop offset=".41" stop-color="#8f9b91"/><stop offset=".74" stop-color="#465156"/><stop offset="1" stop-color="#172124"/></radialGradient></defs>';
  const frame='<circle r=".99" fill="#1a2227" opacity=".85"/><circle r=".91" fill="url(#'+key+'-well)" stroke="#0b151a" stroke-width=".07"/><path d="M-.86-.31A.91.91 0 0 1 .83-.40" fill="none" stroke="#c4d3cc" stroke-width=".075" opacity=".72"/><path d="M-.82.41A.91.91 0 0 0 .77.49" fill="none" stroke="#040b11" stroke-width=".11" opacity=".88"/>';
  const grille=[-60,30,120,210].map(a=>'<g transform="rotate('+a+')"><path d="M0-.95v.12" stroke="#d2d8c5" stroke-width=".035" opacity=".65"/><circle cy="-.96" r=".042" fill="#101a1d" stroke="#8a9389" stroke-width=".02"/></g>').join('');
  const blades=[0,60,120,180,240,300].map(a=>'<g transform="rotate('+a+')"><path d="M-.03-.15Q.12-.67 .57-.73L.73-.58Q.60-.46 .55-.34Q.33-.37 .17-.05L.05.05Z" fill="url(#'+key+'-blade)" stroke="#121d21" stroke-width=".033"/><path d="M.14-.21Q.26-.50 .56-.62" fill="none" stroke="#e9f4df" stroke-width=".032" opacity=".62"/><path d="M.37-.40q.15-.07 .22-.17" fill="none" stroke="'+color+'" stroke-width=".038" opacity=".8"/></g>').join('');
  const bolt='<circle r=".226" fill="#18252a" stroke="#a8b8ae" stroke-width=".044"/><path d="M-.14-.07-.02-.16 .13-.10 .17.03 .09.14-.06.15-.16.05Z" fill="url(#'+key+'-hub)" stroke="#152124" stroke-width=".025"/><circle r=".048" fill="'+color+'" stroke="#233234" stroke-width=".02"/>';
  return '<g transform="translate('+x+' '+y+') scale('+rx+' '+ry+')"><g class="oc-rotor" data-detailed-fan="'+key+'" style="--spin:'+(2.12+i*.29)+'s;--delay:'+(-.4*i)+'s">'+gradient+frame+'<g class="oc-spin">'+blades+bolt+'</g>'+grille+'</g></g>';
 };
 const beam=(x,y,w,h,color)=>'<rect class="oc-window-pulse" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+Math.min(w/2,5)+'" fill="'+color+'"/>';
 if(id==='salvage'){
  const fans=[105,185,267].map((x,i)=>rotor(x,58,32,16,'#b7ec63',i)).join('');
  const panels=[[106,15],[141,31],[197,32],[254,12]].map(([x,w],column)=>'<g class="oc-miner-bank" data-miner-bank="'+(column+1)+'">'+Array.from({length:6},(_,row)=>{
   const color=row%3===0?'#d4ff8c':'#a7f044',delay=(-2.65+row*.17+column*.28).toFixed(2);
   return '<g class="oc-miner-row" style="--delay:'+delay+'s" transform="translate('+x+' '+(147+row*8)+')"><rect width="'+w+'" height="4" rx=".8" fill="#74b81f" fill-opacity=".55"/>'+Array.from({length:w>=25?5:3},(_,j)=>'<rect x="'+(1+j*(w-1)/(w>=25?5:3)).toFixed(1)+'" y="1" width="'+(w>=25?3:2)+'" height="2" rx=".4" fill="'+(j%3===0?'#e2ffad':color)+'"/>').join('')+'</g>';
  }).join('')+'</g>').join('');
  const pipe='M310 128Q320 129 322 140L322 181Q322 190 318 196L313 198';
  const coolant='<g class="oc-coolant" fill="none" stroke-linecap="round"><path d="'+pipe+'" stroke="#18391f" stroke-width="6" opacity=".43"/><path d="'+pipe+'" stroke="#80e547" stroke-width="3.4" opacity=".49"/><path class="oc-coolant-flow" d="'+pipe+'" stroke="#c2ff6a" stroke-width="2.9" stroke-dasharray="10 16"/><path class="oc-coolant-bubbles" d="'+pipe+'" stroke="#ebffc8" stroke-width="1.3" stroke-dasharray="1 11 2 20"/></g>';
  return fans+panels+coolant;
 }
 if(id==='cells')return rotor(97,155,20,21,'#70ebff',0)+rotor(210,159,22,20,'#95efff',2)+powerSupplySmoke();
 if(id==='bunks'){
  const aerial=beam(90,41,4,51,'#a5ff4a')+beam(142,41,4,49,'#a5ff4a')+'<g class="oc-lan-beacon" stroke="#bcff71" fill="none" stroke-width="2"><path d="M95 58q21-19 43 0m-49-8q27-25 56 0m-63-9q35-31 70 0"/></g>';
  const panels=[[23,288,26,3],[108,218,51,5],[222,283,22,3]].map(([x,y,w,count],column)=>Array.from({length:count},(_,row)=>{
   const f=column===1?1:0.65;
   return '<g class="oc-lan-window" style="--delay:'+(-1.75+row*.23+column*.35)+'s" transform="translate('+x+' '+(y+row*18*f)+') scale(1 '+f+')"><rect width="'+w+'" height="11" rx="1.4" fill="#508914" opacity=".69"/>'+Array.from({length:column===1?6:3},(_,i)=>'<rect x="'+(3+i*(w-4)/(column===1?6:3)).toFixed(1)+'" y="'+(i%2+2)+'" width="3.1" height="'+(4+i%3)+'" rx=".55" fill="'+(i%3===0?'#ecffbe':'#a0ec63')+'"/>').join('')+'<path d="M2 10h'+(w-4)+'" stroke="#dcff9d" opacity=".45"/></g>';
  }).join('')).join('');
  return aerial+panels;
 }
 if(id==='yard')return '<g transform="translate(184 151)"><g class="oc-sandbox-core"><path d="M0-31 27-15v30L0 31-27 15v-30Z M-27-15 0 0 27-15M0 0v31M-27 15 0-2 27 15" stroke="#fff0bd" stroke-width="3" fill="#ffb940" fill-opacity=".37"/></g><ellipse class="oc-sandbox-ring" cy="30" rx="42" ry="10" fill="none" stroke="#ffd17b" stroke-width="3"/></g>';
 if(id==='lab'){
  const panes=[[17,208,30,0],[19,235,31,1],[92,224,37,0],[92,252,35,1],[238,189,34,-1],[280,176,28,-2],[231,225,41,-1],[280,213,33,-2],[198,275,40,0],[243,263,35,-1],[285,251,26,-2],[196,292,45,0],[245,284,34,-1],[285,272,27,-2]];
  const windows=panes.map(([x,y,w,slope],i)=>{
   const depth=slope*6+(x<30?4:0),count=w>32?5:4,delay=(-3.8+i*.28).toFixed(2);
   return '<g class="oc-lab-window" style="--delay:'+delay+'s" transform="translate('+x+' '+y+')"><path d="M0 1L'+w+' '+depth+'v10L0 12Z" fill="#894ac5" fill-opacity=".68"/>'+Array.from({length:count},(_,j)=>'<rect x="'+(3+j*(w-4)/count).toFixed(1)+'" y="'+(3+j*depth/count).toFixed(1)+'" width="'+(j%3===0?4:3)+'" height="'+(j%2===0?6:4)+'" rx=".65" fill="'+(j%3===0?'#ffe1ff':'#d791ff')+'"/>').join('')+'</g>';
  }).join('');
  const dome='<g class="oc-lab-light"><ellipse cx="201" cy="121" rx="40" ry="22" fill="#f2caff" opacity=".45"/><ellipse cx="200" cy="116" rx="42" ry="17" stroke="#f4ceff" stroke-width="3" fill="none"/><path d="M192 137v-40h14v40" fill="#e5aafa"/></g><path class="oc-lab-scan" d="M156 128q40 21 83 0" fill="none" stroke="#f0bbff" stroke-width="5"/>';
  return dome+windows;
 }
 if(id==='server')return [113,134,155,177,198,220,243].map((y,i)=>'<g class="oc-ssd-bank" style="--delay:'+(-1.75+i*.22)+'s" transform="translate(144 '+y+')"><rect width="59" height="13" rx="2" fill="#7130a3" opacity=".78"/>'+[0,1,2,3,4,5,6,7].map(j=>'<rect x="'+(4+j*6.6)+'" y="'+(2+j%2)+'" width="'+(j%3?3.8:2.3)+'" height="'+(4+(j%3)*1.7)+'" rx=".6" fill="'+(j%3===0?'#ffdcff':'#cf7bff')+'"/>').join('')+'<path d="M4 11h50" stroke="#b746e7" stroke-width="1.25"/></g>').join('');
 const windows=[160,181,202,224,247,269,291,314].map((y,i)=>'<g class="oc-tower-bank" style="--delay:'+(-2.1+i*.22)+'s" transform="translate(153 '+y+')"><rect width="48" height="15" rx="2" fill="#522d08" fill-opacity=".4"/>'+[0,1,2,3,4,5,6].map(j=>'<rect x="'+(3+j*6)+'" y="'+(j%2+2)+'" width="3.5" height="'+(j%3*2+4)+'" rx=".7" fill="'+(j%3===0?'#fff1b7':'#ffa840')+'"/>').join('')+'<path d="M2 13h44" stroke="#ffbd57" stroke-width="2"/></g>').join('');
 const blueSides=[[[118,191],[113,217],[109,243],[106,268],[103,291]],[[230,191],[235,217],[239,243],[242,268],[245,291]]].flatMap((bank,side)=>bank.map(([x,y],i)=>'<g class="oc-tower-blue" style="--delay:'+(-1.7+i*.2+side*.32)+'s" transform="translate('+x+' '+y+') rotate('+(side?-12:12)+')"><rect x="-6" y="-2" width="12" height="9" rx="2" fill="#167eb3"/><path d="M-4 0h2v4h-2m4-5h2v4H0m4-4h2v3H4" fill="#9af4ff"/></g>')).join('');
 const diamond='<g class="oc-diamond-core"><path d="m177 105 16 11v10l-16 15-16-15v-10Z" fill="#14466b" stroke="#8ceaff" stroke-width="1.8"/><path d="m177 110 10 12-10 14-10-14Z" fill="#55dcff"/><path d="m177 110 10 12h-10Zm0 12v14l-10-14Z" fill="#d0fbff"/><path d="M177 110v26m-10-14h20m-26-6 6 6-6 4m32-10-6 6 6 4" stroke="#c5f9ff" stroke-opacity=".67" fill="none" stroke-width=".9"/><circle class="oc-diamond-glint" cx="176" cy="116" r="2" fill="#fff"/></g>';
 return windows+blueSides+diamond+'<g class="oc-antenna-radar" transform="translate(177 65)" stroke="#8cfaff" fill="none"><ellipse class="oc-radar-ring" rx="29" ry="7" stroke-width="2.5"/><ellipse class="oc-radar-ring oc-radar-second" rx="39" ry="10" stroke-width="2"/><circle r="3" fill="#e5ffff"/></g><path class="oc-tower-beacon" d="M177 13v54m-5-19h10" fill="none" stroke="#9af0ff" stroke-width="3.5" stroke-linecap="round"/>';

}
// Same coordinate space and alpha as the sprite, so grounding scales with the building.
const groundProfiles=Object.freeze({core:[.972,.40],synapse:[.895,.36],aegis:[.925,.39],loom:[.925,.42],dynamo:[.945,.34],
 salvage:[.947,.38],server:[.946,.38],cells:[.949,.38],lab:[.952,.37],bunks:[.957,.36],yard:[.947,.39]});
function harbourGround(id,art,w,h){
 const [floor,wide]=groundProfiles[id],y=h*floor,x=w*.5,key='oc-ground-'+id;
 // Upper-right dock lights: the cast stays on the asphalt, back and to the left.
 // Pivot at the true floor so the cast never detaches from the sprite's feet.
 const matrix=[.93,.025,.66,.085,x*.07-y*.66,y*.915-x*.025].map(v=>Number(v.toFixed(2))).join(' ');
 const img='<image href="assets/'+art+'" width="'+w+'" height="'+h+'"/>';
 return '<g class="oc-structure-ground" aria-hidden="true"><defs><filter id="'+key+'" x="-40%" y="-40%" width="180%" height="180%" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0 0 0 0 .012 0 0 0 0 .029 0 0 0 0 .041 0 0 0 1 0"/><feGaussianBlur stdDeviation="'+(w*.010).toFixed(2)+'"/></filter><radialGradient id="'+key+'-contact"><stop stop-color="#040914" stop-opacity=".78"/><stop offset=".68" stop-color="#070a0d" stop-opacity=".43"/><stop offset="1" stop-color="#070a0d" stop-opacity="0"/></radialGradient></defs>'+
  '<g class="oc-structure-cast" transform="matrix('+matrix+')" filter="url(#'+key+')">'+img+'</g><ellipse cx="'+x+'" cy="'+(y-w*.007)+'" rx="'+(wide*w)+'" ry="'+(w*.026)+'" fill="url(#'+key+'-contact)"/></g>';
}
function campusArt(id,art,animated,grounded=false){
 const [w,h]=artDimensions[id],motion=animated?facilityFx(id):'';
 const fx=motion?'<g class="oc-building-fx">'+motion+'</g>':'';
 return '<svg class="oc-art" data-fx="'+id+'" aria-hidden="true" focusable="false" viewBox="0 0 '+w+' '+h+'" preserveAspectRatio="xMidYMax meet">'+(grounded?harbourGround(id,art,w,h):'')+'<image class="oc-structure-shell" href="assets/'+art+'" width="'+w+'" height="'+h+'"/>'+fx+'</svg>';
}
const reqInsignia='<svg aria-hidden="true" viewBox="0 0 32 32" fill="none"><path fill="#563924" stroke="#f4cd8b" d="M16 1 29 6v12l-5 8-8 5-8-5-5-8V6z"/><path stroke="#ba864c" d="m16 4 10 4v9l-4 7-6 4-6-4-4-7V8z"/><path stroke="#ffe1aa" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" d="M11 20h10m-9 0v-7l4-4 4 4v7m-4-7v4"/></svg>';
const harbourRoutes=Object.freeze([
 ['salvage','#adfe7d',9,'M488 1400V575Q488 540 451 540H235','M235 520H450Q512 520 512 575V1400'],
 ['server','#81dfff',7,'M515 380V494Q515 530 553 530H748','M748 550H552Q488 550 488 495V380'],
 ['cells','#ffd184',8,'M488 1400V876Q488 840 450 840H232','M232 820H450Q512 820 512 876V1400'],
 ['yard','#ffad7b',7,'M488 1400V1168Q488 1132 541 1132H765','M765 1151H550Q512 1151 512 1182V1400'],
 ['lab','#b58aff',8,'M488 1400V878Q488 835 551 835H742','M742 850H551Q512 850 512 878V1400'],
 ['bunks','#92d6a1',7,'M488 1400V1173Q488 1140 451 1140H245','M245 1122H450Q512 1122 512 1173V1400'],
 ['crew','#d9ecff',10,'M488 1400V386Q488 347 477 322V277','M522 277V339Q512 359 512 386V1400'],
 ['starter-haul','#ffd6a4',10,'M488 1400V386Q488 347 477 322V277','M522 277V339Q512 359 512 386V1400']
]);
// Upper service roads end by the SSD; the southern routes begin well below that
// junction. The Miner Rack and Kernel Tower trips use the shared central section.
function harbourRoadMask(id){
 return id==='server'?1:['cells','yard','lab','bunks'].includes(id)?2:3;
}
function harbourSurf(coast='breakwater'){
 return '<canvas class="oc-surf oc-ocean-swells" data-harbour-surf data-coast="'+coast+'" aria-hidden="true"></canvas>';
}
const swashClamp=x=>Math.max(0,Math.min(1,x));
const swashEase=x=>{const t=swashClamp(x);return t*t*(3-2*t);};
function swashNoise(x,y,seed){
 const i=Math.floor(x),j=Math.floor(y),u=swashEase(x-i),v=swashEase(y-j);
 const sample=(a,b)=>{
  let n=Math.imul(a+seed*17,374761393)^Math.imul(b-seed*29,668265263);
  n=Math.imul(n^(n>>>13),1274126177);
  return ((n^(n>>>16))>>>0)/4294967295;
 };
 const top=sample(i,j)*(1-u)+sample(i+1,j)*u,bottom=sample(i,j+1)*(1-u)+sample(i+1,j+1)*u;
 return top*(1-v)+bottom*v;
}
function swashProfile(t,strength){
 const approach=swashEase(t/.52),backwash=swashEase((t-.51)/.49);
 return {shift:29*(1-approach)+24*backwash,spread:.76+.47*approach+.22*backwash,
  crest:strength*swashEase((t-.10)/.4)*(1-swashEase((t-.58)/.42)),
  foam:strength*.62*swashEase((t-.34)/.26)*(1-swashEase((t-.65)/.35))};
}
const shoreSpots=Object.freeze([
 // Coordinates follow the water, not the screen edges. The heading is the
 // local tangent, with the positive local Y axis pointing out to sea.
 ['northwest',33,162,111,95,.65],['northwest',47,283,102,116,.72],
 ['northwest',93,343,123,124,.81],['northwest',153,276,132,92,.83],
 ['northwest',218,51,153,107,.94],['north',322,57,167,101,.86],
 ['north',423,39,174,121,.72],['north',722,34,-168,111,.68],
 ['northeast',823,96,-124,105,.86],['northeast',890,83,-148,93,.81],
 ['northeast',910,212,-125,101,.91],['northeast',975,276,-102,89,.69],
 ['west',19,444,112,108,.54],['west',22,624,90,115,.58],
 ['west',39,727,84,130,.8],['west',24,817,94,106,.61],
 ['west',31,981,107,112,.65],['west',26,1106,85,108,.58],
 ['west',69,1225,65,110,.79],
 ['east',966,377,-93,104,.7],['east',981,520,-87,121,.59],
 ['east',959,666,-109,121,.83],['east',985,812,-81,101,.56],
 ['east',983,969,-91,108,.57],['east',972,1157,-75,115,.78],
 ['east',929,1288,-53,109,.85],
 ['south',163,1365,32,145,1],['south',259,1402,24,133,1],
 ['south',350,1453,20,130,.89],['south',599,1481,-14,140,.6],
 ['south',689,1455,-27,145,.95],['south',778,1418,-24,141,.9],['south',873,1379,-35,118,1]
]);
// Separate coastline anchors keep the shared surf renderer off the build lots.
const obsidianShore=Object.freeze([
 ['northwest',84,137,27,118,.52],['northwest',191,86,10,113,.59],
 ['west',52,346,75,103,.59],['west',51,586,86,134,.69],
 ['west',50,848,94,102,.61],['west',47,1124,81,125,.73],
 ['east',956,341,-84,116,.62],['east',960,579,-91,122,.68],
 ['east',958,823,-96,110,.59],['east',962,1112,-78,104,.63],
 ['south',144,1390,23,119,.71],['south',283,1441,11,132,.56],
 ['south',551,1461,-9,145,.71],['south',775,1425,-20,134,.71],['south',900,1362,-36,111,.58]
]);
let foamAtlas=null;
function buildFoamAtlas(doc){
 if(foamAtlas)return foamAtlas;
 foamAtlas=Array.from({length:6},(_,variant)=>{
  const brush=doc.createElement('canvas');brush.width=160;brush.height=61;
  const p=brush.getContext('2d'),pixels=p.createImageData(160,61),seed=variant+2;
  for(let y=0;y<61;y++)for(let x=0;x<160;x++){
   const u=x/159,v=y/60,wide=swashNoise(u*5.7,v*2.1,seed);
   const crest=.37+.11*Math.sin(u*5+variant)+.18*(wide-.5);
   const dist=(v-crest)/(.125+.26*wide);
   const wild=swashNoise(u*17+wide*2.3,v*13,seed+8);
   const speck=swashNoise(u*82,v*64,seed+19),net=swashNoise(u*39+wide*2,v*26+wild,seed+42);
   const lace=swashEase((.18-Math.abs(net-.55))/.18);
   const cover=Math.exp(-dist*dist)*(swashEase((wild-.29)/.46)*.65+lace*speck*.35);
   const ends=swashEase(u*6)*swashEase((1-u)*6),vertical=swashEase(v*7)*swashEase((1-v)*9);
   const alpha=Math.round(215*ends*vertical*cover*(.56+speck*.44));
   const idx=(y*160+x)*4;
   pixels.data.set([117+98*wild,172+58*wild,175+47*wide,alpha],idx);
  }
  p.putImageData(pixels,0,0);return brush;
 });
 return foamAtlas;
}
function startHarbourSurf(canvas){
 const ctx=canvas?.getContext?.('2d');
 if(!ctx)return ()=>{};
 const atlas=buildFoamAtlas(canvas.ownerDocument);
 const random=(min,max)=>min+(max-min)*Math.random();
 const make=(spot,now,first=false)=>{
  const [region,x,y,angle,width,reach]=spot,life=random(3500,7900);
  const preferred=region==='northwest'||region==='west'||region==='east';
  const quick=first&&(region==='northwest'&&(x===47||x===105)||region==='east'&&(y===666||y===493));
  return {spot,region,reach,active:false,x:x+random(-7,7),y:y+random(-8,9),angle:(angle+random(-11,11))*Math.PI/180,
   width:width*random(.73,1.31),life,strength:random(.46,.97),h:random(21,42),drift:random(-15,15),
   start:now+(quick?random(0,620):first?random(850,8300):random(preferred?700:1150,preferred?7200:10000)),
   variant:Math.floor(random(0,6)),wash:Math.floor(random(0,6))};
 };
 let w=0,h=0,raf=0,last=-100;
 const resize=()=>{
  const box=canvas.getBoundingClientRect(),density=Math.min(root.devicePixelRatio||1,1.25);
  w=Math.round(box.width*density);h=Math.round(box.height*density);
  if(w&&h&&(canvas.width!==w||canvas.height!==h)){canvas.width=w;canvas.height=h;}
 };
 resize();const watcher=root.ResizeObserver?new root.ResizeObserver(resize):null;watcher?.observe(canvas);
 const coast=canvas.dataset?.coast==='obsidian'?obsidianShore:shoreSpots;
 const swells=coast.map(spot=>make(spot,root.performance.now(),true));
 function draw(now){
  raf=root.requestAnimationFrame(draw);
  if(now-last<37||!w||!h)return;
  last=now;ctx.setTransform(w/1000,0,0,h/1500,0,0);ctx.clearRect(0,0,1000,1500);
  let activeCount=0;
  const byRegion=new Map();
  for(let i=0;i<swells.length;i++){
   const wave=swells[i];
   if(wave.active&&now-wave.start>=wave.life){swells[i]=make(wave.spot,now);continue;}
   if(wave.active){activeCount++;byRegion.set(wave.region,1+(byRegion.get(wave.region)||0));}
  }
  for(const wave of swells){
   if(!wave.active&&now>=wave.start){
    if(activeCount>=11||(byRegion.get(wave.region)||0)>=2){wave.start=now+random(600,2300);continue;}
    wave.active=true;wave.start=now;activeCount++;byRegion.set(wave.region,1+(byRegion.get(wave.region)||0));
   }
   if(!wave.active)continue;
   const t=(now-wave.start)/wave.life;
   const p=swashProfile(t,wave.strength);
   ctx.save();ctx.translate(wave.x,wave.y);ctx.rotate(wave.angle);
   ctx.translate(wave.drift*t,p.shift*wave.reach);
   const span=wave.width*p.spread;
   ctx.globalAlpha=p.crest*.29;
   ctx.drawImage(atlas[wave.wash],-span*.54,-wave.h*.47,span*1.1,wave.h*1.5);
   ctx.globalAlpha=p.crest;
   ctx.drawImage(atlas[wave.variant],-span*.5,-wave.h*.42,span,wave.h);
   ctx.globalAlpha=p.foam;
   ctx.drawImage(atlas[(wave.variant+3)%6],-span*.39,-4,span*.88,wave.h*(.78+t*.48));
   ctx.restore();
  }
 }
 raf=root.requestAnimationFrame(draw);
 return ()=>{root.cancelAnimationFrame(raf);watcher?.disconnect();ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,canvas.width,canvas.height);};
}
function harbourTraffic(field){
 const truck='<image class="oc-vehicle-art" href="assets/cyberverse-ui/breakwater-hauler.webp" x="-26" y="-14" width="52" height="30"/>';
 const car='<image class="oc-vehicle-art" href="assets/cyberverse-ui/breakwater-crew-rover.webp" x="-20" y="-13" width="40" height="27"/>';
 const traffic=harbourRoutes.filter(([id])=>id==='crew'||(id==='starter-haul'?!field('salvage')?.level:field(id)?.level>0)).map(([id,hue,seconds,inbound,outbound])=>'<g data-hauler="'+id+'" data-seconds="'+seconds+'" visibility="hidden" style="color:'+hue+'" fill="'+hue+'">'+(id==='crew'?car:truck)+'</g><path data-vehicle-path="'+id+'-in" d="'+inbound+'"/><path data-vehicle-path="'+id+'-out" d="'+outbound+'"/>').join('');

 const lamps=[[432,365],[567,367],[475,457],[526,456],[473,591],[530,590],[474,742],[526,744],[474,890],[528,890],[474,1042],[528,1044],[473,1190],[526,1191],[474,1298],[527,1300]].map(([x,y],i)=>'<g class="oc-lamp" data-harbour-lamp="'+i+'" transform="translate('+x+' '+y+')"><circle r="20" fill="url(#ocLampGlow)"/><circle class="oc-lamp-dark" r="7" fill="#17202b" opacity="0"/></g>').join('');
 return traffic?'<svg class="oc-traffic" aria-hidden="true" focusable="false" viewBox="0 0 1000 1500" preserveAspectRatio="none"><defs><radialGradient id="ocLampGlow"><stop stop-color="#ffecba" stop-opacity=".92"/><stop offset="1" stop-color="#ffc574" stop-opacity="0"/></radialGradient></defs>'+lamps+traffic+'</svg>':'';
}
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ground='<svg aria-hidden="true" class="oc-ground" viewBox="0 0 420 650" preserveAspectRatio="none"><defs><pattern id="ocGrid" width="28" height="23" patternUnits="userSpaceOnUse"><path d="M0 23L28 23M28 0V23" stroke="#8b73a8" stroke-opacity=".13" fill="none"/></pattern><linearGradient id="ocFloor" x2="0" y2="1"><stop stop-color="#221336"/><stop offset="1" stop-color="#120f1e"/></linearGradient></defs><path d="M84 48 336 48 418 552 364 637 56 637 2 552Z" fill="url(#ocFloor)" stroke="#926eb8" stroke-opacity=".36" stroke-width="2"/><path d="M84 48 336 48 418 552 364 637 56 637 2 552Z" fill="url(#ocGrid)"/><path d="M210 119V579M210 208H101M210 208H319M210 332H101M210 332H319M72 455H348M72 563H348" stroke="#4d355e" stroke-width="19" fill="none" stroke-linejoin="round"/><path d="M210 118V580M210 208H101M210 208H319M210 332H101M210 332H319M72 455H348M72 563H348" stroke="#bb94dd" stroke-opacity=".51" stroke-width="1" stroke-dasharray="5 6" fill="none"/></svg>';
// Draw accents in the sprite's own coordinate space, so they follow the artwork at any screen width.
const foundryHeights={core:95.43,synapse:95.5,aegis:88.75,loom:68.75,dynamo:95.75};
function foundryArt(id,art,on){
 const h=foundryHeights[id],prefix='oc-foundry-'+id;
 const pulse=(d,ink,delay=0)=>'<path class="oc-foundry-pulse" style="--fx:'+ink+';--delay:'+delay+'s" d="'+d+'"/>';
 const flow=(d,ink,delay=0)=>'<path class="oc-foundry-flow" pathLength="100" style="--fx:'+ink+';--delay:'+delay+'s" d="'+d+'"/>';
 const halo=(x,y,rx,ry,klass,delay=0,colour='main')=>'<ellipse class="'+klass+'" cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" style="--delay:'+delay+'s" fill="url(#'+prefix+'-'+colour+')"/>';
 let fx='';
 if(id==='core')fx=[
  [50,72,3.7,4.1,-1.4],[50,57,3.6,4.4,-1.95],[24,38,2.7,13.5,-2.45],[76,38,2.7,13.5,-2.45],
  [50,30,4.9,9.7,-3.0],[50,9.2,8.6,5.6,-3.65]
 ].map(([x,y,w,h,phase])=>halo(x,y,w,h,'oc-keep-light',phase)).join('');
 if(id==='synapse')fx=
  halo(52,41.5,12.2,3.9,'oc-foundry-lava',-.5)+
  halo(50.1,73,5.1,3.25,'oc-fixture-glow',-.8)+halo(74,70.7,3.2,1.7,'oc-fixture-glow',-2.2)+
  [0,1,2,3,4].map((n)=>halo(75+n%2*.7,10,2.7+n*.37,2.05+n*.19,'oc-foundry-smoke',-n*1.15)).join('');
 if(id==='aegis')fx=
  halo(13.5,44,2.15,4.25,'oc-fixture-glow',-.35)+halo(34.4,56.5,2.8,4.35,'oc-fixture-glow',-1.05)+
  halo(90.2,52.2,2.05,4.05,'oc-fixture-glow',-1.75)+halo(56.7,37,4.1,1.5,'oc-fixture-glow',-2.45,'blue');
 if(id==='loom')fx=
  halo(28,11.5,4,4.8,'oc-fixture-glow',-.4)+halo(47,19.7,4.2,5.6,'oc-fixture-glow',-1.05)+
  halo(76.8,36.8,3.0,1.8,'oc-fixture-glow',-1.7)+halo(83.5,50.2,4.2,2.7,'oc-fixture-glow',-2.35);
 if(id==='dynamo'&&on)fx=
  pulse('M35 15l5 1 4 -3 4 4 4 -1 3 3 4 -2 3 3 5 -3 5 -1','#a6bbff',-1.2)+
  flow('M34 29l-6 29 M39 29l-1 33 M73 27l1 37 M78 28l6 28','#b9bdff',-.4)+
  pulse('M44 39l6 11 -3 3 5 8 4 -5 3 5 6 -13','#8eb5fa',-3.4);
 const ink={core:'#f1baff',synapse:'#ffe49f',aegis:'#ffe4a1',loom:'#adcffe'}[id];
 const soft=(key,color)=>'<radialGradient id="'+prefix+'-'+key+'"><stop stop-color="'+color+'" stop-opacity=".9"/><stop offset=".57" stop-color="'+color+'" stop-opacity=".56"/><stop offset="1" stop-color="'+color+'" stop-opacity="0"/></radialGradient>';
 return '<svg class="oc-foundry-art" viewBox="0 0 100 '+h+'" preserveAspectRatio="xMidYMax meet" aria-hidden="true" focusable="false" data-foundry-fx="'+id+'" data-fx-running="'+Boolean(fx)+'"><defs>'+soft('main',id==='loom'?'#a9ffd0':ink||'#acccff')+soft('blue','#9aeafa')+'</defs>'+harbourGround(id,art,100,h)+'<image class="oc-structure-shell" href="assets/'+art+'" width="100" height="'+h+'"/>'+fx+'</svg>';

}
function render({hq,field,dossier='',chapter,maxHq=30}){
 const thermal=chapter==='Helix'?'helix':chapter==='Breakwater'?'breakwater':'obsidian';
 const layout=thermal==='obsidian'?[...lots].sort(([a],[b])=>obsidianLots[a][1]-obsidianLots[b][1]||obsidianLots[a][0]-obsidianLots[b][0]):thermal==='breakwater'?breakwater:lots;
 const details=layout.map(([id,name,x,y,ink,art])=>{
  const a=field(id);
  if(!a)return '';
  const carried=breakwaterBuilding(id),newArt=thermal==='obsidian'?obsidianBuildingArt(id):null;
  const destination=thermal==='obsidian'?obsidianLots[id]:null;
  const shiftedX=destination?destination[0]:thermal==='breakwater'?x:8+x*.92,shiftedY=destination?destination[1]:y;
  const locked=a.unlock>hq,job=a.job,s=locked?'HQ '+a.unlock:job?'Upgrading':a.level?'Lv. '+a.level:'Build';
  const timer=job?'<time data-clock="'+job.end+'">'+esc(job.text)+'</time>':'<span>'+s+'</span>';
  return '<button type="button" class="oc-lot" data-facility="'+id+'" data-elite="'+(a.unlock>1)+'" data-locked="'+locked+'" aria-label="'+esc(name+' · '+(locked?'Unlocks at HQ '+a.unlock:s))+'" data-carried="'+Boolean(carried)+'" data-new-design="'+Boolean(newArt)+'" style="--x:'+shiftedX+'%;--y:'+shiftedY+'%;--ink:'+(newArt?newArt[1]:carried?carried[4]:ink)+'">'+(newArt?foundryArt(id,newArt[0],!locked&&a.level>0&&a.active!==false):carried?campusArt(id,carried[5],Boolean(a.level)&&!locked,thermal==='obsidian'):'<span aria-hidden="true" class="oc-pad"></span><img src="assets/'+art+'" alt="" aria-hidden="true" decoding="async">')+'<strong>'+name+'</strong>'+timer+'</button>';
 }).join('');
 const labels='<button type="button" class="oc-labels" data-oc-labels aria-label="Building names and levels" aria-pressed="true"><svg aria-hidden="true" viewBox="0 0 20 20" fill="none"><path d="M2 10c5-7 11-7 16 0-5 7-11 7-16 0Z" stroke="currentColor" stroke-width="1.5"/><circle cx="10" cy="10" r="2.4" fill="currentColor"/></svg><span>Labels</span></button>';
 const clearance='<button type="button" class="oc-requirements" data-hq-requirements-open aria-haspopup="dialog">'+reqInsignia+'<span class="oc-req-copy"><small>'+(hq<maxHq?'Next clearance':'Endgame')+'</small><strong>HQ '+(hq<maxHq?(hq+1)+' Requirements':hq+' Status')+'</strong></span><span aria-hidden="true" class="oc-req-next">›</span></button>';
 return '<section class="oc-campus" data-chapter="'+thermal+'" aria-label="'+esc(chapter)+' HQ campus">'+labels+clearance+'<div class="oc-map" aria-label="Tappable HQ building area">'+(thermal==='breakwater'?harbourSurf()+harbourTraffic(field):thermal==='obsidian'?harbourSurf('obsidian'):ground)+details+'</div></section>';

}
// Decorative only: randomized arrivals, speed and pauses; no shared master loop or save writes.
const jitter=(min,max,rng=Math.random)=>min+(max-min)*rng();
function chooseShift(options,previous,rng=Math.random){
 const alternatives=options.filter(id=>id!==previous);
 const pool=alternatives.length?alternatives:options;
 return pool[Math.floor(rng()*pool.length)];
}
function enableHarbour(doc){
 // Explicit opt-in for the motion-test link, limited to the private Breakwater rehearsal.
 const forceMotion=false;
 if(forceMotion)doc.documentElement.dataset.hqMotion='on';
 const content=doc.getElementById('content');if(!content)return;
 const reduced=root.matchMedia('(prefers-reduced-motion: reduce)');
 const shortLandscape=root.matchMedia('(orientation:landscape) and (max-height:490px)');
 const labelKey='vice-breakwater-building-labels';
 let labelsOn=true;
 try{labelsOn=root.localStorage?.getItem(labelKey)!=='off';}catch{}
 function refreshLabels(){
  const button=content.querySelector('[data-oc-labels]'),campus=button?.closest('.oc-campus');
  if(!campus)return;
  campus.dataset.labels=labelsOn?'on':'off';
  button.setAttribute('aria-pressed',String(labelsOn));
 }
 content.addEventListener?.('click',event=>{
  const target=event.target.closest('[data-oc-labels]');
  if(!target)return;
  labelsOn=!labelsOn;
  try{root.localStorage?.setItem(labelKey,labelsOn?'on':'off');}catch{}
  refreshLabels();
 });
 let scene=null,stop=null;
 const refresh=()=>{
  refreshLabels();
  const on=!doc.hidden&&(forceMotion||!reduced.matches)&&!shortLandscape.matches;
  const traffic=on?content.querySelector('.oc-traffic'):null,surf=on?content.querySelector('[data-harbour-surf]'):null;
  const next=traffic||surf;
  if(next===scene)return;
  stop?.();scene=next;stop=null;
  if(next){
   const endTraffic=traffic?run(traffic):()=>{},endSurf=startHarbourSurf(surf);
   stop=()=>{endTraffic();endSurf();};
  }
 };
 function run(svg){
  const vehicles=[...svg.querySelectorAll('[data-hauler]')],lights=[...svg.querySelectorAll('[data-harbour-lamp]')];
  const pending=new Set(),active=new Set();
  let previous=null,previousLamp=null;
  const later=(fn,ms)=>{const id=root.setTimeout(()=>{pending.delete(id);fn();},ms);pending.add(id);};
  let raf=0;
  const roadUsers=new Map();
  const roadFree=vehicle=>![...roadUsers.values()].some(mask=>mask&harbourRoadMask(vehicle.dataset.hauler));
  const reserveRoad=vehicle=>roadUsers.set(vehicle,harbourRoadMask(vehicle.dataset.hauler));
  const jobs=new Map();
  function place(vehicle,path,length,ratio){
   const d=length*Math.max(0,Math.min(1,ratio)),p=path.getPointAtLength(d);
   const from=path.getPointAtLength(Math.max(0,d-3)),to=path.getPointAtLength(Math.min(length,d+3));
   const angle=Math.atan2(to.y-from.y,to.x-from.x)*180/Math.PI;
   vehicle.setAttribute('transform','translate('+p.x.toFixed(2)+' '+p.y.toFixed(2)+') rotate('+angle.toFixed(1)+') scale(1.72)');
  }
  function paint(now){
   raf=0;
   for(const [vehicle,trip] of jobs){
    if(trip.phase==='in'&&now-trip.start>=trip.travel){
     vehicle.setAttribute('visibility','hidden');trip.phase='dock';trip.ready=now+trip.dwell;
     roadUsers.delete(vehicle);
    }
    if(trip.phase==='out'&&now-trip.start>=trip.returnTime){
     vehicle.setAttribute('visibility','hidden');active.delete(vehicle);jobs.delete(vehicle);
     roadUsers.delete(vehicle);
    }
   }
   for(const [vehicle,trip] of jobs){
    if(trip.phase==='dock'&&now>=trip.ready&&roadFree(vehicle)){
     reserveRoad(vehicle);trip.phase='out';trip.start=now;
    }
   }
   for(const vehicle of roadUsers.keys()){
    const trip=jobs.get(vehicle),departing=trip.phase==='out',elapsed=now-trip.start;
    place(vehicle,departing?trip.out:trip.in,departing?trip.outLen:trip.inLen,elapsed/(departing?trip.returnTime:trip.travel));
    vehicle.setAttribute('visibility','visible');
   }
   if(jobs.size)raf=root.requestAnimationFrame(paint);
  }
  function send(vehicle,progress=0){
   if(!vehicle||!roadFree(vehicle))return;
   const route=vehicle.dataset.hauler;
   const inbound=svg.querySelector('[data-vehicle-path="'+route+'-in"]'),outbound=svg.querySelector('[data-vehicle-path="'+route+'-out"]');
   if(typeof inbound?.getTotalLength!=='function'||!outbound)return;
   const travel=Number(vehicle.dataset.seconds)*jitter(.87,1.28)*1000;
   const trip={phase:'in',in:inbound,out:outbound,inLen:inbound.getTotalLength(),outLen:outbound.getTotalLength(),travel,returnTime:travel*jitter(.76,1.06),dwell:jitter(1400,3500),start:root.performance.now()-progress*travel};
   if(!trip.inLen||!trip.outLen)return;
   jobs.set(vehicle,trip);active.add(vehicle);previous=vehicle;reserveRoad(vehicle);
   place(vehicle,inbound,trip.inLen,progress);vehicle.setAttribute('visibility','visible');
   if(!raf)raf=root.requestAnimationFrame(paint);
  }
  function dispatch(){
   if(active.size<4)send(chooseShift(vehicles.filter(v=>!active.has(v)&&roadFree(v)),previous));
   later(dispatch,roadUsers.size>=2?600:jitter(520,970));
  }
  function blink(){
   const lamp=chooseShift(lights,previousLamp);previousLamp=lamp;
   if(lamp){lamp.dataset.flicker='true';later(()=>{delete lamp.dataset.flicker;},jitter(480,2100));}
   later(blink,jitter(1700,6500));
  }
  send(vehicles.find(v=>v.dataset.hauler==='salvage'||v.dataset.hauler==='starter-haul')||vehicles[0],.28);
  later(dispatch,jitter(700,1700));later(blink,jitter(900,2300));
  return ()=>{
   pending.forEach(root.clearTimeout);if(raf)root.cancelAnimationFrame(raf);jobs.clear();roadUsers.clear();
   for(const vehicle of vehicles)vehicle.setAttribute('visibility','hidden');
   for(const lamp of lights)delete lamp.dataset.flicker;
  };
 }
 new root.MutationObserver(refresh).observe(content,{childList:true});
 doc.addEventListener('visibilitychange',refresh);
 reduced.addEventListener?.('change',refresh);shortLandscape.addEventListener?.('change',refresh);refresh();
}
const api={lots,breakwater,breakwaterBuilding,obsidianBuildingArt,render,jitter,chooseShift,harbourRoadMask,swashProfile,swashNoise,shoreSpots,obsidianShore,obsidianLots};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else {root.ViceObsidianCampus=Object.freeze(api);root.document?.addEventListener('DOMContentLoaded',()=>enableHarbour(root.document),{once:true});}
})(globalThis);
