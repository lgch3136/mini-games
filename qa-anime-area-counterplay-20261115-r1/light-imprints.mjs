import {spellTint} from "./surface-impact.mjs?v=ink67b320cbdbc4";
import {groundSeen} from "./river-reeds.mjs?v=astrolabe1";
const warm=[1,.63,.27],cold=[.40,.82,1],friendly=[.35,.93,.78],hostile=[1,.46,.30];
const heroInk=[[1,.64,.24],[.43,.84,1],[.65,.61,1],[1,.74,.33],[1,.55,.32],[.70,.91,1],[.48,.82,1],[1,.62,.24]];
// One draw for all transient light reflected from the visible walking surface.
// Nine terrain samples per patch keep a glow attached to a ramp, riverbed or bridge deck.
export function lightImprints(T,scene,floor,canSee=groundSeen){
  const cap=28,vertices=cap*9,triangles=[];
  const geo=new T.BufferGeometry();
  function stream(name,size){const a=new T.BufferAttribute(new Float32Array(vertices*size),size).setUsage(T.DynamicDrawUsage);geo.setAttribute(name,a);return a;}
  const position=stream("position",3),surface=stream("surface",4),ink=stream("tint",4);
  for(let n=0;n<cap;n++)for(let j=0;j<2;j++)for(let i=0;i<2;i++){
    const a=n*9+j*3+i;triangles.push(a,a+3,a+1,a+1,a+3,a+4);
  }
  geo.setIndex(triangles);
  const material=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
    blending:T.AdditiveBlending,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-2,
    vertexShader:`attribute vec4 surface,tint;varying vec4 uvTime,dye;
      void main(){uvTime=surface;dye=tint;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec4 uvTime,dye;
      void main(){vec2 p=uvTime.xy;float r=length(p);if(r>=1.)discard;
        float age=uvTime.z,hit=uvTime.w,edge=1.-smoothstep(.63,1.,r);
        float pool=exp(-4.9*dot(p,p));
        float focus=exp(-11.*dot(p-vec2(0.,.15),p-vec2(0.,.15)));
        float lobe=.5+.5*cos(5.*atan(p.y,p.x)+1.7*age);
        float wave=exp(-24.*abs(r-(.18+.60*age)))*(.4+.6*lobe);
        float mica=pow(.5+.5*cos(21.*p.y+4.*sin(5.*p.x)+age*3.),4.);
        float energy=mix(.37*pool+.37*focus,.37*pool+.77*wave+.15*mica*pool,hit);
        gl_FragColor=vec4(mix(dye.rgb,vec3(1.,.98,.88),.20*focus),energy*edge*dye.a);}`});
  const mesh=new T.Mesh(geo,material);mesh.name="弹道反光与命中余辉";mesh.renderOrder=1;mesh.frustumCulled=false;mesh.visible=false;scene.add(mesh);
  const sparks=Array.from({length:14},()=>({end:-1})),sphere=new T.Sphere(new T.Vector3());
  let last=0,clock=-1,cursor=0,used=0;
  function show(x,z,r,sx,sz,elongation,colour,power,age,hit,view,clip){
    if(used>=cap||!Number.isFinite(x+z)||!canSee(view,view.observationTeam??0,x,z))return;
    const y=floor(x,z);sphere.center.set(x,y+.05,z);sphere.radius=r*Math.max(1,elongation);
    if(clip&&!clip.intersectsSphere(sphere))return;
    const base=used*9;
    for(let j=0;j<3;j++)for(let i=0;i<3;i++){
      const u=i-1,v=j-1,dx=(u*sz+v*sx*elongation)*r,dz=(-u*sx+v*sz*elongation)*r;
      const xx=x+dx,zz=z+dz,yy=floor(xx,zz);
      if(Math.abs(yy-y)>.95)return;
      const k=base+j*3+i;position.setXYZ(k,xx,yy+.045,zz);
      surface.setXYZW(k,u,v,age,hit);ink.setXYZW(k,colour[0],colour[1],colour[2],power);
    }
    used++;
  }
  function reset(){last=cursor=used=0;clock=-1;for(const p of sparks)p.end=-1;geo.setDrawRange(0,0);mesh.visible=false;}
  function draw(view,ki,bolt,clip){
    const now=view.poseTime??view.time;if(now<clock)reset();clock=now;used=0;
    for(const e of view.events){
      if(e.id<=last)continue;last=e.id;
      if(e.type!=="hit"||!(e.damage>0)||e.unknownOrigin||e.sceneryOnly)continue;
      const x=e.contactX??e.targetX,z=e.contactZ??e.targetZ,slot=e.skillIndex??e.skill??-1;
      if(!Number.isFinite(x+z)||!canSee(view,view.observationTeam??0,x,z))continue;
      const duration=slot===2?.49:slot>=0?.34:.23;
      const age=Math.max(0,Number.isFinite(e.ttl)?.4-e.ttl:0);
      if(age>=duration)continue;
      const start=now-age;
      Object.assign(sparks[cursor++%sparks.length],{x,z,start,end:start+duration,duration,r:slot===2?2.45:slot>=0?1.54:.86,ink:spellTint(e.hero,slot)??heroInk[e.hero]??(e.team?hostile:friendly)});
    }
    for(const s of sparks){
      if(s.end<=now)continue;
      const u=Math.max(0,(now-s.start)/s.duration);
      show(s.x,s.z,s.r*(.56+.44*u),0,1,1,s.ink,(1-u)**1.45*1.22,u,1,view,clip);
    }
    for(const s of view.projectiles){
      if(s.delay>0||s.visual?.unknownOrigin||s.visual?.sceneryOnly)continue;
      const p=s.kind==="ki"?ki?.(s.id):bolt?.(s.id);
      if(!p)continue;
      const yaw=p.yaw??Math.atan2(s.dx||0,s.dz??1),kind=p.kind;
      const colour=s.kind==="ki"?(heroInk[s.visual?.hero]??cold):kind==="tower"?(s.team?hostile:friendly):kind==="orb"?heroInk[s.visual?.hero]??cold:warm;
      const altitude=Math.max(0,p.y-floor(p.x,p.z)),power=(kind==="football"?.32:.88)/(1+.33*altitude*altitude);
      show(p.x,p.z,(kind==="shell"?.89:kind==="tower"?1.02:.65)*(1+.12*altitude),Math.sin(yaw),Math.cos(yaw),1.33,colour,power,0,0,view,clip);
    }
    geo.setDrawRange(0,used*24);mesh.visible=used>0;
    if(used)for(const a of [position,surface,ink]){a.clearUpdateRanges();a.addUpdateRange(0,used*9*a.itemSize);a.needsUpdate=true;}
  }
  return {draw,reset,dispose(){mesh.removeFromParent();geo.dispose();material.dispose();}};
}
