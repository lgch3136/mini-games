import {towerCharge,towerMuzzleHeight} from "./river-keeps.mjs?v=atelier4";
// One uniform belongs to each skinned hero; program code stays shared by all ten.
// Surface character stays in the existing skinned draw. A coat absorbs light, skin keeps a soft shoulder, enamel catches a small crisp reflection.
const fieldSunUniform={value:new Float32Array([-13,30,10])};
export function bindFigureFinish(shader,material){
  if(!material.userData.riverFigure)return;
  shader.uniforms.figureKey=material.userData.figureKey||fieldSunUniform;
  shader.vertexShader="attribute float fieldGloss,figureFinish;\nvarying float finishKind;\nvarying vec4 figureSurface;\nvarying vec3 figureEye;\nvarying vec2 clothThread;\n"+shader.vertexShader.replace(
    "#include <project_vertex>","#include <project_vertex>\nfinishKind=figureFinish;clothThread=position.xy*vec2(47.,37.)+position.z*vec2(15.,-19.);\n#ifdef USE_MAP\nif(fieldGloss<0.){clothThread=uv*vec2(52.,36.);vMapUv=vec2(5./6.,.625);}\n#endif\nfigureSurface=vec4(normalMatrix*objectNormal,fieldGloss);figureEye=isOrthographic?vec3(0.,0.,1.):-mvPosition.xyz;");
  shader.fragmentShader="uniform vec3 figureKey;\nvarying float finishKind;\nvarying vec4 figureSurface;\nvarying vec3 figureEye;\nvarying vec2 clothThread;\n"+shader.fragmentShader
    .replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
      roughnessFactor=mix(.90,.29,smoothstep(.16,.90,figureSurface.w));`)
    .replace("#include <metalnessmap_fragment>",`#include <metalnessmap_fragment>
      metalnessFactor=.02+.29*smoothstep(.70,.92,figureSurface.w);`)
    .replace("#include <tonemapping_fragment>",`
      vec3 nFig=normalize(figureSurface.xyz),eyeFig=normalize(figureEye),keyFig=normalize(mat3(viewMatrix)*figureKey);
      float incidence=dot(nFig,keyFig),facing=clamp(dot(nFig,eyeFig),0.,1.);
      float gloss=smoothstep(.21,.72,figureSurface.w),shadow=1.-smoothstep(-.37,.42,incidence);
      float edge=pow(1.-facing,2.2);
      vec3 bodyFig=max(gl_FragColor.rgb,vec3(0.));
      vec3 pigment=sqrt(bodyFig);
      // A broad cool reflected sky on the unlit side, a narrow warm source on the key side.
      // Both are evaluated after skinning and interpolation, so a curved face has no triangle glints.
      bodyFig*=mix(vec3(1.035,1.017,.99),vec3(.68,.76,.87),shadow);
      // A warm skin terminator, violet reflected light in cloth, and a thin
      // grazing band on polished materials keep a small silhouette readable.
      float skin=1.-smoothstep(.10,.49,abs(finishKind-2.));
      float hair=1.-smoothstep(.10,.49,abs(finishKind-3.));
      float metal=1.-smoothstep(.10,.49,abs(finishKind-4.));
      float lacquer=1.-smoothstep(.10,.49,abs(finishKind-5.));
      vec3 dye=diffuseColor.rgb;
      bodyFig+=skin*(.22+.37*shadow)*dye*vec3(.54,.30,.25);
      bodyFig+=skin*.048*vec3(.99,.60,.50)*smoothstep(-.47,.12,incidence)*(1.-smoothstep(.12,.62,incidence));
      float hairBand=1.-smoothstep(.045,.20,abs(incidence-.36));
      bodyFig+=hair*(dye*.11+(.027+.14*sqrt(dye))*hairBand*(.35+.65*facing));
      float cheekBounce=smoothstep(-.39,.02,incidence)*(1.-smoothstep(.08,.32,incidence));
      bodyFig+=skin*cheekBounce*dye*vec3(.071,.032,.025);
      bodyFig+=metal*vec3(.32,.34,.38)*smoothstep(.34,.74,reflect(-eyeFig,nFig).y)*(.45+.55*edge);
      bodyFig+=lacquer*vec3(.17,.23,.31)*(.15+.85*edge)*smoothstep(-.16,.78,reflect(-eyeFig,nFig).y);
      float straw=1.-step(-.5,figureSurface.w);
      float fabric=(1.-straw)*(1.-smoothstep(.18,.26,figureSurface.w))*(1.-skin);
      vec2 footprint=fwidth(clothThread);
      float detail=1.-smoothstep(.26,.64,max(footprint.x,footprint.y));
      float thread=sin(clothThread.x*6.28318)*sin(clothThread.y*6.28318);
      bodyFig*=1.+fabric*detail*thread*.041;
      bodyFig+=fabric*shadow*dye*vec3(.055,.052,.106);
      if(straw>.5){
        vec2 f=clothThread*6.283185;
        float rings=cos(f.y+.21*sin(f.x*.5));
        float over=sin(f.x+f.y*.5)*sin(f.y);
        float weave=.20*rings+.12*over+.052*cos(2.*f.x-f.y);
        bodyFig*=1.+detail*weave;
        bodyFig+=vec3(.031,.017,.005)*shadow;
      }
      float reflected=clamp(dot(reflect(-eyeFig,nFig),keyFig),0.,1.);
      float gleam=pow(reflected,mix(8.,30.,gloss))*(.012+.115*gloss);
      vec3 bounce=edge*(.028+.10*gloss)*mix(vec3(.82,.69,.53),vec3(.38,.69,.96),shadow);
      gl_FragColor.rgb=bodyFig+(vec3(.22)+pigment)*bounce+(vec3(.19)+pigment)*gleam*vec3(1.,.87,.68);
      #include <tonemapping_fragment>`);
}
export function bindImpact(shader,material){
  bindFigureFinish(shader,material);
  if(material.userData.spellField) bindLitSurface(shader,material.userData.spellField,true);
  const strength=material.userData.impactUniform;if(!strength)return;
  shader.uniforms.fieldImpact=strength;
  shader.uniforms.fieldContact=material.userData.fieldContact;
  shader.vertexShader="uniform vec3 fieldContact;\nvarying float fieldHitSide;\n"+shader.vertexShader.replace("#include <project_vertex>",
    "#include <project_vertex>\nvec3 hitNormal=normalize(normalMatrix*objectNormal); vec3 hitFrom=normalize(mat3(viewMatrix)*fieldContact);fieldHitSide=.17+.83*smoothstep(-.40,.72,dot(hitNormal,hitFrom));");
  shader.fragmentShader="uniform float fieldImpact;\nvarying float fieldHitSide;\n"+shader.fragmentShader.replace("#include <tonemapping_fragment>",
    "vec3 cloth=gl_FragColor.rgb;gl_FragColor.rgb=cloth+fieldHitSide*fieldImpact*(sqrt(max(cloth,vec3(0.)))*vec3(.42,.29,.16)+vec3(.105,.078,.041));\n#include <tonemapping_fragment>");
}

