import {courtRadius,drive} from "./rally.mjs?v=courtface1";
// Conform each plate to the local ground instead of cutting across legs or a
// bridge. The flat strip ends at the exact catch / splash radius.
export function courtBeacons(T,scene,land){
  const pool=[],p=new T.Vector3();let used=0;
  function create(){
    const g=new T.PlaneGeometry(2.7,2.7,12,12).rotateX(-Math.PI/2);
    const material=new T.ShaderMaterial({
      transparent:true,depthWrite:false,depthTest:true,toneMapped:false,
      uniforms:{time:{value:0},life:{value:1},style:{value:0},alpha:{value:1}},
      vertexShader:`varying vec2 local;
        void main(){local=(uv-.5)*2.7;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:`varying vec2 local;
        uniform float time,life,style,alpha;
        float ink(float d,float w,float aa){return 1.-smoothstep(w,w+aa,abs(d));}
        void main(){
          vec2 q=local;
          float d=length(q),aa=max(.004,fwidth(d)),theta=atan(q.x,q.y+.0001);
          float arc=fract(theta/6.2831853+1.);
          vec3 hue=style<.5?vec3(.17,.99,.91):style<1.5?vec3(1.,.68,.14):style<2.5?vec3(.36,.82,1.):vec3(1.,.29,.21);
          float glow=exp(-abs(d-.96)*9.);
          float border=ink(d-.998,.017,aa);
          float timer=ink(d-.9,.036,aa)*smoothstep(-.008,.006,life-arc);
          float lane=ink(abs(q.x)-.51,.008,aa)+ink(q.y,.008,aa);
          float tiny=ink(d-.755,.008,aa)*smoothstep(.58,.93,cos(theta*18.-time*2.));
          float orbit=pow(.5+.5*cos(2.*theta-time*3.),14.)*glow;
          float a=1.-smoothstep(.96,1.,d);
          float soft=.20*a+.35*glow+.14*lane*a+.62*timer+.62*border+.35*tiny;
          float flash=0.;
          if(style<1.5){
            // A pair of converging chevrons, with an extra point on match point.
            vec2 c=vec2(abs(q.x),q.y+.08+.065*sin(time*6.2));
            float tips=ink(c.y-c.x*.66,.041,aa)+ink(c.y-.23-c.x*.66,.022,aa);
            flash=tips*(1.-smoothstep(.22,.27,c.x))*(1.-smoothstep(.45,.6,d));
            if(style>.5)flash+=ink(abs(q.x)+abs(q.y+.34)-.105,.045,aa);
          }else flash=ink(d-.2-life*.71,.02,aa);
          float shine=clamp(timer*.83+border*.74+tiny*.43+orbit*.9+flash,.0,1.);
          vec3 rgb=mix(vec3(.014,.05,.11),hue,clamp(.17+.72*glow+.24*lane*a+.38*flash,.0,1.));
          rgb=mix(rgb,vec3(1.,1.,.96),shine);
          float opacity=alpha*min(.98,soft+.85*flash+.48*orbit);
          if(opacity<.012)discard;
          gl_FragColor=vec4(rgb,opacity);
        }`
    });
    const mesh=new T.Mesh(g,material);scene.add(mesh);mesh.name="羽球 · 接球区与倒计时";
    mesh.renderOrder=2;mesh.frustumCulled=false;mesh.visible=false;
    return mesh;
  }
  function plate(x,z,r,time,life,style,alpha=1){
    if(used>=8)return;
    if(!pool[used])pool.push(create());
    const mesh=pool[used++];mesh.visible=true;
    if(mesh.position.x!==x||mesh.position.z!==z||mesh.scale.x!==r||!mesh.userData.set){
      mesh.userData.set=true;mesh.position.set(x,0,z);mesh.scale.set(r,1,r);
      const pos=mesh.geometry.attributes.position;
      for(let i=0;i<pos.count;i++)pos.setY(i,land(x+r*pos.getX(i),z+r*pos.getZ(i))+.049);
      pos.needsUpdate=true;
    }
    const u=mesh.material.uniforms;
    u.time.value=time;u.style.value=style;u.life.value=Math.max(0,Math.min(1,life));u.alpha.value=alpha;
  }
  function end(){for(let i=used;i<pool.length;i++)pool[i].visible=false;used=0;}
  function draw(view,guests){
    const now=view.time,team=view.observationTeam??0;
    for(const u of view.units){
      const b=u.returnBall;
      if(!b||u.dead||b.until<=now||u.team!==team)continue;
      const a=(now-b.started)/(b.liveAt-b.started),t=Math.min(1,Math.max(0,a));
      const own=u.id===view.playerId,alpha=(own?1:.54)*Math.min(1,(b.until-now)*9);
      plate(b.x,b.z,courtRadius,now,(b.until-now)/(b.until-b.started),b.golden?1:0,alpha);
      const dx=b.x-b.fromX,dz=b.z-b.fromZ,d=Math.hypot(dx,dz);
      const peak=Math.min(2.32,.65+d*.14);
      p.x=b.fromX+dx*t;p.z=b.fromZ+dz*t;
      p.y=land(p.x,p.z)+.68+peak*4*t*(1-t)+.08*Math.sin(now*5)*t;
      const pitch=t<1?Math.atan2(peak*4*(2*t-1),d):1.41;
      guests.place(b.golden?"smash":"shuttle",p,Math.atan2(dx,dz),t<1?t*.47:.47+(a-1)*.048,pitch);
    }
    for(const shot of view.projectiles){
      const v=shot.visual;if(!v?.drop)continue;
      plate(v.targetX,v.targetZ,drive.radius,now,(now-shot.launchedAt)/v.flight,shot.team===team?2:3,.89);
    }
    end();
  }
  return {plate,draw,end,reset(){used=0;end();},dispose(){for(const m of pool){
    m.geometry.dispose();m.material.dispose();m.removeFromParent();
  }pool.length=0;}};
}
