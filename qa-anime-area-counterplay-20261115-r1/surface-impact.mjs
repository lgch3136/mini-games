import {followLight,keyShader,groundShadows} from "./follow-light.mjs?v=gloaming1";
import {groundWaves,waveFragment} from "./combat-refraction.mjs?v=stagecraft1";
import {towerCharge,towerMuzzleHeight} from "./river-keeps.mjs?v=courtface1";
// One uniform belongs to each skinned hero; program code stays shared by all ten.
// Surface character stays in the existing skinned draw. A coat absorbs light, skin keeps a soft shoulder, enamel catches a small crisp reflection.
const fieldSunUniform={value:new Float32Array([-13,30,10])};
export function bindFigureFinish(shader,material){
  if(!material.userData.riverFigure)return;
  shader.uniforms.studioEdge=material.userData.studioRim||{value:new Float32Array(3)};
  shader.uniforms.figureKey=material.userData.figureKey||fieldSunUniform;
  if(material.userData.courtGaze){
    shader.uniforms.courtGaze=material.userData.courtGaze;
    if(material.userData.courtPlanes){
      shader.uniforms.courtPlanes=material.userData.courtPlanes;
      shader.vertexShader="uniform vec3 courtPlanes[2];\n"+shader.vertexShader;
    }
    shader.uniforms.courtLid=material.userData.courtLid;
    shader.uniforms.courtSmile=material.userData.courtSmile;
    shader.uniforms.courtIrisScale={value:material.userData.courtIrisScale};
    // Recover physical lid space after the expression blend shapes, before
    // skeletal motion. Smiling moves the rims but never resizes the iris.
    shader.vertexShader="uniform float courtIrisScale;\n#ifdef USE_MORPHTARGETS\nattribute vec3 smileNormal;\n#endif\n"+shader.vertexShader.replace(
      "#include <beginnormal_vertex>", "#include <beginnormal_vertex>\n#ifdef USE_MORPHTARGETS\nobjectNormal+=2.*smileNormal*morphTargetInfluences[0];\n#endif").replace(
      "#include <morphtarget_vertex>", "#include <morphtarget_vertex>\nfloat irisDy=(transformed.y-position.y)*courtIrisScale;");

    shader.fragmentShader="uniform vec2 courtGaze;uniform float courtLid,courtSmile;\n"+shader.fragmentShader;
  }
  shader.vertexShader="attribute float fieldGloss,figureFinish;\nvarying float finishKind;\nvarying vec4 figureSurface;\nvarying vec3 figureEye;\nvarying vec2 clothThread;\n"+shader.vertexShader.replace(
    "#include <project_vertex>","#include <project_vertex>\nfinishKind=figureFinish;clothThread=position.xy*vec2(47.,37.)+position.z*vec2(15.,-19.);\n#ifdef COURT_JUNIOR\nif(figureFinish>7.5)clothThread=abs(uv.x)>940.?vec2(uv.x,-999.):uv;\n#ifdef COURT_FLEX\nif(abs(figureFinish-2.)<.46){clothThread=vec2(0.,1.);if(abs(uv.y)>1.5 && abs(uv.y)<2.5){vec3 plane=uv.y>0.?courtPlanes[1]:courtPlanes[0];clothThread=vec2(dot(vec2(sin(uv.x),cos(uv.x)),plane.xy)*plane.z,abs(uv.y)-2.);}}\n#endif\n#ifdef USE_SKINNING\nif(abs(figureFinish-4.)<.49||abs(figureFinish-6.)<.49)clothThread=vec2(skinIndex.x,position.x);\n#endif\nif(abs(figureFinish-8.)<.49)clothThread.y+=irisDy;\n#endif\n#ifdef USE_MAP\nif(fieldGloss<0.){clothThread=uv*vec2(52.,36.);vMapUv=vec2(5./6.,.625);}\n#endif\nfigureSurface=vec4(normalMatrix*objectNormal,fieldGloss);figureEye=isOrthographic?vec3(0.,0.,1.):-mvPosition.xyz;");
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
        // A broad softbox, warm rim and reflected court light turn with
        // the face. Keep direct shadows soft on thin skin and crisp on fabric.
        vec3 halfV=normalize(eyeFig+keyFig);
        skin=max(skin,step(10.5,finishKind));
        vec2 pitch=fwidth(clothThread);
        float clothAccess=1.;
        float cheekLight=pow(max(0.,dot(halfV,nFig)),23.);
        float penumbra=smoothstep(-.62,.88,incidence);
        float edgeLight=pow(1.-facing,2.6);
        float amber=pow(max(0.,dot(nFig,normalize(vec3(-.95,.39,-.105)))),2.11);
        float rimWarm=amber*pow(1.-facing,1.94);
        float rimCool=pow(max(.0,dot(nFig,normalize(vec3(.93,.56,-.26)))),3.31);
        vec3 skinTone=dye*mix(vec3(.58,.413,.347),vec3(1.065,1.008,.986),penumbra);
        skinTone*=mix(1.,shadow,.414);
        skinTone+=vec3(.025,.021,.014)*cheekLight+vec3(.043,.017,.015)*chinBounce;
        skinTone+=edgeLight*vec3(.165,.061,.029)+studioEdge*flank*.072;
        skinTone+=vec3(1.08,.538,.226)*rimWarm+vec3(.12,.103,.148)*rimCool;
        if(abs(finishKind-11.)<.46){
          vec2 f=vec2(abs(clothThread.x),clothThread.y);
          vec2 cheek=(f-vec2(126.,-83.))/vec2(55.,47.);
          float flush=exp(-dot(cheek,cheek));
          vec2 socket=(f-vec2(87.,6.))/vec2(57.,28.);
          float eyelid=exp(-dot(socket,socket));
          skinTone*=vec3(1.,1.,.977)+flush*vec3(.032,.005,-.008)-eyelid*vec3(.068,.132,.147);
          // Inner fold stays anchored while the lash line sweeps toward the lid seam.
          float u=clamp((f.x-49.81)/94.47,.0,1.);
          float arc=sin(3.14159*u);
          float seam=-9.07+5.60*u+arc*(-3.03+10.53*courtSmile);
          float upper=-9.07+5.60*u+arc*(17.71+2.69-2.94*courtSmile+2.91*cos(3.14*u));
          float yp=clamp((f.y-mix(seam,upper,courtLid)-3.6)*.091,-5.,5.);
          float tuck=exp(-yp*yp)*arc;
          float foldLine=exp(-pow(abs((yp-.53)*3.2),2.))*arc*courtLid;
          skinTone*=1.-tuck*vec3(.173,.258,.293)-foldLine*vec3(.273,.385,.391);
          skinTone+=vec3(.041,.023,.013)*exp(-pow(abs(yp-.80),2.))*arc;
          vec2 under=(f-vec2(91.,-35.+5.31*courtSmile))/vec2(44.,8.23);
          under.y-=.28*under.x;
          skinTone*=1.-vec3(.261,.349,.333)*exp(-dot(under,under))*(.183+.817*courtSmile);
          float raised=exp(-pow(abs((under.y-.858)*2.33),2.)-1.67*under.x*under.x);
          skinTone+=vec3(.129,.069,.034)*raised*courtSmile;
          vec2 canthus=vec2((f.x-139.)/13.88,(f.y+2.45-.168*(f.x-139.))/5.01);
          skinTone*=1.-vec3(.61,.76,.81)*exp(-dot(canthus,canthus))*courtLid;
          vec2 browUv=(f-vec2(91.2,52.34+1.35*(1.-courtSmile)))/vec2(47.42,12.73);
          browUv.y+=.571*browUv.x*browUv.x+.127*browUv.x;
          // Break the brow into tapered groups even where hair-width
          // triangles become subpixel. The fine grain fades at player scale.
          float stroke=browUv.x-abs(browUv.x)*browUv.y*.153+.216*browUv.y;
          float strands=cos(131.*stroke+.84*cos(46.*browUv.x)+.891*browUv.y);
          float hairs=(.635+.143*strands*(1.-smoothstep(1.,3.7,pitch.x)))*exp(-dot(browUv,browUv));
          skinTone*=vec3(1.)-vec3(.714,.766,.791)*hairs;
          vec2 high=(f-vec2(126.,-66.))/vec2(58.,48.);
          skinTone+=vec3(.063,.053,.041)*exp(-dot(high,high))*(.58+.2*penumbra+.22*cheekLight);
          vec2 temple=(f-vec2(192.,36.))/vec2(23.,85.);
          skinTone*=1.-.21*exp(-dot(temple,temple))*(1.-smoothstep(169.,194.,f.x));
          vec2 tip=(f-vec2(6.,-95.))/vec2(30.8,22.6);
          skinTone+=vec3(.046,.034,.021)*exp(-dot(tip,tip))*(.51+.38*cheekLight);
          // Give the tip and each wing a common soft core shadow, with
          // separate turning edges. Use a grazing-light term for the fine
          // reflection, so it travels across the surface with the head.
          float falloff=smoothstep(31.,65.,f.x);
          float lobe=1.-smoothstep(48.,74.,f.x);
          float noseLine=-126.7+12.98*smoothstep(0.,37.1,f.x)+9.33*falloff*falloff;
          float depth=f.y-noseLine;
          float sigma=4.93-.77*falloff+.19*min(7.,pitch.y);
          float tipEdge=exp(-pow(abs((depth+.77)/sigma),2.));
          float underside=exp(-pow(abs((depth-2.8)/(sigma*1.86)),2.));
          float bridge=1.-smoothstep(13.,44.,f.x);
          float bulbLight=exp(-pow(abs((depth-6.92)/6.55),2.));
          skinTone*=1.-vec3(.228,.29,.321)*lobe*tipEdge*(.4+.6*courtSmile);
          // A soft half-tone turns the septum into the alae. Confine the
          // darkest value to the actual opening under each wing.
          vec2 cavity=vec2((f.x-41.)*.057,(f.y+113.1)*.203);
          cavity.y+=cavity.x*(1.04*cavity.x-.27);
          skinTone*=1.-vec3(.187,.241,.263)*exp(-dot(cavity,cavity));
          skinTone*=1.-vec3(.146,.203,.263)*lobe*underside*(1.-bridge*.58);
          skinTone+=vec3(.119,.061,.034)*bulbLight*bridge*(.61+.39*cheekLight);
          float roll=exp(-pow(abs((depth-8.7)*.107),2.))*lobe;
          skinTone+=vec3(.078,.04,.021)*roll*pow(cheekLight,2.);
          vec2 smileEnd=(f-vec2(96.+6.*courtSmile,-167.+6.*courtSmile))/vec2(12.,23.);
          skinTone*=1.-vec3(.233,.304,.322)*courtSmile*courtSmile*exp(-dot(smileEnd,smileEnd));
          // A raised cheek turns back into the corner of the mouth. Spread
          // the half tone over the pad before cutting in the narrow crease.
          vec2 padReturn=(f-vec2(95.,-154.))/vec2(26.,31.);
          padReturn.x+=.41*padReturn.y;
          float cheekTurn=exp(-dot(padReturn,padReturn))*courtSmile;
          skinTone*=1.-vec3(.094,.136,.164)*cheekTurn;
          vec2 returnLip=(f-vec2(77.,-189.))/vec2(27.,14.);
          returnLip.y-=.801*returnLip.x;
          skinTone*=1.-vec3(.213,.273,.275)*exp(-dot(returnLip,returnLip))*courtSmile;
          // Very soft, stationary microcontrast in portrait space. Fade it
          // before it can crawl in the full-body view and on the battle map.
          vec2 cells=clothThread*vec2(.71,.67);
          vec2 grid=fract(cells)-.5;
          float noise=fract(17.71*fract(dot(floor(cells),vec2(.083225,.067951))));
          float pore=(noise-.5)*exp(-dot(grid,grid)*5.);
          // A small freckle follows only the right cheek. Integrate it over
          // the pixel footprint so it never becomes a spark when turning.
          vec2 dd=clothThread-vec2(-168.7,-69.1);
          vec2 footprint2=vec2(4.26,3.78)+.23*pitch*pitch;
          float freckle=exp(-dot(dd/footprint2,dd))*inversesqrt(footprint2.x*footprint2.y);
          skinTone*=1.-vec3(1.41,1.77,1.59)*freckle;
          skinTone*=1.+.093*pore*(1.-smoothstep(1.7,4.9,pitch.x+pitch.y));
          // Soft root shadow, lighter over the little flyaways at the temples.
          float hairEdge=191.-.00148*f.x*f.x-77.*smoothstep(91.,182.,f.x);
          float rootShade=smoothstep(hairEdge-34.,hairEdge+10.,f.y)*(1.-smoothstep(166.,196.,f.x));
          skinTone*=vec3(1.)-rootShade*vec3(.582,.637,.679);
          vec2 clay=(f-vec2(105.,-145.))/vec2(11.03,26.);
          clay.x+=clay.y*(.56+.21*clay.y);
          skinTone*=1.-vec3(.17,.195,.206)*exp(-dot(clay,clay))*courtSmile;
          vec2 wing=(f-vec2(41.42,-113.17))/vec2(16.99,4.23);
          wing.y+=wing.x*(1.21*wing.x-.38);
          skinTone*=1.-vec3(.54,.612,.601)*exp(-dot(wing,wing))*(.63+.37*courtSmile);
          vec2 upperLip=(f-vec2(26.,-147.))/vec2(54.,13.);
          skinTone*=1.-vec3(.118,.171,.16)*exp(-dot(upperLip,upperLip));
          vec2 pad=(f-vec2(49.,-94.61))/vec2(20.,13.3);
          skinTone+=vec3(.189,.124,.064)*exp(-dot(pad,pad))*(.56+.47*penumbra);
          vec2 glabella=(f-vec2(3.,-29.))/vec2(14.,36.);
          skinTone+=vec3(.057,.035,.026)*exp(-dot(glabella,glabella))*penumbra;
          vec2 jawFill=(f-vec2(90.,-146.))/vec2(124.,135.);
          vec2 chinFill=(f-vec2(18.,-253.))/vec2(48.,32.);
          skinTone+=vec3(.077,.023,.013)*exp(-dot(chinFill,chinFill));
          skinTone*=1.+.062*exp(-dot(jawFill,jawFill));
          // Keep the cheeks luminous while the bridge, lower lid and lip
          // receive a broad, coloured occlusion. This follows the skin when
          // Paul turns, independent of the moving rim from the stage.
          vec2 orbital=(f-vec2(92.,2.))/vec2(58.,29.);
          vec2 alarBase=(f-vec2(19.,-122.))/vec2(42.,8.46);
          alarBase.y-=1.04*alarBase.x;
          vec2 cheekFold=(f-vec2(103.,-135.))/vec2(7.8,26.);
          cheekFold.x+=cheekFold.y*(1.15+.24*cheekFold.y);
          vec2 lipPad=(f-vec2(12.,-212.))/vec2(54.,13.);
          vec2 lipUnder=(f-vec2(6.,-229.))/vec2(49.,10.);
          float lowerFold=(f.y+32.-.064*(f.x-90.)-.0037*(f.x-90.)*(f.x-90.));
          float smileFold=exp(-.059*lowerFold*lowerFold)*arc*courtSmile;
          float dimple=exp(-dot(cheekFold,cheekFold))*courtSmile;
          skinTone*=1.-vec3(.276,.334,.376)*dimple;
          skinTone+=vec3(.018,.007,.005)*exp(-dot(alarBase,alarBase));
          skinTone*=1.-vec3(.203,.279,.3)*smileFold;
          skinTone+=vec3(.081,.029,.032)*exp(-dot(lipPad,lipPad))*(.463+.537*courtSmile);
          skinTone*=1.-vec3(.08,.117,.123)*exp(-dot(lipUnder,lipUnder));
          skinTone*=1.-vec3(.084,.094,.121)*exp(-dot(orbital,orbital));
          // Face coordinates come from the smile shape even at rest.
          // Don't slide the painted lower lip onto the chin as it closes.
          float lipY=f.y+215.88-.00286*f.x*f.x;
          float colour=exp(-lipY*lipY*.0053)*(1.-smoothstep(24.,89.,f.x))*courtSmile;
          // Roll warm fill along the lower lip. Let the shadow
          // under the lip follow the chin as the smile relaxes.
          float lipReflect=exp(-pow(abs((lipY-1.7)*.264),2.))*(1.-smoothstep(16.,59.,f.x));
          skinTone*=vec3(1.032,.96,.862)-vec3(-.02,.153,.027)*colour;
          skinTone+=vec3(.155,.061,.042)*lipReflect*(.43+.57*cheekLight)*(.36+.64*courtSmile);
          skinTone+=vec3(.071,.016,.023)*colour;
          // Bright cartilage and a thin rim at the cheek, with a wider
          // transition to warm bounce below the eye. Keep the crease separate
          // from both alae, so it never draws a line across the nose.
          float foldReach=exp(-pow(abs((f.y+116.)*.0227),2.));
          float alaU=f.x-67.+.011*(f.y+100.)*(f.y+100.);
          float alar=exp(-.021*alaU*alaU)*foldReach*smoothstep(-143.,-112.,f.y);
          skinTone*=1.-vec3(.463,.511,.556)*alar*(.29+.71*courtSmile);
          // A wing shades the upper lip and its own return. Bring the shadow
          // away from the nostril as it spreads and carry it onto the smile.
          vec2 baseUv=vec2((f.x-39.)/33.,(depth+4.16)/11.87);
          float downLight=smoothstep(-.23,.67,-nFig.y);
          float halfShade=exp(-dot(baseUv,baseUv))*(.36+.32*downLight+.32*courtSmile);
          skinTone*=1.-vec3(.311,.37,.413)*halfShade;
          skinTone*=1.-vec3(.207,.247,.265)*tipEdge*lobe*(.46+.54*courtSmile);
          vec2 hollow=vec2((f.x-85.+(f.y+119.)*.86)/22.9,(f.y+114.)/35.);
          skinTone*=1.-vec3(.215,.274,.292)*exp(-dot(hollow,hollow))*courtSmile;
          vec2 bulb=(f-vec2(30.,-106.))/vec2(38.,18.);
          float spread=exp(-dot(bulb,bulb));
          skinTone+=vec3(.053,.028,.017)*spread;
          // The broad reflected colour on the cheek comes from the red
          // jersey. The nose casts a narrower shadow on the far cheek.
          float halfTurn=dot(nFig,normalize(vec3(-.83,.01,.54)));
          vec2 tipSide=(f-vec2(51.,-102.))/vec2(45.,20.);
          float flankShade=exp(-dot(tipSide,tipSide))*smoothstep(-.03,.63,-halfTurn);
          skinTone*=1.-vec3(.244,.336,.387)*flankShade*(.56+.44*courtSmile);
          vec2 softBase=vec2((f.x-26.)/47.,(f.y+137.)/27.8);
          skinTone+=vec3(.114,.056,.036)*exp(-dot(softBase,softBase))*(1.-courtSmile);
          skinTone+=vec3(.018,.004,.002)*flush*max(.0,1.-penumbra);
          vec2 bridgeShade=vec2(f.x-44.-.021*(f.y+50.),f.y+49.)/vec2(26.,54.);
          skinTone*=1.-vec3(.064,.103,.138)*exp(-dot(bridgeShade,bridgeShade));
          vec2 malar=(f-vec2(158.,-109.))/vec2(35.,67.);
          skinTone+=vec3(.076,.039,.019)*exp(-dot(malar,malar))*penumbra;
          // A diffuser opposite the key catches the far cheek. The return
          // must die away inside the mouth and under the nose, including
          // during the toss. The chin picks up the red of the jersey.
          float farSide=smoothstep(-.25,.79,nFig.x)*smoothstep(.04,.39,nFig.z);
          vec2 softBox=(f-vec2(134.,-62.))/vec2(73.,62.);
          float bounce=farSide*exp(-dot(softBox,softBox));
          vec2 jaw=(f-vec2(148.,-196.))/vec2(47.,66.);
          float underCheek=exp(-dot(jaw,jaw))*smoothstep(.12,.69,facing);
          skinTone+=vec3(.089,.074,.052)*bounce;
          skinTone*=vec3(1.068,.997,.922)-underCheek*vec3(.269,.391,.448);
          skinTone+=vec3(.087,.014,.002)*chinBounce*(.46+.54*penumbra)*smoothstep(209.,298.,-f.y);
          skinTone+=vec3(.56,.226,.104)*rimWarm;
          vec2 fillL=(f-vec2(101.,-129.))/vec2(62.,65.);
          skinTone+=vec3(.061,.037,.021)*exp(-dot(fillL,fillL))*(.33+.67*penumbra)*smoothstep(61.,91.,f.x);
          vec2 jawDown=(f-vec2(92.,-276.))/vec2(79.,73.);
          skinTone+=vec3(.042,.012,.008)*exp(-dot(jawDown,jawDown));
          float raking=max(0.,dot(nFig,normalize(vec3(-1.,-.05,-.2))));
          skinTone+=vec3(.254,.092,.048)*pow(raking,2.96)*edgeLight;
          // The skin is continuous over the lip roll and inner cheek.
          // Do not let the stage rim illuminate the return inside the lips.
          // Mouth UVs refer to the full grin, regardless of its current pose.
          if(f.x<119. && f.y< -123. && f.y> -241.){
            float t=(clothThread.x-.85)/98.13;
            float q=abs(t);
            float uArch=max(0.,1.-q*q);
            float edge=-180.16+14.8*q*q-1.64*t;
            float cupid=3.44*exp(-20.48*(q-.234)*(q-.234))-2.56*exp(-61.*q*q);
            float a=f.y-edge;
            float lowerRoll=pow(uArch,.513)*(29.01+.915*sin(t*3.141593)+1.27*q)+a;
            float upperRoll=pow(uArch,.553)*(22.25+cupid+.44*q)-a;
            float openLip=min(lowerRoll,upperRoll);
            float relaxed=1.-smoothstep(.083,.617,courtSmile);
            float wet=(1.-smoothstep(.6+.157*courtSmile,.878+.166*courtSmile,q))*smoothstep(-1.97,2.36,openLip);
            vec3 tint=vec3(.099,.018,.019)+max(0.,a)*vec3(.0006,.00046,.00015);
            skinTone=mix(skinTone,tint+(skinTone*.17),wet*(.41+.48*relaxed));
            // A rolled corner flows into the cheek in both closed and open poses.
            vec2 cornerUv=vec2((q-.952)*9.18,a*.075);
            float corner=exp(-dot(cornerUv,cornerUv));
            skinTone*=vec3(1.)-vec3(.252,.341,.387)*corner*(.23+.77*courtSmile);
            float rolled=exp(-pow(abs(lowerRoll+6.)/8.5,2.))*(1.-smoothstep(.55,.947,q));
            skinTone*=1.-vec3(.094,.172,.287)*rolled;
            skinTone+=vec3(.115,.026,.041)*rolled*(.55+.45*cheekLight);
            vec2 groove=vec2(q*2.8,(lowerRoll+6.+2.96*sin(t*3.14))*.34);
            skinTone+=vec3(.165,.071,.059)*exp(-dot(groove,groove))*courtSmile*(.44+.56*cheekLight);
            float inner=smoothstep(1.86,12.,openLip);
            float seamShade=exp(-pow(abs((openLip+1.96)/3.61),2.))*(1.-smoothstep(.47,1.,q));
            skinTone*=1.-vec3(.536,.647,.673)*seamShade*(.47+.53*relaxed);
            skinTone*=1.-vec3(.41,.438,.453)*smoothstep(-.75,10.,upperRoll)*smoothstep(5.,14.,a);
            skinTone+=vec3(.007,.001,.001)*inner*courtSmile;
            // Return from the lip to the plane beneath the nose as the
            // lower face relaxes. Near the seal the lips self-occlude.
            vec2 lipBridge=vec2(q*2.27,(a-34.)*.081);
            skinTone+=vec3(.087,.043,.027)*exp(-dot(lipBridge,lipBridge))*relaxed;
            skinTone*=1.-vec3(.55,.611,.651)*smoothstep(.615,.968,q)*smoothstep(-1.68,4.,openLip)*(.39+.61*courtSmile);
            float bowEdge=exp(-pow(abs((upperRoll+6.3)/9.7),2.))*(1.-smoothstep(.51,1.,q));
            skinTone*=1.-vec3(.206,.357,.298)*bowEdge;
            vec2 softEnd=vec2((q-.864)/.237,a/23.);
            skinTone+=vec3(.061,.027,.021)*exp(-dot(softEnd,softEnd))*relaxed;
            float lowerGlaze=exp(-pow(abs((lowerRoll+9.)*.088),2.))*(1.-smoothstep(.47,.953,q));
            skinTone+=vec3(.218,.04,.052)*lowerGlaze*(.57+.43*penumbra);
            skinTone*=1.-vec3(.163,.26,.22)*exp(-pow(abs((upperRoll+5.)*.117),2.))*(1.-smoothstep(.66,1.,q));
            skinTone+=vec3(.113,.037,.022)*bowEdge;
            float fineRidge=sin(2.48*f.x+.21*f.y)*sin(1.91*f.x+.22*f.y);
            skinTone+=vec3(.142,.071,.057)*lowerGlaze*cheekLight*(.77+.23*fineRidge*(1.-smoothstep(.9,2.,pitch.x)));
            // The same inside rows become almost edge-on when the lips
            // touch. Suppress their catchlight; a fine seal should remain
            // visible even in a three-quarter backlit view.
            float join=1.-smoothstep(.65,1.03,q);
            float seam=relaxed*join*smoothstep(-4.6,2.,openLip);
            skinTone=mix(skinTone,vec3(.076,.019,.016)+.076*skinTone,.81*seam);
            float curveRoll=relaxed*join*exp(-.0084*(lowerRoll+10.)*(lowerRoll+10.));
            skinTone*=vec3(1.)-vec3(.241,.121,.032)*curveRoll;
            skinTone+=vec3(.032,.014,.005)*curveRoll;
          }
        }
        if(abs(finishKind-12.)<.46){
          skinTone*=vec3(1.03,.841,.682);
          skinTone+=vec3(.079,.028,.015)*amber+vec3(.246,.077,.036)*rimWarm;
          float scatter=pow(max(0.,dot(nFig,normalize(vec3(-1.,.27,.11)))),3.);
          skinTone+=vec3(.121,.021,.005)*scatter+vec3(.121,.038,.015)*penumbra;
        }
        // Balance the broad amber key with skylight. The cooler bounce is
        // strongest at thin skin and in the mid-tones, and never changes
        // the white soles, ball, jersey trim or bracket paint.
        float warmth=clamp(skinTone.r-skinTone.b,0.,.72);
        skinTone+=warmth*vec3(-.038,.025,.041);
        skinTone*=vec3(.88,.949,.957);
        skinTone+=vec3(.002,.001,.001)*(1.-penumbra);
        #ifdef COURT_FLEX
        if(abs(finishKind-2.)<.46 && abs(clothThread.y)<.23){
          // As the hand changes side the soft shadow stays *inside*
          // the actual elbow. It disappears when the arm straightens.
          float elbow=clothThread.x;
          float bendY=clothThread.y+.008-.015*elbow*elbow;
          float hollow=smoothstep(.082,.748,elbow);
          float warm=exp(-bendY*bendY*372.)*hollow;
          float line=exp(-bendY*bendY*7030.)*hollow;
          float tip=exp(-bendY*bendY*1247.)*smoothstep(.43,1.,-elbow);
          skinTone*=1.-vec3(.26,.369,.392)*warm-vec3(.176,.254,.266)*line;
          skinTone+=vec3(.044,.006,.005)*tip;
        }
        #endif
        finalPaint=mix(finalPaint,skinTone,skin*.972);
        vec3 locks=dye*(.37+.66*penumbra);
        locks+=vec3(.012,.013,.016)*pow(max(0.,dot(nFig,halfV)),18.);
        locks+=vec3(.008,.010,.016)*edgeLight*max(.0,nFig.y+.28)+studioEdge*.046*flank;
        // Streaks bend with the hair. Clamp their contrast at battle scale.
        if(abs(finishKind-10.)<.49){
          // Two knit directions. Resolve the fine piping and the offset
          // ventilation holes only when a pixel samples less than one stitch.
          float panel=abs(clothThread.x),y=clothThread.y;
          float sleeve=step(1.5,panel);
          float x=mix(panel,panel-2.,sleeve);
          // Do not treat the sleeve/chest pinch as an exposed silhouette.
          // The underside of the sleeve sits in a red bounce from the shirt
          // while the outside of the shoulder keeps its lit edge.
          float underside=1.-smoothstep(.074,.356,clothThread.x<0.?1.-x:x);
          float gusset=underside*smoothstep(.21,.48,y);
          float hollow=smoothstep(.797,.958,x)*(1.-smoothstep(.099,.205,abs(y-.487)));
          clothAccess=1.-.985*mix(hollow,gusset,sleeve);
          float fold=y+.13*x+.013*sin(10.*x);
          float hems=(1.-smoothstep(.076,.289,fold))*(1.-sleeve);
          float vents=smoothstep(.48,.87,x)*(1.-smoothstep(.34,.47,y))*(1.-sleeve);
          vec2 weaveUv=vec2(x*(.26+.096*x),y);
          weaveUv=mix(weaveUv,vec2(x*.626,y*.41),sleeve);
          vec2 textile=weaveUv*vec2(114.,121.);
          float weave=1.-smoothstep(.24,.85,max(fwidth(textile.x),fwidth(textile.y)));
          vec2 knit=6.28318*textile;
          float stitch=sin(knit.x+.34*cos(knit.y))*cos(knit.y-knit.x*.21);
          vec2 holes=fract(textile*.59+vec2(.5*mod(floor(textile.y*.59),2.),0.))-.5;
          float meshwork=(1.-smoothstep(.096,.237,length(holes)))*vents;
          float trim=1.-smoothstep(.003,.014,abs(y-.923));
          finalPaint*=1.+weave*(.113*stitch-.35*meshwork);
          finalPaint*=mix(vec3(1.),vec3(.55,.32,.71),hems);
          finalPaint+=vec3(.047,.009,.004)*smoothstep(.55,.71,y)*(1.-x);
          finalPaint*=vec3(.856,.79,.819)*(.702+.29*penumbra);
          finalPaint*=1.-sleeve*(.111*trim+.052*smoothstep(.945,1.,y));
          finalPaint+=(studioEdge*flank*.064+rimWarm*vec3(.436,.127,.038))*smoothstep(.026,.37,dye.r);
          finalPaint+=vec3(.051,.021,.015)*cheekLight*(.54+.41*weave*stitch);
          finalPaint*=vec3(.925,.984,.88);
          finalPaint=mix(dye*vec3(.473,.335,.321)+vec3(.035,.001,.002),finalPaint,clothAccess);
        }
        if(abs(finishKind-9.)<.49){
          float across=clothThread.x+.13*sin(clothThread.y*4.);
          float templeFade=smoothstep(.56,.94,abs(sin(clothThread.x/7.3)));
          float glossBand=exp(-pow(abs((clothThread.y-.47-.067*across)*7.),2.));
          float tex=(.5+.5*cos(34.*across))*(.68+.32*cos(77.*across));
          locks+=vec3(.011,.014,.022)*glossBand*(.13+tex)*(1.-smoothstep(.045,.2,pitch.x));
          locks*=.77+.255*(1.-smoothstep(.04,.4,pitch.x))*tex;
          // The soft golden outline breaks into individual tufts at the edge.
          float crown=pow(max(0.,dot(nFig,normalize(vec3(-.747,.72,-.21)))),10.);
          float thread=.27+.29*tex+min(.86,55.*dye.r);
          locks+=vec3(.229,.095,.031)*crown*(.117+.88*edgeLight)*thread;
          locks+=vec3(4.56,1.819,.694)*rimWarm*thread*smoothstep(.523,.966,amber);
          locks+=vec3(.063,.086,.121)*rimCool*(.36+.53*tex);
          float taper=1.-smoothstep(-.035,.206+.074*templeFade,clothThread.y);
          float brushed=pow(clamp(3.21*dye.r,0.,1.),1.07);
          locks+=taper*(.37+tex)*brushed*vec3(.29,.147,.09);
          // Along the temple the hair is clipped short enough to pick up
          // warm light from the skin. Integrate the fade over many strands.
          float fuzz=taper*templeFade*(.26+.549*tex+.415*brushed);
          locks+=vec3(.151,.105,.089)*fuzz*fuzz*(.54+.56*penumbra);
          #ifdef COURT_FLEX
          // The clippers run from the nape up to the crown. A second
          // broad, cool reflection crosses the grain behind the ears.
          // Its height is periodic, including at the back seam. The tiny
          // strands carry it; the tessellated scalp underneath stays dark.
          float azimuth=clothThread.x*(1./7.3);
          float around=1.-smoothstep(-.75,.83,cos(azimuth));
          float tuft=clamp(dye.r*84.,.025,1.);
          float shift=clothThread.y-.405-.068*sin(2.*azimuth-.97);
          float softArc=exp(-14.*shift*shift);
          float silk=dot(nFig,normalize(vec3(.421,.502,.84)));
          float window=pow(max(0.,silk),7.)*(.28+.72*softArc);
          float fade=1.-smoothstep(.039,.46,pitch.x);
          float brushedLight=(.64+.38*mix(.37,tex,fade))*(.085+.915*tuft);
          locks+=vec3(.026,.034,.047)*brushedLight*(window*(.23+.77*around)+.165*softArc*around);
          #endif
          locks*=vec3(.379,.362,.351);
          hair=1.;
        }
        finalPaint=mix(finalPaint,locks,hair*.986);
        if(abs(finishKind-8.)<.49){
          // The eyelid mesh closes about y=.143. Sample the iris in unscaled
          // face space so it disappears under the lids without flattening.
          vec2 p=clothThread-courtGaze;
          float r=length(p),h=clamp(length(pitch)*.48,.012,.185);
          float theta=atan(p.y,p.x+.00001);
          float low=1.-smoothstep(-.78,.06,p.y);
          float fibers=.84+(.11*sin(30.*theta)+.035*sin(48.*theta))*(1.-smoothstep(.05,.17,h));
          float band=smoothstep(.36,.49,r)*(1.-smoothstep(.77,1.,r));
          vec3 iris=vec3(.002,.0012,.0016)+vec3(.18,.064,.017)*band*(.13+.87*low)*fibers;
          iris+=vec3(.023,.018,.016)*exp(-2.6*length((p-vec2(.50,.24))*vec2(1.31,2.1)));
          iris+=vec3(.033,.02,.013)*exp(-3.6*length((p-vec2(-.51,.33))*vec2(.95,1.51)));
          vec2 skylight=vec2(-.397,.217)+.142*clamp(halfV.xy-nFig.xy,vec2(-.82),vec2(.82));
          vec2 catchOne=(p-skylight+.29*courtGaze)*vec2(.79,1.12);
          float sparkle=1.-smoothstep(.104-h,.104+h,length(catchOne));
          sparkle+=.41*(1.-smoothstep(.063-h,.063+h,length(p-vec2(-.22,.348))));
          sparkle+=.182*(1.-smoothstep(.051-h,.051+h,length(p-vec2(.58,-.157))));
          sparkle+=.18*exp(-6.*length(catchOne));
          // The limbus stays in ball space. Light occlusion comes from the lid,
          // not from gaze, so the reflected sky survives a side glance.
          float edge=abs(clothThread.x);
          float topLid=.587-.135*edge*edge+.089*(1.-courtSmile);
          float crown=smoothstep(-.53,.16,clothThread.y-topLid);
          float waterline=1.-smoothstep(.0,.116,abs(clothThread.y+.457-.085*edge*edge));
          iris=iris*(1.-.346*crown)+vec3(.49,.462,.433)*sparkle;
          vec3 white=dye*vec3(1.29,1.25,1.21)*(.902+.453*penumbra);
          white*=vec3(.926,.92,.885)-vec3(.28,.35,.38)*crown;
          white+=vec3(.027,.014,.009)*waterline*(1.-smoothstep(.048,.172,h));
          vec3 innerCanthus=vec3(.147,.057,.037)*(.677+.455*penumbra);
          float cornerMix=smoothstep(1.21,2.16,edge);
          white=mix(white,innerCanthus,cornerMix);
          // Both ends of the aperture meet warm skin, even on a side glance.
          white+=vec3(.087,.055,.042)*cornerMix;
          float farCorner=smoothstep(1.14,2.1,edge);
          white*=vec3(1.)-farCorner*vec3(.717,.811,.79);
          finalPaint=mix(iris*.843,white,smoothstep(.953-h,1.006+h,r));
          finalPaint+=vec3(.027,.015,.009)*waterline*(1.-smoothstep(.068,.21,h));
          finalPaint=mix(vec3(.024,.011,.009),finalPaint,smoothstep(.018,.153,courtLid));
        }
        finalPaint=mix(finalPaint,dye*(.675+.234*penumbra),linework*.98);
        // The tapered lash strip has its own finish, separate from the brows.
        // Let it disappear into the inner and outer corners of the eye.
        if(linework>.5 && abs(clothThread.x-2.)<.47 && abs(figureSurface.w-.065)<.004){
          float lashes=abs(clothThread.y);
          float edge=max(1.-smoothstep(.032,.049,lashes),smoothstep(.082,.1,lashes));
          vec3 foldTint=vec3(.239,.104,.063)*(.63+.42*penumbra);
          finalPaint=mix(finalPaint,foldTint,.058+.513*edge);
        }
        if(metal>.5 && figureSurface.w<.5){
          finalPaint=mix(dye*(.424+.128*penumbra),finalPaint,.153);
          finalPaint+=vec3(.097,.099,.107)*pow(max(.0,dot(nFig,halfV)),43.);
        }
        // In bind space, bone 2 is the head. The light falling on enamel
        // and wire is gated by the lips and dies away at the molars.
        if(abs(clothThread.x-2.)<.47 && (metal>.5 || (linework>.5 && figureSurface.w>.103))){
          float wing=smoothstep(.02,.052,abs(clothThread.y));
          // The center of the arch sees daylight as soon as a gap opens.
          // Side teeth stay in contact shadow until the cheek pulls back.
          float daylight=smoothstep(.095+.071*wing,.479+.19*wing,courtSmile);
          vec3 dentin=finalPaint*vec3(1.68,1.257,1.07)+vec3(.021,.009,.008);
          vec3 wire=finalPaint*vec3(1.31,1.226,1.145)+vec3(.017,.01,.007);
          vec3 arch=mix(dentin,wire,metal)*(vec3(1.)-vec3(.817,.867,.889)*wing);
          finalPaint=mix(vec3(.047,.006,.005),arch,.042+.958*daylight);
        }
      #endif
      #ifdef CLASSIC_ULTRA
        // Painted rubber and the silver mask carry broad reflections around the
        // curvature; the eye diffuser and timer keep their distinct finishes.
        vec3 reflection=reflect(-eyeFig,nFig);
        float softBox=pow(max(0.,dot(reflection,normalize(vec3(-.43,.57,.70)))),7.);
        float softFill=pow(max(0.,dot(reflection,normalize(vec3(.72,.24,.65)))),11.);
        vec3 suit=dye*mix(vec3(.44,.49,.56),vec3(1.06,1.035,.99),smoothstep(-.81,.88,incidence));
        suit*=mix(1.,shadow,.47);
        float shellGloss=smoothstep(.35,.72,figureSurface.w);
        float horizon=smoothstep(-.33,.24,reflection.y);
        float strip=smoothstep(.41,.58,reflection.y)*(1.-smoothstep(.59,.8,reflection.y));
        vec3 environment=mix(vec3(.122,.109,.125),vec3(.80,.897,1.),horizon);
        suit*=mix(vec3(1.),environment,mix(.33,.61,shellGloss)*metal);
        suit+=metal*(vec3(.45,.42,.39)*softBox+vec3(.18,.23,.32)*softFill
            +vec3(.09,.103,.127)*strip+vec3(.05,.068,.101)*pow(1.-facing,3.));
        suit+=vec3(.39,.56,.89)*flank*(.78*metal+.18);
        suit+=dye*(.094*softBox+.041*softFill);
        finalPaint=mix(finalPaint,suit,.916*metal+.735*(1.-step(1.5,finishKind)));
        finalPaint=mix(finalPaint,mix(dye*.72,vec3(1.91,1.73,1.19),pow(facing,1.28)),eyeLamp*.82*step(.76,figureSurface.w));
        finalPaint=mix(finalPaint,dye*(.60+.38*facing),linework);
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
      #ifdef COURT_JUNIOR
        contour*=clothAccess;
      #endif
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
    #ifdef COURT_JUNIOR
      incoming*=clothAccess*(1.-.8*step(3.5,finishKind)*(1.-step(9.5,finishKind)));
    #endif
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
