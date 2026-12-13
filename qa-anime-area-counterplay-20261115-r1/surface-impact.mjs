import {followLight,keyShader,groundShadows} from "./follow-light.mjs?v=gloaming1";
import {groundWaves,waveFragment} from "./combat-refraction.mjs?v=stagecraft1";
import {towerCharge,towerMuzzleHeight} from "./river-keeps.mjs?v=courtglass1";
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
    shader.vertexShader="uniform vec2 courtProfile;varying vec2 courtCheek;varying vec3 courtView,courtScalp;varying float courtLongitude,courtDepth;uniform float courtIrisScale;\n#ifdef USE_MORPHTARGETS\nattribute vec3 smileNormal;\n#endif\n"+shader.vertexShader.replace(
      "#include <beginnormal_vertex>", "#include <beginnormal_vertex>\n#ifdef USE_MORPHTARGETS\nobjectNormal+=2.*smileNormal*morphTargetInfluences[0];\n#endif").replace(
      "#include <morphtarget_vertex>", "#include <morphtarget_vertex>\ncourtCheek=(transformed.xy-vec2(0.,courtProfile.y))*courtProfile.x;\ncourtDepth=(transformed.z-.031045)*courtProfile.x;courtLongitude=atan(abs(transformed.x)+.000002,transformed.z-.031045);\nfloat irisDy=(transformed.y-position.y)*courtIrisScale;");

    shader.fragmentShader="varying vec2 courtCheek;varying vec3 courtView,courtScalp;varying float courtLongitude,courtDepth;uniform vec2 courtGaze;uniform float courtLid,courtSmile;\n"+shader.fragmentShader;
  }
  shader.vertexShader="attribute float fieldGloss,figureFinish;\nvarying float finishKind;\nvarying vec4 figureSurface;\nvarying vec3 figureEye;\nvarying vec2 clothThread;\n"+shader.vertexShader.replace(
    "#include <project_vertex>","#include <project_vertex>\nfinishKind=figureFinish;clothThread=position.xy*vec2(47.,37.)+position.z*vec2(15.,-19.);\n#ifdef COURT_JUNIOR\ncourtView=mvPosition.xyz;\nvec3 scalp=vec3(courtCheek.x/226.,(courtCheek.y-23.)/303.,(courtDepth+44.)/288.);\n#ifdef USE_SKINNING\nscalp=mat3(bindMatrixInverse*boneMatX*bindMatrix)*scalp;\n#endif\ncourtScalp=normalMatrix*scalp;\nif(figureFinish>7.5)clothThread=abs(uv.x)>940.?vec2(uv.x,-999.):uv;\n#ifdef COURT_FLEX\nif(abs(figureFinish-2.)<.46){clothThread=vec2(0.,1.);if(abs(uv.y)>1.5 && abs(uv.y)<2.5){vec3 plane=uv.y>0.?courtPlanes[1]:courtPlanes[0];clothThread=vec2(dot(vec2(sin(uv.x),cos(uv.x)),plane.xy)*plane.z,abs(uv.y)-2.);}}\n#endif\n#ifdef USE_SKINNING\nif(abs(figureFinish-4.)<.49||abs(figureFinish-6.)<.49)clothThread=vec2(skinIndex.x,position.x);\n#endif\nif(abs(figureFinish-8.)<.49)clothThread.y+=irisDy;\n#endif\n#ifdef USE_MAP\nif(fieldGloss<0.){clothThread=uv*vec2(52.,36.);vMapUv=vec2(5./6.,.625);}\n#endif\nfigureSurface=vec4(normalMatrix*objectNormal,fieldGloss);figureEye=isOrthographic?vec3(0.,0.,1.):-mvPosition.xyz;");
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
        // Key and fill are evaluated in camera space. A wider convolution of
        // the red channel carries soft light around the nose and cheeks.
        if(abs(finishKind-11.)<.46 || abs(finishKind-12.)<.46){
          vec2 c=vec2(abs(courtCheek.x),courtCheek.y);
          float front=smoothstep(72.,185.,courtDepth);
          vec3 key=normalize(vec3(-.93,.55,.68)+.08*keyFig);
          vec3 bisector=normalize(eyeFig+key);
          float cosL=dot(nFig,key);
          float bounceL=clamp(.5-.5*nFig.y,.0,1.);
          float edgeL=pow(1.-facing,2.2);
          float transmitted=pow(max(0.,dot(nFig,normalize(vec3(-1.,.37,-.38)))),2.8);
          float bright=clamp(dot(nFig,bisector),0.,1.);
          float cool=pow(max(0.,dot(nFig,normalize(vec3(.98,.32,-.42)))),3.);
          vec3 incident=vec3(smoothstep(-.76,1.32,cosL),smoothstep(-.42,1.21,cosL),smoothstep(-.35,1.16,cosL));
          vec3 diffuse=vec3(.235,.082,.046)+vec3(.608,.218,.122)*incident;
          diffuse+=bounceL*vec3(.069,.022,.014)+vec3(.014,.012,.026)*(1.-smoothstep(-.2,.46,cosL));
          float shade=clamp(.44+.56*shadow,.82,1.);
          float studioWrap=smoothstep(-.36,.93,cosL);
          diffuse*=vec3(.81,.78,.77)+vec3(.227,.177,.169)*studioWrap;
          float ear=step(11.5,finishKind);
          float grainMask=1.-smoothstep(1.87,5.3,length(fwidth(courtCheek)));
          // Stable, skin-space dither and very small specular variation.
          vec3 tile=fract(vec3(courtCheek,courtDepth)*vec3(.149,.152,.147));
          tile+=dot(tile,tile.zxy+19.19);
          float grain=(fract((tile.x+tile.y)*tile.z)-.5)*grainMask;
          vec3 base=diffuse*shade;
          vec2 cheek=(c-vec2(146.,-89.+18.*courtSmile))/vec2(68.,54.);
          float blush=exp(-dot(cheek,cheek))*front;
          float nose=exp(-.00048*c.x*c.x-.0015*(c.y+93.)*(c.y+93.))*front;
          float lipGuard=exp(-.00018*c.x*c.x-.0016*(c.y+191.)*(c.y+191.))*front;
          float line=1.-smoothstep(6.,87.,189.-c.y-.00224*c.x*c.x);
          line*=smoothstep(58.,122.,c.y);
          float contact=smoothstep(-5.,69.,courtDepth)*line;
          float down=1.-smoothstep(-.25,.46,cosL);
          vec2 socket=(c-vec2(90.,14.))/vec2(67.,34.);
          vec2 upper=(c-vec2(88.,16.-6.*courtSmile))/vec2(49.,16.);
          float shadowSocket=exp(-dot(socket,socket))*front;
          float shadowLid=exp(-dot(upper,upper))*front;
          base*=vec3(1.-.34*contact,1.-.48*contact,1.-.47*contact);
          base*=1.-vec3(.154,.19,.184)*shadowSocket-vec3(.181,.185,.194)*shadowLid;
          base*=1.+vec3(.092,-.241,-.234)*(blush+.51*nose);
          base+=vec3(.041,.002,.0)*blush;
          float shine=pow(bright,31.)*.084+pow(bright,85.)*.077;
          // The smiling lower lids compress a warm crescent into the cheek.
          float lima=clamp((c.x-50.)/91.,0.,1.);
          float arc=sin(3.14159*lima);
          float lidBase=c.y+17.-lima*5.+arc*4.6;
          float gather=arc*front*(.42+.58*courtSmile);
          vec2 lidShade=vec2((c.x-88.)*.019,(lidBase+18.)*.057);
          float dimple=exp(-dot(lidShade,lidShade))*front;
          base*=1.-vec3(.16,.244,.272)*dimple;
          base+=vec3(.208,.119,.061)*exp(-.014*(lidBase+8.)*(lidBase+8.))*gather*bright;
          base*=1.-vec3(.19,.23,.26)*exp(-.054*(lidBase-1.)*(lidBase-1.))*gather;
          vec2 orbit=vec2((c.x-94.)/59.,(c.y-43.)/24.);
          base*=1.-vec3(.11,.108,.093)*exp(-dot(orbit,orbit))*front;
          float fine=exp(-.00022*(c.x-83.)*(c.x-83.)-.00036*(c.y+64.)*(c.y+64.));
          float pore=grain*(.73+.6*fine);
          base+=vec3(.086,.044,.023)*pore*(.37+.63*bright);
          base+=vec3(.18,.086,.046)*nose*(.46+.54*bright);
          base+=vec3(.031,.002,.001)*fine*blush;
          vec2 noseP=vec2((c.x-41.)*.067,(c.y+105.)*.082);
          float wingLight=exp(-dot(noseP,noseP));
          base+=vec3(.137,.061,.039)*front*wingLight*(.31+.84*bright);
          float foldDistance=(c.x-62.5+.018*(c.y+104.)*(c.y+104.));
          float alar=exp(-.018*foldDistance*foldDistance-.0028*(c.y+103.)*(c.y+103.));
          base*=1.-vec3(.205,.29,.24)*alar*front;
          base+=vec3(1.,.796,.711)*shine*(1.+grain*.79+1.53*nose+.31*blush)*(1.-.42*contact);
          base*=1.+grain*.042;
          // Thin ear rim and side of the cheek transmit the warm kicker.
          base+=vec3(1.07,.513,.217)*transmitted*(.55+1.32*edgeL+.18*ear);
          base+=vec3(.171,.148,.223)*cool+vec3(.113,.058,.029)*edgeL;
          if(ear>.5){
            skinTone=mix(base,skinTone,.59)*vec3(1.,.81,.74);
          }else{
            float slack=1.-smoothstep(-303.,-205.,c.y);
            float throat=smoothstep(-110.,159.,courtDepth)*slack;
            float under=smoothstep(.22,.94,-nFig.y)*smoothstep(91.,206.,-c.y);
            base*=1.-vec3(.2,.36,.35)*max(throat,.48*under);
            float tip=(c.x-37.)*.082;
            float nostrilY=c.y+113.+2.82*tip*tip-1.16*tip;
            float nostril=front*exp(-tip*tip-.176*nostrilY*nostrilY);
            float baseNose=front*exp(-.00033*c.x*c.x-.007*(c.y+129.)*(c.y+129.));
            base*=1.-vec3(.853,.912,.808)*nostril-vec3(.06,.12,.11)*baseNose;
            float eyeBay=exp(-.00169*(c.x-39.)*(c.x-39.)-.00062*(c.y+9.)*(c.y+9.));
            base*=1.-vec3(.158,.219,.193)*front*eyeBay;
            float noseShadow=exp(-.00048*c.x*c.x-.0067*(c.y+123.)*(c.y+123.));
            base*=1.-vec3(.227,.265,.213)*front*noseShadow;
            float smileFold=front*exp(-.0032*(c.x-97.)*(c.x-97.)-.0022*(c.y+151.)*(c.y+151.));
            base*=1.-vec3(.254,.362,.356)*smileFold*courtSmile;
            float smileSide=c.x-97.+.44*(c.y+147.);
            float cheekFold=exp(-.0041*smileSide*smileSide-.00083*(c.y+138.)*(c.y+138.));
            base*=1.-vec3(.194,.28,.267)*front*courtSmile*cheekFold;
            vec2 plane=vec2((c.x-129.)/53.,(c.y+89.)/36.);
            base+=vec3(.174,.087,.036)*front*exp(-dot(plane,plane))*bright;
            float chinShade=exp(-.000094*c.x*c.x-.000419*(c.y+273.)*(c.y+273.));
            base+=vec3(.119,.048,.032)*chinShade*front*(1.-bright);
            base+=vec3(.07,.021,.01)*front*exp(-.00019*(c.y+226.)*(c.y+226.))*min(1.,c.x*.009);
            base*=1.-vec3(.12,.19,.17)*lipGuard;
            float laugh=exp(-.00061*(c.x-117.)*(c.x-117.)-.00031*(c.y+111.)*(c.y+111.));
            base*=1.-vec3(.022,.14,.124)*laugh*front;
            float muzzle=exp(-.000109*c.x*c.x-.00091*(c.y+203.)*(c.y+203.))*front;
            base*=1.-vec3(.059,.13,.12)*muzzle;
            // Broad, spatially continuous colour over mobile eyelids and chin.
            float bloomCheek=exp(-.000245*(c.x-128.)*(c.x-128.)-.00046*(c.y+92.)*(c.y+92.));
            float cut=exp(-.00038*(c.x-115.)*(c.x-115.)-.0026*(c.y+41.)*(c.y+41.));
            base*=1.-front*vec3(.11,.186,.145)*cut*courtSmile;
            base+=front*vec3(.29,.093,.033)*bloomCheek*(.28+.72*bright);
            float glintNose=exp(-.0013*(c.x-46.)*(c.x-46.)-.0067*(c.y+99.)*(c.y+99.));
            float lift=exp(-.00055*(c.x-80.)*(c.x-80.)-.00054*(c.y-151.)*(c.y-151.));
            base+=front*vec3(.278,.123,.061)*glintNose*(.35+.65*bright);
            base+=front*vec3(.29,.138,.079)*lift*pow(bright,3.);
            base+=front*vec3(.15,.073,.033)*exp(-.00043*(c.x-95.)*(c.x-95.)-.0024*(c.y-23.)*(c.y-23.))*bright;
            float browSeat=exp(-.000179*(c.x-94.)*(c.x-94.)-.0017*(c.y-50.)*(c.y-50.));
            base*=1.-front*vec3(.227,.27,.236)*browSeat;
            float trace=c.y-6.1-15.3*arc;
            base*=1.-front*vec3(.252,.316,.28)*exp(-.061*trace*trace)*arc*arc*courtLid;
            float tearTrough=c.y+26.+arc*3.-lima*9.;
            base*=1.-front*vec3(.143,.193,.16)*exp(-.025*tearTrough*tearTrough)*arc;
            float softJaw=smoothstep(123.,222.,-c.y)*smoothstep(37.,145.,c.x)*smoothstep(45.,154.,courtDepth);
            vec3 jawHue=vec3(.384,.139,.078)+vec3(.385,.183,.093)*smoothstep(-.11,.84,cosL);
            base=mix(base,jawHue,.42*softJaw);
            float underRim=exp(-.000083*c.x*c.x-.00026*(c.y+244.)*(c.y+244.));
            base=mix(base,jawHue,.36*underRim*front);
            base+=vec3(.077,.032,.019)*front*smoothstep(185.,272.,-c.y);
            float jawBow=exp(-.00016*c.x*c.x-.00046*(c.y+255.)*(c.y+255.));
            base+=vec3(.084,.038,.022)*front*jawBow*(.9-.6*bright);
            base+=vec3(.025,.014,.011)*front*down;
            vec2 scatterAxis=fract(courtCheek*.036)*2.-1.;
            float softPore=dot(scatterAxis,scatterAxis);
            base*=1.+.045*grainMask*grain*(1.+.36*softPore);
            base+=vec3(.151,.068,.043)*exp(-.00183*(c.y+104.)*(c.y+104.)-.00136*c.x*c.x)*front;
            skinTone=base;
            if(abs(clothThread.x)<112. && clothThread.y< -112. && front>.1){
              // UVs are the coordinates of the fully smiling mouth loops.
              float t=(clothThread.x-.85)/98.13,q=abs(t);
              float fullness=max(0.,1.-q*q);
              float bow=3.44*exp(-20.48*(q-.234)*(q-.234))-2.56*exp(-61.*q*q);
              float corner=4.38*smoothstep(.65,1.04,q);
              float tuck=corner*.844+.72*(.631*exp(-20.66*(q-.71)*(q-.71))-1.33*fullness);
              float a=clothThread.y-(-180.16+11.64*q*q-1.64*t+tuck);
              float top=a-pow(fullness,.553)*(18.618+.856*bow+.44*q);
              float bottom=-a-pow(fullness,.513)*(25.455+.915*sin(t*3.141593)+1.27*q);
              float lower=1.-smoothstep(-2.,2.,top-bottom),lip=max(top,bottom);
              float fade=(1.-smoothstep(.84,1.026,q))*front;
              float thick=mix(16.,20.,lower)*(.38+.62*sqrt(fullness));
              float veil=1.-smoothstep(.6,thick,lip);
              vec3 rose=base*vec3(.631,.302,.312)+vec3(.092,.018,.013);
              rose+=vec3(.211,.039,.05)*lower;
              vec3 inside=vec3(.173,.044,.033)*(.52+.48*fullness);
              vec3 tissue=mix(inside,rose,smoothstep(-2.8,4.6,lip));
              skinTone=mix(base,tissue,sqrt(veil)*fade);
              skinTone+=vec3(.193,.064,.039)*lower*fade*exp(-.019*lip*lip);
              skinTone+=vec3(.256,.122,.096)*lower*fade*exp(-.062*(lip-6.)*(lip-6.)-9.*(t+.21)*(t+.21));
            }
          }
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
          // Soft root layer beneath independent tapered fibre groups.
          // Derive the tangent in view space from the longitudinal coordinate.
          vec2 st=clothThread;
          float tuft=step(-.35,st.y);
          vec3 axis=dFdx(courtView)*dFdy(st.x)-dFdy(courtView)*dFdx(st.x);
          axis*=inversesqrt(max(1e-22,dot(axis,axis)));
          vec3 strandNormal=gl_FrontFacing?nFig:-nFig;
          vec3 hairLamp=normalize(vec3(-.72,.91,.13));
          vec3 crownN=normalize(courtScalp);
          float h=clamp(.26+.74*dot(strandNormal,hairLamp),0.,1.);
          float broad=clamp(.45+.55*dot(nFig,hairLamp),0.,1.);
          float f=mix(broad,h,tuft);
          float random=fract(floor(st.x)*.617);
          float strand=1.-smoothstep(.046,.16,pitch.x);
          float t=st.x*62.83+cos(st.y*7.);
          float filament=.49*sin(.7*t)+.32*cos(1.61*t)+.17*sin(2.4*t);
          float lobe=dot(axis,normalize(eyeFig+hairLamp))-.145;
          float aniso=exp(-lobe*lobe*16.);
          float edge=pow(1.-facing,2.);
          float root=smoothstep(.0,.46,st.y);
          vec3 tint=mix(vec3(.005,.004,.0058),vec3(.016,.010,.009),f);
          locks=tint*(.72+.44*random+.42*root);
          locks+=vec3(.029,.026,.029)*(f*f)*(.43+aniso)*(1.+.71*filament*strand);
          float warm=pow(max(0.,dot(crownN,normalize(vec3(-.89,.56,-.12)))),4.);
          float softEdge=1.-smoothstep(-.18,.59,dot(crownN,eyeFig));
          float mottled=.55+.42*random+.38*filament*strand;
          locks+=vec3(.961,.57,.333)*warm*softEdge*mottled*(.46+f)*(.64+.92*root);
          locks+=vec3(.036,.043,.065)*softEdge*(.3+.66*aniso)*mottled;
          locks+=vec3(.028,.034,.055)*rimCool;
          locks+=vec3(.273,.129,.066)*warm*edge*(.53+.82*root)*tuft;
          locks+=vec3(.036,.033,.047)*edge*root*(.43+.52*aniso);
          locks*=mix(.565,1.,tuft)*(.82+.37*strand*filament);
          // Vary coverage gradually at the trim, following each hair root.
          if(tuft<.5){
            float temple=smoothstep(.14,.93,abs(st.x));
            float bed=1.-smoothstep(.0,.117+.079*temple,-1.-st.y);
            float fleck=.5+.5*cos(st.x*491.+st.y*(7.-13.*st.x));
            float scatter=pow(bed,2.4)*(.44+.07*temple)*(.58+.42*fleck);
            vec3 scalpTone=vec3(.185,.079,.051)*(.69+1.06*f);
            locks=mix(locks,scalpTone,scatter);
          }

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
          float sides=smoothstep(.32,.494,abs(u-.473));
          float inset=(1.-smoothstep(.012,.217,u))+.58*smoothstep(.867,1.,u);
          float crown=clamp(.91*cap+.41*inset+.414*(1.-courtLid),.0,1.);
          float grain=1.-smoothstep(.075,.184,h);
          float stria=a+.027*sin(16.*a-3.31*r)+.053*sin(8.*a+.81);
          float rays=(.137*cos(35.*stria+.52)+.137*cos(26.*stria)+.15*sin(21.*a+3.72*r)+.063*sin(9.*stria))*grain;
          float pupil=1.-smoothstep(.51-h*.42,.602+h*.31,r);
          float rim=1.-smoothstep(.773,1.017,r);
          float caustic=1.-smoothstep(-.81,.24,p.y-.38*p.x);
          vec3 brown=vec3(.014,.006,.003)+vec3(.178,.071,.025)*1.35*(.324+.676*caustic)*(1.+rays);
          vec3 iris=mix(mix(vec3(.0071,.0029,.0024),brown,rim),vec3(.0024,.0018,.00139),pupil);
          iris*=1.-.81*crown;
          vec2 sky=(p-vec2(-.07,.48))*vec2(1.03,1.31);
          iris+=vec3(.014,.013,.019)*exp(-2.62*dot(sky,sky))*(1.-.43*cap);
          vec2 box=(p-vec2(.371,.247))*vec2(2.33,3.98);
          iris+=vec3(.015,.014,.021)*(1.16)*exp(-dot(box,box))*(1.-.45*cap)*rim;
          vec2 windowLight=vec2(-.381,.341)+.053*(halfV.xy-nFig.xy)-.254*courtGaze;
          vec2 g=(p-windowLight)*vec2(.941,1.19);
          g+=vec2(.271*g.y,-.243*g.x);
          float dist=mix(max(abs(g.x),abs(g.y)),length(g),.553);
          float film=1.-smoothstep(0.132-h,0.132+h,dist);
          float glass=1.-smoothstep(.048-h,.048+h,length(g-vec2(.178,.104)));
          float spark=.84*film+.63*glass+.063*exp(-26.*dot(g,g));
          spark*=1.-.17*grain*exp(-pow(abs((g.x-.031)*29.),2.));
          spark+=.41*(1.-smoothstep(.062-h,.062+h,length(p-vec2(.485,-.31))));
          iris+=vec3(.98,.879,.81)*spark*1.08*(1.-.31*crown);
          float sclera=max(.143,1.-.806*crown);
          vec3 white=vec3(.251,.145,.089)*.806*(.91+.172*penumbra)*sclera;
          white+=vec3(.053,.059,.076)*exp(-16.*pow(abs(v-.409),2.))*sclera*(0.711);
          float shadowNear=1.-smoothstep(.187,.36,u);
          float shadowFar=smoothstep(.624,.809,u);
          float cover=clamp(shadowNear+shadowFar,.0,1.);
          white=mix(white,vec3(.081,.03,.015)*(.36+.64*sclera),cover*.87);
          white*=1.-vec3(.304,.43,.48)*sides;
          float underFold=clamp((1.-smoothstep(.11,.38,u))*(1.17),0.,1.);
          float reflectedFill=exp(-pow(abs((v-.416)*3.38),2.)-pow(abs((u-.613)*9.54),2.));
          white+=vec3(.046,.041,.032)*reflectedFill*(1.-crown);
          white=mix(white,vec3(.039,.013,.005)*sclera,underFold*.65);
          finalPaint=mix(iris,white*.87,smoothstep(.938-h,1.013+h,r));
          float canthus=smoothstep(.604,.986,u);
          finalPaint=mix(finalPaint,vec3(.235,.071,.039)*(.56+.66*penumbra),canthus*.816);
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
        if(linework>.5 && abs(clothThread.x-2.)<.47 && abs(figureSurface.w-.092)<.0033){
          float end=smoothstep(26.,67.,abs(courtCheek.x))*(1.-smoothstep(107.,151.,abs(courtCheek.x)));
          float weight=step(.092,figureSurface.w);
          vec3 skinLight=vec3(.203,.062,.023)+vec3(.231,.134,.068)*min(1.,penumbra);
          vec3 browPaint=mix(skinLight,finalPaint,clamp(.24+.197*end+.197*weight,0.,1.));
          finalPaint=browPaint*mix(.51,.844,penumbra)+vec3(.012,.002,.001);
          float follicle=sin(1.79*courtCheek.x-.85*courtCheek.y);
          float haze=(1.-weight)*(.55+.24*follicle*(1.-smoothstep(1.,3.,fwidth(courtCheek.x))));
          finalPaint=mix(finalPaint,skinLight,haze);
        }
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
          float lid=-184.4+.00087*arch*arch+17.4*courtSmile-.014*courtCheek.x;
          float reflectance=smoothstep(.01,.54,courtSmile);
          float gap=lid-courtCheek.y;
          float lipShade=smoothstep(-1.8,13.,gap);
          float lowerShade=smoothstep(-4.,7.,courtCheek.y+207.-.00151*arch*arch+3.*courtSmile);
          vec3 enamelTone=dye*vec3(.744,.641,.608)*(1.05);
          enamelTone+=vec3(.019,.012,.009)+vec3(.107,.093,.068)*glint;
          enamelTone*=1.-vec3(.086,.126,.132)*slot;
          enamelTone*=mix(vec3(.431,.151,.146),vec3(1.),lipShade);
          enamelTone*=mix(vec3(.483,.271,.232),vec3(1.),lowerShade);
          float steel=smoothstep(.31,.322,figureSurface.w);
          float wire=smoothstep(.347,.363,figureSurface.w);
          vec3 metalTone=mix(dye*vec3(.47,.511,.538),dye*vec3(.224,.215,.211),steel);
          metalTone=mix(metalTone,vec3(.076,.044,.032)+dye*vec3(.178,.189,.207),wire);
          metalTone*=.612;
          metalTone+=vec3(.034,.023,.018)+vec3(.471,.436,.374)*(1.39*glint+.641*sparkle)+vec3(.071,.064,.059)*wire;
          metalTone*=.873+.127*lipShade;
          enamelTone=mix(enamelTone,vec3(.363,.202,.153),.321);
          metalTone=mix(metalTone,vec3(.21,.184,.149),.094);
          vec3 bounced=mix(enamelTone,metalTone,metal)*cover*(.891+.109*side);
          vec3 cavity=vec3(.043,.008,.007);
          finalPaint=mix(cavity,bounced*vec3(1.28,1.31,1.46),.32+.68*bounce);
          finalPaint+=vec3(.038,.012,.009)*(.44+.56*cover);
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
        if(abs(finishKind-11.)<.46)contour*=.17;
        if(abs(finishKind-9.)<.46)contour*=.39;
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
