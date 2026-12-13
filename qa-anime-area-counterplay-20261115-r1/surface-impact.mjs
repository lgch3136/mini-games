import {followLight,keyShader,groundShadows} from "./follow-light.mjs?v=gloaming1";
import {groundWaves,waveFragment} from "./combat-refraction.mjs?v=stagecraft1";
import {towerCharge,towerMuzzleHeight} from "./river-keeps.mjs?v=courtsmile2";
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
    shader.uniforms.courtProfile=material.userData.courtProfile;
    shader.uniforms.courtIrisScale={value:material.userData.courtIrisScale};
    // Recover physical lid space after the expression blend shapes, before
    // skeletal motion. Smiling moves the rims but never resizes the iris.
    shader.vertexShader="uniform vec2 courtProfile;varying vec2 courtCheek;varying vec3 courtView;varying float courtLongitude,courtDepth;uniform float courtIrisScale;\n#ifdef USE_MORPHTARGETS\nattribute vec3 smileNormal;\n#endif\n"+shader.vertexShader.replace(
      "#include <beginnormal_vertex>", "#include <beginnormal_vertex>\n#ifdef USE_MORPHTARGETS\nobjectNormal+=2.*smileNormal*morphTargetInfluences[0];\n#endif").replace(
      "#include <morphtarget_vertex>", "#include <morphtarget_vertex>\ncourtCheek=(transformed.xy-vec2(0.,courtProfile.y))*courtProfile.x;\ncourtDepth=(transformed.z-.031045)*courtProfile.x;courtLongitude=atan(abs(transformed.x)+.000002,transformed.z-.031045);\nfloat irisDy=(transformed.y-position.y)*courtIrisScale;");

    shader.fragmentShader="varying vec2 courtCheek;varying vec3 courtView;varying float courtLongitude,courtDepth;uniform vec2 courtGaze;uniform float courtLid,courtSmile;\n"+shader.fragmentShader;
  }
  shader.vertexShader="attribute float fieldGloss,figureFinish;\nvarying float finishKind;\nvarying vec4 figureSurface;\nvarying vec3 figureEye;\nvarying vec2 clothThread;\n"+shader.vertexShader.replace(
    "#include <project_vertex>","#include <project_vertex>\nfinishKind=figureFinish;clothThread=position.xy*vec2(47.,37.)+position.z*vec2(15.,-19.);\n#ifdef COURT_JUNIOR\ncourtView=mvPosition.xyz;\nif(figureFinish>7.5)clothThread=abs(uv.x)>940.?vec2(uv.x,-999.):uv;\n#ifdef COURT_FLEX\nif(abs(figureFinish-2.)<.46){clothThread=vec2(0.,1.);if(abs(uv.y)>1.5 && abs(uv.y)<2.5){vec3 plane=uv.y>0.?courtPlanes[1]:courtPlanes[0];clothThread=vec2(dot(vec2(sin(uv.x),cos(uv.x)),plane.xy)*plane.z,abs(uv.y)-2.);}}\n#endif\n#ifdef USE_SKINNING\nif(abs(figureFinish-4.)<.49||abs(figureFinish-6.)<.49)clothThread=vec2(skinIndex.x,position.x);\n#endif\nif(abs(figureFinish-8.)<.49)clothThread.y+=irisDy;\n#endif\n#ifdef USE_MAP\nif(fieldGloss<0.){clothThread=uv*vec2(52.,36.);vMapUv=vec2(5./6.,.625);}\n#endif\nfigureSurface=vec4(normalMatrix*objectNormal,fieldGloss);figureEye=isOrthographic?vec3(0.,0.,1.):-mvPosition.xyz;");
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
          skinTone*=vec3(1.,1.,.977)+flush*vec3(.032,.005,-.008)+flush*vec3(.073,-.019,-.014)-eyelid*vec3(.131,.211,.246);
          // Soft fold above Paul's eye. Both the roll above the lashes and
          // the convex lower rim share the blink and the lift of his cheeks.
          float u=clamp((f.x-49.16)/87.71,0.,1.);
          float arc=max(0.,sin(3.14159265*u)),halfWave=cos(3.14159265*u);
          float seam=-14.28+11.62*u+arc*(-3.93+10.39*courtSmile);
          float upper=-14.31+11.73*u+pow(arc,.657)*(24.66+(-0.13)-2.66*courtSmile+4.01*halfWave);
          float rim=mix(seam,upper,courtLid);
          float hinge=2.96+2.14*arc;
          float yp=clamp((f.y-rim-hinge)*.133,-5.,5.);
          float tuck=exp(-yp*yp)*pow(arc,.41);
          float foldLine=exp(-pow(abs((yp-.967+.173*halfWave)*5.27),2.))*arc*courtLid;
          skinTone*=1.-tuck*vec3(.391,.501,.557)-foldLine*vec3(.257,.327,.383);
          skinTone+=vec3(.068,.034,.021)*exp(-pow(abs(yp-1.63),2.)*1.34)*arc;
          float bottom=-14.31+11.73*u-arc*(7.91-(0.925)*3.86*courtSmile+1.74*halfWave);
          float wetRim=mix(seam,bottom,courtLid);
          float rimLine=exp(-pow(abs((f.y-wetRim+.913)/3.45),2.))*pow(arc,.422)*courtLid;
          float wetSkin=exp(-pow(abs((f.y-wetRim+.71)/1.37),2.))*arc*courtLid;
          skinTone*=1.-vec3(.332,.381,.411)*wetSkin;
          float kid=exp(-pow(abs((f.y-wetRim+6.81)/2.48),2.))*arc*courtLid;
          skinTone+=vec3(.121,.044,.04)*kid;
          skinTone*=1.-vec3(.164,.27,.271)*rimLine;
          // Smile into the eyes. The little crescent under the outer
          // corner is broader than the thin contact shadow of the lid.
          vec2 under=(f-vec2(93.,-36.1+4.34*courtSmile))/vec2(51.6,12.6);
          under.y-=.361*under.x+.62*under.x*under.x;
          float smileEye=(.54+.46*courtSmile)*(1.07);
          float rose=exp(-dot(under,under))*smileEye;
          float pad=exp(-pow(abs((under.y-.871)*1.95),2.)-.79*under.x*under.x);
          skinTone*=1.-vec3(.347,.438,.487)*rose;
          skinTone+=vec3(.074,.039,.031)*pad*smileEye;
          vec2 canthus=vec2((f.x-139.)/15.8,(f.y+3.73-.082*(f.x-138.))/3.63);
          float tail=exp(-dot(canthus,canthus))*courtLid;
          float outerTurn=exp(-dot(canthus*vec2(.769,.38),canthus*vec2(.769,.38)));
          skinTone*=1.-vec3(.31,.44,.51)*outerTurn*courtLid*(0.473);
          skinTone*=1.-vec3(.715,.818,.836)*tail*(1.07);
          vec2 shimmer=vec2(canthus.x+.397,(canthus.y+1.73)*.73);
          skinTone+=vec3(.147,.082,.044)*exp(-dot(shimmer,shimmer));
          vec2 inner=(f-vec2(51.,-12.7))/vec2(8.63,11.43);
          skinTone*=1.-vec3(.43,.56,.63)*exp(-dot(inner,inner))*courtLid;
          vec2 browUv=(f-vec2(92.4,56.68+.57*(1.-courtSmile)+(2.1)))/vec2(61.4,16.23);
          browUv.y+=.629*browUv.x*browUv.x-.068*browUv.x;
          float stroke=browUv.x-.064*abs(browUv.x)*browUv.y+.294*browUv.y;
          float strands=cos(112.*stroke+.84*cos(46.*browUv.x)+.831*browUv.y);
          float hairs=(.546+.071*strands*(1.-smoothstep(1.,3.7,pitch.x)))*exp(-dot(browUv,browUv));
          skinTone*=vec3(1.)-vec3(.914,.936,.952)*(1.13)*hairs;

          vec2 high=(f-vec2(126.,-66.))/vec2(58.,48.);
          skinTone+=vec3(.011,.009,.004)*exp(-dot(high,high))*(.58+.2*penumbra+.22*cheekLight);
          vec2 blushArea=(f-vec2(149.,-87.))/vec2(62.,54.);
          float blush=exp(-dot(blushArea,blushArea));
          skinTone*=1.+blush*vec3(.02,-.108,-.14);
          skinTone+=vec3(.027,.007,.004)*blush;
          vec2 temple=(f-vec2(192.,36.))/vec2(23.,85.);
          skinTone*=1.-.21*exp(-dot(temple,temple))*(1.-smoothstep(169.,194.,f.x));
          vec2 smileEnd=(f-vec2(96.+6.*courtSmile,-167.+6.*courtSmile))/vec2(12.,23.);
          skinTone*=1.-vec3(.233,.304,.322)*(1.-.42*0.807)*courtSmile*courtSmile*exp(-dot(smileEnd,smileEnd));
          // A raised cheek turns back into the corner of the mouth. Spread
          // the half tone over the pad before cutting in the narrow crease.
          vec2 padReturn=(f-vec2(95.,-154.))/vec2(26.,31.);
          padReturn.x+=.41*padReturn.y;
          float cheekTurn=exp(-dot(padReturn,padReturn))*courtSmile;
          skinTone*=1.-vec3(.094,.136,.164)*cheekTurn;
          vec2 returnLip=(f-vec2(77.,-189.))/vec2(27.,14.);
          returnLip.y-=.801*returnLip.x;
          skinTone*=1.-vec3(.141,.21,.216)*exp(-dot(returnLip,returnLip))*courtSmile;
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
          skinTone*=1.+.042*pore*(1.-smoothstep(1.7,4.9,pitch.x+pitch.y));
          // Soft root shadow, lighter over the little flyaways at the temples.
          float aMeridian=courtLongitude;
          float hairEdge=188.-39.32*aMeridian*aMeridian-4.*smoothstep(.726,1.06,aMeridian)
            -185.*smoothstep(1.102,1.445,aMeridian);
          float rootShade=smoothstep(-45.,35.,courtCheek.y-hairEdge)*(1.-smoothstep(1.39,1.83,aMeridian));
          skinTone*=1.-rootShade*vec3(.291,.427,.562);
          vec2 clay=(f-vec2(105.,-145.))/vec2(11.03,26.);
          clay.x+=clay.y*(.56+.21*clay.y);
          skinTone*=1.-vec3(.17,.195,.206)*(1.-.49*0.807)*exp(-dot(clay,clay))*courtSmile;
          vec2 upperLip=(f-vec2(26.,-147.))/vec2(54.,13.);
          skinTone*=1.-vec3(.118,.171,.16)*exp(-dot(upperLip,upperLip));
          vec2 glabella=(f-vec2(3.,-29.))/vec2(14.,36.);
          skinTone+=vec3(.057,.035,.026)*exp(-dot(glabella,glabella))*penumbra;
          vec2 jawFill=(f-vec2(90.,-146.))/vec2(124.,135.);
          vec2 chinFill=(f-vec2(18.,-253.))/vec2(48.,32.);
          skinTone+=vec3(.11,.052,.031)*exp(-dot(chinFill,chinFill));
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
          skinTone*=1.-vec3(.109,.163,.192)*smileFold;
          skinTone+=vec3(.058,.014,.024)*exp(-dot(lipPad,lipPad))*(.463+.537*courtSmile);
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
          skinTone+=vec3(.072,.054,.048)*bounce;
          skinTone*=vec3(1.068,.997,.922)-underCheek*vec3(.123,.182,.226);
          skinTone+=vec3(.087,.014,.002)*chinBounce*(.46+.54*penumbra)*smoothstep(209.,298.,-f.y);
          skinTone+=vec3(.56,.226,.104)*rimWarm;
          vec2 fillL=(f-vec2(101.,-129.))/vec2(62.,65.);
          skinTone+=vec3(.037,.019,.011)*exp(-dot(fillL,fillL))*(.33+.67*penumbra)*smoothstep(61.,91.,f.x);
          vec2 jawDown=(f-vec2(92.,-276.))/vec2(79.,73.);
          skinTone+=vec3(.042,.012,.008)*exp(-dot(jawDown,jawDown));
          float raking=max(0.,dot(nFig,normalize(vec3(-1.,-.05,-.2))));
          skinTone+=vec3(.19,.064,.033)*pow(raking,2.96)*edgeLight;
        }
        if(abs(finishKind-12.)<.46){
          // Cartilage transmits warm light around the thin outer edge.
          // Let the concha receive less of the travelling sky reflection.
          float p=(abs(clothThread.x)-211.)/39.4,q=(clothThread.y+101.8)/89.7;
          float r=length(vec2(p,q));
          float cleft=1.-smoothstep(.264,.625,dye.r);
          float skinLight=smoothstep(.09,.72,dye.r);
          float pad=exp(-11.3*(q+.761)*(q+.761)-3.37*(p+.061)*(p+.061));
          float outer=smoothstep(.736,1.,r);
          float bevel=pow(1.-facing,1.74)*skinLight;
          float side=1.-smoothstep(202.,256.,abs(courtCheek.x));
          float light=smoothstep(-.43,.87,dot(nFig,normalize(vec3(-.86,.51,.62))));
          float wheel=1.-smoothstep(.19,.74,dot(nFig,normalize(vec3(.72,.261,.65))));
          float peach=smoothstep(-.21,.84,dot(nFig,normalize(vec3(-.37,.82,.72))));
          float hi=pow(max(.0,dot(nFig,normalize(vec3(-.45,.382,.81)))),22.);
          vec3 lobes=dye*mix(vec3(.731,.669,.481),vec3(1.412,1.265,1.159),.281*penumbra+.568*light+.151*peach);
          lobes*=1.-vec3(.162,.336,.352)*cleft;
          lobes+=vec3(.168,.046,.018)*pad+.084*vec3(1.,.54,.318)*peach*skinLight;
          lobes+=vec3(.104,.028,.012)*bevel+vec3(.041,.019,.012)*cheekLight;
          lobes+=(0.91)*(vec3(.174,.038,.018)*outer*skinLight*(.44+.56*light)+vec3(.19,.071,.042)*hi*skinLight);
          lobes+=(0.91)*(vec3(.438,.211,.108)*rimCool+vec3(1.08,.529,.264)*rimWarm)*(.42+.58*skinLight);
          lobes*=mix(vec3(.749,.607,.516),vec3(1.),1.-outer*side*.671);
          lobes+=(0.71)*vec3(.128,.046,.021)*side*skinLight;
          float lower=smoothstep(-.41,-.1,-q);
          float clean=smoothstep(-.451,.037,p)*smoothstep(-.723,-.37,q);
          float thin=exp(-.037*(q+.27)*(q+.27))*(1.-smoothstep(.13,.832,p));
          float returnLight=exp(-dot(vec2(1.6*(p+.216),2.17*(q+.24)),vec2(1.6*(p+.216),2.17*(q+.24))));
          float canal=exp(-dot(vec2((p+.287)*6.91,(q+.113)*7.68),vec2((p+.287)*6.91,(q+.113)*7.68)));
          float fold=exp(-dot(vec2((p+.43)*3.31,(q-.199)*4.51),vec2((p+.43)*3.31,(q-.199)*4.51)));
          float lightRim=pow(1.-facing,2.57);
          lobes*=vec3(.971,.669,.613)*(1.05);
          lobes*=1.-vec3(.167,.234,.212)*returnLight;
          lobes=mix(lobes,vec3(.114,.026,.014),.782*canal);
          lobes*=1.-vec3(.113,.158,.183)*fold;
          lobes+=(0.98)*vec3(.041,.007,.003)*(.41+.54*pad+.46*skinLight);
          lobes+=vec3(.081,.036,.022)*pow(hi,1.163)*outer;
          float seat=(1.-smoothstep(-.74,-.306,p))*(1.-smoothstep(182.,217.,abs(courtCheek.x)));
          float rolled=exp(-54.*(r-.811)*(r-.811));
          lobes+=vec3(.112,.071,.039)*rolled*(.45+.55*peach)*(.67+.33*skinLight);
          lobes=mix(lobes,vec3(.616,.223,.101),seat*.74);
          lobes*=vec3(1.,.97,.94);
          skinTone=lobes*vec3(.942,1.067,.996)*(0.927);
        }

        // Balance the broad amber key with skylight. The cooler bounce is
        // strongest at thin skin and in the mid-tones, and never changes
        // the white soles, ball, jersey trim or bracket paint.
        float warmth=clamp(skinTone.r-skinTone.b,0.,.72);
        skinTone+=warmth*vec3(-.038,.025,.041);
        skinTone*=vec3(.84,.918,.952);
        // Warm reflected light on the far cheek, broad daylight on the
        // near one. Use the bony planes for the highlights: pores keep
        // their colours as the player turns towards the racket.
        float broad=pow(max(.0,dot(nFig,normalize(vec3(-.867,.18,.287)))),2.72);
        float sun=(1.23)*(.71*broad+.27*cheekLight);
        skinTone*=vec3(1.)+(1.082)*vec3(-.143,-.244,-.237)+vec3(.32,.187,.204)*sun;
        skinTone+=(1.082)*vec3(.011,.002,.003)*smoothstep(.03,.32,skinTone.r);
        skinTone+=vec3(.187,.112,.097)*sun;
        if(abs(finishKind-11.)<.46 && abs(clothThread.x)<280.){
          float x=abs(courtCheek.x),y=courtCheek.y;
          vec2 chinArc=vec2(x*.021,(y+231.)*.057);
          skinTone+=vec3(.074,.024,.019)*exp(-dot(chinArc,chinArc));
          float soft=pow(max(.0,dot(nFig,normalize(vec3(-.71,.34,.515)))),3.32);
          skinTone+=vec3(.078,.041,.037)*soft*smoothstep(69.,133.,x);
        }
        if(abs(finishKind-11.)<.46){
          float grazing=smoothstep(-.37,.58,dot(nFig,normalize(vec3(-.92,.71,.56))));
          float rollOff=pow(max(.0,dot(nFig,normalize(vec3(-.584,.316,.755)))),19.);
          vec2 bowl=vec2((abs(courtCheek.x)-118.)/74.,(courtCheek.y+99.)/68.);
          float rose=exp(-dot(bowl,bowl));
          vec2 sideCheek=vec2((abs(courtCheek.x)-145.)/47.,(courtCheek.y+89.)/105.);
          float returnLight=exp(-dot(sideCheek,sideCheek))*smoothstep(-.57,.83,nFig.x);
          float cover=1.-smoothstep(189.,259.,abs(clothThread.x));
          float occludedPlane=exp(-dot((courtCheek-vec2(78.,-54.))/vec2(96.,56.),(courtCheek-vec2(78.,-54.))/vec2(96.,56.)));
          skinTone*=mix(vec3(.857,.884,.923),vec3(1.028,1.037,1.026),grazing);
          skinTone*=1.-vec3(.131,.122,.113)*occludedPlane*cover;
          // Soft orbital shadow continues past the outer corner and broadens
          // over the fold. The top of the cheek reflects a much wider source.
          float x=abs(courtCheek.x),y=courtCheek.y;
          vec2 socket=vec2((x-95.)/54.,(y+33.-.129*(x-92.)-.0043*(x-92.)*(x-92.))/20.);
          float below=exp(-.831*dot(socket,socket))*smoothstep(-11.,-6.,-y);
          vec2 fold=vec2((x-94.)/52.,(y+42.2-.123*(x-87.)+.0173*pow(abs(x-79.),1.67))/9.1);
          vec2 insideFold=vec2((x-89.)/53.,(y+25.9-.106*(x-92.)-.013*pow(abs(x-93.),1.63))/9.83);
          float facingKey=smoothstep(-.31,.72,dot(nFig,normalize(vec3(-.83,.342,.59))));
          vec2 cornerShade=vec2((x-116.)/23.,(y+155.+.37*(x-112.))/46.);
          vec2 neck=vec2(x/185.,(y+267.)/69.);
          vec2 glint=vec2((x-122.)/71.,(y+82.)/37.);
          vec2 cheekWash=vec2((x-147.)/65.,(y+168.)/118.);
          float rear=smoothstep(-.21,.71,nFig.x);
          float fill=exp(-dot(cheekWash,cheekWash))*rear;
          float belowChin=exp(-dot(neck,neck));
          float roll=clamp(dot(nFig,normalize(vec3(-.868,.19,.672))),0.,1.);
          float slope=pow(roll,4.38);
          skinTone*=1.-vec3(.319,.381,.393)*below;
          skinTone+=vec3(.055,.037,.027)*rollOff*below;
          skinTone*=1.-vec3(.148,.202,.213)*exp(-dot(fold,fold))*.619;
          skinTone+=vec3(.096,.054,.032)*(.112+.813*facingKey)*exp(-dot(insideFold,insideFold));
          skinTone*=1.-vec3(.22,.173,.183)*exp(-dot(cornerShade,cornerShade))*courtSmile;
          skinTone*=1.-(0.741)*vec3(.099,.186,.151)*rose;
          skinTone+=vec3(.109,.079,.059)*returnLight*cover+vec3(.083,.058,.048)*fill*(1.11);
          skinTone+=cover*vec3(.075,.051,.037)*belowChin*(.39+.61*rear);
          skinTone+=vec3(.211,.148,.097)*exp(-dot(glint,glint))*slope;
          skinTone+=vec3(.025,.014,.019)*smoothstep(-.3,.54,nFig.x)*pow(1.-facing,2.62)*cover;
          float temple=exp(-.00032*(x-47.)*(x-47.)-.00018*(y-127.)*(y-127.));
          skinTone*=1.-vec3(.09,.117,.066)*(0.862)*temple*(1.-.55*roll);
          vec2 pad=vec2((x-100.)/81.,(y+138.)/66.);
          skinTone*=1.-vec3(.087,.115,.13)*exp(-dot(pad,pad))*(0.72);

          skinTone+=vec3(.074,.059,.047)*rollOff*rose*cover;
          skinTone*=1.-vec3(.021,.139,.086)*rose;
          // Falloff of the overhead key, the blue sky fill and the floor
          // bounce, in stops. Fit the broad curves on three head turns.
          vec3 N=nFig;
          float angle=dot(N,normalize(vec3(-.82,.13,.15)));
          float keyLevel=smoothstep(-.87,.76,angle);
          float lightLeft=pow(max(.0,dot(N,normalize(vec3(-.98,.09,.13)))),3.51);
          float farSide=pow(max(.0,dot(N,normalize(vec3(.87,.04,.44)))),3.01);
          float lightTop=pow(max(.0,dot(N,normalize(vec3(-.539,.56,.723)))),1.99);
          float ground=pow(max(.0,dot(N,normalize(vec3(.12,-.656,.843)))),2.78);
          float floorLeft=pow(max(.0,dot(N,normalize(vec3(-.683,-.617,.31)))),3.87);
          vec3 stops=vec3(.148,.083,-.048)-vec3(.165,.197,.095)*keyLevel
            -vec3(.351,.272,.059)*N.y-vec3(.511,.259,.067)*N.z
            -vec3(.284,.481,.423)*lightLeft+vec3(.31,.265,.231)*farSide
            +vec3(.892,.345,.108)*lightTop+vec3(.086,.209,.184)*ground
            -vec3(.055,.161,.191)*floorLeft;
          vec2 lowerCheek=vec2((x-133.)/45.,(y+153.)/65.);
          vec2 upperCheek=vec2((x-126.)/75.,(y+86.)/73.);
          vec2 chin=vec2(x/90.,(y+259.)/59.);
          vec2 jaw=vec2((x-107.)/69.,(y+230.-.8*(x-114.))/56.);
          vec2 philtrum=vec2((x-25.)/52.,(y+128.-.006*(x-7.)*(x-7.))/17.);
          vec2 ridgeLight=vec2(x/33.,(y+34.)/62.);
          vec2 pointLight=vec2(x/33.,(y+102.)/31.);
          vec2 wingLight=vec2((x-53.)/34.,(y+70.)/53.);
          vec2 lipBase=vec2((x-24.)/58.,(y+218.)/15.);
          float mainShare=2.*keyLevel-1.;
          vec3 planes=(vec3(.022,-.069,-.186)-vec3(.13,.054,.022)*mainShare)*exp(-dot(upperCheek,upperCheek))
            +(vec3(.0,-.124,-.133)+vec3(-.151,.102,.201)*mainShare)*exp(-dot(lowerCheek,lowerCheek))
            +vec3(.026,-.205,-.186)*exp(-dot(chin,chin))+vec3(.304,.106,.023)*exp(-dot(jaw,jaw))
            +vec3(.301,.001,-.003)*exp(-dot(ridgeLight,ridgeLight))+vec3(.097,-.142,-.128)*exp(-dot(pointLight,pointLight))
            -vec3(.22,.163,.126)*exp(-dot(philtrum,philtrum))+vec3(.138,.175,.163)*exp(-dot(wingLight,wingLight))
            +vec3(.353,.306,.178)*exp(-dot(lipBase,lipBase));
          float left=smoothstep(5.,129.,-courtCheek.x),right=smoothstep(5.,129.,courtCheek.x);
          planes+=vec3(.087,-.004,-.045)*left+vec3(.027,-.048,-.008)*right
            -smoothstep(117.,242.,-y)*(vec3(.501,.206,.105)*left+vec3(.26,.233,.29)*right);
          float mask=(1.-smoothstep(137.,212.,y))*(1.-smoothstep(208.,265.,abs(clothThread.x)));
          float closed=1.-smoothstep(-57.,-38.,y);
          float seal=1.-smoothstep(65.,92.,x);
          float lips=seal*(1.-smoothstep(8.+13.*courtSmile,17.+19.*courtSmile,abs(y+179.-.00188*x*x)));
          mask*=1.-.84*lips;
          skinTone*=exp2(clamp(stops*(1.003)+planes*(0.93),vec3(-.825),vec3(.83))*mask);
          // The lamp has a broad base with a narrow glossy centre.
          // The amount of oil varies across cheekbone, nose and forehead.
          // Second bounce from the red court floor. Bring a hint of
          // colour into the turning plane below the eyes, including at
          // the last few degrees before the cheek leaves the silhouette.
          vec2 returnPad=vec2((x-154.)/48.,(y+112.)/83.);
          vec2 almond=vec2((x-94.)/47.,(y+29.4+courtSmile*2.2-.17*(x-92.))/14.7);
          float upperFill=pow(max(0.,dot(N,normalize(vec3(-.512,.53,.731)))),2.);
          float baseFill=pow(max(0.,dot(N,normalize(vec3(.121,-.65,.84)))),2.6);
          vec3 reflected=vec3(.102,.056,.004)-vec3(.207,.154,.058)*N.y-vec3(.108,.071,.019)*N.z
            +vec3(.153,.146,.071)*upperFill+vec3(.189,.143,.07)*baseFill;
          reflected+=exp(-dot(almond,almond))*vec3(.17,.019,-.056)
            -exp(-dot(chin,chin))*vec3(.251,.279,.272)
            -exp(-dot(pointLight,pointLight))*vec3(.107,.292,.367);
          skinTone*=exp2(clamp(reflected,vec3(-.57),vec3(.58))*mask);
          skinTone+=vec3(.163,.057,.031)*exp(-dot(returnPad,returnPad))*(.15+.85*upperFill);
          vec2 sheenUv=vec2((x-138.)/54.,(y+80.)/49.);
          vec2 topUv=vec2(x/154.,(y-137.)/75.);
          float oil=.779*exp(-dot(sheenUv,sheenUv))+1.38*exp(-dot(topUv,topUv))+.724*exp(-dot(pointLight,pointLight))+.38*exp(-dot(wingLight,wingLight));
          float sharpSpec=pow(max(0.,dot(N,normalize(vec3(-.466,.412,.762)))),68.72);
          float softSpec=pow(max(0.,dot(N,normalize(vec3(-.459,.384,.764)))),19.79);
          float wrapLight=pow(max(0.,dot(N,normalize(vec3(-.716,.259,.73)))),19.1);
          float sine=sin(courtCheek.x*1.47+courtCheek.y*.217)*cos(courtCheek.y*1.31-.233*courtCheek.x);
          float fleck=1.-smoothstep(1.41,4.34,pitch.x+pitch.y);
          float pearl=(.242*softSpec+.436*sharpSpec+.133*wrapLight)*oil*(1.+fleck*.064*sine);
          skinTone+=vec3(.574,.429,.338)*pearl*mask*(0.573);

          vec2 tZone=vec2(x/77.,(y-139.)/59.);
          float upper=exp(-dot(tZone,tZone));
          float forehead=pow(max(0.,dot(N,normalize(vec3(-.373,.262,.821)))),28.1);
          vec2 cheekHi=vec2((x-144.)/37.,(y+77.)/29.);
          float turnSide=smoothstep(-.13,.86,dot(N,normalize(vec3(-.69,.24,.54))));
          float cheekLobe=pow(max(0.,dot(N,normalize(vec3(-.447,.368,.87)))),43.);
          skinTone+=vec3(.304,.204,.136)*upper*forehead*mask;
          skinTone*=vec3(.952,.985,.981)+vec3(.0,.018,.017)*mask;
          skinTone*=1.-vec3(.049,.063,.054)*exp(-dot(upperCheek,upperCheek));
          skinTone+=vec3(.089,.063,.041)*exp(-dot(cheekHi,cheekHi))*cheekLobe;
          // A broad warm strip along the lower lid with a narrow occlusion
          // below it. Its rise shares the smile, never the eye's gaze.
          float c=x-92.;
          float arc=y+39.81-c*.139-c*c*.00572+courtSmile*2.73;
          vec2 halfRoll=vec2(c/41.73,arc/13.54);
          vec2 eyeSkin=vec2((c+7.)/41.,(arc-10.23)/9.3);
          float hollow=exp(-dot(halfRoll,halfRoll));
          float edge=exp(-dot(eyeSkin,eyeSkin));
          skinTone*=1.-vec3(.063,.118,.113)*hollow;
          skinTone+=vec3(.091,.046,.024)*edge*(.49+.51*turnSide);
          // Warm bounce off the cheek into the lower eyelid. Follow the
          // narrowing palpebral opening, leaving a soft occlusion above.
          vec2 trough=vec2((c+18.)/44.,(arc-4.)/24.);
          vec2 canthus=vec2((c-37.)/19.,(y+3.)/10.2);
          float rollLight=exp(-dot(trough,trough));
          skinTone+=vec3(.047,.021,.009)*rollLight*(.96-.37*keyLevel);
          skinTone+=vec3(.06,.024,.013)*exp(-dot(canthus,canthus));
          vec2 lidArc=vec2(c/41.,(y-23.+.009*c*c+courtSmile*3.21)/5.8);
          skinTone*=1.-vec3(.111,.161,.177)*exp(-dot(lidArc,lidArc))*courtLid;
          float fringeHeight=177.-.00192*x*x;
          float shadowSweep=exp(-pow(abs(y-fringeHeight)*.027,2.));
          skinTone*=1.-vec3(.212,.242,.221)*shadowSweep*smoothstep(96.,156.,courtDepth);
          vec2 warmPad=vec2((x-115.)/71.,(y+87.)/78.);
          skinTone*=1.+vec3(.027,.054,-.033)*exp(-dot(warmPad,warmPad));
          // Lift the slim, warmer lip borders without changing the tooth row.
          float centre=1.-smoothstep(32.,104.,x);
          float split=y+183.-.00183*x*x+courtSmile*2.24;
          float lipHigh=split-24.*courtSmile*centre-7.;
          float lipLow=split+26.6*courtSmile*centre+7.;
          float upperLip=exp(-pow(abs(lipHigh)/8.67,2.))*centre;
          float lowerLip=exp(-pow(abs(lipLow)/9.39,2.))*centre;
          skinTone*=1.-vec3(.131,.269,.186)*upperLip;
          skinTone+=vec3(.071,.025,.019)*lowerLip;
          vec2 lowerPool=vec2(x/37.,(split+25.+21.4*courtSmile)/9.);
          skinTone*=1.-vec3(.139,.139,.162)*exp(-dot(lowerPool,lowerPool));
          vec2 notch=vec2((x-96.)/18.,(y+163.)/31.);
          skinTone*=1.-vec3(.081,.088,.085)*exp(-dot(notch,notch));
          // Preserve a little natural break-up across the light planes.
          vec2 cell=courtCheek*.617;
          vec3 hash=fract(floor(cell).xyx*vec3(.1031,.1030,.0973));
          hash+=dot(hash,hash.yzx+33.33);
          float tone=fract((hash.x+hash.y)*hash.z)-.5;
          float peel=exp(-5.*dot(fract(cell)-.5,fract(cell)-.5));
          float pebble=tone*(.53+.47*peel)*(1.-smoothstep(1.61,4.71,max(pitch.x,pitch.y)))*mask;
          skinTone*=1.+.156*pebble;
          skinTone+=vec3(.132,.088,.062)*pebble*oil*forehead;
          // The lower nose is thin and translucent. Use a broad lobe from
          // the high softbox and a little warm bounce through the two alae.
          // Work in head space so the underside reads in both profiles.
          float footprint=clamp(length(fwidth(courtCheek)),.8,6.);
          if(x<81. && abs(y+104.)<64. && courtDepth>163.){
            float zone=(1.-smoothstep(60.,81.,x))*(1.-smoothstep(36.,64.,abs(y+104.)))*smoothstep(163.,212.,courtDepth);
            vec2 tip=vec2(x/32.,(y+101.)/29.);
            vec2 ala=vec2((x-44.)/21.,(y+101.)/23.);
            vec2 pad=vec2((x-48.+.16*(y+114.))/14.,(y+114.)/12.);
            vec2 base=vec2((x-23.)/51.,(y+138.)/16.);
            vec2 hollow=vec2((x-59.)/28.,(y+95.)/39.);
            vec2 gleam=vec2((x-19.)/14.,(y+90.)/11.);
            vec2 groove=vec2(x/19.6,(y+134.)/4.);
            float soft=smoothstep(-.52,.49,.9*ala.x-ala.y);
            float outer=exp(-30.*pow(abs(length(ala)-1.055),2.))*soft;
            float edge=exp(-41.*pow(abs(length(ala)-.813),2.))*soft;
            float center=exp(-dot(tip,tip));
            float wing=exp(-dot(ala,ala));
            float backlight=smoothstep(8.,49.,-courtCheek.x);
            float top=pow(max(.0,dot(N,normalize(vec3(-.65,.83,.51)))),1.9);
            float front=pow(max(.0,dot(N,normalize(vec3(-.318,.132,.93)))),1.22);
            float floorTint=pow(max(.0,dot(N,normalize(vec3(.21,-.99,.36)))),1.37);
            float headOn=pow(max(.0,dot(N,normalize(vec3(-.6,.07,.86)))),2.47);
            vec3 level=vec3(-.566,-2.22,-2.89)+vec3(1.437,.996,.81)*top
              -vec3(.46,.38,.44)*front-vec3(.345,.347,.529)*floorTint*(0.727)
              +vec3(.463,.324,.32)*backlight+vec3(.22,-.11,-.17)*center-.34*center*headOn
              -vec3(.126,.094,.104)*wing+vec3(.652,.44,.314)*exp(-dot(pad,pad))*(1.01)
              +vec3(.31,.402,.568)*exp(-dot(gleam,gleam))*smoothstep(0.,22.,-courtCheek.x)
              -vec3(.888,.541,.406)*exp(-dot(base,base))*(0.91)
              -vec3(.227,.248,.292)*exp(-dot(groove,groove))*(0.91)
              -vec3(.449,.39,.425)*outer*(1.04)-vec3(.558,.392,.427)*exp(-dot(hollow,hollow));
            vec3 bulb=exp2(level)+vec3(.017,.009,.006)*edge+vec3(.117,.067,.041)*softSpec*(1.39);
            bulb+=vec3(.202,.131,.106)*sharpSpec*(1.39)+vec3(.247,.097,.057)*rimWarm;
            // Cast shadow follows the alar pad as it turns into the cheek.
            // Finish the underside on a short, round contour at the centre.
            float core=1.-smoothstep(0.,24.,x);
            float notch=1.-smoothstep(28.,43.,x);
            float lineY=y+120.3+core*12.2+(1.-notch)*4.39-9.83*smoothstep(49.,60.,x);
            float maskY=1.-smoothstep(52.,64.,x);
            float softN=1.-smoothstep(29.,71.,x);
            float curl=exp(-.00964*lineY*lineY)*maskY;
            float underside=smoothstep(-3.4,2.13,lineY);
            float flesh=exp(-.003614*(lineY-6.43)*(lineY-6.43))*maskY;
            float collar=exp(-.051*(lineY+3.37)*(lineY+3.37))*maskY;
            float castShade=exp(-.003284*(y+131.)*(y+131.)-.001034*(x-27.)*(x-27.));
            float cheekSide=smoothstep(19.,61.,x);
            float apricot=exp(-.00563*(x-51.)*(x-51.)-.003321*(y+107.7)*(y+107.7));
            float sunTip=exp(-.00153*x*x-.00351*(y+102.)*(y+102.));
            vec3 border=vec3(.162,.041,.018)*(0.773)*(.63+.37*backlight);
            bulb*=1.-(0.69)*vec3(.41,.477,.525)*collar;
            bulb+=(0.58)*vec3(.114,.024,.011)*apricot;
            bulb+=border*underside*flesh;
            bulb+=(0.773)*vec3(.065,.011,.002)*(curl+center*.43+castShade*.921);
            bulb+=vec3(.012,.013,.008)*castShade;
            bulb+=vec3(.171,.113,.068)*exp(-.00191*(courtCheek.x+18.)*(courtCheek.x+18.))*sunTip;
            bulb+=vec3(.104,.059,.033)*apricot*edge;
            bulb*=1.-(0.69)*vec3(.117,.213,.236)*exp(-pow(abs((lineY+1.13)/1.78),2.))*maskY;
            bulb+=vec3(.083,.011,.006)*exp(-.00461*(x-8.)*(x-8.)-.00531*(y+126.)*(y+126.));
            // SSS through the nose floor continues along the inner edge of
            // the nostril. The very top remains the sharpest edge.

            // The change of plane at the septum casts a short crescent,
            // narrow at the outer corner and soft on the floor of the nose.
            float dx=clamp((x-35.73)/(17.27*(1.07)),-2.,2.);
            float distanceY=y+114.26+4.81*(1.46)*dx*dx-1.04*dx+(0.37);
            float span=.92+5.516*(1.18)*(1.-.18*dx)*max(0.,1.-dx*dx);
            float aa=.417*footprint;
            float cavity=(1.-smoothstep(-.85-aa,.75+aa,distanceY))*smoothstep(-span-2.59-aa,-span+2.89+aa,distanceY);
            cavity*=1.-smoothstep(.711-.017*footprint,1.074+.012*footprint,abs(dx));
            float corner=exp(-.064*pow(abs(distanceY+3.52),2.)-1.3*dx*dx);
            bulb*=1.-vec3(.279,.371,.405)*corner;
            vec3 lining=(vec3(.022,.0048,.00311)+vec3(.166,.043,.018)*smoothstep(.29,6.73,-distanceY))*(0.913);
            bulb=mix(bulb,lining,clamp(1.16*cavity,.0,.98));
            skinTone=mix(skinTone,bulb*(1.+.151*pebble),zone*mix((0.916),1.,cavity));
          }

          if(abs(clothThread.x)<117. && clothThread.y>-247. && clothThread.y< -121.){
            // UV coordinates on the inner loops run along the full smile.
            // They stay put during animation. Measure both lips separately.
            float t=(clothThread.x-.85)/98.13,q=abs(t);
            float fullness=max(0.,1.-q*q);
            float bow=3.44*exp(-20.48*(q-.234)*(q-.234))-2.56*exp(-61.*q*q);
            float corner=4.33*smoothstep(.65,1.04,q);
            float tuck=corner*(0.844)+(0.72)*(.631*exp(-22.68*(q-.71)*(q-.71))-1.33*fullness);
            float a=clothThread.y-(-180.16+14.8*q*q-1.64*t+tuck);
            float top=a-pow(fullness,.553)*(22.25+.856*bow+.44*q-(2.84)-1.1*(0.72));
            float bottom=-a-pow(fullness,.513)*(29.01+.915*sin(t*3.141593)+1.27*q-1.77*(1.326));
            float lip=max(top,bottom);
            float lower=1.-smoothstep(-2.,2.,top-bottom);
            float relaxed=1.-smoothstep(.067,.44,courtSmile);
            float fade=1.-smoothstep(.86,1.075,q);
            float up=1.-smoothstep(.0,1.,q*q);
            float loop=exp(-.0023*(q-.91)*(q-.91));
            float xLip=clamp(q,0.,1.);
            float line=exp(-a*a*.0091);
            float edge=exp(-.023*pow(abs(1.3*lip-2.2),2.));
            float dim=exp(-dot(vec2((q-.966)*8.,a*.061),vec2((q-.966)*8.,a*.061)));
            float thickness=mix(14.34+2.4*relaxed,17.26+1.76*relaxed,lower)*(1.04)*(.34+.66*pow(fullness,.57));
            thickness+=(1.-lower)*(1.19*bow+3.01*exp(-14.44*(q-.562)*(q-.562))-.973);
            float skinEdge=lip-thickness;
            float fadeOut=1.-smoothstep(-4.11,5.73,skinEdge);
            float halfTone=smoothstep(-.41,.718,dot(nFig,normalize(vec3(-.832,.32,.411))));
            float recess=exp(-.017*pow(abs(lip+3.21),2.))*up;
            vec3 rose=mix(vec3(.237,.052,.035),vec3(.417,.104,.071),.233+.74*halfTone)*(0.846);
            vec3 cherry=mix(vec3(.427,.093,.078),vec3(.778,.19,.172),.241+.756*halfTone)*(0.719);
            vec3 pigment=mix(rose,cherry,lower);
            float roll=smoothstep(1.4,11.,lip);
            pigment*=1.+vec3(.113,.143,.151)*roll;
            pigment*=1.-vec3(.201,.231,.283)*recess;
            pigment+=vec3(.034,.006,.011)*smoothstep(.03,1.,courtSmile)*lower;
            float fine=1.-smoothstep(.79,3.82,pitch.x);
            float channel=1.123*clothThread.x-.216*t*bottom+.97*sin(.494*clothThread.x+.549*sin(.292*lip));
            float silk=(.774*cos(channel)+.791*sin(channel*1.872+.568*lip)+.34*cos(channel*3.28));
            float wet=exp(-.074*(bottom-8.52)*(bottom-8.52)-2.54*(t+.211)*(t+.211));
            pigment+=vec3(.121,.063,.052)*wet*(.574+.325*silk*fine)*(0.96);
            pigment*=1.+.014*silk*fine;
            vec2 flash=vec2((clothThread.x+44.)*.041,(bottom-8.53)*.327);
            float water=exp(-dot(flash,flash))*max(0.,.44+.64*silk*fine-.273*cos(.89*bottom));
            pigment+=vec3(.169,.088,.073)*water*(0.96);
            pigment*=mix(vec3(1.),vec3(.981,.863,.911),lower)*(0.947);
            pigment+=vec3(.027,.001,.005)*(1.17)*(1.-lower);
            float join=exp(-pow(abs((lip-.49)/2.31),2.));
            pigment*=1.-vec3(.214,.281,.268)*join;
            vec3 tangent=mix(vec3(.09,.019,.011),vec3(.042,.007,.005),smoothstep(.26,.95,q));
            pigment=mix(tangent,pigment,smoothstep(-2.91,.94,lip));
            // Delicate line where the lobes meet when Paul relaxes his jaw.
            float seam=(1.-smoothstep(.59,3.87,lip))*relaxed;
            pigment=mix(pigment,vec3(.114,.023,.014),seam*.82);
            skinTone+=vec3(.031,.017,.011)*exp(-.086*(skinEdge-1.17)*(skinEdge-1.17))*up*(1.-lower);
            float cup=exp(-.013*(skinEdge-4.)*(skinEdge-4.))*(1.-lower)*up;
            skinTone=mix(skinTone,skinTone*vec3(.88,.771,.782)+vec3(.044,.006,.006),cup);
            skinTone=mix(skinTone,pigment,fadeOut*fade*(0.969));
            float turn=exp(-.0068*a*a-72.*(q-.965)*(q-.965));
            skinTone*=1.-vec3(.465,.642,.697)*turn;
            skinTone*=1.-vec3(.268,.351,.405)*dim;
            float hole=exp(-.056*a*a-129.*(q-.97)*(q-.97));
            skinTone*=1.-vec3(.658,.751,.788)*hole;
          }

          float sideLine=smoothstep(-.018,.81,-N.x)*pow(1.-facing,3.77);
          skinTone+=vec3(.322,.171,.065)*sideLine*mask;

        }
        skinTone+=vec3(.002,.001,.001)*(1.-penumbra);
        if(abs(finishKind-11.)<.46 && courtCheek.y<-119.) {
          // The side of the neck catches warm reflected light, but the
          // occlusion follows the underside of the mandible all the
          // way round from the chin, not a horizontal mask at the ear.
          float depth=smoothstep(-113.,166.,courtDepth);
          float y=courtCheek.y;
          float edge=-205.-111.*smoothstep(-118.,158.,courtDepth);
          float margin=y-edge;
          float over=smoothstep(-.1,.86,-nFig.y);
          float amount=1.-smoothstep(-17.,68.,margin);
          float band=exp(-pow(abs(margin+17.)*.0167,2.));
          float bay=smoothstep(-72.,116.,courtDepth);
          float throat=1.-smoothstep(.59,2.38,courtLongitude);
          vec3 ray=normalize(vec3(-.79,.693,.683));
          float key=clamp(.576+.414*dot(nFig,ray),0.,1.);
          vec3 bounced=mix(vec3(.322,.083,.044),vec3(1.053,.432,.193),key);
          bounced+=vec3(.126,.066,.041)*rimCool+vec3(.82,.496,.212)*rimWarm;
          float dark=band*(.245+.328*bay)+over*.443+throat*.415;
          vec3 field=bounced*exp2(-vec3(.96,1.161,1.113)*dark);
          float base=exp(-pow(abs(margin+48.)*.017,2.));
          field*=1.-base*vec3(.198,.23,.221);
          field*=vec3(.936,.886,.894);
          float jawReturn=smoothstep(47.,173.,courtDepth)*smoothstep(-298.,-262.,y);
          field=mix(field,skinTone,.37*jawReturn);
          skinTone=mix(skinTone*mix(1.,1.114,over*amount),field,amount);
          skinTone+=vec3(.093,.026,.017)*(1.-bay)*band*(.23+.34*key)*amount;
        }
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
        if(abs(finishKind-11.)<.46 && courtDepth<87. && abs(courtCheek.x)>93.){
          // The helix projects over the side of the head. Its contact
          // has a tighter core at the root and a diffused return at the lobe.
          float side=smoothstep(98.,161.,abs(courtCheek.x));
          float t=courtCheek.y+108.;
          float u=courtDepth+62.+.243*t;
          vec2 v=vec2(u*.014,t*.0098);
          float softShadow=exp(-1.21*dot(v,v));
          float hardShadow=1.-smoothstep(.686,1.173,length(v));
          vec2 bowl=vec2((u-19.)*.029,(t+59.)*.022);
          float touch=exp(-dot(bowl,bowl));
          float occlusion=side*(.541*softShadow+.371*hardShadow+.23*touch)*(0.979);
          skinTone*=1.-vec3(.512,.632,.687)*min(1.,occlusion);
          skinTone+=vec3(.079,.016,.008)*occlusion;
        }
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
          finalPaint*=vec3(.827,.917,.875);
          finalPaint=mix(dye*vec3(.473,.335,.321)+vec3(.035,.001,.002),finalPaint,clothAccess);
        }
        if(abs(finishKind-9.)<.49){
          // The X derivative across a tapered ribbon is perpendicular to
          // its centre line. Measure that line in camera space for both
          // orthographic and portrait cameras, even as the head turns.
          vec2 ds=vec2(dFdx(clothThread.x),dFdy(clothThread.x));
          vec3 line=dFdy(courtView)*ds.x-dFdx(courtView)*ds.y;
          vec3 tangent=line*inversesqrt(max(dot(line,line),1.e-14));
          float t=max(0.,clothThread.y),filament=step(-.25,clothThread.y);
          float growth=filament*(.29+.71*smoothstep(0.,.53,t));
          float silk=clamp(dye.r*165.38,.08,2.6);
          float fade=clamp(dye.g*142.94,0.,1.);
          float fine=clamp(dye.b*91.23,.0,1.46);
          float hub=smoothstep(39.,239.,courtCheek.y);
          float bright=.39+.61*smoothstep(.19,1.29,silk);
          float surface=(.55+growth*.45)*(.61+.45*fine);
          float shaft=mix(.63,.56+.54*silk,filament);
          float wave=.82+.15*cos(.071*courtCheek.y+.041*courtDepth+.068*courtCheek.x)
                    +.061*sin(.095*courtCheek.x-.071*courtDepth);
          float paint=wave*shaft*(.52+.48*penumbra);
          locks=vec3(.0093,.0077,.0097)*(.52+.73*paint)*(0.663);
          locks+=vec3(.005,.004,.006)*hub*paint*growth;
          locks+=mix(vec3(.19,.084,.046),vec3(.319,.156,.085),penumbra)*pow(fade,1.26)*(.44+.81*paint)*(0.87);
          // Satin along the comb. A broad key grazes the roots. Only the
          // narrow, raised filaments pick up the second window.
          vec3 window=normalize(vec3(-.351,.842,.62));
          float h=dot(window,tangent);
          float ribbon=pow(max(.0,1.-h*h),13.6);
          float sheen=pow(max(.0,dot(nFig,window)),15.8);
          float roll=pow(max(.0,dot(nFig,normalize(vec3(-.66,.87,.166)))),8.3);
          float fill=pow(max(.0,dot(nFig,normalize(vec3(.67,.77,.382)))),8.4);
          float away=smoothstep(-.76,.19,nFig.x);
          float glint=surface*wave*bright*mix(.78,1.14,away)*(0.84)*(.68+.29*silk)*(.41+.817*ribbon);
          locks+=vec3(.089,.071,.069)*glint*(sheen+.62*roll)*(0.571);
          locks+=vec3(.026,.027,.043)*glint*fill;
          // Amber court lights through the crown, cool return on the dark edge.
          float outEdge=pow(1.-facing,3.01)*(1.11)*surface*(.61+.4*bright)*(1.153);
          float sun=pow(max(.0,dot(nFig,normalize(vec3(-.83,.78,-.23)))),3.18);
          float sky=pow(max(.0,dot(nFig,normalize(vec3(.42,.89,-.18)))),4.1);
          float down=.42+.58*hub;
          float up=.62+.38*smoothstep(-.09,.71,nFig.y);
          float spark=sun*(.316+.536*silk)*(.51+.76*growth);
          locks+=vec3(.079,.046,.032)*spark*surface;
          locks+=vec3(1.23,.513,.276)*outEdge*spark*up*(1.06);
          locks+=vec3(.122,.092,.104)*outEdge*sky*(.44+.64*silk)*(1.06);
          locks+=vec3(.037,.037,.061)*outEdge*down;
          float whisker=smoothstep(.21,.99,fine)*growth;
          float streak=pow(max(.0,dot(nFig,normalize(vec3(-.76,.56,-.29)))),4.31);
          locks+=(1.23)*vec3(.71,.411,.283)*whisker*streak*pow(1.-facing,1.89);
          float wedge=pow(max(0.,dot(nFig,normalize(vec3(-.62,.71,-.19)))),9.12);
          float silken=wave*bright*mix(.88,1.2,fine);
          float lamp=edgeLight*wedge*silken;
          locks*=vec3(.879,.853,.916)*(0.86);
          locks+=vec3(.308,.183,.117)*lamp*(.787);
          locks+=vec3(.021,.009,.002)*fade;
          vec3 form=vec3(courtCheek,courtDepth);
          float temple=smoothstep(139.,209.,abs(form.x))*(1.-smoothstep(-21.,103.,form.y));
          float angle=.047*form.x-.035*form.z+.028*form.y;
          float brush=.5+.5*cos(angle+sin(2.21*angle)+sin(.011*form.x+.028*form.z));
          float art=brush*glint;
          locks+=(0.81)*art*vec3(.031,.023,.026)*hub;
          locks*=1.-.151*brush;
          locks*=mix(vec3(1.),vec3(.823,.876,.993),smoothstep(.31,.94,nFig.x));
          locks+=vec3(.019,.014,.019)*temple*(.86+.26*brush)*(0.793);
          float softTrim=smoothstep(.1,.9,temple)*(1.-smoothstep(-66.,102.,form.z));
          float sideSweep=sin(.042*form.z-.037*form.y+1.67*sin(.026*form.z+.037*form.x+.022*form.y));
          float combing=mix(.71,1.13,sideSweep*.5+.5);
          float fineH=sin(.936*form.z-.32*form.y+1.37*sideSweep);
          float stubble=softTrim*(.76+.18*combing+.226*fineH)*(0.69);
          locks+=vec3(.016,.009,.006)*stubble;
          locks+=(0.75)*vec3(.017,.008,.003)*fade;
          locks*=1.-.098*sideSweep*surface;
          float fringe=smoothstep(-258.,-239.,form.y)*(1.-smoothstep(-177.,-116.,form.y));
          float haze=(1.-smoothstep(-149.,6.,form.z))*(1.-hub);
          float grain=.83+.17*sideSweep+.113*fineH;
          locks+=vec3(.011,.008,.007)*haze*grain;
          locks+=vec3(.029,.013,.008)*fringe*fade*grain;
          locks+=vec3(.028,.015,.01)*temple*pow(fade,.86);
          float crop=smoothstep(93.,211.,abs(form.x))*(1.-smoothstep(76.,204.,form.y));
          float buzz=crop*filament*(.34+.66*growth)*(.49+.63*silk);
          locks*=mix(1.,.733+.119*silk+.049*brush+.062*sideSweep,crop);
          locks+=vec3(.021,.017,.015)*buzz*(0.726)*(.32+.69*fine)*(.51+.39*facing);
          locks+=(0.52)*vec3(.077,.061,.058)*pow(max(.0,dot(nFig,normalize(vec3(-.412,.698,.549)))),4.34)*whisker*silken;
          locks*=mix(vec3(1.),vec3(.96,.949,.938)*(0.97),hub);
          locks+=vec3(.069,.049,.047)*whisker*silk*glint*(0.431)*hub;
          locks*=mix(.977,.781+.146*wave+.143*growth,filament);
          locks+=vec3(.107,.073,.054)*sun*edgeLight*growth*silk*hub;
          locks*=mix(vec3(1.),vec3(.87,.826,.817),hub*.88);
          locks*=1.-.11*(1.-growth)*(0.944);
          float trim=smoothstep(89.,177.,form.z)*smoothstep(108.,195.,form.y)*(1.-smoothstep(191.,244.,form.y));
          locks+=vec3(.046,.021,.013)*trim*(.27+.51*brush)*(.37+.41*fade);
          float sideClip=smoothstep(146.,216.,abs(form.x))*(1.-smoothstep(33.,129.,form.y));
          float cap=smoothstep(172.,296.,form.y);
          float shadow=1.-smoothstep(-200.,-133.,form.z);
          locks*=mix(vec3(1.),vec3(.636,.601,.597)*(0.84),cap*(.688+.23*shadow));
          locks+=(1.14)*vec3(.031,.013,.008)*sideClip*(.271+.729*fade);
          locks+=vec3(.026,.013,.008)*edgeLight*trim*whisker;
          locks*=mix(.979,1.,smoothstep(121.,251.,form.y));
          locks*=mix(vec3(1.),vec3(.977,.964,.979)*(0.86),smoothstep(105.,248.,form.y));
          locks+=vec3(.017,.008,.006)*pow(fade,1.16);
          clothAccess*=.13;

          hair=1.;
        }

        finalPaint=mix(finalPaint,locks,hair*.986);
        if(abs(finishKind-8.)<.49){
          // Pigment on the iris stays fixed underneath the moving soft
          // shadow of the upper lid. Windows slide over the cornea.
          vec2 p=clothThread-courtGaze;
          float r=length(p),h=clamp(length(pitch)*.365,.014,.23);
          float a=atan(p.y,p.x+.00001);
          float u=clamp(dye.r,.0,1.),v=clamp(dye.g,.0,1.);
          float cap=smoothstep(.38,1.,v);
          float sides=smoothstep(.26,.474,abs(u-.473));
          float inset=(1.-smoothstep(.012,.217,u))+.58*smoothstep(.867,1.,u);
          float crown=clamp(.96*cap+.41*inset+.414*(1.-courtLid),.0,1.);
          float grain=1.-smoothstep(.075,.184,h);
          float stria=a+.027*sin(16.*a-3.31*r)+.053*sin(8.*a+.81);
          float rays=(.137*cos(35.*stria+.52)+.137*cos(26.*stria)+.15*sin(21.*a+3.72*r)+.063*sin(9.*stria))*grain;
          float pupil=1.-smoothstep(.426-h*.42,.568+h*.31,r);
          float rim=1.-smoothstep(.763,1.014,r);
          float caustic=1.-smoothstep(-.81,.24,p.y-.38*p.x);
          vec3 brown=vec3(.014,.006,.003)+vec3(.143,.052,.016)*.913*(.324+.676*caustic)*(1.+rays);
          vec3 iris=mix(mix(vec3(.0071,.0029,.0024),brown,rim),vec3(.0024,.0018,.00139),pupil);
          iris*=1.-.81*crown;
          vec2 sky=(p-vec2(-.07,.48))*vec2(1.03,1.31);
          iris+=vec3(.009,.009,.014)*exp(-2.62*dot(sky,sky))*(1.-.43*cap);
          vec2 box=(p-vec2(.371,.247))*vec2(2.33,3.98);
          iris+=vec3(.015,.014,.021)*(1.16)*exp(-dot(box,box))*(1.-.45*cap)*rim;
          vec2 windowLight=vec2(-.406,.293)+.053*(halfV.xy-nFig.xy)-.254*courtGaze;
          vec2 g=(p-windowLight)*vec2(.941,1.19);
          g+=vec2(.271*g.y,-.243*g.x);
          float dist=mix(max(abs(g.x),abs(g.y)),length(g),.553);
          float film=1.-smoothstep(.134-h,.134+h,dist);
          float glass=1.-smoothstep(.048-h,.048+h,length(g-vec2(.178,.104)));
          float spark=.69*film+.522*glass+.063*exp(-26.*dot(g,g));
          spark*=1.-.524*grain*exp(-pow(abs((g.x-.031)*29.),2.));
          spark+=.13*(1.-smoothstep(.047-h,.047+h,length(p-vec2(.514,-.492))));
          iris+=vec3(.98,.879,.8)*spark*(0.978)*(1.-.41*crown);
          float sclera=max(.143,1.-.806*crown);
          vec3 white=vec3(.312,.224,.186)*.867*(.91+.172*penumbra)*sclera;
          white+=vec3(.053,.059,.076)*exp(-16.*pow(abs(v-.409),2.))*sclera*(0.711);
          float shadowNear=1.-smoothstep(.187,.36,u);
          float shadowFar=smoothstep(.624,.809,u);
          float cover=clamp(shadowNear+shadowFar,.0,1.);
          white=mix(white,vec3(.081,.03,.015)*(.36+.64*sclera),cover*.903);
          white*=1.-vec3(.304,.43,.48)*sides;
          float underFold=clamp((1.-smoothstep(.11,.38,u))*(1.17),0.,1.);
          float reflectedFill=exp(-pow(abs((v-.416)*3.38),2.)-pow(abs((u-.613)*9.54),2.));
          white+=vec3(.046,.041,.032)*reflectedFill*(1.-crown);
          white=mix(white,vec3(.039,.013,.005)*sclera,underFold*.65);
          finalPaint=mix(iris,white,smoothstep(.891-h,1.025+h,r));
          vec2 duct=vec2((u-.068)*8.87,(v-.422)*2.71);
          finalPaint+=vec3(.048,.015,.006)*exp(-dot(duct,duct));
          finalPaint*=1.-.294*underFold;
          float taper=smoothstep(.743,1.,u);
          finalPaint+=vec3(.033,.011,.005)*taper;
          float wetLip=exp(-pow(abs((v-.072)*11.),2.))*(1.-smoothstep(.17,.48,abs(u-.41)));
          finalPaint+=vec3(.025,.009,.005)*wetLip;
          float water=1.-smoothstep(.031,.128+.236*inset,v);
          finalPaint=mix(finalPaint,vec3(.032,.009,.005),.584*water+.103*inset);
          float wet=exp(-pow(abs((v-.128)*21.),2.)-pow(abs((u-.312)*5.1),2.));
          finalPaint+=vec3(.099,.063,.044)*wet*grain;
          float caruncle=(1.-smoothstep(.019,.146,u))*(1.-smoothstep(.061,.782,v));
          finalPaint+=vec3(.046,.017,.007)*caruncle;
          vec2 glisten=vec2((u-.086)*35.,(v-.313)*10.);
          finalPaint+=vec3(.163,.098,.047)*exp(-dot(glisten,glisten))*grain;
          finalPaint=mix(vec3(.055,.017,.009),finalPaint,smoothstep(.037,.444,courtLid));

        }
        finalPaint=mix(finalPaint,dye*(.675+.234*penumbra),linework*.98);
        // The tapered lash strip has its own finish, separate from the brows.
        // Let it disappear into the inner and outer corners of the eye.
        if(linework>.5 && abs(clothThread.x-2.)<.47 && abs(figureSurface.w-.065)<.004){
          float lashes=abs(clothThread.y);
          float edge=max(1.-smoothstep(.032,.048,lashes),smoothstep(.073,.091,lashes));
          vec3 foldTint=vec3(.201,.066,.028)*(.66+.39*penumbra);
          finalPaint=mix(finalPaint,foldTint,.139+.618*edge);
        }
        if(metal>.5 && figureSurface.w<.5){
          finalPaint=mix(dye*(.424+.128*penumbra),finalPaint,.153);
          finalPaint+=vec3(.097,.099,.107)*pow(max(.0,dot(nFig,halfV)),43.);
        }
        // In bind space, bone 2 is the head. The light falling on enamel
        // and wire is gated by the lips and dies away at the molars.
        if(abs(clothThread.x-2.)<.47 && (metal>.5 || (linework>.5 && figureSurface.w>.103))){
          // Warm return from the lower lip. The upper lip shelters the root
          // of each tooth. Keep the bracket glints independent of the ceramic.
          float arch=abs(courtCheek.x);
          float wing=smoothstep(27.,81.,arch);
          float cover=1.-.844*wing;
          float bounce=smoothstep(.06,.485+.14*wing,courtSmile);
          float slot=1.-smoothstep(-.32,.735,dot(nFig,normalize(vec3(-.64,.55,.61))));
          float glint=pow(max(.0,dot(nFig,normalize(vec3(-.471,.27,.839)))),47.);
          float side=smoothstep(.13,.82,facing);
          float sparkle=pow(max(.0,reflected),38.);
          float lid=-173.64+.00167*arch*arch+8.61*courtSmile-.015*courtCheek.x-1.12*exp(-.0021*arch*arch);
          float reflectance=smoothstep(.01,.54,courtSmile);
          float gap=lid-courtCheek.y;
          float lipShade=smoothstep(-1.6,24.3*(0.821),gap);
          float lowerShade=smoothstep(-4.,7.,courtCheek.y+190.1-.00251*arch*arch+6.52*courtSmile);
          vec3 enamelTone=dye*vec3(.744,.641,.608)*(1.05);
          enamelTone+=vec3(.019,.012,.009)+vec3(.107,.093,.068)*glint;
          enamelTone*=1.-vec3(.086,.126,.132)*slot;
          enamelTone*=mix(vec3(.431,.151,.146),vec3(1.),lipShade);
          enamelTone*=mix(vec3(.483,.271,.232),vec3(1.),lowerShade);
          float steel=smoothstep(.31,.322,figureSurface.w);
          float wire=smoothstep(.347,.363,figureSurface.w);
          vec3 metalTone=mix(dye*vec3(.47,.511,.538),dye*vec3(.224,.215,.211),steel);
          metalTone=mix(metalTone,vec3(.076,.044,.032)+dye*vec3(.178,.189,.207),wire);
          metalTone*=(1.22);
          metalTone+=vec3(.034,.023,.018)+vec3(.331,.296,.244)*((1.21)*glint+.491*sparkle);
          metalTone*=.873+.127*lipShade;
          vec3 bounced=mix(enamelTone,metalTone,metal)*cover*(.891+.109*side);
          vec3 cavity=vec3(.043,.008,.007);
          finalPaint=mix(cavity,bounced,.216+.784*bounce);
          finalPaint+=vec3(.058,.012,.009)*(.644+.356*cover);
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
