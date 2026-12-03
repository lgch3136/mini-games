// Parametric ribbons run through space. The four spell shapes have different
// travel laws, orientations and silhouettes, all from visible simulation events.
export function spellRibbons(T,scene,ground){
  const limit=12,steps=32,lanes=3,positions=[],indices=[];
  for(let strand=0;strand<lanes;strand++)for(let j=0;j<=steps;j++){
    const v=positions.length/3;positions.push(j/steps,-1,strand,j/steps,1,strand);
    if(j<steps)indices.push(v,v+1,v+2,v+2,v+1,v+3);
  }
  const geometry=new T.InstancedBufferGeometry();geometry.setAttribute("position",new T.Float32BufferAttribute(positions,3));geometry.setIndex(indices);
  function attr(name){const a=new T.InstancedBufferAttribute(new Float32Array(4*limit),4).setUsage(T.DynamicDrawUsage);geometry.setAttribute(name,a);return a;}
  const origin=attr("origin"),motion=attr("motion"),pigment=attr("pigment");
  const material=new T.RawShaderMaterial({glslVersion:T.GLSL3,transparent:true,depthTest:true,depthWrite:false,
    side:T.DoubleSide,forceSinglePass:true,toneMapped:false,
    vertexShader:`precision highp float;uniform mat4 projectionMatrix,modelViewMatrix;
      in vec3 position;in vec4 origin,motion,pigment;out vec4 color;
      void main(){
        float u=position.x,side=position.y,lane=position.z,t=origin.w,mode=motion.w;
        float life=smoothstep(0.,.075,t)*(1.-smoothstep(.52,1.,t));
        float taper=sin(3.141593*u),rad=motion.z,phase=lane*2.094395,angle;
        vec3 p=origin.xyz,across=vec3(1.,0.,0.);float width=.025;
        if(mode<.5){
          // Rasengan: oblique, interlocking orbits contract onto the point of contact.
          angle=phase+u*5.55+t*7.3;float r=rad*(.27+.40*sin(t*3.14159));
          vec3 a=vec3(cos(phase),.35,sin(phase)),b=vec3(-sin(phase)*.58,.81,cos(phase)*.58);
          across=normalize(cos(angle)*a+sin(angle)*b);
          p+=across*r;p.y+=.68; width=.034+.036*(1.-t);
        }else if(mode<1.5){
          // Wind rises from a broad footing and curls back round an open eye.
          angle=phase+u*5.7+t*4.5;float r=rad*(.52+.43*sin(1.5*u))*(.53+.47*t);
          across=vec3(cos(angle),0.,sin(angle));p+=r*across;
          p.y+=.13+.94*u+.46*t;width=.043+.027*taper;
        }else if(mode<2.5){
          // Blue pulls three vertical arcs from the perimeter inward.
          angle=phase+u*2.7-t*3.;float rr=rad*(1.-.76*t)*(.49+.48*u);
          across=vec3(cos(angle),0.,sin(angle));p+=across*rr;p.y+=.20+1.07*sin(u*3.14159)+.30*t;width=.040;
        }else{
          // Hollow Purple: two helical filaments wind down the travelling axis.
          vec3 dir=vec3(motion.x,0.,motion.y),ortho=vec3(dir.z,0.,-dir.x);
          angle=phase+u*4.4-t*7.;float front=(1.-(1.-t)*(1.-t))*rad;
          float along=max(0.,front-(1.-u)*min(2.6,rad*.60));
          across=ortho*cos(angle)+vec3(0.,sin(angle),0.);
          p+=dir*along+across*(.16+.25*taper);p.y+=.88;width=.039;
        }
        p+=across*side*(.012+width*taper);p.y+=side*.029*taper;
        float strength=(.22+.72*taper)*life;
        color=vec4(mix(pigment.rgb,vec3(1.,.98,.88),.34*(1.-u)),strength);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,fragmentShader:`precision mediump float;in vec4 color;out vec4 paint;void main(){paint=color;}`});
  const mesh=new T.Mesh(geometry,material);mesh.frustumCulled=false;mesh.visible=false;mesh.renderOrder=4;scene.add(mesh);
  const entries=Array.from({length:limit},()=>({end:-1})),tones=[[.39,.90,1],[.78,.95,.83],[.36,.58,1],[.84,.48,.98]];
  let cursor=0,last=0,clock=-1;
  function reset(){last=cursor=0;clock=-1;for(const f of entries)f.end=-1;mesh.visible=false;geometry.instanceCount=0;}
  return {draw(view){
    const now=view.time;if(now<clock)reset();clock=now;
    for(const e of view.events){
      if(e.id<=last)continue;last=e.id;
      if(e.unknownOrigin||e.type!=="burst")continue;
      const slot=e.skillIndex??e.skill;
      if(![0,2].includes(e.hero)||![0,2].includes(slot))continue;
      const mode=(e.hero===2?2:0)+(slot===2?1:0),line=mode===3&&e.shape==="line";
      const x=line?e.fromX:e.x,z=line?e.fromZ:e.z;
      if(!Number.isFinite(x+z))continue;
      const start=e.time??now,duration=[.36,.61,.42,.47][mode],face=e.face??0;
      const f=entries[cursor++%limit];
      Object.assign(f,{x,y:ground(x,z)+.04,z,start,end:start+duration,duration,mode,dx:Math.sin(face),dz:Math.cos(face),
        radius:line?Math.hypot(e.targetX-x,e.targetZ-z):Math.max(.65,Math.min(mode===0?1.15:3.3,e.radius??1.15))});
    }
    let used=0;
    for(const f of entries){if(f.end<=now)continue;const i=used++,t=Math.max(0,(now-f.start)/f.duration);
      origin.setXYZW(i,f.x,f.y,f.z,t);motion.setXYZW(i,f.dx,f.dz,f.radius,f.mode);pigment.setXYZW(i,...tones[f.mode],1);}
    geometry.instanceCount=used;mesh.visible=used>0;
    if(used)for(const a of [origin,motion,pigment]){a.clearUpdateRanges();a.addUpdateRange(0,used*4);a.needsUpdate=true;}
  },reset,dispose(){geometry.dispose();material.dispose();mesh.removeFromParent();}};
}
