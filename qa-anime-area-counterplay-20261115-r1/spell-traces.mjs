import {spellContacts} from "./spell-contacts.mjs?v=sculpt2";
import {spellChoreography,strokeSurface} from "./spell-handwriting.mjs?v=sculpt2";
import {spellTint} from "./surface-impact.mjs?v=ink67b320cbdbc4";

// Each recipe describes a different path in space. Launches and actual contacts
// are separate instances so a missed shot cannot flash at an imaginary victim.
export const signatures=[
  [0,.31,.29],[1,.53,.36],[2,.78,.68],
  [3,.48,.38],[4,.76,.43],[5,.72,.52],
  [6,.66,.65],[7,.82,.51],[8,.81,.65],
  [9,.43,.23],[10,.43,.36],[11,.68,.48],
  [12,.36,.22],[13,.51,.35],[14,.77,.33],
  [15,.47,.34],[16,.69,.32],[17,.36,.18],
  [18,.48,.32],[19,.82,.56],[20,.68,.39],
  [21,.36,.30],[22,.50,.37],[23,.52,.54]
];
export function spellTraces(T,scene,ground){
  const limit=18,steps=36,strands=6,vertices=[],index=[];
  for(let lane=0;lane<strands;lane++)for(let j=0;j<=steps;j++){
    const v=vertices.length/3;vertices.push(j/steps,-1,lane,j/steps,1,lane);
    if(j<steps)index.push(v,v+1,v+2,v+2,v+1,v+3);
  }
  const geo=new T.InstancedBufferGeometry();geo.setAttribute("position",new T.Float32BufferAttribute(vertices,3));geo.setIndex(index);
  function channel(name){const x=new T.InstancedBufferAttribute(new Float32Array(limit*4),4).setUsage(T.DynamicDrawUsage);geo.setAttribute(name,x);return x;}
  const origins=channel("origin"),ends=channel("destination"),inks=channel("ink"),control=channel("control");
  const paint=new T.RawShaderMaterial({glslVersion:T.GLSL3,transparent:true,depthWrite:false,depthTest:true,side:T.DoubleSide,forceSinglePass:true,toneMapped:false,
    vertexShader:`precision highp float;uniform mat4 projectionMatrix,modelViewMatrix;
      in vec3 position;in vec4 origin,destination,ink,control;
      out vec3 hue;out vec3 film;out vec4 flow;flat out vec2 profile;
      const float TAU=6.2831853;
      ${spellChoreography}
      vec3 path(float u,float k,float t,int mode,int phase,float r){
        vec3 a=origin.xyz,b=destination.xyz,dir=normalize(b-a+vec3(.0002,0.,0.));
        vec3 w=normalize(cross(dir,abs(dir.y)>.95?vec3(0.,0.,1.):vec3(0.,1.,0.))),v=normalize(cross(w,dir));
        float ph=k*TAU/6.,pulse=sin(3.14159*u),spin=ph+TAU*u;
        vec3 ring=cos(spin)*w+sin(spin)*v;
        // Enhanced casts use existing strands. Keep the bright centre and
        // collision width legible instead of stacking another full-screen glow.
        if(control.y>.01){
          if(mode==15&&phase==3){
            float a0=ph+u*3.-t*11.;
            return mix(a,b,u)+r*(w*cos(a0)+v*sin(a0))*(.12+.52*pulse);
          }
          if(mode==8&&phase==1){
            float a0=ph+(u*6.+t*3.6)*(mod(k,2.)<1.?1.:-1.);
            return b+r*((w*cos(a0)+v*sin(a0))*(1.26-.95*smoothstep(.0,.65,t))*(.56+.6*u)
              +dir*(u-.5)*.76);
          }
          if((mode==1||mode==10||mode==13)&&phase==1){
            float a0=ph+u*5.4-t*4.;
            return mix(a,b,u)+r*(w*cos(a0)+v*sin(a0))*pulse*(.76-.61*t);
          }
          if(mode==20&&phase==1){
            float wing=(mod(k,2.)<1.?-1.:1.)*(.33+.13*floor(k*.5));
            return mix(a,b,u)+r*(k>=4.?w:v)*wing*pulse*(.6+.52*control.y+.18*sin(u*12.-t*21.));
          }
        }
        // The shuttle leaves six fine feather ribs with a tapered wake.
        // A scoring smash spreads those ribs into a wider gilded fan.
        if(phase==3&&(mode==21||mode==23)){
          float flare=mode==23?.52+.29*control.y:.26;
          float angle=ph+u*(mode==23?3.4:.83)-TAU*t;
          float feather=flare*r*(.11+.89*sqrt(max(0.,1.-u)))*(.51+.49*pulse);
          return mix(a,b,u)+feather*(w*cos(angle)+v*sin(angle))+v*r*.17*pulse;
        }
        if(phase==3){
          float ang=ph+u*(mode==17?1.2:7.5)-t*4.;
          float wake=r*(mode==17?.10:mode==18?.42:.34)*(.14+.86*u);
          return mix(a,b,u)+(w*cos(ang)+v*sin(ang))*wake*pulse;
        }
        if(phase==0)return gather(a,dir,w,v,u,k,t,mode,r);
        if(phase==2)return touch(a,dir,w,v,u,k,t,mode,r);
        float f=smoothstep(0.,.55,t),tail=smoothstep(.29,1.,t),s=mix(tail,f,u);
        vec3 track=mix(a,b,s);
        if(mode==0||mode==9||mode==15||mode==18){
          float q=spin+(mode==15?-6.:8.)*t;vec3 c=mix(a,b,smoothstep(.04,.79,t));
          if(mode==15)c.y+=r*.75*sin(3.14159*t);
          if(mode==18)return c+r*(.6+.16*mod(k,2.))*(cos(q)*w+sin(q)*dir)+v*r*(k-2.5)*.07;
          if(mode==0)return c+r*(w*cos(q)+v*sin(q)*cos(ph)+dir*sin(q)*sin(ph))*(.81+.13*sin(t*7.));
          if(mode==9)return c+r*(cos(q)*w+sin(q)*v)*(.35+.48*u)-dir*r*(1.-u)*1.42;
          return track+r*(.11+.55*pulse)*(w*cos(q)+v*sin(q))*(1.-.47*s)+v*r*.75*sin(s*3.14159);}
        if(mode==2||mode==6||mode==8){
          float q=ph+u*(mode==2?7.4:5.6)+(mode==6?-5.:3.)*t;
          vec3 h=vec3(cos(q),0.,sin(q));
          if(mode==2)return b+h*r*(.29+.77*u)*(.68+.39*t)+vec3(0.,r*(u*1.63-.65+.34*t),0.);
          if(mode==6)return b+h*r*(1.8-1.56*t)*(.43+.62*u)+vec3(0.,r*(.24+.88*pulse-.46*t),0.);
          return b+r*(w*cos(q)+v*sin(q)*cos(ph+t)+dir*sin(q)*sin(ph+t))*(.31+.79*sin(3.14159*t));}
        if(mode==3){float q=spin;float stepAt=clamp(1.34*t-.073*k,0.,1.);
          return mix(a,b,stepAt)+(w*cos(q)+v*sin(q))*r*(.18+.86*stepAt)*(.86+.07*k);}
        if(mode==4){float q=spin+t*9.;return a+vec3(cos(q),0.,sin(q))*r*(.22+.82*u)
             +vec3(0.,r*(.4+.29*k+1.12*t),0.);}
        if(mode==5){float location=step(2.5,k);vec3 c=mix(a,b,location);
          float q=TAU*u+.11*(mod(k,3.)-1.);return c+r*(cos(q)*w*.72+vec3(0.,sin(q)*1.29,0.))*(.55+.44*sin(t*3.14159));}
        if(mode==7||mode==19){float q=TAU*u+ph*.41;float lat=(k-2.5)*.23;
          return a+r*(mode==19?1.35:1.)*(dir*(.52+.39*cos(q)*cos(lat))+w*sin(q)*cos(lat)+v*(lat+.28*cos(q+ph)));}
        if(mode==11||mode==20){float q=ph+u*(mode==11?13.:2.4)-t*6.;
          return mix(a,b,mix(tail,1.,u))+r*pulse*(mode==11?.46:.36)*
           (mode==11?(w*cos(q)+v*sin(q)):v*(k-2.5)*.38+w*.12*sin(q*5.));}
        if(mode==12||mode==14){float clock=mode==12?t:clamp((t-.075*k)*2.1,0.,1.);
          float reach=sin(3.14159*clock);return mix(a,b,u*reach)+r*pulse*(w*(k-2.5)*.20+v*.57*sin(ph+u*4.));}
        if(mode==17){return track+r*(w*cos(ph)+v*sin(ph))*(.14+.20*pulse)*(1.-s);}
        if(mode==10){float zig=floor(u*5.)+1.;return track+w*r*.21*sin(zig*2.31+ph)*pulse+v*r*(k-2.5)*.10;}
        if(mode==22){
          float side=mod(k,2.)*2.-1.,row=floor(k*.5);
          return track+w*r*side*(.24+(.68+.23*row)*sin(3.14159*s))
            +vec3(0.,.033+.08*row+.18*s*s*(1.-t),0.);
        }
        if(mode==16){float height=.07+.034*k;return mix(a,b,s)+vec3(0.,height,0.)+w*r*(k-2.5)*.25;}
        float bow=mode==13?sin(3.14159*s):sin(s*TAU+ph);
        return track+w*r*(k-2.5)*.24+v*r*bow*(mode==13?.87:.33);
      }
      void main(){float u=position.x,k=position.z,t=origin.w,r=ink.w;int mode=int(destination.w+.4),phase=int(control.x+.4);
        vec3 p=path(u,k,t,mode,phase,r),tangent=path(min(1.,u+.008),k,t,mode,phase,r)-path(max(0.,u-.008),k,t,mode,phase,r);
        vec3 eye=transpose(mat3(modelViewMatrix))*vec3(0.,0.,1.);vec3 side=cross(eye,tangent);
        side=length(side)<.00003?vec3(1.,0.,0.):normalize(side);
        float taper=.32+.68*sin(3.14159*u),width=(phase==2?.096:phase==0?.075:.083)*r;
        if(mode==11||mode==20)width*=phase==1?.54:1.22;
        if(phase==0)width*=mix(.82,1.62,t*t);
        if(phase==1&&(mode==1||mode==10||mode==13||mode==16))width*=1.24;
        if(phase==3)width*=mode==23?1.12+.39*control.y:1.16;
        if(mode==22&&phase==1)width*=1.28;
        if(phase==2)width*=mode==17?.72:(1.40-.58*t);
        if(phase==3)taper*=.22+.78*u;
        flow=vec4(u,k,t,0.);profile=vec2(float(mode),float(phase));
        p+=side*position.y*width*taper;
        float fade=phase==3?.83:phase==0?.32+.60*t:(1.-smoothstep(.57,1.,t))*(.66+.34*smoothstep(0.,.07,t));
        if(phase==1&&(mode==11||mode==20))fade*=.40;
        hue=mix(ink.rgb,mode==8?vec3(1.,.27,.49):vec3(.94,.97,1.),.29*k/5.);
        if(control.y>.01){
          vec3 accent=mode==8?vec3(.92,.21,.72):mode==20?vec3(.35,.91,1.):vec3(1.,.68,.20);
          hue=mix(hue,accent,control.y*mod(k,2.)*.80);
          fade*=1.+.29*control.y;
        }
        film=vec3(position.y,fade,taper);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,fragmentShader:`precision highp float;in vec3 hue,film;in vec4 flow;flat in vec2 profile;out vec4 frag;
      ${strokeSurface}
      void main(){frag=strokeInk(hue,film,flow,profile);}
`});
  const mesh=new T.Mesh(geo,paint);mesh.frustumCulled=false;mesh.renderOrder=6;scene.add(mesh);
  const pool=Array.from({length:limit},()=>({end:-1})),socket=new T.Vector3(),sphere=new T.Sphere();
  const contacts=spellContacts(T,scene);
  const flights=new Map();let serial=0,cursor=0,last=0,clock=-1;
  function reset(){contacts.reset();flights.clear();for(const e of pool)e.end=-1;last=cursor=0;clock=-1;mesh.visible=false;geo.instanceCount=0;}
  reset();
  return {draw(view,handOf,frustum=null,flightPoint){
    const now=view.poseTime??view.time;if(now<clock)reset();clock=now;
    for(const e of view.events){
      if(e.id<=last)continue;last=e.id;
      const slot=e.skillIndex??e.skill,inkColor=spellTint(e.hero,slot);
      if(!inkColor||e.unknownOrigin||e.sceneryOnly)continue;
      const laser=(e.hero===3||e.hero===6)&&slot===2;
      const release=e.hero===7&&slot===1?e.type==="dash":laser?e.type==="burst"&&e.shape==="line":e.type==="skill";
      const echo=e.type==="burst"&&e.echoDoor;
      const secondary=e.type==="dash"&&(e.grapple||e.returning)||e.type==="burst"&&e.convergence;
      const phase=e.type==="windup"?0:release||echo||secondary?1:e.type==="hit"&&e.damage>0?2:-1;
      if(phase<0)continue;
      const [mode,duration,radius]=signatures[e.hero*3+slot];
      if(phase===1&&[9,15,17,18,21,23].includes(mode))continue;
      const endX=e.targetX??e.x,endZ=e.targetZ??e.z;
      let x=e.fromX??e.x,z=e.fromZ??e.z;
      if(!Number.isFinite(x+z+endX+endZ))continue;
      let y=ground(x,z)+(e.hero===5?.70:1.05);
      const toY=e.targetY??(ground(endX,endZ)+(e.targetKind==="minion"?.57:.96));
      if(phase===2){x=e.contactX??endX;z=e.contactZ??endZ;y=e.contactHeight??toY;}
      else if(Number.isFinite(e.fromY)){y=e.fromY;}
      else if(echo||secondary)y=ground(x,z)+.87;
      else {const node=handOf?.(e.source);if(node){node.getWorldPosition(socket);x=socket.x;y=socket.y;z=socket.z;}}
      let bx=endX,bz=endZ,by=toY;
      if(phase===2){bx=x+Math.sin(e.face??0);bz=z+Math.cos(e.face??0);by=y+.16;}
      if((mode===16||mode===22)&&phase===1){y=ground(x,z)+.08;by=ground(bx,bz)+.08;}
      const start=e.time??now,life=phase===0?(e.windup??.26):phase===2?(mode===17?.23:mode===8||mode===20?.50:.34):duration;
      if(start+life<=now)continue;
      const f=pool[cursor++%limit];
      const power=e.winner||e.powerKick||echo||secondary||e.grapple||e.refund||e.convergence?1:Math.max((e.solar||0)/100,(e.cells||0)/2);
      Object.assign(f,{power,source:e.source,start,end:start+life,x,y,z,bx,by,bz,mode,phase,r:radius*(view.rehearsal?.93:1.28),inkColor});
    }
    let n=0;
    for(const f of pool){if(f.end<=now)continue;
      // Windup belongs to the moving socket. A release has its own trajectory,
      // so walking, turning or retracting after release cannot drag it back.
      if(f.phase===0&&handOf){
        const node=handOf?.(f.source);
        if(!node)continue;
        node.getWorldPosition(socket);
        f.x=socket.x;f.y=socket.y;f.z=socket.z;
      }
      if(frustum){sphere.center.set((f.x+f.bx)/2,(f.y+f.by)/2,(f.z+f.bz)/2);sphere.radius=.5*Math.hypot(f.x-f.bx,f.y-f.by,f.z-f.bz)+2.2;if(!frustum.intersectsSphere(sphere))continue;}
      origins.setXYZW(n,f.x,f.y,f.z,T.MathUtils.clamp((now-f.start)/(f.end-f.start),0,1));
      ends.setXYZW(n,f.bx,f.by,f.bz,f.mode);inks.setXYZW(n,...f.inkColor,f.r);control.setXYZW(n++,f.phase,f.power,0,0);
    }
    // Attach the tail to the rendered projectile, including piercing kicks and
    // short, interrupted flights. A shot leaves the pool the instant it disappears.
    serial++;
    for(const shot of view.projectiles??[]){
      const hero=shot.visual?.hero,slot=shot.visual?.skillIndex,inkColor=spellTint(hero,slot);
      if(!inkColor||shot.visual.unknownOrigin||shot.visual.sceneryOnly||shot.kind!=="ki"||n>=limit)continue;
      const [mode,,radius]=signatures[hero*3+slot];if(![9,15,17,18,21,23].includes(mode))continue;
      const point=flightPoint?.(shot.id);if(!point)continue;
      if(frustum){sphere.center.copy(point);sphere.radius=1.3;if(!frustum.intersectsSphere(sphere))continue;}
      let tail=flights.get(shot.id);
      if(!tail){tail={x:point.x,y:point.y,z:point.z,time:now};flights.set(shot.id,tail);}
      tail.serial=serial;
      const follow=1-Math.exp(-Math.max(0,now-tail.time)*(view.rehearsal?7.4:15.));
      tail.x+=(point.x-tail.x)*follow;tail.y+=(point.y-tail.y)*follow;tail.z+=(point.z-tail.z)*follow;tail.time=now;
      if(Math.hypot(point.x-tail.x,point.z-tail.z)<.018)continue;
      origins.setXYZW(n,tail.x,tail.y,tail.z,now%1);ends.setXYZW(n,point.x,point.y,point.z,mode);
      inks.setXYZW(n,...inkColor,radius);control.setXYZW(n++,3,shot.visual.powerKick||shot.visual.winner?1:0,0,0);
    }
    for(const [id,tail] of flights)if(tail.serial!==serial)flights.delete(id);
    contacts.draw(pool,now,frustum,sphere);
    geo.instanceCount=n;mesh.visible=n>0;
    if(n)for(const a of [origins,ends,inks,control]){a.clearUpdateRanges();a.addUpdateRange(0,n*4);a.needsUpdate=true;}
  },reset,dispose(){contacts.dispose();geo.dispose();paint.dispose();mesh.removeFromParent();}};
}
