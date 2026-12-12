import {followLight,keyShader,groundShadows} from "./follow-light.mjs?v=gloaming1";
import {groundWaves,waveFragment} from "./combat-refraction.mjs?v=stagecraft1";
import {towerCharge,towerMuzzleHeight} from "./river-keeps.mjs?v=sculpt2";
// One uniform belongs to each skinned hero; program code stays shared by all ten.
// Surface character stays in the existing skinned draw. A coat absorbs light, skin keeps a soft shoulder, enamel catches a small crisp reflection.
const fieldSunUniform={value:new Float32Array([-13,30,10])};
export function bindFigureFinish(shader,material){
  if(!material.userData.riverFigure)return;
  shader.uniforms.studioEdge=material.userData.studioRim||{value:new Float32Array(3)};
  shader.uniforms.figureKey=material.userData.figureKey||fieldSunUniform;
  if(material.userData.courtGaze){
    shader.uniforms.courtGaze=material.userData.courtGaze;
    shader.uniforms.courtLid=material.userData.courtLid;
    shader.fragmentShader="uniform vec2 courtGaze;uniform float courtLid;\n"+shader.fragmentShader;
  }
  shader.vertexShader="attribute float fieldGloss,figureFinish;\nvarying float finishKind;\nvarying vec4 figureSurface;\nvarying vec3 figureEye;\nvarying vec2 clothThread;\n"+shader.vertexShader.replace(
    "#include <project_vertex>","#include <project_vertex>\nfinishKind=figureFinish;clothThread=position.xy*vec2(47.,37.)+position.z*vec2(15.,-19.);\n#ifdef COURT_JUNIOR\nif(figureFinish>7.5)clothThread=uv;\n#endif\n#ifdef USE_MAP\nif(fieldGloss<0.){clothThread=uv*vec2(52.,36.);vMapUv=vec2(5./6.,.625);}\n#endif\nfigureSurface=vec4(normalMatrix*objectNormal,fieldGloss);figureEye=isOrthographic?vec3(0.,0.,1.):-mvPosition.xyz;");
  shader.fragmentShader="uniform vec3 studioEdge,figureKey;\nvarying float finishKind;\nvarying vec4 figureSurface;\nvarying vec3 figureEye;\nvarying vec2 clothThread;\n"+shader.fragmentShader
    .replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
      roughnessFactor=mix(.90,.29,smoothstep(.16,.90,figureSurface.w));`)
    .replace("#include <metalnessmap_fragment>",`#include <metalnessmap_fragment>
      metalnessFactor=.02+.29*smoothstep(.70,.92,figureSurface.w);`)
    .replace("#include <tonemapping_fragment>",`
      vec3 nFig=normalize(figureSurface.xyz),eyeFig=normalize(figureEye);
      vec3 keyFig=normalize(mat3(viewMatrix)*figureKey);
      float incidence=dot(nFig,keyFig),facing=clamp(dot(nFig,eyeFig),0.,1.);
      float aa=clamp(fwidth(incidence),.012,.12);
      float lightSide=smoothstep(-.074-aa,.040+aa,incidence);
      float middle=smoothstep(.38-aa,.51+aa,incidence);
      float skin=1.-step(.49,abs(finishKind-2.)),hair=1.-step(.49,abs(finishKind-3.));
      float metal=1.-step(.49,abs(finishKind-4.)),enamel=1.-step(.49,abs(finishKind-5.));
      float linework=1.-step(.49,abs(finishKind-6.)),straw=1.-step(-.5,figureSurface.w);
      vec3 dye=diffuseColor.rgb,lit=max(gl_FragColor.rgb,vec3(0.));
      #ifdef FIGURE_VERTEX_LIGHT
        dye/=max(vRiverLight,vec3(.1));
      #endif
      // A short penumbra separates the two broad painted planes. The real
      // shadow map still determines whether a point is under the hair or hat.
      float shadow=1.;
      #ifdef STANDARD
        float received=dot(reflectedLight.directDiffuse,vec3(.22,.70,.08))/max(.012,dot(dye,vec3(.22,.70,.08)));
        shadow=mix(.70,1.,smoothstep(.012,.31,received));
      #endif
      vec3 shade=mix(vec3(.43,.50,.65),vec3(.85,.49,.42),skin);
      shade=mix(shade,vec3(.54,.60,.79),hair);
      shade=mix(shade,vec3(.61,.70,.83),enamel);
      shade=mix(shade,vec3(.76,.78,.81),linework);
      vec3 paint=dye*mix(shade,vec3(1.05,.99,.93)+vec3(.12,.11,.09)*middle,lightSide)*shadow;
      // Preserve the large cel planes while a broad penumbra turns around a cheek or sleeve.
      float wrap=smoothstep(-.59,.66,incidence),chinBounce=smoothstep(-.09,.82,-nFig.y);
      vec3 rolled=dye*mix(shade*vec3(.87,.91,1.03),vec3(1.07,1.013,.96),wrap);
      vec3 finalPaint=mix(mix(paint,rolled,.37+.19*skin),lit,.16+.27*metal+.05*enamel);
      finalPaint+=skin*dye*vec3(.045,.016,.010)*(1.-lightSide)*chinBounce;
      float flank=pow(1.-facing,2.)*smoothstep(-.35,.57,dot(nFig,normalize(vec3(.85,.32,-.43))));
      finalPaint+=studioEdge*flank*(.055+.20*hair+.19*enamel+.29*metal+.08*skin)*(1.-.88*linework);
      float eyeLamp=1.-step(.49,abs(finishKind-7.));
      finalPaint+=eyeLamp*(dye*.42+vec3(.22,.17,.082))*(.70+.30*facing);
      // Selective accents retain the hue of black hair, pale lacquer and steel.
      float ridge=smoothstep(.36-aa,.43+aa,incidence)*(1.-smoothstep(.55-aa,.62+aa,incidence));
      float edge=1.-smoothstep(.02,.25,facing);
      finalPaint+=hair*(dye*.17+vec3(.008,.009,.016))*ridge*(.35+.65*facing);
      float reflected=dot(reflect(-eyeFig,nFig),keyFig);
      finalPaint+=metal*(vec3(.20,.22,.25)*smoothstep(.45,.51,reflect(-eyeFig,nFig).y)+vec3(.17,.15,.11)*smoothstep(.86,.92,reflected));
      finalPaint+=enamel*vec3(.11,.13,.14)*smoothstep(.86,.94,reflected);
      float rim=(1.-lightSide)*smoothstep(.05,.25,1.-facing)*(1.-smoothstep(.18,.40,facing));
      finalPaint+=rim*(dye*.17+vec3(.014,.018,.027))*(1.-.78*linework);
      #ifdef COURT_JUNIOR
        // Broad key and reflected warm light on the face, cool kicker in the hair.
        vec3 halfV=normalize(eyeFig+keyFig);
        float cheekLight=pow(max(0.,dot(halfV,nFig)),23.);
        float penumbra=smoothstep(-.58,.88,incidence);
        float edgeLight=pow(1.-facing,2.6);
        vec3 skinTone=dye*mix(vec3(.70,.44,.46),vec3(1.08,1.015,.965),penumbra);
        skinTone*=mix(1.,shadow,.46);
        skinTone+=vec3(.065,.045,.028)*cheekLight+vec3(.08,.031,.023)*chinBounce;
        skinTone+=edgeLight*vec3(.12,.07,.045)+studioEdge*flank*.14;
        finalPaint=mix(finalPaint,skinTone,skin*.9);
        vec3 locks=dye*(.52+.9*penumbra);
        locks+=vec3(.045,.051,.073)*pow(max(0.,dot(nFig,halfV)),14.);
        locks+=vec3(.115,.153,.222)*edgeLight*max(.0,nFig.y+.28)+studioEdge*.25*flank;
        // Streaks bend with the hair. Clamp their contrast at battle scale.
        vec2 pitch=fwidth(clothThread);
        if(abs(finishKind-10.)<.49){
          float x=abs(clothThread.x),y=clothThread.y;
          float fold=y+.13*x+.013*sin(10.*x);
          float hems=1.-smoothstep(.106,.27,fold);
          float vents=smoothstep(.50,.90,x)*(1.-smoothstep(.33,.48,y));
          float weft=sin((x+y)*131.)*sin((x-y)*131.);
          float weave=1.-smoothstep(.005,.02,pitch.x+pitch.y);
          finalPaint*=1.+weave*(.026+.13*vents)*weft;
          finalPaint*=mix(vec3(1.),vec3(.52,.30,.70),hems);
          finalPaint+=vec3(.14,.018,.007)*smoothstep(.55,.7,y)*(1.-x);
          finalPaint+=studioEdge*flank*.11;
        }
        if(abs(finishKind-9.)<.49){
          float across=clothThread.x+.13*sin(clothThread.y*4.);
          float glossBand=exp(-pow(abs((clothThread.y-.47-.067*across)*7.),2.));
          float tex=(.5+.5*cos(34.*across))*(.68+.32*cos(77.*across));
          locks+=vec3(.019,.022,.04)*glossBand*(.24+tex)*(1.-smoothstep(.045,.2,pitch.x));
          locks*=.78+.24*(1.-smoothstep(.04,.4,pitch.x))*tex;
          hair=1.;
        }
        finalPaint=mix(finalPaint,locks,hair*.90);
        if(abs(finishKind-8.)<.49){
          // The eyelid mesh closes about y=.143. Sample the iris in unscaled
          // face space so it disappears under the lids without flattening.
          vec2 p=vec2(clothThread.x,(clothThread.y-.028)*courtLid+.028)-courtGaze;
          float r=length(p),h=clamp(length(pitch)*.48,.012,.19);
          float theta=atan(p.y,p.x+.00001);
          float low=1.-smoothstep(-.98,.34,p.y);
          float fibers=.86+(.09*sin(29.*theta)+.05*sin(57.*theta))*(1.-smoothstep(.03,.14,h));
          float band=smoothstep(.50,.66,r)*(1.-smoothstep(.81,1.,r));
          vec3 iris=vec3(.012,.007,.014)+vec3(.50,.212,.048)*band*(.135+.865*low)*fibers;
          iris+=vec3(.046,.055,.08)*exp(-4.*length((p-vec2(-.22,.45))*vec2(.6,2.)));
          iris+=vec3(.14,.075,.037)*low*smoothstep(.44,.89,r);
          vec2 catchOne=p-vec2(-.32,.42)+.30*courtGaze;
          float sparkle=1.-smoothstep(.20-h,.20+h,length(catchOne));
          sparkle+=.80*(1.-smoothstep(.086-h,.086+h,length(p-vec2(.429,-.405))));
          sparkle+=.18*exp(-5.*length(catchOne));
          iris+=vec3(1.42,1.51,1.65)*sparkle;
          finalPaint=mix(iris,dye*(.89+.11*penumbra),smoothstep(.983-h,.983+h,r));
          finalPaint=mix(vec3(.032,.017,.021),finalPaint,smoothstep(.025,.16,courtLid));
        }
        finalPaint=mix(finalPaint,dye*(.81+.21*penumbra),linework*.88);
      #endif
      #ifdef CLASSIC_ULTRA
        // Painted rubber and the silver mask carry broad reflections around the
        // curvature; the eye diffuser and timer keep their distinct finishes.
        vec3 reflection=reflect(-eyeFig,nFig);
        float softBox=pow(max(0.,dot(reflection,normalize(vec3(-.43,.57,.70)))),7.);
        float softFill=pow(max(0.,dot(reflection,normalize(vec3(.72,.24,.65)))),11.);
        vec3 suit=dye*mix(vec3(.44,.49,.56),vec3(1.06,1.035,.99),smoothstep(-.81,.88,incidence));
        suit*=mix(1.,shadow,.47);
        suit+=metal*(vec3(.25,.265,.27)*softBox+vec3(.10,.12,.14)*softFill);
        finalPaint=mix(finalPaint,suit,.78*metal+.49*(1.-step(1.5,finishKind)));
      #endif
      vec2 footprint=fwidth(clothThread);
      float detail=1.-smoothstep(.23,.58,max(footprint.x,footprint.y));
      if(straw>.5){
        vec2 f=clothThread*6.283185;
        finalPaint*=1.+detail*(.20*cos(f.y+.24*sin(f.x*.5))+.09*sin(f.x+f.y*.5)*sin(f.y));
      }else if(finishKind<1.5){
        finalPaint*=1.+detail*.024*sin(clothThread.x*6.28318)*sin(clothThread.y*6.28318);
      }
      // Thin internal line at a true turning edge, anti-aliased at match size.
      float contour=(1.-smoothstep(.008,.061+min(.065,fwidth(facing))*.7,facing))*(1.-linework);
      gl_FragColor.rgb=mix(finalPaint,finalPaint*.34+vec3(.008,.006,.013),contour*.71);
      #include <tonemapping_fragment>`);
}
export function bindImpact(shader,material){
  bindFigureFinish(shader,material);
  if(material.userData.spellField) bindLitSurface(shader,material.userData.spellField,material.userData.riverFigure?true:"skin");
  const strength=material.userData.impactUniform;if(!strength)return;
  shader.uniforms.fieldImpact=strength;
  shader.uniforms.fieldContact=material.userData.fieldContact;
  shader.vertexShader="uniform vec3 fieldContact;\nvarying float fieldHitSide;\n"+shader.vertexShader.replace("#include <project_vertex>",
    "#include <project_vertex>\nvec3 hitNormal=normalize(normalMatrix*objectNormal); vec3 hitFrom=normalize(mat3(viewMatrix)*fieldContact);fieldHitSide=.17+.83*smoothstep(-.40,.72,dot(hitNormal,hitFrom));");
  shader.fragmentShader="uniform float fieldImpact;\nvarying float fieldHitSide;\n"+shader.fragmentShader.replace("#include <tonemapping_fragment>",
    "vec3 cloth=gl_FragColor.rgb;gl_FragColor.rgb=cloth+fieldHitSide*fieldImpact*(sqrt(max(cloth,vec3(0.)))*vec3(.42,.29,.16)+vec3(.105,.078,.041));\n#include <tonemapping_fragment>");
}

