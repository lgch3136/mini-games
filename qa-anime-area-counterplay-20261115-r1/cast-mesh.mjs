// All parts share an indexed skinned surface. Section radii, garment seams and
// face curves are authored in standing-height units, then bound to the action rig.
export function castMesh(T,height,detail){
  const xyz=[],rgb=[],finish=[],joints=[],weights=[],faces=[],blink=[],grip=[],paint=new Map();
  const vec=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),two=Math.PI*2;
  let faceFold=null,handFold=null;
  function colour(hex){
    if(!paint.has(hex))paint.set(hex,new T.Color(hex));
    return paint.get(hex);
  }
  function point(p,c,b,mat=0,tone=1){
    const col=colour(c),i=xyz.length/3;
    xyz.push(p.x*height,p.y*height,p.z*height);rgb.push(col.r*tone,col.g*tone,col.b*tone);finish.push(mat);
    const bind=typeof b==="number"?[b,b,0]:b;
    joints.push(bind[0],bind[1],0,0);weights.push(1-bind[2],bind[2],0,0);
    blink.push(0,faceFold?(faceFold(p)-p.y)*height:0,0);
    const delta=handFold?handFold(p):null;grip.push(delta?delta.x*height:0,delta?delta.y*height:0,delta?delta.z*height:0);
    return i;
  }
  function grid(u,v,callback,reverse=false,closed=false){
    const base=xyz.length/3,columns=closed?u:u+1;
    for(let j=0;j<=v;j++)for(let i=0;i<columns;i++)callback(i/u,j/v,i,j);
    for(let j=0;j<v;j++)for(let i=0;i<u;i++){
      const a=base+j*columns+i,b=base+j*columns+(i+1)%columns,c=a+columns,d=b+columns;
      if(reverse)faces.push(a,c,b,b,c,d);else faces.push(a,b,c,b,d,c);
    }
  }
  function loft(rings,c,b,mat=0,n=detail?28:15,shape=null){
    grid(n,rings.length-1,(u,v,i,j)=>{
      const [y,rx,rz,x=0,z=0]=rings[j],theta=u*two;
      const p=vec(x+rx*Math.sin(theta),y,z+rz*Math.cos(theta));
      const tone=shape?shape(p,theta,v):1;
      point(p,c,typeof b==="function"?b(p.y):b,mat,tone??1);
    },false,true);
  }
  function oval(at,r,c,b,mat=0,n=detail?16:11,m=detail?10:7,rot=0){
    const cs=Math.cos(rot),sn=Math.sin(rot);
    grid(n,m,(u,v)=>{
      const az=u*two,lat=(v-.5)*Math.PI,x=r[0]*Math.cos(lat)*Math.sin(az),y=r[1]*Math.sin(lat);
      point(vec(at[0]+cs*x-sn*y,at[1]+sn*x+cs*y,at[2]+r[2]*Math.cos(lat)*Math.cos(az)),c,b,mat);
    },false,true);
  }
  function tube(points,r,c,b,mat=0,n=detail?8:5){
    const path=points.map(p=>Array.isArray(p)?vec(...p):p),right=vec(),up=vec(),axis=vec();
    let prev=vec(1,0,0);
    grid(n,path.length-1,(u,v,i,j)=>{
      if(!i){
        axis.subVectors(path[Math.min(path.length-1,j+1)],path[Math.max(0,j-1)]).normalize();
        right.copy(prev).addScaledVector(axis,-prev.dot(axis));
        if(right.lengthSq()<.01)right.set(0,0,1).addScaledVector(axis,-axis.z);
        right.normalize();up.crossVectors(axis,right).normalize();prev.copy(right);
      }
      const radius=typeof r==="number"?r:r[j],a=u*two;
      const p=path[j].clone().addScaledVector(right,radius*Math.cos(a)).addScaledVector(up,radius*Math.sin(a));
      point(p,c,typeof b==="function"?b(p.y):b,mat);
    },false,true);
  }
  function patch(rows,c,b,mat=0){
    const a=xyz.length/3;
    for(const row of rows)for(const p of row)point(Array.isArray(p)?vec(...p):p,c,typeof b==="function"?b(p.y??p[1]):b,mat);
    const n=rows[0].length;for(let j=0;j<rows.length-1;j++)for(let i=0;i<n-1;i++){
      const k=a+j*n+i;faces.push(k,k+1,k+n,k+1,k+n+1,k+n);
    }
  }
  function bake(){
    const geom=new T.BufferGeometry();
    for(const [name,data,size] of [["position",xyz,3],["color",rgb,3],["castFinish",finish,1],["skinWeight",weights,4]])geom.setAttribute(name,new T.Float32BufferAttribute(data,size));
    geom.setAttribute("skinIndex",new T.Uint16BufferAttribute(joints,4));geom.setIndex(faces);
    geom.morphTargetsRelative=true;geom.morphAttributes.position=[new T.Float32BufferAttribute(grip,3),new T.Float32BufferAttribute(blink,3)];
    geom.computeVertexNormals();geom.computeBoundingBox();geom.computeBoundingSphere();geom.userData.sharedStudy=true;
    return geom;
  }
  return {vec,point,grid,loft,oval,tube,patch,bake,detail,height,colour,
    blinkAt(fn){faceFold=fn;},curlAt(fn){handFold=fn;}};
}
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
export const mix=(a,b,f)=>a+(b-a)*f;
export function sections(rows,y){
  const j=rows.findIndex(r=>r[0]>=y);
  if(j<=0)return j===0?rows[0].slice(1):rows.at(-1).slice(1);
  const a=rows[j-1],b=rows[j],t=(y-a[0])/(b[0]-a[0]);return a.slice(1).map((q,i)=>mix(q,b[i+1],t));
}
