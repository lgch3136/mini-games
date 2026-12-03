// The simulation owns horizontal position, contact and damage. The render path
// starts at the visible weapon socket and meets the receiver at its collision rim.
const clamp=x=>Math.max(0,Math.min(1,x));
export function shotCourse(out,shot,target,floor,socket){
  const v=shot.visual,form=v.formation,tx=target?.x??v.targetX,tz=target?.z??v.targetZ;
  const dx=tx-shot.x,dz=tz-shot.z,length=Math.hypot(dx,dz),yaw=length>.001?Math.atan2(dx,dz):v.face||0;
  const travel=Math.hypot(shot.x-v.fromX,shot.z-v.fromZ);
  const left=Math.max(0,length-(target?.radius??v.hitRadius??.4));
  const span=Math.max(.001,travel+left),p=clamp(travel/span),sx=Math.sin(yaw),sz=Math.cos(yaw);
  const tower=v.sourceKind==="tower",caster=v.sourceKind==="hero",cart=form==="siege";
  const lead=tower?0:cart?.73:caster?.58:.46,lateral=form==="ranged"?.027:0;
  const ox=socket?socket.x-v.fromX:sx*lead+sz*lateral,oz=socket?socket.z-v.fromZ:sz*lead-sx*lateral;
  const y0=socket?.y??(floor(v.fromX,v.fromZ)+(v.muzzleHeight??(cart?.96:caster?1.25:1.105)));
  const y1=floor(tx,tz)+(target?.copterActive?1.4:v.hitHeight??(target?.kind==="hero"?1.03:target?.formation==="siege"?.82:.69));
  const arc=tower?.16:cart?Math.min(1.45,.18*span):caster?.12:Math.min(.48,.050*span);
  const trim=(1-p)*(1-p),scaled=Math.max(.35,span-lead);
  Object.assign(out,{x:shot.x+ox*trim,z:shot.z+oz*trim,y:y0+(y1-y0)*p+4*arc*p*(1-p),
    yaw,pitch:Math.atan2(y1-y0+4*arc*(1-2*p),scaled),p,arc,span,travel,dx:sx,dz:sz});
  return out;
}

// Four-sided tapered ribbons stay legible from the follow camera, watch camera and in portrait.
export function airTrails(T,scene){
  const cap=64,steps=6,sides=4,verts=cap*(steps+1)*sides;
  const positions=new T.BufferAttribute(new Float32Array(verts*3),3).setUsage(T.DynamicDrawUsage);
  const pigment=new T.BufferAttribute(new Float32Array(verts*4),4).setUsage(T.DynamicDrawUsage),index=[];
  for(let s=0;s<cap;s++)for(let j=0;j<steps;j++)for(let k=0;k<sides;k++){
    const a=(s*(steps+1)+j)*sides+k,b=(s*(steps+1)+j)*sides+(k+1)%sides;index.push(a,b,a+4,b,b+4,a+4);
  }
  const geometry=new T.BufferGeometry();geometry.setAttribute("position",positions);geometry.setAttribute("trailDye",pigment);geometry.setIndex(index);
  const material=new T.ShaderMaterial({transparent:true,depthWrite:false,forceSinglePass:true,side:T.DoubleSide,
    vertexShader:'attribute vec4 trailDye;varying vec4 dye;void main(){dye=trailDye;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec4 dye;void main(){gl_FragColor=dye;}'});
  const mesh=new T.Mesh(geometry,material);mesh.frustumCulled=false;mesh.renderOrder=3;mesh.visible=false;scene.add(mesh);
  let used=0;const colour=new T.Color();
  return {begin(){used=0;},add(p,kind,hex){
    if(used>=cap)return;
    const arrow=kind==="bolt",cart=kind==="shell",tower=kind==="tower";
    const tail=Math.min(arrow?.90:cart?1.67:tower?1.75:1.32,p.travel*.92);
    if(tail<.075)return;
    colour.setHex(arrow?0xd9e4cc:cart?0xf6b87a:hex,T.LinearSRGBColorSpace);
    const r=arrow?.023:cart?.135:tower?.082:.094,alpha=arrow?.34:cart?.52:.73;
    const base=used++*(steps+1)*sides;
    for(let j=0;j<=steps;j++){
      const f=j/steps,d=f*tail,rad=r*(1-f*.93)*(j===0?.7:1);
      const y=p.y-Math.tan(p.pitch)*d-4*p.arc*d*d/(p.span*p.span);
      for(let k=0;k<sides;k++){
        const across=[1,0,-1,0][k]*rad,lift=[0,1,0,-1][k]*rad;
        const v=base+j*sides+k;
        positions.setXYZ(v,p.x-p.dx*d+p.dz*across,y+lift,p.z-p.dz*d-p.dx*across);
        pigment.setXYZW(v,colour.r,colour.g,colour.b,alpha*(1-f)**1.6*(k===1?.95:.68));
      }
    }
  },end(){
    mesh.visible=used>0;geometry.setDrawRange(0,used*steps*sides*6);
    if(used)for(const a of [positions,pigment]){a.clearUpdateRanges();a.addUpdateRange(0,used*(steps+1)*sides*a.itemSize);a.needsUpdate=true;}
  },dispose(){geometry.dispose();material.dispose();mesh.removeFromParent();}};
}
