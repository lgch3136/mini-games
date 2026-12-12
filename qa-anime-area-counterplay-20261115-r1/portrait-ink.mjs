// Drawing units match the sketched cranium, before the performance fit.
// The light and the pen work in different spaces. The former rotates with
// the world. The latter follows the orbital relief, jaw and lids under skinning.
// Every eye shares a *signed* gaze displacement so the irises stay parallel.
const drafting={
  0: {k:.975*1.036, y:'32.+132.*(paperY-1.)/318.', rect:'paperY<320. && vMapUv.x<.75',dim:2304},
  2: {k:.885*1.065, y:'24.+126.*(paperY-1.)/318.', rect:'paperY<320. && vMapUv.x<.75',dim:2304},
  3: {k:1.142,y:'79.+123.*(paperY-.5)/383.',rect:'paperY<384. && vMapUv.x<.625',dim:1024},
  4: {k:1.055,y:'49.+130.*(paperY-1.)/208.',rect:'paperY<210. && vMapUv.x<.75',dim:1792},
  5: {k:1.75,y:'21.+145.*(paperY-1.)/318.',rect:'paperY<320. && vMapUv.x<.75',dim:2304}
};

const ink=`
varying float actorAbscissa;
uniform float closeEye;
uniform vec2 aimEye;
uniform float smileLift;
float pen(float d,float feather){return 1.-smoothstep(-feather,feather,d);}
float hairline(float d,float r,float feather){
  float a=max(r,feather*.68);
  return pen(abs(d)-a,feather)*min(1.,r/a);
}
float wash(vec2 p){return exp(-dot(p,p));}

vec3 frameFace(vec2 pt,float fore,float aa,vec3 original,out float feature) {
  float x=abs(pt.x),y=pt.y;
  float side=sign(pt.x),warmth=0.;
  feature=0.;
  // Colours are linear. Keep an unpainted return around each temple.
  #if POSE_ID == 0
    const vec3 peach=vec3(.893,.473,.27);
    const vec4 arc=vec4(20.,106.,10.55,5.88);
    const vec3 iris=vec3(.021,.295,.70);
    const vec4 grin=vec4(140.,16.,2.36,128.);
    const float ir=5.58;
    const float outer=2.10;
  #elif POSE_ID == 2
    const vec3 peach=vec3(.892,.566,.402);
    const vec4 arc=vec4(20.,92.,10.,5.);
    const vec4 grin=vec4(123.,17.3,2.36,110.);
  #elif POSE_ID == 3
    const vec3 peach=vec3(.835,.416,.218);
    const vec4 arc=vec4(16.6,148.,11.62,6.45);
    const vec3 iris=vec3(.084,.045,.023);
    const vec4 grin=vec4(175.,13.5,1.68,164.);
    const float ir=4.13;
    const float outer=3.2;
  #elif POSE_ID == 4
    const vec3 peach=vec3(.86,.432,.249);
    const vec4 arc=vec4(23.35,116.,11.24,9.57);
    const vec3 iris=vec3(.064,.031,.023);
    const vec4 grin=vec4(147.,27.,6.05,131.1);
    const float ir=4.19;
    const float outer=1.02;
  #else
    const vec3 peach=vec3(.871,.501,.314);
    const vec4 arc=vec4(26.6,113.,15.6,9.35);
    const vec3 iris=vec3(.086,.225,.466);
    const vec4 grin=vec4(146.,15.2,2.0,131.);
    const float ir=8.53;
    const float outer=2.03;
  #endif
  float browHaze=wash((vec2(x,y)-vec2(arc.x,arc.y-4.))/vec2(23.,11.5));
  float blush=wash((vec2(x,y)-vec2(arc.x+5.,arc.y+12.))/vec2(14.,9.3));
  vec3 flesh=peach*mix(vec3(.79,.77,.81),vec3(1.,1.,1.),smoothstep(-.08,.92,fore));
  flesh*=1.-.19*(1.-smoothstep(arc.y-31.,arc.y-3.,y));
  flesh*=1.-.10*browHaze;
  flesh+=vec3(.037,-.048,-.017)*blush;
  vec3 inkTone=vec3(.032,.012,.009);
  vec3 dye=flesh;
  float nose=y-grin.w;
  float bridge=wash(vec2(x/2.1,(nose+3.)/3.3));
  dye+=vec3(.083,.070,.046)*bridge;
  float floorN=wash(vec2(x/6.,(nose-2.1)/2.01));
  dye*=1.-.223*floorN;
  #if POSE_ID != 5
    float nostril=wash(vec2((x-4.1)/1.38,(nose-1.93-.09*x)/.73));
    dye=mix(dye,inkTone,.65*nostril);
  #endif
  #if POSE_ID != 2
    float dx=(x-arc.x)/arc.z;
    float u=clamp(dx,-1.,1.);
    float span=sqrt(max(.0001,1.-u*u));
    float mid=arc.y-outer*u;
    float top=mid-arc.w*span*(.95+.09*u);
    float low=mid+arc.w*span*(.81-.20*u);
    float tilting=0.;
    #if POSE_ID == 4
      top=mid-arc.w*span;low=mid+.96*arc.w*span;
    #elif POSE_ID == 3
      top=mid-arc.w*span*(.73+.28*u)+1.4*(1.-u*u);
      low=mid+arc.w*span*(.89+.12*u);
    #elif POSE_ID == 5
      top=mid-arc.w*span*(.93+.10*u);
      low=mid+arc.w*span*(1.01-.04*u);
    #endif
    float closed=mid+(1.9-2.8*smileLift)*(1.-u*u);
    float hi=mix(top,closed,closeEye),lo=mix(low,closed,closeEye);
    float edge=(abs(dx)-1.)*arc.z;
    float openMask=pen(max(edge,max(hi-y,y-lo)),aa)*(1.-smoothstep(.87,1.,closeEye));
    float fall=smoothstep(-.22,1.,(y-hi)/max(arc.w*1.25,.01));
    vec3 inside=mix(vec3(.51,.509,.586),vec3(.995,.958,.899),fall);
    inside*=1.-.08*pow(abs(u),4.);
    vec2 a=(pt-vec2(side*arc.x,arc.y)-aimEye)/ir;
    #if POSE_ID == 3
      a.y-=.10;
    #else
      a.y+=.105;
    #endif
    float d=length(a);
    float glass=pen((d-1.)*ir,aa*.82);
    float spokes=.075*sin(atan(a.y,a.x+.0001)*16.+d*2.8);
    float pupil=pen((d-.465)*ir,aa*.67);
    vec3 jewel=iris*(.12+(.73+spokes)*smoothstep(-.62,.75,a.y))*(1.-.79*smoothstep(.77,.991,d));
    #if POSE_ID == 4 || POSE_ID == 3
      jewel*=.34;
    #else
      jewel+=vec3(.044,.090,.154)*wash((a-vec2(-.015,.63))/vec2(.46,.22));
    #endif
    jewel=mix(jewel,vec3(.004,.004,.013),pupil);
    float glint=pen((length(a-vec2(-.31,-.37))-.208)*ir,aa*.68);
    glint+=.59*pen((length(a-vec2(.42,.29))-.103)*ir,aa*.59);
    jewel+=vec3(.93,1.,1.05)*glint;
    inside=mix(inside,jewel,glass);
    feature=max(feature,openMask);
    dye=mix(dye,inside,openMask);
    vec3 line=vec3(.024,.009,.009);
    float highW=.955+.32*u;
    #if POSE_ID == 3 || POSE_ID == 5
      line=vec3(.009,.004,.008);highW=1.26+.39*u;
    #elif POSE_ID == 4
      highW=.68+.19*u;
    #endif
    float baseStroke=hairline(y-lo,.39+.16*u,aa*.84)*pen(edge,aa);
    float penStroke=hairline(y-hi,highW,aa)*pen(edge-1.,aa);
    float fold=hairline(y-hi+2.7,.34,aa)*pen(edge+1.,aa);
    dye=mix(dye,line,.51*baseStroke*(1.-closeEye));
    dye=mix(dye,line,.27*fold*(1.-closeEye));
    dye=mix(dye,line,.985*penStroke);
    // Taper the outer brow rather than painting a floating bar.
    float outerB=(x-arc.x)/(arc.z*1.32);
    float by=arc.y-arc.w-2.1-3.1*outerB+2.15*outerB*outerB;
    float brow=1.28;
    #if POSE_ID == 3
      by=arc.y-arc.w-1.4-6.0*outerB+1.*outerB*outerB;
      brow=2.12;
    #elif POSE_ID == 4
      by=arc.y-arc.w-3.94-3.88*outerB+2.56*outerB*outerB;
      brow=.78;
    #elif POSE_ID == 5
      by=arc.y-arc.w-2.6-4.4*outerB+2.04*outerB*outerB;
      brow=1.51;
    #endif
    float tail=1.-smoothstep(.15,1.18,outerB);
    float browStroke=hairline(y-by,brow*tail,aa)*pen((abs(outerB)-1.)*arc.z,aa);
    dye=mix(dye,line,.96*browStroke);
  #endif
  float ratio=x/grin.y;
  float corner=ratio*ratio;
  float sy=grin.x-corner*(grin.z+.79*smileLift)-.52*pt.x/grin.y;
  float smileSpan=pen(x-grin.y,aa);
  float lipShade=wash(vec2(x/(grin.y*.83),(y-sy-3.8)*.50));
  #if POSE_ID == 4
    // Two shallow arcs with a single occlusal line in the shadow of the
    // corners. Face relief supplies the volume under the lower lip.
    float crown=sy-6.52*(1.-corner);
    float base=sy+(6.18+.77*smileLift)*sqrt(max(.0,1.-corner));
    float wedge=max(y-base,crown-y);
    vec3 enamel=mix(vec3(.883,.779,.684),vec3(1.,.972,.89),smoothstep(.0,.63,1.-ratio));
    enamel*=1.-(.291+.36*corner)*hairline(y-sy-.71+.7*corner,.48,aa);
    enamel*=.79+.21*smoothstep(.34,3.5,-wedge);
    dye=mix(dye,enamel,pen(wedge,aa)*smileSpan);
    dye=mix(dye,inkTone,hairline(wedge,.62,aa)*pen(x-grin.y-.33,aa));
    dye*=1.-.105*wash(vec2(x/15.,(y-156.2)/1.14));
    if(pt.x>0.){
      float scar=y-129.81+.16*(x-24.)+.013*(x-24.)*(x-24.);
      float stitches=hairline(scar,.62,aa)*pen(abs(x-27.)-10.3,aa);
      stitches=max(stitches,hairline(min(abs(x-22.6-.18*scar),abs(x-30.6-.3*scar)),.56,aa)*pen(abs(scar)-2.17,aa));
      dye=mix(dye,vec3(.128,.036,.021),stitches*.93);
    }
  #else
    dye*=1.-.15*lipShade;
    dye+=vec3(.062,.048,.035)*wash(vec2(x/9.,(y-sy-1.92)/.8));
    dye=mix(dye,vec3(.103,.023,.012),hairline(y-sy,.618,aa)*smileSpan);
    dye=mix(dye,vec3(.127,.039,.017),wash(vec2((x-grin.y+.56)/1.23,(y-sy+.34)/1.26))*.85);
    #if POSE_ID == 0
      for(int j=0;j<3;j++){
        float f=float(j);
        float a=x-25.+1.39*f;
        float track=117.+7.7*f+(.064+.316*f)*a+.016*a*a;
        float trace=hairline(y-track,.52+.012*f,aa)*pen(abs(a-6.3+f)-(6.9-1.1*f),aa);
        dye=mix(dye,vec3(.061,.013,.009),trace*.956);
      }
    #endif
  #endif
  return dye;
}
`;

