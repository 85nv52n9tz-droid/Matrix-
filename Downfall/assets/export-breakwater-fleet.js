// Export the existing Breakwater/Vice fleet meshes without changing game code.
const fs = require('fs');
const vm = require('vm');
global.window = {};
for (const file of [
  'Downfall/vice-fleet-elite.js',
  'Downfall/vice-fleet-exchange.js',
  'Downfall/vice-fleet-nightglass.js',
  'Downfall/vice-fleet-vip.js'
]) vm.runInThisContext(fs.readFileSync(file, 'utf8'), { filename: file });
const TAU = Math.PI * 2;
function armorRing(x,w,h,z=0) {
  return [[x,-w*.62,z+h],[x,w*.62,z+h],[x,w,z+h*.22],[x,w*.72,z-h*.70],[x,-w*.72,z-h*.70],[x,-w,z+h*.22]];
}
const output = [];
for (const [id,builder] of Object.entries(window.ViceFleetParts || {})) {
  const faces = [];
  const face = (points, material='steel', glow=false) => {
    if (Array.isArray(points) && points.length >= 3) faces.push({points,material,glow});
  };
  const loft = (rings, colors=['steel']) => {
    for (let j=1;j<rings.length;j++) {
      const a=rings[j-1], b=rings[j];
      for(let i=0;i<a.length;i++) {
        const n=(i+1)%a.length;
        face([a[i],b[i],b[n],a[n]],colors[i%colors.length]);
      }
    }
    if(rings.length) { face(rings[0].slice().reverse(),'dark'); face(rings[rings.length-1],'vent'); }
  };
  try {
    builder({face,loft,armorRing,TAU,detail:true});
    if (faces.length > 0) output.push({id,faces});
  } catch (e) { console.error('Skipping '+id+': '+e.message); }
}
fs.writeFileSync('Downfall/assets/breakwater-v5-fleet-meshes.json', JSON.stringify(output));
console.log('Exported '+output.length+' existing detailed fleet hulls: '+output.map(x=>x.id).join(', '));
