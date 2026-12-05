// Parametric ribbons run through space. The four spell shapes have different
// travel laws, orientations and silhouettes, all from visible simulation events.
export function spellRibbons(T,scene,ground,handOf){
  const palm=new T.Vector3();
  const limit=12,steps=32,lanes=3,positions=[],indices=[];
  for(let strand=0;strand<lanes;strand++)for(let j=0;j<=steps;j++){
    const v=positions.length/3;positions.push(j/steps,-1,strand,j/steps,1,strand);
    if(j<steps)indices.push(v,v+1,v+2,v+2,v+1,v+3);
  }
  const geometry=new T.InstancedBufferGeometry();geometry.setAttribute("position",new T.Float32BufferAttribute(positions,3));geometry.setIndex(indices);
  function attr(name){const a=new T.InstancedBufferAttribute(new Float32Array(4*limit),4).setUsage(T.DynamicDrawUsage);geometry.setAttribute(name,a);return a;}
  const origin=attr("origin"),motion=attr("motion"),pigment=attr("pigment");
  const material=new T.RawShaderMaterial({glslVersion:T.GLSL3,transparent:true,depthTest:true,depthWrite:false,
    blending:T.AdditiveBlending,side:T.DoubleSide,forceSinglePass:true,toneMapped:false,
    vertexShader:`precision highp float;uniform mat4 projectionMatrix,modelViewMatrix;
      in vec3 position;in vec4 origin,motion,pigment;out vec4 color;out vec3 ribbonUv;
      void main(){
        float u=position.x,side=position.y,lane=position.z,t=origin.w,mode=motion.w;
        float life=smoothstep(0.,.075,t)*(1.-smoothstep(.52,1.,t));
        if(mode>2.5&&mode<4.5||mode>5.5)life=1.-smoothstep(.53,1.,t);
        float taper=sin(3.141593*u),rad=motion.z,phase=lane*2.094395,angle;
        vec3 p=origin.xyz,across=vec3(1.,0.,0.);float width=.025;
        if(mode<.5){
          // Rasengan: oblique, interlocking orbits contract onto the point of contact.
          angle=phase+u*5.55+t*7.3;float r=rad*(.27+.40*sin(t*3.14159));
          vec3 a=vec3(cos(phase),.35,sin(phase)),b=vec3(-sin(phase)*.58,.81,cos(phase)*.58);
          across=normalize(cos(angle)*a+sin(angle)*b);
          p+=across*r; width=.008+.010*(1.-t);
        }else if(mode<1.5){
          // Wind rises from a broad footing and curls back round an open eye.
          angle=phase+u*5.7+t*4.5;float r=rad*(.52+.43*sin(1.5*u))*(.53+.47*t);
          across=vec3(cos(angle),0.,sin(angle));p+=r*across;
          p.y+=.13+.94*u+.46*t;width=.043+.027*taper;
        }else if(mode<2.5){
          // Blue pulls three vertical arcs from the perimeter inward.
          angle=phase+u*2.7-t*3.;float rr=rad*(1.-.76*t)*(.49+.48*u);
          across=vec3(cos(angle),0.,sin(angle));p+=across*rr;p.y+=.20+1.07*sin(u*3.14159)+.30*t;width=.040;
        }else if(mode>5.5){
          // Spacium has parallel white-blue rays, held in one plane by the crossed forearms.
          vec3 dir=vec3(motion.x,0.,motion.y);vec3 ortho=vec3(dir.z,0.,-dir.x);
          float tail=smoothstep(.33,.99,t),s=mix(tail,1.,u);p+=dir*rad*s;p.y+=pigment.w*s;
          vec3 viewDir=normalize(transpose(mat3(modelViewMatrix))*vec3(0.,0.,1.));
          across=cross(viewDir,normalize(vec3(dir.x*rad,pigment.w,dir.z*rad)));
          across=length(across)<.04?ortho:normalize(across);
          p+=across*(lane-1.)*(.054+.078*sin(3.14159*u))+.014*ortho*sin(u*47.-t*28.+lane);
          width=lane==1.?.043:.014;
        }else if(mode>4.5){
          // Hollow Purple resolves over its aimed area. The red and blue arcs
          // close around that volume instead of indicating damage along a line.
          angle=phase+u*5.25-t*7.;float radius=rad*(.18+.48*sin(t*3.14159));
          vec3 a=vec3(cos(phase),.24,sin(phase)),b=vec3(-sin(phase)*.53,.85,cos(phase)*.53);
          across=normalize(cos(angle)*a+sin(angle)*b);
          p+=radius*across;p.y+=.80;width=.060;
        }else{
          // A continuous pulse grows out of the actual palm. Only after the
          // leading pressure front arrives does the tail lift off the hand.
          vec3 dir=vec3(motion.x,0.,motion.y),ortho=vec3(dir.z,0.,-dir.x);
          float front=smoothstep(0.,.52,t),tail=smoothstep(.31,.96,t);
          // Damage resolves along the full line on release. Its thin white core
          // reaches the hit in that frame; the coloured sheath travels after it.
          float progress=mix(tail,lane<.5?1.:front,u),along=progress*rad;
          p+=dir*along;p.y+=pigment.w*progress;
          float envelope=.56+.44*sin(3.14159*u);
          if(lane<.5){
            vec3 viewDir=normalize(transpose(mat3(modelViewMatrix))*vec3(0.,0.,1.));
            vec3 axis=normalize(vec3(dir.x*rad,pigment.w,dir.z*rad));
            across=cross(viewDir,axis);
            across=length(across)<.05?ortho:normalize(across);
            width=(.035+.096*front)*(.64+.36*taper)*envelope;
          }else{
            angle=lane*3.14159+u*8.6-8.*t;
            across=ortho*cos(angle)+vec3(0.,sin(angle),0.);
            p+=across*(.10+.11*taper)*envelope;width=.027;
          }
        }
        p+=across*side*(.018+2.55*width*taper);if(mode<2.5||mode>4.5)p.y+=side*.029*taper;
        ribbonUv=vec3(side,u,t);float strength=(.29+.80*taper)*life;
        vec3 hue=mode>5.5?mix(vec3(.36,.70,1.),vec3(.91,.98,1.),lane*.5):mode>4.5?mix(vec3(.38,.51,1.),vec3(1.,.31,.71),lane*.5):pigment.rgb;
        color=vec4(mix(hue,vec3(1.,.98,.88),.34*(1.-u)),strength);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,fragmentShader:`precision highp float;in vec4 color;in vec3 ribbonUv;out vec4 paint;
      void main(){
        float side=abs(ribbonUv.x),w=max(fwidth(side),.035);
        float spine=1.-smoothstep(.075,.18+w,side);
        float sheath=(1.-smoothstep(.16,.97,side))*.66;
        float streak=.77+.23*cos(12.*ribbonUv.y-14.*ribbonUv.z);
        paint=vec4(mix(color.rgb,vec3(1.,.99,.94),spine*.88),color.a*(.80*spine+sheath*streak));}`});
  const mesh=new T.Mesh(geometry,material);mesh.frustumCulled=false;mesh.visible=false;mesh.renderOrder=4;scene.add(mesh);
  const entries=Array.from({length:limit},()=>({end:-1})),tones=[[.39,.90,1],[.78,.95,.83],[.36,.58,1],[.84,.48,.98],[.39,.86,1.],[.81,.53,1.],[.68,.87,1.]];
  let cursor=0,last=0,clock=-1;
  function reset(){last=cursor=0;clock=-1;for(const f of entries)f.end=-1;mesh.visible=false;geometry.instanceCount=0;}
  return {draw(view){
    const now=view.poseTime??view.time;if(now<clock)reset();clock=now;
    for(const e of view.events){
      if(e.id<=last)continue;last=e.id;
      if(e.unknownOrigin||e.sceneryOnly||e.type!=="burst")continue;
      const slot=e.skillIndex??e.skill;
      if(!([0,2].includes(e.hero)&&[0,2].includes(slot))&&!((e.hero===3||e.hero===6)&&slot===2))continue;
      const mode=e.hero===6?6:e.hero===3?4:e.hero===2&&slot===2&&e.shape!=="line"?5:(e.hero===2?2:0)+(slot===2?1:0),line=mode===3||mode===4||mode===6;
      let x=line?e.fromX:e.x,z=line?e.fromZ:e.z;
      let y=Number.isFinite(x+z)?ground(x,z)+.04:0;
      if(line){const hand=handOf?.(e.source);if(hand){hand.getWorldPosition(palm);x=palm.x;y=palm.y;z=palm.z;}else y+=.88;}
      if(!Number.isFinite(x+z))continue;
      if(line&&!Number.isFinite(e.targetX+e.targetZ))continue;
      const start=e.time??now,duration=[.36,.61,.42,.47,.52,.52,.50][mode];
      const face=line?Math.atan2(e.targetX-x,e.targetZ-z):e.face??0;
      const f=entries[cursor++%limit];
      Object.assign(f,{x,y,z,dy:line?ground(e.targetX,e.targetZ)+.94-y:0,start,end:start+duration,duration,mode,dx:Math.sin(face),dz:Math.cos(face),
        source:e.source,radius:mode===0?.255:line?Math.hypot(e.targetX-x,e.targetZ-z):Math.max(.65,Math.min(3.3,e.radius??1.15))});
    }
    let used=0;
    for(const f of entries){if(f.end<=now)continue;
      if(f.mode===0){
        const hand=handOf?.(f.source);if(!hand)continue;
        hand.getWorldPosition(palm);f.x=palm.x;f.y=palm.y;f.z=palm.z;
      }
      const i=used++,t=Math.max(0,(now-f.start)/f.duration);
      origin.setXYZW(i,f.x,f.y,f.z,t);motion.setXYZW(i,f.dx,f.dz,f.radius,f.mode);pigment.setXYZW(i,...tones[f.mode],f.dy);}
    geometry.instanceCount=used;mesh.visible=used>0;
    if(used)for(const a of [origin,motion,pigment]){a.clearUpdateRanges();a.addUpdateRange(0,used*4);a.needsUpdate=true;}
  },reset,dispose(){geometry.dispose();material.dispose();mesh.removeFromParent();}};
}
