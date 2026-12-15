/* Breakwater Mainframe: painted, depth-sorted 3D mesh in the HQ canvas. */
(() => {
  'use strict';
  const TAU=Math.PI*2, mesh=[];
  const colors={dark:'#1b2231',base:'#293344',copper:'#a75e3b',bevel:'#c28658',roof:'#514d59',trim:'#e4aa66',signal:'#ffda90',water:'#263c58'};
  const poly=(vertices,ink)=>mesh.push({vertices,ink});
  function ring(x,y,z,rx,ry,n,phase){
    return Array.from({length:n},(_,i)=>[x+rx*Math.cos(phase+i*TAU/n),y+ry*Math.sin(phase+i*TAU/n),z]);
  }
  function tower(x,y,levels,mat,n=8,phase=Math.PI/8){
    const rings=levels.map(([z,rx,ry])=>ring(x,y,z,rx,ry,n,phase));
    for(let k=0;k<rings.length-1;k++){
      const a=rings[k],b=rings[k+1];
      for(let i=0;i<n;i++){
        const j=(i+1)%n;
        poly([a[i],a[j],b[j],b[i]],mat[k]);
      }
    }
    poly(rings.at(-1),'roof');
  }
  tower(0,0,[[0,256,213],[29,269,219],[62,252,207]],['dark','base']);
  tower(0,0,[[62,237,193],[87,245,198],[108,209,177]],['copper','bevel']);
  tower(0,0,[[108,173,146],[164,173,146],[184,151,123]],['base','bevel']);
  tower(0,0,[[184,111,97],[306,99,85],[335,78,68]],['copper','bevel']);
  tower(0,0,[[335,56,48],[388,49,39],[409,24,21]],['base','trim'],6,Math.PI/6);
  tower(0,0,[[409,14,13],[458,10,10],[469,3,3]],['bevel','signal'],5,0);
  for(let i=0;i<6;i++){
    const a=TAU*i/6+.19,x=133*Math.cos(a),y=115*Math.sin(a);
    const h=[208,222,194,215,204,230][i];
    tower(x,y,[[104,51,46],[h-31,47,42],[h,28,25]],['base','copper'],6,a);
    const dx=Math.cos(a),dy=Math.sin(a);
    poly([[x+dx*47-dy*7,y+dy*42+dx*7,h-45],[x+dx*47+dy*7,y+dy*42-dx*7,h-45],[x+dx*49+dy*7,y+dy*44-dx*7,h-58],[x+dx*49-dy*7,y+dy*44+dx*7,h-58]],'signal');
  }
  for(let i=0;i<8;i++){
    const a=Math.PI/8+(i+.5)*TAU/8,c=Math.cos(a),s=Math.sin(a);
    const r=(z)=>111-(z-184)*12/122;
    for(const z of [211,245,279]){
      const p=(dz,d)=>[(r(z+dz)*.928+2)*c-d*s,(r(z+dz)*.928*.86+2)*s+d*c,z+dz];
      poly([p(0,-25),p(0,25),p(5,25),p(5,-25)],'signal');
    }
  }
  function shade(ink,light){
    if(ink==='signal')return colors.signal;
    const n=parseInt(colors[ink].slice(1),16);
    const s=v=>Math.min(255,Math.round(v*light));
    return 'rgb('+s(n>>16)+','+s(n>>8&255)+','+s(n&255)+')';
  }
  window.ViceBreakwaterHQ={
    draw(g,seconds){
      const angle=.49+seconds*.085,c=Math.cos(angle),s=Math.sin(angle);
      const turn=([x,y,z])=>[x*c-y*s,x*s+y*c,z];
      const screen=([x,y,z])=>[450+x*1.06,689+y*.42-z];
      g.save();
      g.beginPath();g.ellipse(450,685,303,76,0,0,TAU);
      const mist=g.createRadialGradient(450,682,18,450,682,305);
      mist.addColorStop(0,'#252842cb');mist.addColorStop(1,'#24253b00');g.fillStyle=mist;g.fill();
      const faces=[];
      for(const f of mesh){
        const turned=f.vertices.map(turn),pts=turned.map(screen);
        let area=0;
        for(let i=0;i<pts.length;i++){
          const a=pts[i],b=pts[(i+1)%pts.length];area+=a[0]*b[1]-b[0]*a[1];
        }
        if(area<0&&f.ink!=='signal')continue;
        const a=turned[0],b=turned[1],dx=b[0]-a[0],dy=b[1]-a[1];
        const light=f.vertices.every(v=>v[2]===f.vertices[0][2])?1.12:.78+.32*(Math.abs(dx*.55-dy*.83)/Math.max(1,Math.hypot(dx,dy)));
        faces.push({pts,depth:turned.reduce((sum,p)=>sum+p[1]+p[2]*.42,0)/turned.length,ink:f.ink,light});
      }
      faces.sort((a,b)=>a.depth-b.depth);
      for(const f of faces){
        g.beginPath();
        f.pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));
        g.closePath();g.fillStyle=shade(f.ink,f.light);g.fill();
        if(f.ink!=='signal'){g.strokeStyle='#12151f77';g.lineWidth=1.35;g.stroke();}
      }
      const a=.6+.22*Math.sin(seconds*1.4);
      g.fillStyle='rgba(255,190,104,'+a+')';
      g.beginPath();g.arc(450,219,4.5,0,TAU);g.fill();
      g.restore();
    }
  };
})();
