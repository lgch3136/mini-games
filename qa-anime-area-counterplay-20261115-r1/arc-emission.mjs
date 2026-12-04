import {spellTint} from "./surface-impact.mjs?v=resonance2";

// Only revealed units and confirmed contacts reach this view. One pool supplies
// the field and the studio with the same hand-scale energy and contact accents.
export function arcEmission(T,scene,floor){
  const capacity=18,geometry=new T.InstancedBufferGeometry();
  geometry.setAttribute("position",new T.Float32BufferAttribute([-1,-1,0,1,-1,0,-1,1,0,1,1,0],3));geometry.setIndex([0,1,2,2,1,3]);
  function attribute(name){
    const value=new T.InstancedBufferAttribute(new Float32Array(4*capacity),4).setUsage(T.DynamicDrawUsage);
    geometry.setAttribute(name,value);return value;
  }
  const socket=attribute("socket"),ink=attribute("ink"),timing=attribute("timing");
  const material=new T.RawShaderMaterial({glslVersion:T.GLSL3,transparent:true,depthWrite:false,
    depthTest:true,blending:T.AdditiveBlending,toneMapped:false,vertexShader:`precision highp float;
    uniform mat4 modelViewMatrix,projectionMatrix;in vec3 position;in vec4 socket,ink,timing;
    out vec2 uv;out vec4 dye;out vec4 beat;
    void main(){vec4 c=modelViewMatrix*vec4(socket.xyz,1.);uv=position.xy;dye=ink;beat=timing;c.xy+=uv*socket.w;gl_Position=projectionMatrix*c;}`,
    fragmentShader:`precision highp float;in vec2 uv;in vec4 dye,beat;out vec4 paint;
    void main(){
      float r=length(uv);if(r>1.)discard;float t=beat.x,style=beat.y,phase=beat.z,h=beat.w;
      float angle=atan(uv.y,uv.x),aa=max(fwidth(r),.011);
      float corona=exp(-6.8*r*r)*(1.-smoothstep(.68,1.,r));
      float core=exp(-35.*r*r),edge=0.,grain=0.;
      if(style<.5){
        float spin=h<.5?3.:h<1.5?1.:2.;
        float ring=.38+.088*sin(spin*angle+phase*1.7)+.043*sin(2.*angle-phase);
        edge=1.-smoothstep(aa,aa+.065,abs(r-ring));
        grain=pow(.5+.5*sin(3.*angle-8.*r+phase*2.),4.)*exp(-4.*r);
      }else if(style<1.5){
        float ring=.20+.58*t;
        float tear=.90+.10*cos(angle*3.+phase*.18);
        edge=(1.-smoothstep(aa,aa+.060,abs(r*tear-ring)))*(.52+.48*sin(angle+.5)*sin(angle+.5));
        corona*=.56;core*=.57;
      }else if(style>2.5){
        float spin=phase+t*3.8;vec2 orbit=.21*(1.-t)*vec2(cos(spin),sin(spin));
        float lobes=exp(-18.*dot(uv-orbit,uv-orbit))+exp(-18.*dot(uv+orbit,uv+orbit));
        edge=lobes*.28;grain=.14*(1.+cos(2.*angle+9.*r-spin))*corona;
        core=exp(-26.*r*r)*(.32+.49*t);
      }else{
        float sparks=pow(max(0.,cos(angle*(h>3.5?5.:7.)+.6*sin(3.*angle)+phase*.16)),11.);
        edge=sparks*smoothstep(.09,.20,r)*(1.-smoothstep(.34+.30*t,.85,r));
        corona*=.69;
      }
      vec3 hue=mix(dye.rgb,vec3(1.,.98,.93),min(.96,core*.96+edge*.33));
      if(style>2.5){
        vec2 axis=vec2(cos(phase+t*3.8),sin(phase+t*3.8));
        vec3 poles=mix(vec3(.27,.57,1.),vec3(.94,.28,.77),smoothstep(-.29,.29,dot(uv,axis)));
        hue=mix(poles,hue,.35+.44*core);
      }
      float brightness=(.24*corona+.86*core+.65*edge+.44*grain)*dye.a;
      paint=vec4(hue,clamp(brightness,0.,1.));}`});
  const mesh=new T.Mesh(geometry,material);mesh.visible=false;mesh.frustumCulled=false;mesh.renderOrder=5;scene.add(mesh);
  const pulses=Array.from({length:capacity},()=>({end:-1})),point=new T.Vector3();
  let cursor=0,last=0,clock=-1,n=0;
  function put(x,y,z,size,tint,alpha,t,style,phase,hero){
    if(n===capacity||!Number.isFinite(x+y+z+size)||size<=0)return;
    socket.setXYZW(n,x,y,z,size);ink.setXYZW(n,tint[0],tint[1],tint[2],alpha);timing.setXYZW(n++,t,style,phase,hero);
  }
  function reset(){cursor=last=0;clock=-1;for(const p of pulses)p.end=-1;geometry.instanceCount=0;mesh.visible=false;}
  function draw(view,handOf){
    const now=view.time;if(now<clock)reset();clock=now;n=0;
    for(const e of view.events){
      if(e.id<=last)continue;last=e.id;
      const slot=e.skillIndex??e.skill,tint=spellTint(e.hero,slot);
      if(!tint||e.unknownOrigin||e.sceneryOnly)continue;
      const hit=e.type==="hit"&&e.damage>0,release=e.type==="burst"&&e.hero!==4;
      if(!hit&&!release)continue;
      let x,z,y;
      if(hit){x=e.contactX??e.targetX;z=e.contactZ??e.targetZ;if(!Number.isFinite(x+z))continue;y=floor(x,z)+(e.contactHeight??.90);}
      else{
        const hand=handOf?.(e.source);
        if(hand){hand.getWorldPosition(point);x=point.x;y=point.y;z=point.z;}
        else{x=e.fromX??e.x;z=e.fromZ??e.z;if(!Number.isFinite(x+z))continue;y=floor(x,z)+1.10;}
      }
      const duration=hit?.23:.30,start=e.time??now;
      if(release&&e.hero===2&&(slot===0||slot===2)&&Number.isFinite(e.x+e.z)){
        Object.assign(pulses[cursor++%capacity],{x:e.x,y:floor(e.x,e.z)+.82,z:e.z,tint,start,end:start+.41,duration:.41,hero:e.hero,size:slot===2?.65:.42,style:3});
      }
      Object.assign(pulses[cursor++%capacity],{x,y,z,tint,start,end:start+duration,duration,hero:e.hero,size:hit?(e.hero===4?.56:.68):(slot===2?.93:.67),style:hit?2:1});
    }
    for(const unit of view.units??[]){
      const a=unit.action;
      if(unit.kind!=="hero"||unit.hero===4||unit.dead||unit.sceneryOnly||a?.kind!=="skill"||a.resolved||!(a.windup>0))continue;
      const hand=handOf?.(unit.id),tint=spellTint(unit.hero,a.skillIndex);if(!hand||!tint)continue;
      hand.getWorldPosition(point);
      const t=Math.max(0,Math.min(1,a.elapsed/a.windup)),size=(a.skillIndex===2?.54:.37)*(.36+.64*t);
      put(point.x,point.y,point.z,size,tint,.42+.56*t,t,0,now*13,unit.hero);
    }
    for(const p of pulses){
      if(p.end<=now)continue;const t=Math.max(0,(now-p.start)/p.duration);
      put(p.x,p.y,p.z,p.size*(.60+.45*t),p.tint,1-t*t,t,p.style,p.start*10,p.hero);
    }
    geometry.instanceCount=n;mesh.visible=n>0;
    if(n)for(const attr of [socket,ink,timing]){attr.clearUpdateRanges();attr.addUpdateRange(0,n*4);attr.needsUpdate=true;}
  }
  return {draw,reset,dispose(){geometry.dispose();material.dispose();mesh.removeFromParent();}};
}
