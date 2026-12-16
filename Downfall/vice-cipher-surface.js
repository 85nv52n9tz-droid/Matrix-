/* Depth-tested smooth surfaces for close-up march skin models. */
window.ViceCipherSurface=(()=>{
 'use strict';
 const vsrc=`
 precision mediump float;
 attribute vec3 aPosition,aNormal,aColor;
 attribute vec2 aFinish;
 uniform vec2 yaw,bank,pitch,view;
 uniform float span;
 varying vec3 nrm,base,pos;
 varying vec2 finish;
 vec3 turn(vec3 a){
   vec2 b=vec2(a.y*bank.x-a.z*bank.y,a.y*bank.y+a.z*bank.x);
   vec2 c=vec2(a.x*pitch.x-b.y*pitch.y,a.x*pitch.y+b.y*pitch.x);
   return vec3(c.x*yaw.x-b.x*yaw.y,c.x*yaw.y+b.x*yaw.x,c.y);
 }
 void main(){
   vec3 p=turn(aPosition);
   vec3 c=vec3(p.x,p.y*view.x-p.z*view.y,p.y*view.y+p.z*view.x);
   gl_Position=vec4(c.x*span,-c.y*span,-c.z*.64,1.0-c.z*.155);
   nrm=turn(aNormal);pos=p;base=aColor;finish=aFinish;
 }`;
 const fsrc=`
 precision mediump float;
 uniform vec2 view;
 varying vec3 nrm,base,pos;
 varying vec2 finish;
 void main(){
   vec3 n=normalize(nrm);
   vec3 visor=normalize(vec3(0.0,view.y,view.x)*6.45-pos);
   if(dot(n,visor)<0.0)n=-n;
   vec3 key=normalize(vec3(-.58,-.49,.86));
   vec3 rim=normalize(vec3(.62,.74,.64));
   vec3 h=normalize(key+visor);
   float diffuse=max(dot(n,key),0.);
   float bounce=max(dot(n,rim),0.);
   float gloss=pow(max(dot(n,h),0.),mix(32.,15.,finish.x));
   float fresnel=pow(1.-max(dot(n,visor),0.),3.);
   vec3 c=base*(.44 + .60*diffuse + .25*bounce)
     + vec3(.79,.86,1.)*gloss*finish.x*.62
     + vec3(.35,.21,.70)*fresnel*finish.x*.24;
   c=mix(c,base*1.10+vec3(.05,.02,.075),finish.y);
   gl_FragColor=vec4(clamp(c,0.,1.),1.);
 }`;
 const norm=v=>{const q=Math.hypot(...v)||1;return v.map(x=>x/q);};
 const sub=(a,b)=>a.map((x,i)=>x-b[i]);
 const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 const dot=(a,b)=>a.reduce((u,v,i)=>u+v*b[i],0);
 const key=v=>v.map(x=>Math.round(x*100000)).join(',');
 const cipherMetal=name=>/^(cipher-(metal|gunmetal|chrome|dark)|relay-(glass|collar|inlay))$/.test(name);
 const skinMetal=name=>cipherMetal(name)||/^(steel|edge|dark|nacelle|amber|seam|glass|glassDark)$/.test(name);
 const familyOf=name=>name==='relay-glass'?'glass':name.startsWith('relay-')?'trim':
  /^(glass|glassDark)$/.test(name)?'canopy':name==='amber'?'enamel':'metal';
 // Subdivide the starter's original painted stripe in plate space so it
 // remains an actual surface, with no coplanar decal competing for depth.
 function detailFaces(f){
  if(!f.marking||f.points.length!==4)return [f];
  const uv=(u,v)=>f.points[0].map((a,i)=>(a+(f.points[1][i]-a)*u)*(1-v)+
      (f.points[3][i]+(f.points[2][i]-f.points[3][i])*u)*v);
  const x=f.marking==='nose-tip'?[0,.73,1]:[0,.56,1],y=[0,.41,.59,1],out=[];
  for(let i=0;i<2;i++)for(let j=0;j<3;j++){
   const stripe=j===1&&i===(f.marking==='nose-tip'?0:1);
   out.push({...f,points:[uv(x[i],y[j]),uv(x[i+1],y[j]),uv(x[i+1],y[j+1]),uv(x[i],y[j+1])],
    ...(stripe?{material:'nose-enamel',color:[255,177,62]}:{})});
  }
  return out;
 }
 const normalOf=points=>{
  let sum=[0,0,0];for(let i=1;i<points.length-1;i++){
   const v=cross(sub(points[i],points[0]),sub(points[i+1],points[0]));
   sum=sum.map((x,k)=>x+v[k]);
  }return {normal:norm(sum),weight:Math.max(Math.hypot(...sum),.00000001)};
 };
 function triangles(points,n){
  if(points.length===3)return [[0,1,2]];
  const skip=[0,1,2].reduce((a,b)=>Math.abs(n[b])>Math.abs(n[a])?b:a,0);
  const p=points.map(v=>v.filter((_,i)=>i!==skip)),cross2=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
  const s=Math.sign(p.reduce((v,a,i)=>v+a[0]*p[(i+1)%p.length][1]-p[(i+1)%p.length][0]*a[1],0))||1;
  const ring=p.map((_,i)=>i),result=[];
  while(ring.length>3){
   let found=false;
   for(let i=0;i<ring.length;i++){
    const a=ring[(i+ring.length-1)%ring.length],b=ring[i],c=ring[(i+1)%ring.length];
    if(s*cross2(p[a],p[b],p[c])<1e-10)continue;
    if(ring.some(j=>j!==a&&j!==b&&j!==c&&s*cross2(p[a],p[b],p[j])>1e-10&&
      s*cross2(p[b],p[c],p[j])>1e-10&&s*cross2(p[c],p[a],p[j])>1e-10))continue;
    result.push([a,b,c]);ring.splice(i,1);found=true;break;
   }
   if(!found)break;
  }
  for(let i=1;i<ring.length-1;i++)result.push([ring[0],ring[i],ring[i+1]]);
  return result;
 }
 function geometry(faces,cipher=false){
  faces=faces.flatMap(detailFaces);
  const share=new Map(),meta=faces.map(f=>{
   const m=normalOf(f.points);
   const smooth=(cipher?cipherMetal:skinMetal)(f.material)&&!f.glow;
   const family=cipher?(f.material==='relay-glass'?'glass':f.material.startsWith('relay-')?'trim':'metal'):familyOf(f.material);
   if(smooth)for(const p of f.points){const k=family+key(p);if(!share.has(k))share.set(k,[]);share.get(k).push(m);}
   return {...m,smooth,family};
  }), verts=[];
  for(let i=0;i<faces.length;i++){
   const f=faces[i],m=meta[i];
   const ns=f.points.map(p=>{
    if(!m.smooth)return m.normal;
    const sum=[0,0,0];
    for(const v of share.get(m.family+key(p))||[]){
     const d=dot(m.normal,v.normal);
     if(Math.abs(d)<(m.family==='glass'?.17:m.family==='canopy'?.40:cipher?.37:.67))continue;
     for(let k=0;k<3;k++)sum[k]+=v.normal[k]*v.weight*Math.sign(d);
    }
    return Math.hypot(...sum)>1e-7?norm(sum):m.normal;
   });
   const glass=f.material==='relay-glass';
   const colour=glass?[.32,.215,.49]:f.color.map(x=>Math.min(1,x/255));
   const gloss=glass||m.family==='canopy'?.95:f.glow?.18:m.smooth?.67:.36;
   const glow=f.glow?1:f.material==='relay-inlay'?.40:0;
   for(const tri of triangles(f.points,m.normal))for(const j of tri)verts.push(...f.points[j],...ns[j],...colour,gloss,glow);
  }
  return new Float32Array(verts);
 }
 // Canvas fallback: use the same averaged normals and a true per-pixel
 // depth buffer. Limiting the tile size keeps it practical on mobile.
 const softwareGeometry=new WeakMap();
 let tile,tctx,raster,depth,res=0,projected;
 function cpu(ctx,mesh,p,size,lift,yaw,bank,pitch,tilt,rise,poster=false){
  if(typeof document==='undefined')return false;
  if(!tile){tile=document.createElement('canvas');tctx=tile.getContext('2d');}
  if(!tctx)return false;
  const n=poster===2?448:poster?256:size>=100?304:128;
  if(res!==n){
   res=n;tile.width=tile.height=n;raster=tctx.createImageData(n,n);
   depth=new Float32Array(n*n);
  }
  let indexed=softwareGeometry.get(mesh);
  if(!indexed){
   const raw=geometry(mesh.faces,mesh.id==='rift-wake'),unique=[],indices=[],known=new Map();
   for(let i=0;i<raw.length;i+=11){
    const v=raw.subarray(i,i+11),key=v.join(',');
    let index=known.get(key);
    if(index===undefined){index=unique.length/11;known.set(key,index);unique.push(...v);}
    indices.push(index);
   }
   indexed={data:new Float32Array(unique),indices:new Uint32Array(indices)};
   softwareGeometry.set(mesh,indexed);
  }
  const {data,indices}=indexed;
  const count=data.length/11;
  if(!projected||projected.length<count*6)projected=new Float32Array(count*6);
  const pix=raster.data;pix.fill(0);depth.fill(-Infinity);
  const cy=Math.cos(yaw),sy=Math.sin(yaw),cb=Math.cos(bank),sb=Math.sin(bank),cp=Math.cos(pitch),sp=Math.sin(pitch);
  const radius=n/2.1;
  const sx=sy*cp,sz=sy*sp,cx=cy*cp,cz=cy*sp;
  for(let i=0,j=0;i<data.length;i+=11,j+=6){
   const x=data[i],y=data[i+1],z=data[i+2],nx=data[i+3],ny=data[i+4],nz=data[i+5];
   const wy=y*cb-z*sb,wz=y*sb+z*cb,wyN=ny*cb-nz*sb,wzN=ny*sb+nz*cb;
   const u=x*cx-wz*cz-wy*sy,v=x*sx-wz*sz+wy*cy,w=x*sp+wz*cp;
   let nx2=nx*cx-wzN*cz-wyN*sy,ny2=nx*sx-wzN*sz+wyN*cy,nz2=nx*sp+wzN*cp;
   const dep=v*rise+w*tilt,d=radius/(1-dep*.155);
   projected[j]=n*.5+u*d;projected[j+1]=n*.5+(v*tilt-w*rise)*d;projected[j+2]=dep;
   if(ny2*rise+nz2*tilt<0){nx2=-nx2;ny2=-ny2;nz2=-nz2;}
   const lit=Math.max(0,-.486*nx2-.410*ny2+.720*nz2),rim=Math.max(0,.535*nx2+.639*ny2+.552*nz2);
   const hh=Math.max(0,Math.min(1,-.315*nx2+(rise*.65-.266)*ny2+(tilt*.65+.468)*nz2));
   const g=data[i+9],emit=data[i+10],hot=Math.pow(hh,32-17*g)*g*.62;
   const fresnel=Math.pow(Math.max(0,1-ny2*rise-nz2*tilt),3)*g*.24,lo=.44+.60*lit+.25*rim;
   projected[j+3]=255*((data[i+6]*lo+hot*.79+fresnel*.35)*(1-emit)+(data[i+6]*1.10+.05)*emit);
   projected[j+4]=255*((data[i+7]*lo+hot*.86+fresnel*.21)*(1-emit)+(data[i+7]*1.10+.02)*emit);
   projected[j+5]=255*((data[i+8]*lo+hot+fresnel*.70)*(1-emit)+(data[i+8]*1.10+.075)*emit);
  }
  for(let t=0;t<indices.length;t+=3){
   const i=indices[t]*6,j=indices[t+1]*6,l=indices[t+2]*6;
   const x0=projected[i],y0=projected[i+1],x1=projected[j],y1=projected[j+1],x2=projected[l],y2=projected[l+1];
   const u=x1-x0,v=y1-y0,w=x2-x0,q=y2-y0,den=u*q-v*w;if(Math.abs(den)<.0001)continue;
   const xMin=Math.max(0,Math.ceil(Math.min(x0,x1,x2)-.5)),xMax=Math.min(n-1,Math.floor(Math.max(x0,x1,x2)-.5));
   const yMin=Math.max(0,Math.ceil(Math.min(y0,y1,y2)-.5)),yMax=Math.min(n-1,Math.floor(Math.max(y0,y1,y2)-.5));
   if(xMax<xMin||yMax<yMin)continue;
   const du=q/den,dv=-v/den;
   const z=projected[i+2],zu=projected[j+2]-z,zv=projected[l+2]-z;
   const R=projected[i+3],G=projected[i+4],B=projected[i+5];
   const ru=projected[j+3]-R,rv=projected[l+3]-R,gu=projected[j+4]-G,gv=projected[l+4]-G,bu=projected[j+5]-B,bv=projected[l+5]-B;
   for(let y=yMin;y<=yMax;y++){
    const dx=xMin+.5-x0,dy=y+.5-y0;
    let b=(dx*q-dy*w)/den,c=(u*dy-v*dx)/den,k=y*n+xMin;
    for(let x=xMin;x<=xMax;x++,k++,b+=du,c+=dv){
     if(b<-.00002||c<-.00002||b+c>1.00002)continue;
     const d=z+b*zu+c*zv;if(d<depth[k])continue;
     depth[k]=d;const j=k*4;pix[j]=R+b*ru+c*rv;pix[j+1]=G+b*gu+c*gv;pix[j+2]=B+b*bu+c*bv;pix[j+3]=255;
    }
   }
  }
  tctx.putImageData(raster,0,0);
  const span=size*2.1;ctx.drawImage(tile,p.x-span/2,p.y-lift-span/2,span,span);
  return true;
 }
 let state,disabled=false;
 function init(){
  if(typeof document==='undefined')return null;
  const canvas=document.createElement('canvas');
  const g=canvas.getContext('webgl',{alpha:true,antialias:true,depth:true,preserveDrawingBuffer:true,premultipliedAlpha:true});
  if(!g)return null;
  const shader=(t,src)=>{const sh=g.createShader(t);g.shaderSource(sh,src);g.compileShader(sh);if(!g.getShaderParameter(sh,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(sh));return sh;};
  const program=g.createProgram();g.attachShader(program,shader(g.VERTEX_SHADER,vsrc));g.attachShader(program,shader(g.FRAGMENT_SHADER,fsrc));g.linkProgram(program);
  if(!g.getProgramParameter(program,g.LINK_STATUS))throw Error(g.getProgramInfoLog(program));
  const params=Object.fromEntries(['yaw','bank','pitch','view','span'].map(n=>[n,g.getUniformLocation(program,n)]));
  const attrs=['aPosition','aNormal','aColor','aFinish'].map(n=>g.getAttribLocation(program,n));
  const cache=new WeakMap();canvas.addEventListener('webglcontextlost',()=>{disabled=true;});
  return {canvas,g,program,params,attrs,cache};
 }
 function render(ctx,mesh,p,size,lift,yaw,bank,pitch,tilt,rise,poster=false){
  if(disabled)return cpu(ctx,mesh,p,size,lift,yaw,bank,pitch,tilt,rise,poster);
  try{
   if(!state)state=init();
   if(!state){disabled=true;return cpu(ctx,mesh,p,size,lift,yaw,bank,pitch,tilt,rise,poster);}
   const {canvas,g,program,params,attrs,cache}=state;
   if(g.isContextLost())return cpu(ctx,mesh,p,size,lift,yaw,bank,pitch,tilt,rise,poster);
   const pixels=poster===2?576:poster||size>=100?448:208;
   if(canvas.width!==pixels||canvas.height!==pixels){canvas.width=pixels;canvas.height=pixels;}
   g.viewport(0,0,pixels,pixels);g.useProgram(program);g.enable(g.DEPTH_TEST);g.depthFunc(g.LEQUAL);
   g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);
   let item=cache.get(mesh);
   if(!item){
    const data=geometry(mesh.faces,mesh.id==='rift-wake'),buffer=g.createBuffer();
    g.bindBuffer(g.ARRAY_BUFFER,buffer);g.bufferData(g.ARRAY_BUFFER,data,g.STATIC_DRAW);
    item={buffer,count:data.length/11};cache.set(mesh,item);
   }else g.bindBuffer(g.ARRAY_BUFFER,item.buffer);
   attrs.forEach((loc,i)=>{g.enableVertexAttribArray(loc);g.vertexAttribPointer(loc,i===3?2:3,g.FLOAT,false,44,12*i);});
   g.uniform2f(params.yaw,Math.cos(yaw),Math.sin(yaw));g.uniform2f(params.bank,Math.cos(bank),Math.sin(bank));
   g.uniform2f(params.pitch,Math.cos(pitch),Math.sin(pitch));g.uniform2f(params.view,tilt,rise);
   g.uniform1f(params.span,2/2.10);g.drawArrays(g.TRIANGLES,0,item.count);
   const span=size*2.10;
   ctx.drawImage(canvas,p.x-span/2,p.y-lift-span/2,span,span);
   return true;
  }catch(_){disabled=true;return cpu(ctx,mesh,p,size,lift,yaw,bank,pitch,tilt,rise,poster);}
 }
 return {render,geometry};
})();
