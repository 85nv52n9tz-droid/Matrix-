/* Stable occlusion for small polygon meshes, compiled once per hull. */
window.ViceMeshOrder=(()=>{
 'use strict';
 const EPS=1e-5;
 function plane(pts){
  let best=0,n=null;const p=pts[0];
  for(let i=1;i<pts.length-1;i++){
   const q=pts[i],r=pts[i+1],ax=q[0]-p[0],ay=q[1]-p[1],az=q[2]-p[2],bx=r[0]-p[0],by=r[1]-p[1],bz=r[2]-p[2];
   const x=ay*bz-az*by,y=az*bx-ax*bz,z=ax*by-ay*bx,m=Math.hypot(x,y,z);
   if(m>best){best=m;n=[x/m,y/m,z/m];}
  }
  return n&&best>EPS?[...n,-(n[0]*p[0]+n[1]*p[1]+n[2]*p[2])]:null;
 }
 const signed=(p,q)=>p[0]*q[0]+p[1]*q[1]+p[2]*q[2]+p[3];
 function side(p,vertices){
  let front=false,back=false;
  for(const v of vertices){const d=signed(p,v);if(d>EPS)front=true;if(d< -EPS)back=true;}
  return (front?1:0)|(back?2:0);
 }
 function split(p,f){
  const front=[],back=[],pts=f.pts;
  for(let i=0;i<pts.length;i++){
   const a=pts[i],b=pts[(i+1)%pts.length],da=signed(p,a),db=signed(p,b);
   if(da>=-EPS)front.push(a);if(da<=EPS)back.push(a);
   if((da>EPS&&db< -EPS)||(da< -EPS&&db>EPS)){
    const f=da/(da-db),q=a.map((c,j)=>c+(b[j]-c)*f);front.push(q);back.push(q);
   }
  }
  return [front,back].map(pts=>({index:f.index,pts,partial:true,p:f.p}));
 }
 function compile(faces){
  let fragments=faces.length;
  function branch(list,depth=0){
   if(!list.length)return null;
   if(depth>65||fragments>faces.length*18)return {leaf:list};
   let idx=-1,cost=Infinity;
   const step=Math.max(1,Math.floor(list.length/12));
   for(let i=0;i<list.length;i+=step){
    const p=list[i].p;if(!p)continue;
    let f=0,b=0,s=0;
    for(let j=0;j<list.length;j++)if(i!==j){
     const hit=side(p,list[j].pts);if(hit===1)f++;else if(hit===2)b++;else if(hit===3)s++;
    }
    const score=s*8+Math.abs(f-b)*.34;
    if(score<cost){idx=i;cost=score;if(score===0)break;}
   }
   if(idx<0)return {leaf:list};
   const seed=list[idx],p=seed.p,front=[],back=[],on=[seed];
   for(let i=0;i<list.length;i++)if(i!==idx){
    const f=list[i],flag=side(p,f.pts);
    if(flag===3){
     const [u,v]=split(p,f);if(u.pts.length>=3)front.push(u);if(v.pts.length>=3)back.push(v);fragments++;
    }else if(flag===1)front.push(f);else if(flag===2)back.push(f);else on.push(f);
   }
   on.sort((a,b)=>a.index-b.index);
   return {p,on,f:branch(front,depth+1),b:branch(back,depth+1)};
  }
  return branch(faces.map(({points},index)=>({index,pts:points,partial:false,p:plane(points)})));
 }
 function walk(node,eye,emit,depthOf){
  if(!node)return;
  if(node.leaf){
   for(const f of [...node.leaf].sort((a,b)=>depthOf(a)-depthOf(b)||a.index-b.index))emit(f);
   return;
  }
  const near=signed(node.p,eye)>=0;
  walk(near?node.b:node.f,eye,emit,depthOf);
  node.on.forEach(emit);
  walk(near?node.f:node.b,eye,emit,depthOf);
 }
 return {compile,walk};
})();
