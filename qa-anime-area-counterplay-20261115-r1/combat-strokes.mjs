import {spellTint} from "./surface-impact.mjs?v=ink67b320cbdbc4";
export const basicInks=[[.98,.72,.32],[.39,.83,1.],[.57,.65,1.],[1.,.79,.29],[1.,.57,.33],[.60,.85,.99],[.71,.93,1.],[1,.78,.45]];
const melee=new Set([0,4,6]);

// A single bounded strip batch follows the actual weapon discharge, projectile and contact.
export function combatStrokes(T,scene,floor){
  const max=72,segments=28,g=new T.InstancedBufferGeometry(),pos=[],indices=[];
  for(let i=0;i<=segments;i++){pos.push(i/segments,-1,0,i/segments,1,0);if(i){const a=2*i-2;indices.push(a,a+1,a+2,a+2,a+1,a+3);}}
  g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setIndex(indices);
  const attr=name=>{const a=new T.InstancedBufferAttribute(new Float32Array(max*4),4).setUsage(T.DynamicDrawUsage);g.setAttribute(name,a);return a;};
  const start=attr("origin"),end=attr("aim"),shape=attr("shape"),ink=attr("dye");
  const m=new T.RawShaderMaterial({glslVersion:T.GLSL3,side:T.DoubleSide,depthWrite:false,transparent:true,toneMapped:false,
    vertexShader:`precision highp float;
    in vec3 position;in vec4 origin,aim,shape,dye;uniform mat4 modelViewMatrix,projectionMatrix;
    out vec2 ribbon;flat out vec4 pigment;flat out float kind;out float strength;out float age;
    void main(){
      float t=position.x,s=position.y,u=shape.x,r=shape.y,k=shape.z,pol=shape.w;
      vec3 forward=normalize(aim.xyz-origin.xyz+vec3(.000001,0.,0.));
      vec3 right=normalize(vec3(forward.z,0.,-forward.x)+vec3(.000001,0.,0.));
      vec3 up=vec3(0.,1.,0.),p=origin.xyz;float w=aim.w;
      if(k<.5){
        // A tapering sweep is swept backwards from the current position of the blow.
        float head=.03+.97*(1.-pow(1.-u,2.)),q=mix(max(0.,head-.74),head,t);
        float a=mix(-1.19,1.06,q)*pol;
        vec3 radial=forward*cos(a)+right*sin(a);
        float blade=w*sin(3.14159*(.015+.975*t))*(1.-.54*u);
        p+=radial*(r+(s-.61)*blade*.69);
        p.y+=pol*r*(q-.43)*.40+s*blade*.67;
      }else if(k<1.5){
        // Expanding impact crown is perpendicular to the incident trajectory.
        float a=(t*.91+.06*pol)*6.283185,rate=.13+.87*(1.-pow(1.-u,2.));
        float rad=r*rate*(1.+.08*sin(3.*a+pol)) + s*w*(1.-.76*u);
        p+=rad*(right*cos(a)+up*sin(a))+forward*(.02+.14*u);
      }else if(k<2.5){
        // Ground concussion retains visible gaps and a tilted near-side crest.
        float a=(t*.76+.21*pol)*6.283185;
        float rad=r*(.24+.76*(1.-pow(1.-u,2.)))+s*w*(1.-.65*u);
        p+=rad*(right*cos(a)+vec3(forward.x,0.,forward.z)*sin(a));p.y+=.019+.016*sin(a*3.+pol)*u;
      }else if(k>4.5){
        // A cast moves a sheet of energy through volume. Its outer lip rolls
        // up while the tinted body spreads and falls back into the arena.
        float head=1.-pow(1.-u,2.),arc=pol*(t*2.84-1.23+head*.38);
        vec3 radial=forward*cos(arc)+right*sin(arc);
        float taper=sin(3.14159*(.013+.975*t));
        float spread=r*(.23+.77*head),height=r*(.055+.23*sin(3.14159*u));
        float blade=w*taper*(1.-.62*u);
        p+=radial*(spread+(s-.46)*blade)+up*(height*taper+(s+1.)*.40*blade);
      }else if(k>3.5){
        // Twist around the visible shaft in world space; heat closes from the ends as it decays.
        float head=1.-pow(1.-min(1.,u*3.5),2.),tail=smoothstep(.45,1.,u);
        float f=mix(tail,max(tail,head),t);
        float a=6.283185*(f*2.25-u*1.28+pol*.31);
        float rad=r*(.22+.78*sin(3.14159*f))*(1.-.78*u);
        p=mix(origin.xyz,aim.xyz,f)+(right*cos(a)+up*sin(a))*(rad+s*w*(1.-u));
      }else{
        // A moving shot owns its tail; the endpoint is sampled from this frame's simulation.
        float wave=sin(t*12.-u*16.+pol)*.018*t;
        p=mix(origin.xyz,aim.xyz,t)+right*wave;
        p+=up*s*w*(.12+.88*t)+right*s*w*.26;
      }
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      ribbon=vec2(t,s);pigment=dye;kind=k;age=u;strength=(k>2.5&&k<3.5)?1.:pow(1.-u,.63);
    }`,fragmentShader:`precision mediump float;in vec2 ribbon;flat in vec4 pigment;flat in float kind;in float strength,age;out vec4 light;
    void main(){
      if(kind<.5||kind>4.5){
        float across=ribbon.y,along=ribbon.x;
        float mask=smoothstep(-1.,-.72,across)*(1.-smoothstep(.76,1.,across));
        float tip=smoothstep(.0,.09,along)*(1.-smoothstep(.96,1.,along));
        float filament=.50+.075*sin(along*8.+age*3.);
        float lip=exp(-20.*abs(across-filament));
        float thread=exp(-24.*abs(across+.19-.052*sin(along*13.-age*7.)));
        float grain=.74+.26*cos(17.*across+3.*along-5.*age);
        vec3 c=mix(pigment.rgb*.83,mix(pigment.rgb,vec3(1.,.982,.90),.86),lip);
        float opacity=.34*grain+.45*smoothstep(-.88,.73,across)+.43*lip+.24*thread;
        light=vec4(c,mask*tip*opacity*pigment.a*strength);return;
      }
      float x=abs(ribbon.y),width=max(.035,fwidth(x));
      float feather=1.-smoothstep(.60,1.+width,x);
      float cap=smoothstep(0.,.080,ribbon.x)*(1.-smoothstep(.94,1.,ribbon.x));
      float core=1.-smoothstep(.04,.43+width,x);
      float filament=1.-smoothstep(.02,.16+width,abs(ribbon.y-.62));
      vec3 c=mix(pigment.rgb,vec3(1.,.975,.90),core*.87)+pigment.rgb*filament*.26;
      light=vec4(c,cap*feather*pigment.a*strength*(.46+.54*max(core,filament)));
    }`});
  const mesh=new T.Mesh(g,m);mesh.name="出手锋线与受击波面";mesh.frustumCulled=false;mesh.renderOrder=5;mesh.visible=false;scene.add(mesh);
  const pool=Array.from({length:42},()=>({until:-1})),hand=new T.Vector3(),handPoint=new T.Vector3();let cursor=0,last=0,previous=-1,n=0;
  function put(x,y,z,dx,dy,dz,radius,width,kind,sign,colour,alpha,time,life){
    Object.assign(pool[cursor++%pool.length],{x,y,z,dx,dy,dz,radius,width,kind,sign,colour,alpha,from:time,until:time+life});
  }
  function write(x,y,z,tx,ty,tz,r,width,kind,sign,color,alpha,u){
    if(n>=max)return;start.setXYZW(n,x,y,z,0);end.setXYZW(n,tx,ty,tz,width);
    shape.setXYZW(n,u,r,kind,sign);ink.setXYZW(n,color[0],color[1],color[2],alpha);n++;
  }
  function reset(){cursor=last=n=0;previous=-1;for(const p of pool)p.until=-1;g.instanceCount=0;mesh.visible=false;}
  function draw(view,muzzleOf){
    const time=view.poseTime??view.time;if(time<previous)reset();previous=time;n=0;
    for(const e of view.events){
      if(e.id<=last)continue;last=e.id;
      if(e.unknownOrigin||e.sceneryOnly||e.sourceKind!=="hero")continue;
      const slot=e.skillIndex??e.skill??-1,spell=slot>=0;
      const dye=spell?spellTint(e.hero,slot):basicInks[e.hero];if(!dye)continue;
      const dx=Math.sin(e.face||0),dz=Math.cos(e.face||0),pol=(e.id&1)?1:-1;
      if(e.type==="attack"&&!spell){
        const y=floor(e.x,e.z)+(e.hero===5?.66:1.03),socket=muzzleOf?.(e.source);
        if(socket)socket.getWorldPosition(hand);else hand.set(e.x+dx*.42,y,e.z+dz*.42);
        if(melee.has(e.hero)){
          const reach=Math.hypot((e.targetX??e.x)-e.x,(e.targetZ??e.z)-e.z);
          const radius=Math.min(e.hero===4?2.44:2.13,Math.max(1.12,reach-.16));
          put(e.x,y,e.z,dx,0,dz,radius,.24+.12*radius,0,pol,dye,1,time,.275);
        }
        else put(hand.x,hand.y,hand.z,dx,0,dz,.24,.057,1,pol,dye,.88,time,.21);
      }else if(e.type==="burst"&&spell&&e.shape==="line"&&(e.hero===3||e.hero===6)&&slot===2){
        const hand=muzzleOf?.(e.source);if(hand)hand.getWorldPosition(handPoint);
        else handPoint.set(e.fromX,floor(e.fromX,e.fromZ)+1.06,e.fromZ);
        const x=e.targetX,z=e.targetZ;if(!Number.isFinite(x+z))continue;
        const y=floor(x,z)+.94;
        for(const turn of [-1,1])put(handPoint.x,handPoint.y,handPoint.z,x-handPoint.x,y-handPoint.y,z-handPoint.z,
          e.hero===6?.19:.26,.039,4,turn,dye,.88,time,.44);
      }else if(e.type==="burst"&&spell&&e.shape!=="line"&&(e.hero===0||e.hero===2)){
        const x=e.x,z=e.z,r=Math.max(.7,Math.min(5.6,e.radius||1.7)),y=floor(x,z)+.045;
        put(x,y,z,dx,0,dz,r*.89,.055,2,pol,dye,.72,time,.42);
        if(e.hero!==0||slot!==0){
          for(const sign of [-1,1])put(x,y,z,sign*dx,0,sign*dz,r*.94,.12+.12*r,5,sign,dye,.88,time,.52);
        }
      }else if(e.type==="hit"&&e.damage>0){
        const x=e.contactX??e.targetX,z=e.contactZ??e.targetZ;if(!Number.isFinite(x+z))continue;
        const y=floor(x,z)+(e.contactHeight??(e.targetKind==="minion"?.64:e.targetKind==="tower"?1.26:.95));
        const nx=x-(e.fromX??x-dx),nz=z-(e.fromZ??z-dz),norm=Math.hypot(nx,nz)||1;
        const r=spell?(slot===2?.92:.64):.43;
        put(x-.16*nx/norm,y,z-.16*nz/norm,nx/norm,0,nz/norm,r,spell?.095:.067,1,pol,dye,1,time,spell?.34:.23);
        if(e.hero===0&&slot===0||e.hero===4&&slot>=0&&!Number.isInteger(e.punchIndex)){
          put(x,floor(x,z)+.11,z,nx/norm,0,nz/norm,slot===2?1.89:1.32,.36,5,pol,dye,.92,time,.39);
        }
        if(spell||melee.has(e.hero))put(x,floor(x,z)+.035,z,nx/norm,0,nz/norm,r*(spell?2.28:1.72),spell?.081:.048,2,-pol,dye,.69,time,spell?.53:.30);
      }
    }
    for(const p of pool)if(time<p.until){
      write(p.x,p.y,p.z,p.x+p.dx,p.y+p.dy,p.z+p.dz,p.radius,p.width,p.kind,p.sign,p.colour,p.alpha,(time-p.from)/(p.until-p.from));
    }
    for(const p of view.projectiles||[]){
      const info=p.visual;if(!info||info.sourceKind!=="hero"||info.unknownOrigin||p.delay>0)continue;
      const color=basicInks[info.hero];if(!color)continue;
      const dx=p.x-info.fromX,dz=p.z-info.fromZ,len=Math.hypot(dx,dz);if(len<.15)continue;
      const trail=Math.min(.95,len),x=p.x-dx/len*trail,z=p.z-dz/len*trail;
      const y=floor(p.x,p.z)+(info.hero===5?.73:.92);
      write(x,y,z,p.x,y,p.z,0,.078,3,1,color,.91,time%1);
    }
    g.instanceCount=n;mesh.visible=n>0;if(n)for(const a of [start,end,shape,ink])a.needsUpdate=true;
  }
  return {draw,reset,get count(){return n;},dispose(){mesh.removeFromParent();g.dispose();m.dispose();}};
}