export function mountInk(shader,mat,id,height) {
  const spec=drafting[id];if(!spec)return;
  const x=1000/(height*spec.k);
  const settings=mat.userData.expression;
  shader.uniforms.closeEye=settings.blink;
  shader.uniforms.aimEye=settings.gaze;
  shader.uniforms.smileLift=settings.smile;
  shader.vertexShader="varying float actorAbscissa;\n"+shader.vertexShader
    .replace("#include <begin_vertex>", "#include <begin_vertex>\nactorAbscissa=position.x*"+x.toFixed(6)+";");
  shader.fragmentShader="#define POSE_ID "+id+"\n"+ink+shader.fragmentShader
    .replace("#include <map_fragment>",`
      #include <map_fragment>
      float paperY=(1.-vMapUv.y)*`+spec.dim+`.;
      float facialInk=0.;
      float faceSurface=0.;
      vec2 dataPoint=vec2(actorAbscissa,`+spec.y+`);
      float feather=clamp(.56*max(fwidth(dataPoint.x),fwidth(dataPoint.y)),.22,4.5);
      if(vMapUv.x>=0. && `+spec.rect+`){
        float forward=cos((vMapUv.x*`+(id===3?'1.60':'1.333333')+`-.5)*6.283185);
        diffuseColor.rgb=frameFace(dataPoint,forward,feather,diffuseColor.rgb,facialInk);
        // A back-facing scalp always returns to the base skin. No second face.
        float frontWeight=smoothstep(-.05,.42,forward);
        diffuseColor.rgb=mix(vec3(.67,.366,.226),diffuseColor.rgb,frontWeight);
        facialInk*=frontWeight;faceSurface=1.;
      }
    `)
    .replace("#include <tonemapping_fragment>",`
      if(faceSurface>.5){
        // Half-wrap and bounce around convex cheeks. Preserve iris contrast
        // in cast shadow and under the near-stage rim.
        float faceRoll=dot(normalize(normal),normalize(vec3(-.38,.52,.771)));
        vec3 tone=diffuseColor.rgb*mix(vec3(.64,.635,.73),vec3(1.064,1.051,1.015),smoothstep(-.58,.89,faceRoll));
        gl_FragColor.rgb=mix(gl_FragColor.rgb,tone,.38+.405*facialInk);
      }
      #include <tonemapping_fragment>`);
}

export function expression(T){
  return {blink:{value:0},gaze:{value:new T.Vector2()},smile:{value:0}};
}

export function driveExpression(model,face,id) {
  const state=face?.material.userData.expression;
  if(!state)return;
  model.setBlink=v=>{state.blink.value=Math.min(1,Math.max(0,v));};
  model.lookAtCourt=(t,strength=1)=>{
    const clock=t+id*.63;
    const settle=Math.sin(clock*1.19)*Math.sin(clock*.46);
    const turn=Math.sin(clock*.96+.7);
    const small=id===5?1.1:.81;
    state.gaze.value.set(small*strength*(.64*settle+.25*turn),strength*(.23*turn-.26));
    state.smile.value=(.45+.45*Math.sin(clock*1.21))*strength;
  };
}