// The two strongest local lights share uniforms across opaque receivers in this match.
// Evaluate them per vertex. No extra light pass, render target, or shadow map is needed.
export const spellVertex = `
uniform vec4 spellPointA,spellPointB;
uniform vec3 spellTintA,spellTintB;
vec3 lightAtSurface(vec3 p,vec3 n,vec4 source,vec3 tint){
  if(source.w<=0.)return vec3(0.);
  vec3 d=source.xyz-p;float scaled=dot(d,d)*source.w;
  if(scaled>=1.)return vec3(0.);
  float fall=max(0.,1.-scaled);float facing=dot(n,d)*inversesqrt(max(dot(d,d),.025));
  return tint*(fall*fall)*(.18+.82*max(facing,0.));
}
vec3 spellAt(vec3 p,vec3 n){
  return lightAtSurface(p,n,spellPointA,spellTintA)+lightAtSurface(p,n,spellPointB,spellTintB);
}`;

export function bindLitSurface(shader,field,skinned=false){
  Object.assign(shader.uniforms,field.uniforms);
  shader.vertexShader=spellVertex+"\nvarying vec3 localSpellTint;\n"+shader.vertexShader.replace(
    "#include <project_vertex>",`#include <project_vertex>
    vec3 receiverNormal=normalize(mat3(modelMatrix)*${skinned?"objectNormal":"normal"});
    localSpellTint=spellAt((modelMatrix*vec4(transformed,1.)).xyz,receiverNormal);`);
  shader.fragmentShader="varying vec3 localSpellTint;\n"+shader.fragmentShader.replace(
    "#include <tonemapping_fragment>",`gl_FragColor.rgb+=localSpellTint*(.14+.56*sqrt(max(gl_FragColor.rgb,vec3(0.))));
    #include <tonemapping_fragment>`);
}

