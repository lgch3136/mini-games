import {projectedStrips} from "./field-warning.mjs?v=tidefall1";
import {groundSeen} from "./river-reeds.mjs?v=stagecraft1";

// Registered to existing terrain triangles. Every mark, including the fading
// floor impressions, shares one batch and tests the real scenery depth.
export function fieldSignatures(T,scene,visit){
  const count=10,params=Array.from({length:count},()=>new T.Vector4()),rects=Array.from({length:count},()=>({face:0}));
  const tones=[0xf5ba68,0x7bdadd,0x949aef,0xebae72,0xf6cf88,0xa9e3f5,0xb7e5fd].map(c=>new T.Color(c));
  const material=new T.RawShaderMaterial({glslVersion:T.GLSL3,depthTest:true,depthWrite:false,transparent:true,side:T.DoubleSide,forceSinglePass:true,
    uniforms:{cells:{value:params},hues:{value:tones},clock:{value:0}},
    vertexShader:`precision highp float;in vec3 position;in vec2 localMark;in float slot;uniform mat4 projectionMatrix,modelViewMatrix;uniform vec4 cells[10];
      out vec2 uv;flat out vec4 cell;void main(){cell=cells[int(slot)];uv=(localMark-vec2(0.,cell.x))/cell.x;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`precision highp float;in vec2 uv;flat in vec4 cell;uniform vec3 hues[7];uniform float clock;out vec4 pixel;
      float stroke(float d,float width,float aa){return 1.-smoothstep(width,width+aa,abs(d));}
      void main(){
        float r=length(uv);if(r>1.)discard;
        float a=atan(uv.y,uv.x),aa=clamp(fwidth(r),.007,.065),mode=cell.y,t=cell.z;
        float shape=0.,wash=0.;
        if(mode<.5){
          float petal=.48+.17*cos(3.*a-clock*.76);shape=stroke(r-petal,.023,aa)+.55*stroke(r-.83,.013,aa);
          wash=.28*(1.-smoothstep(.13,.74,r));
        }else if(mode<1.5){
          vec2 f=abs(mat2(.91,-.415,.415,.91)*uv);float panel=max(f.x*.99,f.y*.77);
          shape=stroke(panel-.50,.029,aa)+.55*stroke(panel-.60,.009,aa);wash=.22*(1.-smoothstep(.48,.64,panel));
        }else if(mode<2.5){
          shape=stroke(r-.89,.015,aa)*(.35+.65*smoothstep(.12,.57,abs(sin(3.*a-clock*.61))))+
            .78*stroke(r-(.30+.15*cos(2.*a-clock*1.32)),.024,aa);
          wash=.55*exp(-5.4*r)+.20*exp(-18.*abs(r-.52));
        }else{
          float growth=.26+.58*sqrt(1.-t),ray=abs(sin(3.*a+cell.w));
          shape=stroke(r-growth,.019,aa)*(.32+.68*ray)*t+
            .53*stroke(ray,.045,aa)*smoothstep(.12,.30,r)*(1.-smoothstep(.35,.79,r))*t;
          wash=.52*exp(-6.*r)*(1.-smoothstep(.55,1.,r));
        }
        float alpha=(min(shape,1.)*.83+wash)*min(1.,t*4.);if(alpha<.018)discard;
        vec3 pigment=mix(hues[int(cell.w)],vec3(1.,.94,.82),min(shape,1.)*.45);
        pixel=vec4(pigment,min(.94,alpha));
      }`});
  const ink=projectedStrips(T,scene,material,visit,"分身、门、苍核与受击地光",2);
  const hits=[];let lastEvent=0;
  function draw(view,hero,frustum){
    if(!hero){ink.reset();return;}
    const now=view.time;let n=0;
    function add(x,z,r,mode,life,colour){
      if(n>=count)return;
      const sh=rects[n];sh.x=x;sh.z=z-r;sh.width=r;sh.length=2*r;
      params[n++].set(r,mode,life,colour);
    }
    for(const u of view.units){
      if(u.kind!=="hero"||u.dead)continue;
      const marker=u.hero===0?u.shadowStep:u.hero===1?u.echoDoor:u.hero===2?u.blueNucleus:null;
      if(!marker||marker.until<=now||u.team!==hero.team&&!groundSeen(view,hero.team,marker.x,marker.z))continue;
      add(marker.x,marker.z,[.92,1.10,2.35][u.hero],u.hero,Math.min(1,marker.until-now),u.hero);
    }
    for(const e of view.events){
      if(e.id<=lastEvent)continue;lastEvent=e.id;
      if(e.type!=="hit"||!(e.damage>=35)||!groundSeen(view,hero.team,e.x,e.z))continue;
      if(hits.length===6)hits.shift();
      hits.push({x:e.contactX??e.x,z:e.contactZ??e.z,r:e.sourceKind==="tower"?1.22:e.skillIndex>=0?1.08:.66,
        until:now+.48,hue:e.hero??3});
    }
    while(hits.length&&hits[0].until<=now)hits.shift();
    for(const hit of hits)add(hit.x,hit.z,hit.r,3,(hit.until-now)/.48,hit.hue);
    material.uniforms.clock.value=now;ink.show(rects,n);
  }
  return {draw,reset(){hits.length=lastEvent=0;ink.reset();},dispose(){ink.dispose();material.dispose();}};
}