// The best two lights retain glossy lobes and floor shadows. Two fill
// lights preserve quieter hits without adding a second pass.
export const spellVertex = `${keyShader}
uniform vec4 spellPointC,spellPointD,spellSpanC,spellSpanD;
uniform vec3 spellTintC,spellTintD;
uniform vec4 spellPointA,spellPointB,spellSpanA,spellSpanB;
uniform vec3 spellTintA,spellTintB;
vec3 lightAtSurface(vec3 p,vec3 n,vec4 source,vec4 span,vec3 tint){
  if(source.w<=0.)return vec3(0.);
  // For a released beam, evaluate the closest point on its visible line.
  // A hand, orb or muzzle flash has a zero span and uses the identical path.
  vec3 ray=p-source.xyz;
  vec3 d=span.xyz*clamp(dot(ray,span.xyz)*span.w,0.,1.)-ray;
  float scaled=dot(d,d)*source.w;
  if(scaled>=1.)return vec3(0.);
  float fall=max(0.,1.-scaled);float facing=dot(n,d)*inversesqrt(max(dot(d,d),.025));
  return tint*(fall*fall)*(.045+.955*smoothstep(-.20,.83,facing))/(.65+1.05*scaled);
}
vec3 lightSheen(vec3 p,vec3 n,vec3 eye,vec4 source,vec4 span,vec3 tint,float gloss){
  if(source.w<=0.)return vec3(0.);
  vec3 ray=p-source.xyz,delta=span.xyz*clamp(dot(ray,span.xyz)*span.w,0.,1.)-ray;
  float d2=dot(delta,delta),r=d2*source.w;if(r>=1.)return vec3(0.);
  vec3 l=delta*inversesqrt(max(.018,d2)),h=normalize(l+eye+vec3(.00001));
  float ndh=clamp(dot(n,h),0.,1.),fall=(1.-r)*(1.-r);
  float spec=pow(ndh,mix(9.,63.,gloss));
  float fresnel=pow(1.-clamp(dot(n,eye),0.,1.),3.);
  float coat=pow(ndh,8.)*(.09+.35*fresnel)*gloss;
  return tint*fall*(spec*(.23+3.10*gloss)+coat)*smoothstep(-.12,.35,dot(n,l));
}
vec3 spellSheen(vec3 p,vec3 n,vec3 eye,float gloss){
  if(!hasLocalCast(p))return vec3(0.);
  return lightSheen(p,n,eye,spellPointA,spellSpanA,spellTintA,gloss)+lightSheen(p,n,eye,spellPointB,spellSpanB,spellTintB,gloss);
}
vec3 spellAt(vec3 p,vec3 n){
  if(!hasLocalCast(p))return portraitLight(p,n);
  return lightAtSurface(p,n,spellPointA,spellSpanA,spellTintA)+lightAtSurface(p,n,spellPointB,spellSpanB,spellTintB)
    +lightAtSurface(p,n,spellPointC,spellSpanC,spellTintC)+lightAtSurface(p,n,spellPointD,spellSpanD,spellTintD)
    +portraitLight(p,n);
}`;