const vortex=[.24,.70,1.],mist=[.52,.74,.89],wind=[.40,.84,.96];
const pressure=[.29,.83,1.],bamboo=[.92,.79,.36],doorPink=[1.,.34,.63];
const azure=[.28,.64,1.],barrier=[.49,.83,1.],violet=[.75,.32,1.];
const ki=[1.,.80,.34],flash=[1.,.87,.49],beam=[.40,.85,1.],leather=[.91,.58,.34];
const towerInks=[[.36,.87,.76],[1.,.48,.25]];
const strokes=[[vortex,mist,wind],[pressure,bamboo,doorPink],[azure,barrier,violet],
  [ki,flash,beam],[leather,leather,leather]];
export function spellTint(hero,slot){return strokes[hero]?.[slot]??null;}
export function battleLight(T,height){
  const points=[new T.Vector4(),new T.Vector4()],tints=[new T.Vector3(),new T.Vector3()];
  const uniforms={spellPointA:{value:points[0]},spellPointB:{value:points[1]},
    spellTintA:{value:tints[0]},spellTintB:{value:tints[1]}};
  const pulses=Array.from({length:14},()=>({end:-1})),winners=[{},{}];
  const muzzle=new T.Vector3();
  let cursor=0,last=0,lastTime=-1;
  function pulse(x,z,y,radius,ink,strength,time,length){
    if(!Number.isFinite(x+z))return;
    const p=pulses[cursor++%pulses.length];
    Object.assign(p,{x,z,y:height(x,z)+y,radius,ink,strength,start:time,end:time+length,travel:false});
    return p;
  }
  function reset(){cursor=last=0;lastTime=-1;for(const p of pulses)p.end=-1;for(const p of points)p.w=0;}
  function update(view,centre,muzzleOf,kiPoint,shotPoint){
    const time=view.time;if(time<lastTime)reset();lastTime=time;
    for(const e of view.events){
      if(e.id<=last)continue;last=e.id;
      const slot=e.skillIndex??e.skill,ink=spellTint(e.hero,slot);
      if(!ink||e.unknownOrigin)continue;
      if(e.type==="anywhereDoor"){
        pulse(e.targetX,e.targetZ,.86,3.4,doorPink,.87,time,.64);
        if(!e.singleDoor&&Math.hypot(e.targetX-e.fromX,e.targetZ-e.fromZ)>1.65)
          pulse(e.fromX,e.fromZ,.78,2.8,doorPink,.59,time,.48);
      }else if(e.type==="takeCopter"){
        pulse(e.x,e.z,1.32,2.65,bamboo,.55,time,.35);
      }else if(e.type==="shield"&&e.hero===2){
        pulse(e.x,e.z,1.32,3.15,barrier,.74,time,.49);
      }else if(e.type==="dash"&&e.hero===3){
        pulse(e.targetX,e.targetZ,.91,2.8,flash,.65,time,.22);
      }else if(e.type==="burst"&&slot>=0){
        const line=e.shape==="line",f=e.face||0;
        const socket=e.hero===1&&line?muzzleOf?.(e.source):null;
        if(socket){
          socket.getWorldPosition(muzzle);
          const wake=pulse(muzzle.x,muzzle.z,muzzle.y-height(muzzle.x,muzzle.z),2.75,ink,.86,time,.25);
          if(wake&&Number.isFinite(e.targetX+e.targetZ)){
            wake.travel=true;wake.dx=e.targetX-muzzle.x;wake.dz=e.targetZ-muzzle.z;
            wake.dy=height(e.targetX,e.targetZ)+.89-muzzle.y;
          }
        }else if(e.hero!==4){
          pulse(e.x+(line?Math.sin(f)*1.12:0),e.z+(line?Math.cos(f)*1.12:0),1.05,
            slot===2?4.4:3.2,ink,slot===2?1.03:.84,time,slot===2?.42:.23);
        }
      }else if(e.type==="hit"&&slot>=0&&e.damage>0){
        const fist=Number.isInteger(e.punchIndex);
        pulse(fist?e.contactX:e.targetX,fist?e.contactZ:e.targetZ,fist?e.contactHeight:.91,
          e.hero===4?1.46:slot===2?3.1:2.28,ink,e.hero===4?.26:.69,time,e.hero===4?.14:.25);
      }
    }
    winners[0].score=winners[1].score=0;
    function consider(x,y,z,radius,ink,strength){
      const dx=x-centre.x,dz=z-centre.z;
      const score=strength/(1+.012*(dx*dx+dz*dz));if(score<=winners[1].score)return;
      let target=winners[1];
      if(score>winners[0].score){winners[1]=winners[0];winners[0]=target;}
      Object.assign(target,{score,x,y,z,radius,ink,strength});
    }
    for(const p of pulses)if(p.end>time){
      const u=(time-p.start)/(p.end-p.start);
      if(p.travel){
        // Both the light and the visible pressure front use the same eased travel.
        const front=1-(1-u)*(1-u),fall=Math.max(0,1-u*u);
        consider(p.x+p.dx*front,p.y+p.dy*front,p.z+p.dz*front,p.radius,p.ink,p.strength*fall);
      }else consider(p.x,p.y,p.z,p.radius,p.ink,p.strength*(1-u)*(1-u));
    }
    for(const u of view.units){
      if(u.kind==="tower"){
        const charge=towerCharge(u);
        if(charge>0)consider(u.x,height(u.x,u.z)+towerMuzzleHeight(u.tier),u.z,2.65,towerInks[u.team],.72*charge*charge);
        continue;
      }
      if(u.kind!=="hero"||u.dead||u.sceneryOnly)continue;
      const a=u.action;
      if(u.hero!==4&&a?.kind==="skill"&&!a.resolved&&a.windup>0&&a.elapsed<=a.windup){
        const amt=Math.max(0,a.elapsed/a.windup),f=a.face??u.face??0;
        const ink=spellTint(u.hero,a.skillIndex);if(!ink)continue;
        const handCast=u.hero!==4;
        const socket=handCast?muzzleOf?.(u.id):null;
        if(socket){socket.getWorldPosition(muzzle);consider(muzzle.x,muzzle.y,muzzle.z,2.75,ink,.69*amt*amt);continue;}
        if((u.hero===3||u.hero===1)&&a.skillIndex===0)continue;
        const x=u.x+Math.sin(f)*.62,z=u.z+Math.cos(f)*.62;
        consider(x,height(x,z)+1.17,z,2.75,ink,.69*amt*amt);
      }
    }
    for(const shot of view.projectiles??[]){
      // The regular gold orb and its reflection move together only when the team can see it.
      if(shot.kind==="ki"){
        const orb=kiPoint?.(shot.id);
        if(orb)consider(orb.x,orb.y,orb.z,2.25,ki,.53);
      }else{
        const point=shotPoint?.(shot.id);
        if(point){const fiery=point.kind==="shell",ink=fiery?flash:point.kind==="tower"?towerInks[shot.team]:spellTint(shot.visual?.hero,0)||beam;
          consider(point.x,point.y,point.z,fiery?2.3:1.9,ink,fiery?.40:.32);}
      }
    }
    for(let i=0;i<2;i++){
      const win=winners[i];if(win.score<.012){points[i].w=0;continue;}
      points[i].set(win.x,win.y,win.z,1/(win.radius*win.radius));
      tints[i].set(win.ink[0]*win.strength,win.ink[1]*win.strength,win.ink[2]*win.strength);
    }
  }
  return {uniforms,update,reset};
}
