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

// Fixed-distance samples keep a moving target's turn in the wake. Repeated render
// calls at one simulation instant leave the path unchanged. Each live shot owns one ring.
export class FlightHistory {
  constructor(spacing=.19,capacity=18){
    this.spacing=spacing;this.capacity=capacity;this.xyz=new Float32Array(capacity*3);
    this.count=0;this.last=0;this.carry=0;this.length=0;
  }
  append(x,y,z){
    this.last=this.count?(this.last+1)%this.capacity:0;
    const i=3*this.last;this.xyz[i]=x;this.xyz[i+1]=y;this.xyz[i+2]=z;
    this.count=Math.min(this.count+1,this.capacity);
  }
  record(x,y,z){
    const dx=x-this.x,dy=y-this.y,dz=z-this.z,step=Math.hypot(dx,dy,dz);
    if(!this.count||step>3.45){
      this.count=0;this.length=this.carry=0;this.append(x,y,z);
    }else if(step>.00001){
      for(let at=this.spacing-this.carry;at<=step+1e-8;at+=this.spacing){
        const f=Math.min(1,at/step);this.append(this.x+dx*f,this.y+dy*f,this.z+dz*f);
      }
      this.carry=(this.carry+step+1e-8)%this.spacing;
      this.length=Math.min(this.carry+(this.count-1)*this.spacing,this.length+step);
    }
    this.x=x;this.y=y;this.z=z;
  }
  read(distance,out){
    const d=Math.min(this.length,Math.max(0,distance)),xyz=this.xyz;
    let x=this.x,y=this.y,z=this.z,index=this.last,t;
    if(d<=this.carry){t=this.carry>.00001?d/this.carry:0;}
    else{
      const sections=(d-this.carry)/this.spacing;
      index=(this.last-Math.floor(sections)+this.capacity)%this.capacity;
      const i=index*3;x=xyz[i];y=xyz[i+1];z=xyz[i+2];t=sections-Math.floor(sections);
      index=(index+this.capacity-1)%this.capacity;
    }
    const i=index*3;out[0]=x+(xyz[i]-x)*t;out[1]=y+(xyz[i+1]-y)*t;out[2]=z+(xyz[i+2]-z)*t;
    return out;
  }
}