export function bindLitSurface(shader,field,skinned=false){
  Object.assign(shader.uniforms,field.uniforms);
  // Interpolate position and normal instead of the irradiance. A moving point
  // can now cross a broad collar or a single large floor triangle smoothly.
  shader.vertexShader="varying vec3 spellWorld,spellNormal;\n"+shader.vertexShader.replace(
    "#include <project_vertex>",`#include <project_vertex>
    spellWorld=(modelMatrix*vec4(transformed,1.)).xyz;
    spellNormal=mat3(modelMatrix)*${skinned?"objectNormal":"normal"};`);
  shader.fragmentShader=spellVertex+(skinned?"":waveFragment+groundShadows)+"\nvarying vec3 spellWorld,spellNormal;\n"+shader.fragmentShader.replace(
    "#include <tonemapping_fragment>",`
    float floorAccess=1.;
    vec3 localCast=${skinned?"spellAt(spellWorld,normalize(spellNormal))":"floorRadiance(spellWorld,normalize(spellNormal),floorAccess)"};
    vec3 albedo=max(gl_FragColor.rgb,vec3(0.));
    vec3 reflectance=vec3(.085)+.88*sqrt(albedo);
    vec3 lightNormal=normalize(spellNormal);
    vec3 toEye=normalize(cameraPosition-spellWorld);
    float gloss=${skinned===true?"clamp(figureSurface.w,0.,1.)":".43"};
    float castGrazing=pow(1.-clamp(dot(lightNormal,toEye),0.,1.),2.);
    vec3 incoming=localCast*(reflectance+vec3(.055,.09,.14)*castGrazing)+floorAccess*spellSheen(spellWorld,lightNormal,toEye,gloss);
    float followStrength=followFall(spellWorld);
    float softRim=smoothstep(-.14,.72,dot(lightNormal,vec3(.56,.35,-.75)))*castGrazing;
    incoming+=softRim*(vec3(.068,.135,.22)+vec3(.17,.32,.51)*followStrength+localCast*.47)*(.48+.6*gloss);
    float keyFace=max(0.,dot(lightNormal,normalize(toEye+vec3(-.49,.86,-.18))));
    incoming+=vec3(1.,.84,.53)*followStrength*(.08+.37*gloss)*pow(keyFace,13.+44.*gloss);
    ${skinned?`
    // When a line intersects a silhouette, both visible normals face away
    // from its centre. Scatter the source hue around that small intersection.
    vec3 shellDelta=spellWorld-spellPointA.xyz;
    shellDelta-=spellSpanA.xyz*clamp(dot(shellDelta,spellSpanA.xyz)*spellSpanA.w,0.,1.);
    float shellReach=step(.0001,spellPointA.w)*max(0.,1.-dot(shellDelta,shellDelta)*spellPointA.w*1.65);
    float inside=smoothstep(0.,1.,shellReach);
    float velvet=1.-smoothstep(.025,.47,dot(albedo,vec3(.28,.59,.13)));
    incoming+=spellTintA*inside*(.010+.044*velvet+.16*castGrazing);
    incoming+=followStrength*(vec3(.090,.173,.285)*castGrazing+vec3(.08,.054,.018)*max(0.,lightNormal.y));
    `:""}
    gl_FragColor.rgb+=(1.-clamp(albedo,0.,.93))*(1.-exp(-incoming*1.16));
    ${skinned?"":"gl_FragColor.rgb=mix(gl_FragColor.rgb,surfaceWaves(gl_FragColor.rgb,spellWorld.xz,.14),smoothstep(.25,.78,lightNormal.y));"}
    #include <tonemapping_fragment>`);

}

