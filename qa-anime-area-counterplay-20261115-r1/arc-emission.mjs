import {spellWake} from "./spell-wake.mjs?v=overture3";
import {spellTint} from "./surface-impact.mjs?v=turntable1";

// Only revealed units and confirmed contacts reach this view. One pool supplies
// the field and the studio with the same hand-scale energy and contact accents.
export function arcEmission(T,scene,floor){
  const wake=spellWake(T,scene,floor);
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
    float band(float d,float width){return 1.-smoothstep(width,width+max(fwidth(d),.009),abs(d));}
    void main(){
      float r=length(uv);if(r>1.)discard;
      float t=beat.x,style=beat.y,spin=beat.z,h=floor(beat.w+.01),slot=floor(fract(beat.w)*8.+.2);
      float a=atan(uv.y,uv.x),fall=1.-smoothstep(.68,1.,r);
      float glow=exp(-5.9*r*r)*fall,core=exp(-29.*r*r),line=0.,peak=0.;
      vec3 hue=dye.rgb;
      if(style<.5&&h<.5){
        // Spherical latitude lines wind around three differently tilted axes.
        // The rear hemisphere stops at the limb. Bright strokes cross the
        // darker blue body instead of adding several flat concentric rings.
        float radius=.64,z=sqrt(max(0.,radius*radius-r*r));
        vec3 n=vec3(uv,z)/radius;
        float sphere=1.-smoothstep(radius-fwidth(r),radius+fwidth(r),r);
        float current=0.;
        for(int k=0;k<3;k++){
          float j=float(k),phase=spin*1.68+2.0944*j;
          vec3 axis=normalize(vec3(cos(phase*.34+j),.38+.36*sin(j*2.+.7),sin(phase*.34+j)));
          vec3 x=normalize(cross(axis,vec3(0.,1.,0.))),y=cross(axis,x);
          float lon=atan(dot(n,y),dot(n,x));
          float stripe=dot(axis,n)-.20*sin(lon*2.+phase)-.22*cos(phase+1.5);
          current=max(current,band(stripe,.037+.025*sin(lon+phase))*(.57+.43*n.z));
        }
        hue=mix(vec3(.08,.43,.97),vec3(.52,.95,1.),current);
        line=current*sphere+.24*band(r-radius,.010)*sphere;
        peak=.52*line+.25*core;glow=glow*.46+sphere*(.21+.17*n.z);
      }else if((style<.5||style>2.5)&&h>1.5&&h<2.5&&slot>1.5){
        // Two chromatic lobes approach a common centre. The central seam
        // becomes violet and briefly white at the instant of convergence.
        float join=style>2.5?smoothstep(.03,.54,t):smoothstep(.05,1.,t);
        vec2 dir=vec2(cos(spin*.44),sin(spin*.44));
        vec2 offset=dir*mix(.33,.052,join);
        float b=exp(-14.*dot(uv-offset,uv-offset)),red=exp(-14.*dot(uv+offset,uv+offset));
        hue=(b*vec3(.17,.49,1.)+red*vec3(1.,.14,.47))/max(.004,b+red);
        line=band(r-.42-.083*sin(3.*a-spin),.020)*(.48+.52*join);
        peak=min(b,red)*join+.27*line;glow=.48*(b+red)+.15*glow;core*=.44;
      }else if(style>1.5&&style<2.5){
        // A short, asymmetric contact fan. Rubber impacts are warm paper
        // flecks and displaced dust, with almost no central light.
        float teeth=h>3.5?5.:7.,front=.32+.38*t;
        float lobes=pow(max(0.,cos(teeth*a+.62*sin(3.*a)+spin)),12.);
        float sweep=.82+.18*cos(a-spin);
        line=lobes*smoothstep(.05,.17,r)*(1.-smoothstep(front*.70,front,r*sweep));
        peak=line*(1.-t)*.83;
        if(h>3.5){hue=vec3(.98,.71,.45);glow*=.21;core*=.19;}
      }else if(style>.5&&style<1.5){
        float radius=.17+.60*(1.-(1.-t)*(1.-t)),tear=.89+.11*cos(3.*a+.34*spin);
        float arcs=smoothstep(-.45,.44,cos(3.*a+.9*t+spin*.32));
        line=band(r*tear-radius,.021+.025*(1.-t))*arcs;
        peak=.59*line;glow*=.61;core*=.59;
      }else if(style<.5&&h>2.5&&h<3.5&&slot>1.5){
        // Short jets spiral into the palms, exposing a crescent of saturated
        // blue between the white core and the clear outer air.
        float spiral=a+4.8*r-1.12*spin;
        float jets=pow(max(0.,cos(3.*spiral)),8.)*(1.-smoothstep(.42,.97,r));
        line=jets*smoothstep(.11,.30,r)+.64*band(r-(.26+.12*t),.016);
        float edge=exp(-25.*(r-.27)*(r-.27));
        hue=mix(vec3(.10,.38,1.),vec3(.30,.94,1.),edge);
        core=exp(-39.*r*r);peak=.93*core+.46*line;glow*=.74;
      }else if(h>5.5&&style<.5){
        float blades=pow(.5+.5*cos(16.*a-spin*1.5),4.);
        line=band(r-(.49+.075*blades),.035)+.55*band(r-.29,.018);
        hue=mix(vec3(.14,.62,.96),vec3(.70,.96,1.),blades);
        peak=line*.84;glow*=.62;
      }else if(h>0.5&&h<1.5){
        line=band(r-(.34+.09*t),.024)*(1.-smoothstep(.47,.94,t));
        glow*=.48;peak=.23*line+.48*core;
      }else{
        float fingers=.5+.5*cos(4.*a-.75*spin+.60*sin(7.*r+spin));
        line=pow(fingers,7.)*exp(-6.*r*r)*smoothstep(.06,.20,r);
        peak=line*.75+core*.56;
      }
      float opacity=(.49*glow+.70*core+.86*line)*dye.a;
      paint=vec4(mix(hue,vec3(1.,.985,.96),clamp(peak,0.,.96)),clamp(opacity,0.,1.));
    }`});
  const mesh=new T.Mesh(geometry,material);mesh.visible=false;mesh.frustumCulled=false;mesh.renderOrder=5;scene.add(mesh);
  const pulses=Array.from({length:capacity},()=>({end:-1})),point=new T.Vector3();
  let cursor=0,last=0,clock=-1,n=0;
  function put(x,y,z,size,tint,alpha,t,style,phase,hero){
    if(n===capacity||!Number.isFinite(x+y+z+size)||size<=0)return;
    socket.setXYZW(n,x,y,z,size);ink.setXYZW(n,tint[0],tint[1],tint[2],alpha);timing.setXYZW(n++,t,style,phase,hero);
  }
  function reset(){wake.reset();cursor=last=0;clock=-1;for(const p of pulses)p.end=-1;geometry.instanceCount=0;mesh.visible=false;}
  function draw(view,handOf){
    const now=view.time;if(now<clock)reset();clock=now;n=0;wake.draw(view,handOf);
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
        Object.assign(pulses[cursor++%capacity],{x:e.x,y:floor(e.x,e.z)+.82,z:e.z,tint,start,end:start+.41,duration:.41,hero:e.hero,slot,follow:null,size:slot===2?.65:.42,style:3});
      }
      Object.assign(pulses[cursor++%capacity],{x,y,z,tint,start,end:start+duration,duration,hero:e.hero,slot,follow:release&&e.hero===0&&slot===0?e.source:null,size:hit?(e.hero===4?.56:.68):(slot===2?.93:.67),style:hit?2:1});
    }
    for(const unit of view.units??[]){
      const a=unit.action;
      if(unit.kind!=="hero"||unit.hero===4||unit.dead||unit.sceneryOnly||a?.kind!=="skill"||a.resolved||!(a.windup>0))continue;
      const hand=handOf?.(unit.id),tint=spellTint(unit.hero,a.skillIndex);if(!hand||!tint)continue;
      hand.getWorldPosition(point);
      const t=Math.max(0,Math.min(1,a.elapsed/a.windup)),size=(unit.hero===6&&a.skillIndex===2?.40:a.skillIndex===2?.57:unit.hero===0?.29:.37)*(.42+.58*t);
      put(point.x,point.y,point.z,size,tint,.42+.56*t,t,0,now*10,unit.hero+a.skillIndex*.125);
    }
    for(const p of pulses){
      if(p.end<=now)continue;const t=Math.max(0,(now-p.start)/p.duration);
      if(p.follow!=null){
        const hand=handOf?.(p.follow);if(!hand)continue;hand.getWorldPosition(point);
        put(point.x,point.y,point.z,.31*(1.-.32*t),p.tint,1-t*t,t,0,now*10,0);continue;
      }
      put(p.x,p.y,p.z,p.size*(.60+.45*t),p.tint,1-t*t,t,p.style,p.start*10,p.hero+p.slot*.125);
    }
    geometry.instanceCount=n;mesh.visible=n>0;
    if(n)for(const attr of [socket,ink,timing]){attr.clearUpdateRanges();attr.addUpdateRange(0,n*4);attr.needsUpdate=true;}
  }
  return {draw,reset,dispose(){wake.dispose();geometry.dispose();material.dispose();mesh.removeFromParent();}};
}