const trailProfiles={
  bolt:{id:0,length:1.20,width:.059},shell:{id:1,length:2.16,width:.172},
  tower:{id:2,length:2.48,width:.169},orb:{id:3,length:1.86,width:.144},
  football:{id:4,length:1.45,width:.165}
};
export function airTrails(T,scene){
  const cap=64,steps=10,row=(steps+1)*2,verts=cap*row;
  function attr(size){return new T.BufferAttribute(new Float32Array(verts*size),size).setUsage(T.DynamicDrawUsage);}
  const position=attr(3),tangent=attr(3),shape=attr(4),dye=attr(3),distance=attr(1),index=[];
  for(let s=0;s<cap;s++)for(let j=0;j<steps;j++){
    const a=s*row+j*2;index.push(a,a+1,a+2,a+1,a+3,a+2);
  }
  const geo=new T.BufferGeometry();geo.setAttribute("position",position);geo.setAttribute("direction",tangent);
  geo.setAttribute("profile",shape);geo.setAttribute("ink",dye);geo.setAttribute("pathLight",distance);geo.setIndex(index);
  const mat=new T.ShaderMaterial({transparent:true,premultipliedAlpha:true,depthWrite:false,forceSinglePass:true,side:T.DoubleSide,toneMapped:false,
    vertexShader:`attribute vec3 direction,ink;attribute float pathLight;varying float opticalDistance;attribute vec4 profile;varying vec3 colour;varying vec4 shape;
      void main(){
        vec4 mv=modelViewMatrix*vec4(position,1.);vec3 d=mat3(modelViewMatrix)*direction;
        vec2 axis=d.xy*max(.1,-mv.z)+mv.xy*d.z;
        vec2 side=length(axis)>.0001?normalize(vec2(-axis.y,axis.x)):vec2(1.,0.);
        mv.xy+=side*(profile.x*profile.z);gl_Position=projectionMatrix*mv;
        shape=profile;colour=ink;opticalDistance=pathLight;
      }`,
    fragmentShader:`varying float opticalDistance;varying vec3 colour;varying vec4 shape;void main(){
      float x=abs(shape.x),u=shape.y,kind=shape.w,aa=max(.03,fwidth(x)*.72);
      float core=1.-smoothstep(.08-aa,.22+aa,x),body=1.-smoothstep(.15,1.,x);
      float phase=opticalDistance;
      float packet=pow(.5+.5*cos(phase*9.8+u*2.0),5.);
      float shoulder=exp(-6.*x*x);
      float fade=(1.-u)*(1.-smoothstep(.82,1.,u));vec3 hue=colour;float alpha=0.;
      if(kind<.5){
        alpha=(.60*core+.18*body+.37*packet*shoulder)*fade;hue=mix(colour,vec3(.99,.96,.80),core*.65);
      }else if(kind<1.5){
        float swell=.61+.31*cos(20.*u+shape.x*2.2-phase*2.3)+.15*packet;
        alpha=fade*(body*swell*.61+core*.35*(1.-u));hue=mix(vec3(1.,.73,.35),vec3(.44,.50,.55),smoothstep(.10,.72,u));
      }else if(kind<2.5){
        float rail=1.-smoothstep(.065,.19+aa,abs(x-.53));alpha=fade*(.84*core+(.31+.47*packet)*rail+.20*body);
        hue=mix(colour,vec3(1.,.98,.87),core*.88);
      }else if(kind<3.5){
        float thread=1.-smoothstep(.07,.24+aa,abs(shape.x-.52*sin(u*15.-phase*2.)));
        alpha=fade*(.71*core+.54*thread+.19*body);hue=mix(colour,vec3(.94,.99,1.),core*.82);
      }else{
        float bands=pow(.5+.5*cos(19.*u+shape.x*shape.x*3.8-phase*2.8),4.);
        alpha=fade*(bands*body*.69+core*.11);hue=vec3(.91,.88,.73);
      }
      float filament=exp(-30.*abs(x-(.48+.13*sin(6.*u-phase))))*(.32+.68*packet);
      alpha+=fade*(kind<.5?.072:.17)*filament;
      hue=mix(hue,vec3(1.,.98,.91),packet*shoulder*.26);
      alpha=clamp(alpha,0.,.97);if(alpha<.012)discard;gl_FragColor=vec4(hue*alpha,alpha);
    }`});
  const mesh=new T.Mesh(geo,mat);mesh.name="真实飞行轨迹";mesh.frustumCulled=false;mesh.renderOrder=3;mesh.visible=false;scene.add(mesh);
  const samples=new Float32Array((steps+1)*3),point=[0,0,0],colour=new T.Color();let used=0;
  return {begin(){used=0;},add(history,kind,hex,travel=0){
    const style=trailProfiles[kind],length=Math.min(style.length,history.length);
    if(used===cap||length<.055)return;
    colour.setHex(kind==="bolt"?0xf5db9f:hex,T.LinearSRGBColorSpace);
    const base=used++*row;
    for(let j=0;j<=steps;j++){history.read(length*j/steps,point);samples.set(point,j*3);}
    for(let j=0;j<=steps;j++){
      const p=j*3,a=Math.max(0,p-3),b=Math.min(steps*3,p+3),u=j/steps;
      const width=style.width*(kind==="shell"?.54+.76*u:kind==="football"?.74+.20*u:1-.56*u);
      for(let side=0;side<2;side++){
        const v=base+j*2+side;
        position.setXYZ(v,samples[p],samples[p+1],samples[p+2]);
        tangent.setXYZ(v,samples[a]-samples[b],samples[a+1]-samples[b+1],samples[a+2]-samples[b+2]);
        distance.setX(v,travel*.67-length*u);shape.setXYZW(v,side*2-1,u,width,style.id);dye.setXYZ(v,colour.r,colour.g,colour.b);
      }
    }
  },end(){mesh.visible=used>0;geo.setDrawRange(0,used*steps*6);
    if(used)for(const a of [position,tangent,shape,dye,distance]){a.clearUpdateRanges();a.addUpdateRange(0,used*row*a.itemSize);a.needsUpdate=true;}
  },dispose(){mesh.removeFromParent();mat.dispose();geo.dispose();}};
}