const vortex=[.24,.70,1.],mist=[.52,.74,.89],wind=[.40,.84,.96];
const pressure=[.29,.83,1.],bamboo=[.92,.79,.36],doorPink=[1.,.34,.63];
const azure=[.28,.64,1.],barrier=[.49,.83,1.],violet=[.75,.32,1.];
const ki=[1.,.80,.34],flash=[1.,.87,.49],beam=[.40,.85,1.],leather=[.91,.58,.34];
const basic=[[1.,.59,.24],[.32,.79,1.],[.49,.57,1.],[1.,.67,.22],[1.,.45,.23],[.44,.77,1.],[.62,.86,1.],[1,.78,.42]];
const towerInks=[[.36,.87,.76],[1.,.48,.25]];
const strokes=[[vortex,mist,wind],[pressure,bamboo,doorPink],[azure,barrier,violet],
  [ki,flash,beam],[leather,leather,leather],[[.93,.70,.37],[.29,.74,.90],[.48,.88,1.]],[[.46,.80,1.],[.28,.76,.91],[.56,.88,1.]],[[1,.68,.19],[.34,.94,.96],[1,.32,.11]]];
export function spellTint(hero,slot){return strokes[hero]?.[slot]??null;}
export function battleLight(T,height){
  const lamps=followLight(T,height),waves=groundWaves(T);
  const points=[],tints=[],spans=[],winners=[];
  const uniforms={...waves.uniforms,...lamps.uniforms};
  for(const suffix of "ABCD"){
    const pt=new T.Vector4(0,0,0,0),tint=new T.Vector3(),span=new T.Vector4(0,0,0,0);
    points.push(pt);tints.push(tint);spans.push(span);winners.push({score:0});
    uniforms["spellPoint"+suffix]={value:pt};
    uniforms["spellTint"+suffix]={value:tint};
    uniforms["spellSpan"+suffix]={value:span};
  }
  const pulses=Array.from({length:24},()=>({end:-1}));
  const muzzle=new T.Vector3();
  let cursor=0,last=0,lastTime=-1;
  function pulse(x,z,y,radius,ink,strength,time,length){
    if(!Number.isFinite(x+z))return;
    const p=pulses[cursor++%pulses.length];
    Object.assign(p,{x,z,y:height(x,z)+y,radius,ink,strength,start:time,end:time+length,travel:false,beam:false,follow:null});
    return p;
  }
  function reset(){waves.reset();lamps.reset();cursor=last=0;lastTime=-1;for(const p of pulses)p.end=-1;for(const p of points)p.w=0;}
  function update(view,centre,muzzleOf,kiPoint,shotPoint,visible){
    const time=view.poseTime??view.time;if(time<lastTime)reset();lastTime=time;
    for(const e of view.events){
      if(e.id<=last)continue;last=e.id;
      const slot=e.skillIndex??e.skill??-1,plain=e.sourceKind==="hero"&&slot<0;
      const ink=plain?basic[e.hero]:spellTint(e.hero,slot);
      if(!ink||e.unknownOrigin||e.sceneryOnly)continue;
      waves.add(e,slot,ink,time);
      if(plain&&e.type==="attack"){
        const hand=muzzleOf?.(e.source),y=e.hero===5?.68:1.08;
        if(hand)hand.getWorldPosition(muzzle);
        const x=hand?muzzle.x:e.x,z=hand?muzzle.z:e.z;
        pulse(x,z,hand?muzzle.y-height(x,z):y,2.18,ink,.83,time,.21);
      }else if(plain&&e.type==="hit"&&e.damage>0){
        pulse(e.targetX,e.targetZ,e.targetKind==="minion"?.65:.94,2.62,ink,1.32,time,.27);
      }else if(e.type==="anywhereDoor"){
        pulse(e.targetX,e.targetZ,.86,3.4,doorPink,.87,time,.64);
        if(!e.singleDoor&&Math.hypot(e.targetX-e.fromX,e.targetZ-e.fromZ)>1.65)
          pulse(e.fromX,e.fromZ,.78,2.8,doorPink,.59,time,.48);
      }else if(e.type==="takeCopter"){
        pulse(e.x,e.z,1.32,2.65,bamboo,.55,time,.35);
      }else if(e.type==="shield"&&(e.hero===2||e.hero===6)){
        pulse(e.x,e.z,1.32,3.15,ink,.85,time,.49);
      }else if(e.type==="dash"&&e.hero===3){
        pulse(e.targetX,e.targetZ,.91,2.8,flash,.65,time,.22);
      }else if(e.type==="burst"&&slot>=0){
        const line=e.shape==="line",f=e.face||0;
        const movingLine=line&&(e.hero===1||e.hero===3||e.hero===6&&slot===2);
        const socket=movingLine?muzzleOf?.(e.source):null;
        if(socket){
          socket.getWorldPosition(muzzle);
          const wake=pulse(muzzle.x,muzzle.z,muzzle.y-height(muzzle.x,muzzle.z),2.75,ink,e.hero===3||e.hero===6?1.65:.89,time,e.hero===3||e.hero===6?.52:.25);
          if(wake&&Number.isFinite(e.targetX+e.targetZ)){
            wake.beam=(e.hero===3||e.hero===6)&&slot===2;wake.travel=!wake.beam;wake.dx=e.targetX-muzzle.x;wake.dz=e.targetZ-muzzle.z;
            wake.dy=(e.targetY??(height(e.targetX,e.targetZ)+.94))-muzzle.y;
          }
        }else if(e.hero===0&&slot===0&&muzzleOf?.(e.source)){
          const socket=muzzleOf(e.source);socket.getWorldPosition(muzzle);
          const glow=pulse(muzzle.x,muzzle.z,muzzle.y-height(muzzle.x,muzzle.z),2.10,ink,1.24,time,.36);
          if(glow)glow.follow=e.source;
        }else if(e.hero!==4){
          pulse(e.x+(line?Math.sin(f)*1.12:0),e.z+(line?Math.cos(f)*1.12:0),1.05,
            slot===2?4.4:3.2,ink,slot===2?1.52:.96,time,slot===2?.42:.23);
        }
      }else if(e.type==="hit"&&slot>=0&&e.damage>0){
        const fist=Number.isInteger(e.punchIndex);
        pulse(fist?e.contactX:e.targetX,fist?e.contactZ:e.targetZ,fist?e.contactHeight:.91,
          e.hero===4?1.93:slot===2?4.0:2.96,ink,e.hero===4?.75:1.39,time,e.hero===4?.22:.36);
      }
    }
    waves.update(time,centre);
    for(const w of winners)w.score=0;
    function consider(x,y,z,radius,ink,strength,sx=0,sy=0,sz=0){
      const along=Math.max(0,Math.min(1,((centre.x-x)*sx+(centre.z-z)*sz)/Math.max(.001,sx*sx+sz*sz)));
      const dx=x+sx*along-centre.x,dz=z+sz*along-centre.z;
      const score=strength/(1+.012*(dx*dx+dz*dz));
      if(!ink||!Number.isFinite(score+x+y+z+sx+sy+sz)||score<=winners[3].score)return;
      let j=3;
      // Do not count overlapping flashes of the same hue on the same target twice.
      for(let i=0;i<4;i++){
        const w=winners[i];
        if(w.score>0&&w.ink===ink&&Math.abs(w.x-x)+Math.abs(w.y-y)+Math.abs(w.z-z)<.32&&w.sx===sx&&w.sz===sz){
          if(w.score>=score)return;
          j=i;break;
        }
      }
      const target=winners[j];
      while(j>0&&score>winners[j-1].score){winners[j]=winners[j-1];j--;}
      winners[j]=target;
      target.score=score;target.x=x;target.y=y;target.z=z;target.radius=radius;
      target.ink=ink;target.strength=strength;target.sx=sx;target.sy=sy;target.sz=sz;
    }
    for(const p of pulses)if(p.end>time){
      const u=(time-p.start)/(p.end-p.start);
      if(p.follow!==null){
        const hand=muzzleOf?.(p.follow);if(!hand)continue;
        hand.getWorldPosition(muzzle);consider(muzzle.x,muzzle.y,muzzle.z,p.radius,p.ink,p.strength*(1-u*u));
      }else if(p.beam){
        const t=T.MathUtils.smoothstep(u,.31,.96),remaining=1-t;
        consider(p.x+t*p.dx,p.y+t*p.dy,p.z+t*p.dz,p.radius,p.ink,p.strength*(1-u*u),
          remaining*p.dx,remaining*p.dy,remaining*p.dz);
      }else if(p.travel){
        // Both the light and the visible pressure front use the same eased travel.
        const front=1-(1-u)*(1-u),fall=Math.max(0,1-u*u);
        consider(p.x+p.dx*front,p.y+p.dy*front,p.z+p.dz*front,p.radius,p.ink,p.strength*fall);
      }else consider(p.x,p.y,p.z,p.radius,p.ink,p.strength*(1-u)*(1-u));
    }
    for(const u of view.units){
      if(u.dead||u.sceneryOnly||u.unknownOrigin||visible&&!visible(u))continue;
      if(u.kind==="tower"){
        const charge=towerCharge(u);
        if(charge>0)consider(u.x,height(u.x,u.z)+towerMuzzleHeight(u.tier),u.z,2.65,towerInks[u.team],.72*charge*charge);
        continue;
      }
      if(u.kind!=="hero"||u.dead||u.sceneryOnly)continue;
      const a=u.action;
      if(a?.kind==="attack"&&!a.resolved&&a.windup>0){
        const hand=muzzleOf?.(u.id),t=Math.min(1,a.elapsed/a.windup);
        if(hand&&t>.45){hand.getWorldPosition(muzzle);consider(muzzle.x,muzzle.y,muzzle.z,1.64,strokes[u.hero]?.[0]||ki,.30*t*t);}
      }
      if(a?.kind==="skill"&&!a.resolved&&a.windup>0&&a.elapsed<=a.windup){
        const amt=Math.max(0,a.elapsed/a.windup),f=a.face??u.face??0;
        const ink=spellTint(u.hero,a.skillIndex);if(!ink)continue;
        const socket=muzzleOf?.(u.id);
        if(socket){
          socket.getWorldPosition(muzzle);
          const strength=.08+1.22*amt*amt;
          if(u.hero===2&&a.skillIndex===2){
            const gap=.09+.36*(1-amt);
            const nx=Math.cos(f)*gap,nz=-Math.sin(f)*gap;
            consider(muzzle.x-nx,muzzle.y+.045,muzzle.z-nz,2.05,azure,.89*strength);
            consider(muzzle.x+nx,muzzle.y-.025,muzzle.z+nz,1.90,doorPink,.83*strength);
          }else consider(muzzle.x,muzzle.y,muzzle.z,u.hero===0&&a.skillIndex===0?1.87:a.skillIndex===2?2.75:2.10,ink,strength);
          continue;
        }
        if((u.hero===3||u.hero===1)&&a.skillIndex===0)continue;
        const x=u.x+Math.sin(f)*.62,z=u.z+Math.cos(f)*.62;
        consider(x,height(x,z)+1.17,z,u.hero===0&&a.skillIndex===0?1.43:a.skillIndex===2?2.45:1.90,ink,(.10+.95*amt*amt));
      }
    }
    for(const shot of view.projectiles??[]){
      if(shot.sceneryOnly||shot.unknownOrigin)continue;
      // The regular gold orb and its reflection move together only when the team can see it.
      if(shot.kind==="ki"){
        const orb=kiPoint?.(shot.id);
        if(orb)consider(orb.x,orb.y,orb.z,3.22,shot.skin==="football"?beam:spellTint(shot.visual?.hero,shot.visual?.skillIndex)||ki,.94);
      }else{
        const point=shotPoint?.(shot.id);
        if(point){
          const dart=point.kind==="bolt",ball=point.kind==="football";
          const fiery=point.kind==="shell",ink=fiery?flash:point.kind==="tower"?towerInks[shot.team]:basic[shot.visual?.hero]||beam;
          const len=Math.min(1.08,point.travel??0);
          consider(point.x,point.y,point.z,dart?1.72:fiery?3.28:2.78,dart?flash:ball?beam:ink,dart?.46:fiery?.89:.77,-Math.sin(point.yaw??0)*len,-Math.sin(point.pitch??0)*len,-Math.cos(point.yaw??0)*len);
        }
      }
    }
    lamps.update(view,winners,visible);
    for(let i=0;i<4;i++){
      const win=winners[i];if(win.score<.012){points[i].w=0;continue;}
      points[i].set(win.x,win.y,win.z,1/(win.radius*win.radius));
      const len=win.sx*win.sx+win.sy*win.sy+win.sz*win.sz;
      spans[i].set(win.sx,win.sy,win.sz,len>1e-6?1/len:0);
      tints[i].set(win.ink[0]*win.strength,win.ink[1]*win.strength,win.ink[2]*win.strength);
    }
  }
  return {uniforms,update,reset};
}
