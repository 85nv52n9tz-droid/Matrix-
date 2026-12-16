/* HQ cosmetic render dispatch. Legacy image/orbit skins stay on their existing path. */
(() => {
 'use strict';
 const modules={
  'packet-citadel':'VicePacketRefined','zero-day-loom':'ViceLoomRefined',
  'prism-transit':'VicePrismTransitHQ','ghostline-deep':'ViceGhostlineHQ','cobalt-switchyard':'ViceSwitchyardHQ',
  'harvest-archive':'ViceHarvestHQ','midnight-kernel':'ViceMidnightHQ'
 };
 const direct=id=>Object.hasOwn(modules,id)?window[modules[id]]:null;
 /* Small site-level components sit around the models rather than obscuring
    their glass and foreground geometry. All use the caller's motion clock. */
 const footprints={
  'frostline-relay':['#adfafa',352,725,75,'snow'],
  'packet-citadel':['#6bffc3',333,723,69,'network'],
  'zero-day-loom':['#cf9cfd',322,724,61,'weave'],
  'prism-transit':['#8df4ff',361,702,67,'rail'],
  'ghostline-deep':['#61eae1',347,738,66,'sonar'],
  'cobalt-switchyard':['#a3cfff',319,646,61,'service'],
  easter:['#b1ffe0',321,725,62,'bloom'],
  'harvest-archive':['#ffca82',345,728,62,'archive'],
  'midnight-kernel':['#d8d7ff',322,732,61,'clock'],
  anniversary:['#ffdc8b',324,731,62,'ribbon']
 };
 const TAU=2*Math.PI;
 const oval=(g,x,y,w,h,a=0,b=TAU)=>{
  g.beginPath();g.ellipse(x,y,w,h,0,a,b);
 };
 const line=(g,pts,ink,width=1)=>{
  g.beginPath();for(let i=0;i<pts.length;i++)i?g.lineTo(...pts[i]):g.moveTo(...pts[i]);
  g.strokeStyle=ink;g.lineWidth=width;g.stroke();
 };
 function deck(id,g,t,detail,front){
  const f=footprints[id];if(!f)return;
  const [ink,w,y,h,type]=f;
  g.save();
  if(!front){
   oval(g,450,y+8,w+22,h+13);
   const light=g.createLinearGradient(0,y-h,0,y+h+15);
   light.addColorStop(0,ink+'03');light.addColorStop(.32,ink+'0d');light.addColorStop(.8,ink+'29');light.addColorStop(1,ink+'05');
   g.fillStyle=light;g.fill();
   oval(g,450,y+7,w+5,h+7,Math.PI,TAU);g.strokeStyle=ink+'34';g.lineWidth=4;g.stroke();
   for(const side of [-1,1]){
    const x=450+side*(w-18);
    if(type==='rail'||type==='service'||type==='network'){
     for(const d of [-1,1]){
      line(g,[[x,y-24+d*9],[x+side*29,y-16+d*9],[x+side*42,y-16+d*9]],ink+'4d',detail?4:5);
     }
     continue;
    }
    if(type==='sonar'){
     for(let n=0;n<3;n++){
      oval(g,x,y-27,12+n*9,5+n*4);
      g.strokeStyle=ink+(n===0?'68':'35');g.lineWidth=3;g.stroke();
     }
     continue;
    }
    const flare=g.createRadialGradient(x,y-25,0,x,y-25,25);
    flare.addColorStop(0,ink+'85');flare.addColorStop(1,ink+'00');
    g.fillStyle=flare;g.fillRect(x-25,y-50,50,50);
   }
   g.restore();return;
  }
  const base=g.createLinearGradient(450-w,y,450+w,y);
  base.addColorStop(0,ink+'10');base.addColorStop(.21,ink+'91');base.addColorStop(.49,ink+'35');
  base.addColorStop(.76,ink+'b0');base.addColorStop(1,ink+'10');
  oval(g,450,y+7,w+5,h+7,.12,Math.PI-.12);g.lineWidth=detail?4:5;g.strokeStyle=base;g.stroke();
  oval(g,450,y+10,w-17,h+4,.38,Math.PI-.38);g.lineWidth=2.5;g.strokeStyle=ink+'59';g.stroke();
  const count=type==='clock'?15:type==='archive'?9:7;
  for(let i=0;i<count;i++){
   const a=.38+(i+.5)*(Math.PI-.76)/count,c=Math.cos(a),s=Math.sin(a);
   const x=450+c*w,yy=y+s*h+8,lit=(Math.floor(t*3)+i)%count<2;
   if(type==='rail'||type==='service'){
    g.fillStyle=lit?ink:ink+'8d';g.fillRect(x-6,yy-2,12,4);
   }else if(type==='weave'||type==='ribbon'||type==='bloom'){
    g.beginPath();g.moveTo(x-6,yy);g.quadraticCurveTo(x,yy-7,x+6,yy);
    g.quadraticCurveTo(x,yy+5,x-6,yy);g.fillStyle=lit?ink:ink+'71';g.fill();
   }else{
    line(g,[[x-c*6,yy-s*3],[x+c*7,yy+s*4]],lit?ink:ink+'80',i%3===0?4.5:3);
   }
  }
  g.restore();
 }
 window.ViceHackingHQ={
  has:id=>Boolean(direct(id)?.draw||window.ViceSeasonalHQ?.has(id)),
  deck,
  draw(id,g,seconds,detail=true){
   const scene=direct(id);
   deck(id,g,seconds,detail,false);
   if(scene)scene.draw(g,seconds,detail);
   else if(window.ViceSeasonalHQ?.has(id))window.ViceSeasonalHQ.draw(id,g,seconds,detail);
   deck(id,g,seconds,detail,true);
  }
 };
})();
