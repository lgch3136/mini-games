// One draw for all moving streaks, grit and air released by visible magic.
// Paths use bounded world coordinates; an unknown source cannot light up the fog of war.
export function spellWake(T,scene,ground){
  const capacity=108,g=new T.InstancedBufferGeometry();
  g.setAttribute("position",new T.Float32BufferAttribute([-1,-1,0,1,-1,0,-1,1,0,1,1,0],3));g.setIndex([0,1,2,2,1,3]);
  function attribute(name){const v=new T.InstancedBufferAttribute(new Float32Array(4*capacity),4).setUsage(T.DynamicDrawUsage);g.setAttribute(name,v);return v;}
  const root=attribute("rootAge"),target=attribute("aimLife"),paint=attribute("paintSeed");
  const m=new T.RawShaderMaterial({glslVersion:T.GLSL3,transparent:true,depthTest:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false,
    vertexShader:`precision highp float;uniform mat4 projectionMatrix,modelViewMatrix;
      in vec3 position;in vec4 rootAge,aimLife,paintSeed;out vec2 st;out vec4 ink;
      vec3 trajectory(float t,float mode,float seed){
        vec3 path=aimLife.xyz;float a=seed*6.283185;float reach=length(path);
        if(mode<1.5){
          float rad=(.21+.68*t)*(1.-.45*t),phase=a+5.5*t;
          return path*t+vec3(cos(phase),sin(phase*.68)*.77,sin(phase))*rad*sin(3.14159*t);
        }
        if(mode<2.5){vec3 dir=normalize(path+.00001),side=normalize(vec3(dir.z,0.,-dir.x)+.00001);
          float phase=a+5.*t;return path*t+(.25+.21*sin(t*3.14))*(side*cos(phase)+vec3(0.,sin(phase),0.));}
        if(mode<3.5)return path*t+vec3(0.,.52*sin(3.14159*t)-.30*t*t,0.);
        float angle=a+t*(mode<4.5?4.2:-4.8),radius=(mode<4.5?t:1.-t)*reach;
        return vec3(cos(angle)*radius,.08+.72*sin(t*3.14159)+.30*t,sin(angle)*radius);
      }
      void main(){float t=rootAge.w,mode=floor(paintSeed.w),seed=fract(paintSeed.w);
        vec3 p=rootAge.xyz+trajectory(t,mode,seed),prev=rootAge.xyz+trajectory(max(0.,t-.085),mode,seed);
        vec4 v=modelViewMatrix*vec4(p,1.),v0=modelViewMatrix*vec4(prev,1.);
        vec2 delta=v.xy-v0.xy;float len=length(delta);vec2 along=len>.0001?delta/len:vec2(cos(seed*6.28),sin(seed*6.28));
        float taper=smoothstep(0.,.09,t)*(1.-smoothstep(.55,1.,t));
        float width=(.026+.021*seed)*(.35+.65*taper)*aimLife.w;
        v.xy+=along*(.042+min(len,.39)*1.22)*position.x+vec2(-along.y,along.x)*position.y*width;
        gl_Position=projectionMatrix*v;st=position.xy;ink=vec4(paintSeed.rgb,taper);}
    `,fragmentShader:`precision highp float;in vec2 st;in vec4 ink;out vec4 color;
      void main(){float edge=abs(st.y)/max(.015,1.-st.x*st.x);
        float body=1.-smoothstep(.13,1.,edge);float core=(1.-smoothstep(.06,.33,edge))*(1.-smoothstep(.56,1.,abs(st.x)));
        color=vec4(mix(ink.rgb,vec3(.99,.98,.93),core*.8),body*ink.a);}`});
  const mesh=new T.Mesh(g,m);mesh.visible=false;mesh.frustumCulled=false;mesh.renderOrder=5;scene.add(mesh);
  const particles=Array.from({length:capacity},()=>({end:-1})),hand=new T.Vector3();
  let cursor=0,last=0,clock=-1;
  const hues=[[.32,.78,1.],[.57,.86,.91],[.63,.37,1.],[.53,.84,1.],[.96,.72,.49],[.90,.74,.45],[.50,.86,1.]];
  function emit(e,now,socket){
    const slot=e.skillIndex??e.skill,h=e.hero;
    if(!hues[h]||slot<0||e.sceneryOnly||e.unknownOrigin)return;
    const hit=e.type==="hit"&&e.damage>0,cast=e.type==="burst",step=e.type==="dash"||e.type==="skate",shield=e.type==="shield";
    if(!cast&&!hit&&!step&&!shield)return;
    let x=hit?(e.contactX??e.targetX):e.x,z=hit?(e.contactZ??e.targetZ):e.z;
    if(!Number.isFinite(x+z))return;
    let y=ground(x,z)+(hit?(e.contactHeight??.83):.19);
    const line=cast&&e.shape==="line"&&(h===3||h===6)&&slot===2,ball=h===0&&slot===0&&cast;
    if((line||ball)&&socket){socket.getWorldPosition(hand);x=hand.x;y=hand.y;z=hand.z;}
    let mode=hit?3:line?2:shield||h===2&&slot===0?5:h===0&&slot===2||h===2&&slot===2?4:1;
    const count=hit?8:line?17:slot===2?15:9,face=e.face??0;
    for(let j=0;j<count;j++){
      const seed=((e.id*97+j*173)%509+.25)/509,a=j/count*6.283+seed*1.2+face,spread=hit?.49+seed*.83:step?.47:ball?.27:1.0+seed*.38;
      const p=particles[cursor++%capacity],duration=(hit?.22:line?.32:mode>=4?.58:.32)+seed*.19;
      const age=seed*(hit?.055:line?.16:.12),start=(e.time??now)+age;
      const hue=hues[h];Object.assign(p,{x,y,z,start,end:start+duration,duration,mode,seed,hue,
        dx:line?e.targetX-x:Math.cos(a)*spread,dz:line?e.targetZ-z:Math.sin(a)*spread,dy:line?ground(e.targetX,e.targetZ)+.95-y:hit?.11+seed*.72:step?.19:.43+seed*.33});
    }
  }
  function reset(){last=cursor=0;clock=-1;for(const p of particles)p.end=-1;mesh.visible=false;g.instanceCount=0;}
  return {draw(view,handOf){const time=view.poseTime??view.time;if(time<clock)reset();clock=time;
    for(const e of view.events){if(e.id<=last)continue;last=e.id;emit(e,clock,handOf?.(e.source));}
    let n=0;for(const p of particles){
      if(p.end<=clock||p.start>clock)continue;
      root.setXYZW(n,p.x,p.y,p.z,(clock-p.start)/p.duration);
      target.setXYZW(n,p.dx,p.dy,p.dz,p.mode===2?1.16:1.);
      paint.setXYZW(n++,p.hue[0],p.hue[1],p.hue[2],p.mode+p.seed);
    }
    g.instanceCount=n;mesh.visible=n>0;
    if(n)for(const a of [root,target,paint]){a.clearUpdateRanges();a.addUpdateRange(0,n*4);a.needsUpdate=true;}
  },reset,dispose(){m.dispose();g.dispose();mesh.removeFromParent();}};
}
