// The contact shell starts at the actual collision. A shared polar mesh gives
// spinning chakra, compressed air, rubber shock and a needle distinct surfaces.
export function spellContacts(T,scene){
  const count=8,rings=8,wedges=36,pos=[],index=[];
  for(let j=0;j<=rings;j++)for(let k=0;k<=wedges;k++){
    pos.push(k/wedges,j/rings,0);
    if(j<rings&&k<wedges){
      const a=j*(wedges+1)+k,b=a+wedges+1;index.push(a,b,a+1,a+1,b,b+1);
    }
  }
  const g=new T.InstancedBufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setIndex(index);
  function chan(name){const a=new T.InstancedBufferAttribute(new Float32Array(count*4),4).setUsage(T.DynamicDrawUsage);g.setAttribute(name,a);return a;}
  const spots=chan("spot"),rays=chan("ray"),tints=chan("tint");
  const mat=new T.RawShaderMaterial({glslVersion:T.GLSL3,depthTest:true,depthWrite:false,transparent:true,forceSinglePass:true,toneMapped:false,side:T.DoubleSide,
    vertexShader:`precision highp float;in vec3 position;in vec4 spot,ray,tint;uniform mat4 projectionMatrix,modelViewMatrix;
      out vec3 pigment;out vec2 disc;flat out vec2 style;
      void main(){
        float angle=position.x*6.2831853,r=position.y,t=spot.w,unfold=1.-(1.-t)*(1.-t);
        int m=int(ray.w+.5);vec3 forward=normalize(ray.xyz),x=normalize(cross(vec3(0.,1.,0.),forward));
        vec3 y=normalize(cross(forward,x));vec2 p=vec2(cos(angle),sin(angle))*r;
        disc=p;style=vec2(float(m),t);pigment=tint.rgb;
        float bulge=sqrt(max(0.,1.-r*r)),width=tint.w,depth=.48;
        if(m<=2){width*=1.63;depth=.94;}
        else if(m<=5){width*=1.76;depth=-.72;}
        else if(m<=8){width*=1.90;depth=m==6?-.91:.74;p*=1.+.085*cos(3.*angle+t*6.)*r;}
        else if(m<=11){width*=1.54;p.x*=1.20;depth=-.87;}
        else if(m<=14){width*=1.88;p*=.87+.15*cos(6.*angle)*r;depth=-.56;}
        else if(m==15){width*=1.62;depth=.64;p.y*=.77;}
        else if(m==21||m==23){
          width*=m==23?1.72:1.25;depth=-.59;
          p*=.88+.15*cos(6.*angle-1.3*t)*r;
        }
        else if(m==17){width*=.82;depth=-.25;}
        else {width*=1.57;depth=-.54;p*=.92+.13*cos(4.*angle)*r;}
        float size=(m==6?1.-.74*unfold:.24+.83*unfold);
        vec3 world=spot.xyz+width*(size*(p.x*x+p.y*y)+forward*(depth*bulge*(1.-t)*.65-.14+.23*t));
        gl_Position=projectionMatrix*modelViewMatrix*vec4(world,1.);
      }`,
    fragmentShader:`precision highp float;in vec3 pigment;in vec2 disc;flat in vec2 style;out vec4 color;
      float line(float d,float w){return 1.-smoothstep(w,w+max(.012,fwidth(d)),abs(d));}
      void main(){
        int m=int(style.x+.5);float t=style.y,r=length(disc),a=atan(disc.y,disc.x);
        float rim=line(r-.90,.042),vein=0.,body=0.,pulse=1.-smoothstep(.32,1.,t);
        vec3 tone=pigment,hot=vec3(1.,.95,.83);
        if(m<=2){
          vein=smoothstep(.48,.93,cos(3.*a-13.*r+6.*t))*smoothstep(.12,.42,r);
          body=.24*(1.-r)+.19*vein;hot=vec3(.78,.99,1.);
        }else if(m<=5){
          vein=line(r-.52-.07*t,.037)+.48*line(r-.72,.027);body=.10*(1.-r);hot=vec3(.77,1.,.94);
        }else if(m<=8){
          vein=line(length(disc-vec2(.25*sin(t*5.),.17))-.51,.045)+.75*line(length(disc+vec2(.23,.06))-.63,.038);
          tone=mix(pigment,vec3(.79,.23,.61),smoothstep(-.45,.59,disc.x)*.64);
          hot=vec3(.98,.82,1.);body=.20*(1.-r);
        }else if(m<=11){
          vein=smoothstep(.77,.99,cos(a*7.+4.*r))*smoothstep(.26,.57,r);
          body=.26*(1.-smoothstep(.03,.69,r));
        }else if(m<=14){
          vein=line(r-(.53+.09*cos(6.*a)),.045);tone=mix(pigment,vec3(.93,.57,.30),.42);
          body=.07*(1.-r);
        }else if(m==15){
          vein=.78*line(r-.63,.039)+smoothstep(.83,.99,cos(5.*a+4.*r))*.38*smoothstep(.38,.66,r);
          body=.16*(1.-r);hot=vec3(1.,.96,.80);
        }else if(m==21||m==23){
          float ribs=cos(6.*a+2.1*t+1.4*r);
          vein=line(r-.48-.12*ribs,.037)+.46*line(1.-ribs,.046)*smoothstep(.35,.64,r);
          rim*=.42+.58*max(0.,ribs);body=.31*(1.-r)*(1.-t);
          hot=vec3(1.,.96,.73);tone=mix(pigment,vec3(1.,.65,.13),.45*r);
        }else if(m==17){
          vein=line(disc.x,.055)*(1.-smoothstep(.17,.67,r));rim*=.24;body=.08;
        }else{
          vein=max(line(disc.x-.11*disc.y,.036),line(disc.y+.11*disc.x,.035))*smoothstep(.05,.31,r);
          hot=vec3(.90,.96,1.);body=.12*(1.-r);
        }
        float details=clamp(.77*rim+.76*vein,0.,1.);
        float alpha=(body+.60*details)*pulse*(1.-smoothstep(.94,1.,r));
        if(alpha<.012)discard;
        color=vec4(mix(tone*.71,hot,details*(.63-.24*t)),alpha);
      }`});
  const mesh=new T.Mesh(g,mat);mesh.name="咒术接触面";mesh.frustumCulled=false;mesh.renderOrder=5;scene.add(mesh);
  function reset(){g.instanceCount=0;mesh.visible=false;}
  reset();
  return {draw(pool,time,frustum,sphere){
    let used=0;
    for(const s of pool){
      if(s.phase!==2||s.end<=time||used>=count)continue;
      if(frustum){sphere.center.set(s.x,s.y,s.z);sphere.radius=s.r*2.1;if(!frustum.intersectsSphere(sphere))continue;}
      const t=(time-s.start)/(s.end-s.start);
      spots.setXYZW(used,s.x,s.y,s.z,Math.max(0,Math.min(1,t)));
      rays.setXYZW(used,s.bx-s.x,s.by-s.y,s.bz-s.z,s.mode);tints.setXYZW(used++,...s.inkColor,s.r);
    }
    g.instanceCount=used;mesh.visible=used>0;
    if(used)for(const a of [spots,rays,tints]){a.clearUpdateRanges();a.addUpdateRange(0,used*4);a.needsUpdate=true;}
  },reset,dispose(){mesh.removeFromParent();g.dispose();mat.dispose();}};
}
