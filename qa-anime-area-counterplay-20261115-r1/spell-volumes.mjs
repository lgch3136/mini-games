import {spellTint} from "./surface-impact.mjs?v=ink67b320cbdbc4";
import {punchPose} from "./rubber-strike.mjs?v=sculpt2";

const shape={palm:0,wind:1,blue:2,purple:3,air:4,beam:5,shield:6,door:7,step:8,rotor:9,wake:10,contact:11,skate:12,disc:13};
const cap=32;
// A curved membrane can keep its coloured interior against bright paving while its
// moving crest catches light. The entire pool shares one indexed surface and one draw.
export function spellVolumes(T,scene,floor){
  const geo=new T.InstancedBufferGeometry(),vertices=[],indices=[];
  const around=28,height=10;
  for(let row=0;row<=height;row++)for(let col=0;col<=around;col++){
    vertices.push(col/around,row/height,0);
    if(row===height||col===around)continue;
    const a=row*(around+1)+col,b=a+around+1;
    indices.push(a,b,a+1,b,b+1,a+1);
  }
  geo.setAttribute("position",new T.Float32BufferAttribute(vertices,3));geo.setIndex(indices);
  const attribute=name=>{
    const a=new T.InstancedBufferAttribute(new Float32Array(cap*4),4).setUsage(T.DynamicDrawUsage);
    geo.setAttribute(name,a);return a;
  };
  const origin=attribute("shellOrigin"),axis=attribute("shellAxis"),form=attribute("shellForm"),colour=attribute("shellInk");
  const mat=new T.RawShaderMaterial({glslVersion:T.GLSL3,transparent:true,depthTest:true,depthWrite:false,
    side:T.DoubleSide,forceSinglePass:true,toneMapped:false,vertexShader:`precision highp float;
    in vec3 position;in vec4 shellOrigin,shellAxis,shellForm,shellInk;
    uniform mat4 modelViewMatrix,projectionMatrix;
    out vec4 dye;out vec4 surface;out vec3 viewPoint;flat out int mode;flat out float variant;
    const float pi=3.141593,turn=6.283185;
    void main(){
      float a=position.x*turn,h=position.y,t=shellOrigin.w,r=shellForm.y,span=shellForm.z;
      mode=int(shellForm.x+.5);variant=shellForm.w;float phase=shellAxis.w;
      vec3 up=vec3(0.,1.,0.),forward=normalize(shellAxis.xyz),side=normalize(cross(up,forward)),vertical=cross(forward,side);
      vec3 ring=side*cos(a)+forward*sin(a),tube=side*cos(a)+vertical*sin(a),off=vec3(0.);
      if(mode==1){
        float curl=a+2.8*h-3.5*t+.13*sin(3.*a+5.*h);
        float rad=r*(.22+.73*pow(h,.75))*(.66+.34*sin(pi*t))*(1.+.075*sin(3.*curl-6.*h));
        off=rad*(side*cos(curl)+forward*sin(curl))+up*(span*h*(.56+.44*t)+.10*r*sin(2.*curl)*h);
      }else if(mode==4||mode==5||mode==8||mode==10||mode==12){
        float k=h,profile=sin(pi*h);
        if(mode==4){k=mix(.02,1.,1.-pow(1.-min(1.,t*1.65),2.))-(1.-h)*min(.35,t*1.6);
          float bell=.32+.68*h*h;off=forward*(span*max(0.,k))+tube*r*(.23+.77*t)*bell;}
        else if(mode==5){
          float tail=smoothstep(.42,1.,t),front=.14+.86*(1.-pow(1.-min(1.,t*6.),2.));
          k=mix(tail,front,h);float size=(.25+.75*sin(pi*k))*(.56+.44*sin(pi*t));
          off=forward*(span*k)+tube*r*size*(.87+.13*sin(4.*a-11.*k+12.*t));}
        else if(mode==8){float l=mix(.14*t,1.,h);off=forward*span*l+tube*r*(.17+.83*profile)*(.65+.35*t);}
        else if(mode==12){off=-forward*span*h+side*(cos(a)*r+.22*variant)+up*(.025+r*.40*(1.+sin(a))*profile);}
        else {off=-forward*(span*h)+tube*r*(.05+.95*(1.-h))*(.86+.14*sin(2.*a-6.*h));}
      }else if(mode==7||mode==13){
        vec3 b=mode==7?up:normalize(.28*up+.96*forward);
        vec3 c=normalize(cross(side,b)),rim=side*cos(a)+b*sin(a);
        off=rim*r*(1.+.09*cos(turn*h)) + c*(.08*r*sin(turn*h));
        if(mode==7)off+=up*(.17*r*sin(a));
      }else if(mode==9){
        float rad=r*(.84-.41*h+.09*sin(3.*a-h*4.-t*8.));off=ring*rad+up*(span*h);
      }else{
        float lat=pi*(h-.5),band=cos(lat),rad=r;
        if(mode==2)rad*=1.-.76*smoothstep(0.,.81,t)+.16*smoothstep(.82,1.,t);
        if(mode==3)rad*=.17+.83*(1.-pow(1.-t,2.4));
        if(mode==11)rad*=.24+.76*(1.-pow(1.-t,2.));
        off=ring*rad*band+up*rad*sin(lat)*(mode==6?1.28:mode==11?.61:.88);
        if(mode==3)off*=1.+.10*sin(3.*a-5.*lat+9.*t);
      }
      vec4 view=modelViewMatrix*vec4(shellOrigin.xyz+off,1.);
      viewPoint=view.xyz;surface=vec4(a,h,t,phase);dye=shellInk;gl_Position=projectionMatrix*view;
    }`,fragmentShader:`precision highp float;
    in vec4 dye,surface;in vec3 viewPoint;flat in int mode;flat in float variant;out vec4 paint;
    float stripe(float v,float halfWidth){float w=max(fwidth(v),.006);return 1.-smoothstep(halfWidth,halfWidth+w,abs(v));}
    void main(){
      float a=surface.x,h=surface.y,t=surface.z,p=surface.w;
      vec3 crossed=cross(dFdx(viewPoint),dFdy(viewPoint));float len=length(crossed);
      float rim=1.-abs(dot(crossed/max(len,.0000001),vec3(0.,0.,1.)));
      float silk=0.,core=0.,opacity=0.;vec3 ink=dye.rgb;
      if(mode==1){
        float wrap=a*2.+h*12.-t*8.;
        float gust=.5+.5*cos(wrap+.55*sin(3.*a-5.*h));
        silk=.52*pow(gust,3.)+.20*rim;
        core=stripe(sin(wrap+.55*sin(3.*a-5.*h)),.079)*smoothstep(-.55,.62,cos(wrap));
        opacity=(.10+.43*silk+.75*core)*smoothstep(.0,.075,h)*(1.-smoothstep(.88,1.,h));
      }else if(mode==2||mode==3||mode==0){
        float wave=(h-.5)*4.3+.87*cos(a+t*4.)+.35*sin(2.*a-6.*t);
        float seam=stripe(sin(wave*3.+t*4.),.072);
        if(mode==2){
          float drain=.5+.5*cos(a*6.+h*12.+8.*t);
          core=pow(drain,7.)*(.35+.65*rim);silk=.13+.58*rim+.22*seam;ink=mix(vec3(.09,.17,.50),vec3(.31,.89,1.),core+rim*.42);}
        else if(mode==3){float pole=cos(a-t*4.)*sin(3.14159*h);ink=mix(vec3(.23,.39,.99),vec3(.98,.13,.56),smoothstep(-.53,.50,pole));
          core=seam*(.43+.57*rim);silk=pow(rim,2.)*.88+.15*(1.-t);}
        else{core=seam*.81;silk=.25+rim*.57;}
        opacity=.19+.43*silk+.59*core;
      }else if(mode==5){
        float strand=.5+.5*cos(a*(variant>.5?4.:2.)-h*(variant>.5?2.6:11.4)+t*12.);
        float ridge=pow(strand,6.);
        ink=variant>.5?mix(vec3(.075,.19,.51),vec3(.36,.72,.94),ridge):
                        mix(vec3(.045,.16,.47),vec3(.03,.66,.90),ridge);
        core=.23*rim*ridge;silk=.20*rim;
        opacity=(.26+.29*rim+.12*ridge)*smoothstep(.0,.055,h)*(1.-smoothstep(.92,1.,h));
      }else if(mode==4){
        float band=stripe(h-.84,.052)+.65*stripe(h-.53,.028);
        core=band*(.48+.52*rim);silk=.20+.63*rim;
        opacity=(.13*silk+.78*core)*smoothstep(0.,.08,h)*(1.-smoothstep(.94,1.,h));
      }else if(mode==6){
        float glint=stripe(h-.34-.37*t-.075*sin(2.*a-3.*t),.016);
        silk=pow(rim,2.4);core=glint*(.30+.70*rim);
        opacity=.025+.53*silk+.51*core;
      }else if(mode==7||mode==13){
        float edge=.5+.5*cos(6.283*h);core=pow(edge,4.)*(.61+.39*cos(a*(mode==13?12.:4.)-9.*t));
        silk=.54+.42*rim;opacity=.35+.35*silk+.28*core;
      }else if(mode==9){
        float ring=sin(13.*h+2.*a-8.*t);core=stripe(ring,.080);
        opacity=(.055+.43*core)*sin(3.14159*h);silk=rim*.4;
      }else if(mode==11){
        float cracks=pow(.5+.5*cos(7.*a+5.*h+p),12.);
        core=cracks*(.45+.55*rim);silk=rim*rim;opacity=(.36*silk+.59*core)*(1.-t);
      }else{
        float ridges=pow(.5+.5*cos(a*(variant==2.?2.:4.)+h*2.+p),8.);
        core=ridges*(1.-h*.68);silk=.2*rim;
        opacity=(.035+.55*core)*sin(3.14159*h);
      }
      float alpha=clamp(opacity*dye.a,0.,.90);
      if(alpha<.012)discard;
      paint=vec4(mix(ink,vec3(1.,.975,.94),clamp(.64*core+.25*silk,0.,.90)),alpha);
    }`});
  const mesh=new T.Mesh(geo,mat);mesh.name="术式曲面";mesh.renderOrder=3;mesh.frustumCulled=false;scene.add(mesh);
  const pool=Array.from({length:cap},()=>({end:-1})),point=new T.Vector3(),punch={};
  const bounds=new T.Sphere();
  let cursor=0,last=0,previous=-1,used=0,frustum=null;
  function put(mode,x,y,z,face,r,span,t,ink,alpha,variant=0,phase=0,dy=0){
    if(used>=cap||!(alpha>.01)||!Number.isFinite(x+y+z+face+r+span+dy)||!ink)return;
    const hyp=Math.hypot(1,dy);
    if(frustum){
      const axial=mode===shape.beam||mode===shape.air||mode===shape.step||mode===shape.wake||mode===shape.skate;
      const half=axial?span*.5*(mode===shape.wake||mode===shape.skate?-1:1):0;
      bounds.center.set(x+Math.sin(face)*half/hyp,y+dy*half/hyp,z+Math.cos(face)*half/hyp);
      bounds.radius=1.35*r+(axial?Math.abs(half):span)+.20;
      if(!frustum.intersectsSphere(bounds))return;
    }
    origin.setXYZW(used,x,y,z,t);
    axis.setXYZW(used,Math.sin(face)/hyp,dy/hyp,Math.cos(face)/hyp,phase);
    form.setXYZW(used,mode,r,span,variant);colour.setXYZW(used++,ink[0],ink[1],ink[2],alpha);
  }
  function emit(e,view,now,handOf){
    const slot=e.skillIndex??-1,h=e.hero,ink=spellTint(h,slot);
    if(!ink||e.unknownOrigin||e.sceneryOnly||e.sourceKind&&e.sourceKind!=="hero")return;
    const small=view.rehearsal===true,area=e.type==="burst",hand=handOf?.(e.source);
    const fx=e.fromX??e.x,fz=e.fromZ??e.z,tx=e.targetX??e.x,tz=e.targetZ??e.z;
    if(!Number.isFinite(fx+fz+tx+tz))return;
    if(hand)hand.getWorldPosition(point);else point.set(fx,floor(fx,fz)+1.02,fz);
    const face=area&&e.shape==="line"?Math.atan2(tx-point.x,tz-point.z):(e.face??Math.atan2(tx-fx,tz-fz)),dist=Math.hypot(tx-fx,tz-fz);
    function save(mode,x,y,z,r,span,life,variant=0,follow=false,dy=0){
      const p=pool[cursor++%cap];
      Object.assign(p,{mode,x,y,z,r,span,ink,variant,face,dy,owner:follow?e.source:null,start:now,end:now+life,life,phase:e.id*.73});
    }
    if(area&&(h===2||h===0&&slot===2)){
      const r=e.radius??1,mode=h===0?shape.wind:slot===0?shape.blue:shape.purple;
      const radius=(small?.88:h===0?.68:.76)*r;
      save(mode,e.x,floor(e.x,e.z)+(mode===shape.wind?.065:small?.79:1.18),e.z,radius,small?1.35:2.68,h===0?.94:h===2&&slot===2?.83:.65);
    }else if(area&&e.shape==="line"){
      const length=Math.hypot(tx-point.x,tz-point.z)||dist;
      const pitch=((e.targetY??(floor(tx,tz)+.94))-point.y)/Math.max(.1,length);
      const halfWidth=h===1?(small?.21:.80):small?(h===3?.21:.14):.52*(e.width??(h===3?1.3:.87));
      save(h===1?shape.air:shape.beam,point.x,point.y,point.z,halfWidth,Math.hypot(length,length*pitch),h===1?.47:.57,h===6?1:0,false,pitch);
    }else if(e.type==="dash"){
      save(shape.step,fx,floor(fx,fz)+.66,fz,small?.20:.43,dist,.40,h===4?2:0);
    }else if(e.type==="anywhereDoor"){
      for(const [x,z] of [[fx,fz],[tx,tz]])save(shape.door,x,floor(x,z)+(small?.59:1.06),z,small?.47:.77,0,.86);
    }else if(e.type==="shield"){
      save(shape.shield,e.x,floor(e.x,e.z)+1.02,e.z,small?.69:1.15,0,.90,0,true);
    }else if(e.type==="takeCopter"||e.type==="skate"){
      save(h===1?shape.rotor:shape.skate,e.x,0,e.z,h===1?.49:.12,h===1?.79:.78,.98,1,true);
    }else if(e.type==="hit"&&e.damage>0){
      const x=e.contactX??tx,z=e.contactZ??tz;
      save(shape.contact,x,floor(x,z)+(e.contactHeight??.86),z,h===5&&slot===2?.20:h===4?.37:.56,0,.27);
    }else if(area&&h===0&&slot===0){
      save(shape.palm,point.x,point.y,point.z,.27,0,.29);
    }
  }
  function reset(){cursor=last=used=0;previous=-1;for(const p of pool)p.end=-1;geo.instanceCount=0;mesh.visible=false;}
  function draw(view,handOf,kiPoint,clip=null){
    frustum=clip;
    const now=view.poseTime??view.time;if(now<previous)reset();previous=now;used=0;
    for(const e of view.events??[]){if(e.id<=last)continue;last=e.id;emit(e,view,now,handOf);}
    for(const u of view.units??[]){
      const a=u.action;if(u.dead||u.sceneryOnly||u.unknownOrigin||u.kind!=="hero"||a?.kind!=="skill")continue;
      const h=u.hero,s=a.skillIndex,ink=spellTint(h,s);if(!ink)continue;
      if(h===4&&(s===0||s===2)&&a.resolved){
        for(let j=0;j<2;j++)if(punchPose(a,j,punch)){
          const scale=view.rehearsal?.22:1,x=u.x+Math.sin(punch.face)*punch.distance*scale,z=u.z+Math.cos(punch.face)*punch.distance*scale;
          put(shape.wake,x,floor(x,z)+punch.height,z,punch.face,.16,.76*scale,.4,ink,.76*punch.blend,2);
        }
      }else if(!a.resolved&&(h===0&&s===0||h===2&&s!==1||h===3&&s===2||h===6&&s===0)){
        const hand=handOf?.(u.id);if(!hand)continue;hand.getWorldPosition(point);
        const t=Math.min(1,a.elapsed/Math.max(.01,a.windup)),mode=h===6?shape.disc:h===2&&s===2?shape.purple:shape.palm;
        put(mode,point.x,point.y,point.z,u.face??0,(h===6?.26:.23)*(.36+.64*t),0,t,ink,.28+.64*t,0,now*2);
      }
    }
    for(const shot of view.projectiles??[]){
      const v=shot.visual;if(shot.kind!=="ki"||!v||v.unknownOrigin||v.sceneryOnly)continue;
      const pos=kiPoint?.(shot.id),ink=spellTint(v.hero,v.skillIndex);if(!pos||!ink)continue;
      const face=Math.atan2(shot.dx,shot.dz),skin=shot.skin;
      if(skin==="halo")put(shape.disc,pos.x,pos.y,pos.z,face,.31,0,now%1,ink,.9);
      put(shape.wake,pos.x,pos.y,pos.z,face,skin==="dart"?.045:skin==="football"?.15:.22,skin==="dart"?.72:1.08,0,ink,skin==="football"?.48:.85,skin==="football"?2:0,now*4);
    }
    for(const p of pool){
      if(p.end<=now)continue;
      const t=Math.max(0,(now-p.start)/p.life);let x=p.x,y=p.y,z=p.z;
      if(p.owner!=null){
        const unit=view.units?.find(u=>u.id===p.owner&&!u.dead&&!u.sceneryOnly);if(!unit)continue;
        x=unit.x;z=unit.z;y=floor(x,z)+(p.mode===shape.shield?1.02:p.mode===shape.rotor?.47:.06);
      }
      const fade=(1-t*t)*Math.min(1,.38+t*9);
      put(p.mode,x,y,z,p.face,p.r,p.span,t,p.ink,fade,p.variant,p.phase,p.dy);
    }
    geo.instanceCount=used;mesh.visible=used>0;
    if(used)for(const a of [origin,axis,form,colour]){a.clearUpdateRanges();a.addUpdateRange(0,used*4);a.needsUpdate=true;}
  }
  reset();return {draw,reset,dispose(){geo.dispose();mat.dispose();mesh.removeFromParent();}};
}
