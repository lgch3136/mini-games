import {followLight,keyShader,groundShadows} from "./follow-light.mjs?v=gloaming1";
import {groundWaves,waveFragment} from "./combat-refraction.mjs?v=stagecraft1";
import {towerCharge,towerMuzzleHeight} from "./river-keeps.mjs?v=courttoon3";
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
        // Sculpted apricot halftones. The broad shadow and the two coloured
        // bounce lights travel with the studio while the blush travels with the skin.
        if(abs(finishKind-11.)<.46 || abs(finishKind-12.)<.46){
          vec2 c=vec2(abs(courtCheek.x),courtCheek.y);
          float front=smoothstep(47.,177.,courtDepth);
          float keyL=dot(nFig,normalize(.26*keyFig+vec3(-.395,.314,.51)));
          float litFace=.64*smoothstep(-.47,.97,keyL)+.36*smoothstep(-.35,.67,keyL);
          float occlusion=clamp(dye.r*1.23,.52,1.);
          vec3 peach=mix(vec3(.31,.089,.076),vec3(.901,.389,.194),litFace);
          peach*=.902+.056*shadow+.042*occlusion;
          peach+=vec3(.082,.033,.012)*chinBounce+vec3(.036,.022,.017)*cheekLight;
          peach+=vec3(.72,.345,.174)*rimWarm+vec3(.094,.089,.164)*rimCool;
          peach+=vec3(.112,.044,.024)*edgeLight;
          if(abs(finishKind-12.)<.46){
            skinTone=mix(peach*vec3(.93,.77,.79),skinTone,.54);
          }else{
            vec2 cheek=(c-vec2(143.,-70.+7.*courtSmile))/vec2(62.,42.);
            float pink=exp(-dot(cheek,cheek))*front;
            vec2 nose=(c-vec2(0.,-80.))/vec2(39.,29.);
            float button=exp(-dot(nose,nose))*front;
            vec2 socket=(c-vec2(90.,14.))/vec2(65.,38.);
            float socketAO=exp(-dot(socket,socket))*front;
            vec2 orbit=(c-vec2(95.,-5.))/vec2(54.,21.);
            float lidAO=exp(-dot(orbit,orbit))*front;
            float fringe=smoothstep(131.,211.,c.y+.00172*c.x*c.x);
            peach*=1.-vec3(.283,.405,.453)*fringe;
            peach*=1.-vec3(.134,.291,.297)*socketAO-vec3(.24,.46,.43)*lidAO;
            peach+=vec3(.179,-.089,-.045)*(1.45*pink+.54*button);
            peach+=vec3(.36,.251,.178)*smoothstep(.79,.99,dot(nFig,halfV))*(button+.12*pink);
            vec2 alar=(c-vec2(29.,-89.))/vec2(12.,4.9);
            peach*=1.-vec3(.42,.55,.48)*front*exp(-dot(alar,alar));
            vec2 dotlight=(courtCheek-vec2(-9.,-76.))/vec2(12.,8.);
            peach+=vec3(.149,.114,.087)*front*exp(-dot(dotlight,dotlight));
            vec2 cornerPos=(c-vec2(92.,-130.))/vec2(15.,14.);
            peach*=1.-vec3(.135,.229,.257)*front*courtSmile*exp(-dot(cornerPos,cornerPos));
            // A bounced key on the chin and falloff under the hairline.
            vec3 bounced=mix(skinTone,peach,.83);
            // On a smile the top of the cheek moves up into the window
            // reflection. Shade the broad planes before the lips to keep
            // a warm edge on the shadow side, including in full profile.
            vec2 pad=(c-vec2(138.,-69.+10.*courtSmile))/vec2(57.,37.);
            float cheekTint=exp(-dot(pad,pad))*front;
            vec2 browOcclusion=(c-vec2(95.,18.))/vec2(69.,32.);
            float archShadow=exp(-dot(browOcclusion,browOcclusion))*front;
            float tipShadow=front*exp(-.00066*c.x*c.x-.0039*(c.y+94.)*(c.y+94.));
            float turn=dot(nFig,normalize(vec3(-.74,.59,.36)));
            float stage=.5+.5*turn;
            skinTone=bounced*.758+vec3(.009,.002,.001);
            vec3 indirect=mix(vec3(.092,.009,.027),vec3(.081,.106,.127),stage);
            skinTone=skinTone*mix(vec3(.69,.611,.641),vec3(1.22,1.26,1.04),stage)+indirect*.40;
            skinTone+=vec3(.187,-.039,.023)*cheekTint*0.67;
            skinTone*=1.-vec3(.166,.259,.234)*archShadow-vec3(.131,.251,.25)*tipShadow;
            skinTone+=vec3(.32,.153,.056)*rimWarm+vec3(.172,.104,.139)*rimCool*0.71;
            skinTone+=vec3(.058,.027,.014)*cheekLight*front;
            skinTone*=.972;
            skinTone=mix(bounced*.821,skinTone,.65);
            // A smaller reflected window on the button of the nose, warm
            // return under it. Keep the two nostril shadows apart.
            float tipReturn=front*exp(-.00068*c.x*c.x-.0024*(c.y+91.)*(c.y+91.));
            skinTone=mix(skinTone,vec3(.694,.249,.139),.35*tipReturn);
            skinTone+=vec3(.031,.022,.012)*front*exp(-dot(dotlight,dotlight));
            skinTone*=1.-vec3(.24,.351,.321)*exp(-dot(alar,alar))*front;
            vec2 pouch=(c-vec2(118.,-40.))/vec2(42.,29.);
            skinTone+=vec3(.034,.014,.004)*exp(-dot(pouch,pouch))*front;
            if(abs(clothThread.x)<114. && clothThread.y< -114. && front>.1){
              // Coordinates on the concentric loops remain attached when the
              // lips come together. Avoid painting a second, fixed smile.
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

              float thick=mix(12.6,18.8,lower)*(.72+.28*fullness);
              float veil=1.-smoothstep(-1.5,thick,lip);
              vec3 rose=mix(vec3(.319,.065,.046),vec3(.583,.117,.087),litFace);
              rose+=vec3(.139,.063,.049)*lower;
              vec3 inner=vec3(.108,.018,.017);
              vec3 lipTone=mix(inner,rose,smoothstep(-3.7,3.5,lip));
              skinTone=mix(skinTone,lipTone,veil*fade*front);
              skinTone+=vec3(.066,.054,.034)*lower*fade*exp(-.25*(lip-4.)*(lip-4.)-13.*(t+.24)*(t+.24));
            }
          }
        }
        if(abs(finishKind-2.)<.46 && abs(figureSurface.w-.08)<.003 && courtCheek.y> -60. && courtDepth>80.){
          skinTone=mix(skinTone,vec3(.751,.284,.142)*(.75+.25*penumbra),.56);
        }
        skinTone+=vec3(.002,.001,.001)*(1.-penumbra);
        if(abs(finishKind-11.)<.46 && courtCheek.y<-119.) {
          // The side of the neck catches warm reflected light, but the
          // occlusion follows the underside of the mandible all the
          // way round from the chin, not a horizontal mask at the ear.
          float depth=smoothstep(-113.,166.,courtDepth);
          float y=courtCheek.y;
          float edge=-213.-76.*smoothstep(-119.,158.,courtDepth);
          float margin=y-edge;
          float over=smoothstep(-.1,.86,-nFig.y);
          float amount=1.-smoothstep(-31.,44.,margin);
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
          // A single broken ribbon of light across each arc. The scalp stays
          // dark between the volumes, even in the brightest backlight.
          float tuft=step(-.25,clothThread.y);
          float peak=smoothstep(.11,.84,clothThread.y);
          float hairKey=clamp(.47+.53*dot(nFig,normalize(vec3(-.6,.93,.26))),0.,1.);
          float glint=dot(nFig,normalize(vec3(-.33,.821,.482)));
          float sheen=.61*smoothstep(.69,.936,glint)+.39*smoothstep(.905,.949,glint);
          vec3 base=mix(vec3(.0041,.0031,.0048),vec3(.018,.014,.019),hairKey);
          base+=vec3(.008,.007,.011)*peak*hairKey;
          base+=vec3(.021,.019,.023)*sheen;
          locks=base*mix(.86,.93,tuft)*0.72;
          locks+=vec3(.29,.161,.087)*rimWarm+vec3(.046,.057,.106)*rimCool;
          locks+=vec3(.008,.009,.014)*edgeLight*tuft;
          // Cool satin along the part, subdued at the roots and at
          // the temple. Confine sharper highlights to the top of the crop.
          float headTop=smoothstep(71.,264.,courtCheek.y);
          float band=exp(-.00023*pow(abs(courtCheek.y-216.-.16*courtCheek.x),2.));
          float glimmer=.43+.57*cos(31.416*clothThread.x+.65*cos(7.*clothThread.y));
          float grain=1.-smoothstep(.043,.131,pitch.x);
          locks*=vec3(.729,.821,1.)*(.84+.16*headTop)*0.74;
          locks+=vec3(.012,.013,.021)*headTop*(.39+.61*band)*sheen;
          locks+=vec3(.017,.017,.024)*band*tuft*glimmer*grain*hairKey*0.43;
          locks+=vec3(.048,.024,.011)*rimWarm;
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
          float pupil=1.-smoothstep(.524-h*.42,.636+h*.31,r);
          float rim=1.-smoothstep(.763,1.014,r);
          float caustic=1.-smoothstep(-.81,.24,p.y-.38*p.x);
          vec3 brown=vec3(.014,.006,.003)+vec3(.196,.073,.034)*1.23*(.324+.676*caustic)*(1.+rays);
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
          float film=1.-smoothstep(0.171-h,0.171+h,dist);
          float glass=1.-smoothstep(.048-h,.048+h,length(g-vec2(.178,.104)));
          float spark=.84*film+.63*glass+.063*exp(-26.*dot(g,g));
          spark*=1.-.17*grain*exp(-pow(abs((g.x-.031)*29.),2.));
          spark+=.41*(1.-smoothstep(.062-h,.062+h,length(p-vec2(.485,-.31))));
          iris+=vec3(.98,.879,.8)*spark*(1.61)*(1.-.31*crown);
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
          finalPaint=mix(iris,white*0.941,smoothstep(.938-h,1.013+h,r));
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
          metalTone*=1.53;
          metalTone+=vec3(.034,.023,.018)+vec3(.331,.296,.244)*((1.21)*glint+.491*sparkle);
          metalTone*=.873+.127*lipShade;
          enamelTone=mix(enamelTone,vec3(.512,.383,.316),.51);
          metalTone=mix(metalTone,vec3(.203,.184,.159),.41);
          vec3 bounced=mix(enamelTone,metalTone,metal)*cover*(.891+.109*side);
          vec3 cavity=vec3(.043,.008,.007);
          finalPaint=mix(cavity,bounced*vec3(1.28,1.31,1.46),.32+.68*bounce);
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
