import {followLight,keyShader,groundShadows} from "./follow-light.mjs?v=gloaming1";
import {groundWaves,waveFragment} from "./combat-refraction.mjs?v=stagecraft1";
import {towerCharge,towerMuzzleHeight} from "./river-keeps.mjs?v=ink67b320cbdbc4";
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
    "#include <project_vertex>","#include <project_vertex>\nfinishKind=figureFinish;clothThread=position.xy*vec2(47.,37.)+position.z*vec2(15.,-19.);\n#ifdef COURT_JUNIOR\ncourtView=mvPosition.xyz;\nvec3 scalp=vec3(courtCheek.x/226.,(courtCheek.y-23.)/303.,(courtDepth+44.)/288.);\n#ifdef USE_SKINNING\nscalp=mat3(skinMatrix)*scalp;\n#endif\ncourtScalp=normalMatrix*scalp;\nif(figureFinish>7.5)clothThread=abs(uv.x)>940.?vec2(uv.x,-999.):uv;\n#ifdef COURT_FLEX\nif(abs(figureFinish-2.)<.46){clothThread=vec2(0.,1.);if(abs(uv.y)>1.5 && abs(uv.y)<2.5){vec3 plane=uv.y>0.?courtPlanes[1]:courtPlanes[0];clothThread=vec2(dot(vec2(sin(uv.x),cos(uv.x)),plane.xy)*plane.z,abs(uv.y)-2.);}}\n#endif\n#ifdef USE_SKINNING\nif(abs(figureFinish-4.)<.49||abs(figureFinish-6.)<.49)clothThread=vec2(skinIndex.x,position.x);\n#endif\nif(abs(figureFinish-8.)<.49)clothThread.y+=irisDy;\n#endif\n#ifdef USE_MAP\nif(fieldGloss<0.){clothThread=uv*vec2(52.,36.);vMapUv=vec2(5./6.,.625);}\n#endif\nfigureSurface=vec4(normalMatrix*objectNormal,fieldGloss);figureEye=isOrthographic?vec3(0.,0.,1.):-mvPosition.xyz;");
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
        // Keep the same cel colours as the rest of the cast. Use broad
        // normals for the cheek planes; the bridge, ears and jaw still
        // receive the key, cast shadows, rim and travelling spell lights.
        if(abs(finishKind-11.)<.46 || abs(finishKind-12.)<.46){
          float ear=step(11.5,finishKind);
          vec2 c=vec2(abs(courtCheek.x),courtCheek.y);
          float front=smoothstep(69.,149.,courtDepth);
          vec3 skull=normalize(courtScalp+vec3(0.,0.,.00001));
          float quiet=front*(1.-ear);
          float nose=exp(-dot(vec2(c.x/31.,(c.y+99.)/32.),vec2(c.x/31.,(c.y+99.)/32.)))*front;
          // Two soft light lobes, with a small harder edge at the turn
          // of the cheek. Shape the jaw using the skin, not the face normal
          // chart: it turns away from the eyes into the neck at the back.
          vec3 normalInk=normalize(mix(nFig,skull,(.35+.075*quiet+.26*smoothstep(146.,278.,-c.y))*(1.-.62*nose)));
          float lipSoft=quiet*exp(-.000096*c.x*c.x-.00117*(c.y+204.)*(c.y+204.));
          normalInk=normalize(mix(normalInk,skull,lipSoft*.59));
          float sidePlane=smoothstep(111.,190.,c.x)*smoothstep(19.,95.,-c.y)*(1.-smoothstep(188.,270.,-c.y))*(1.-ear);
          normalInk=normalize(mix(normalInk,skull,sidePlane*.46));
          float turn=dot(normalInk,keyFig);
          float pen=smoothstep(-.17-aa,.09+aa,turn);
          float wash=smoothstep(-.74,1.,turn);
          float light=.28*pen+.72*wash;
          float under=clamp(-nFig.y*.72-.12,0.,1.);
          float cavities=clamp((.32-dye.g)*3.61,0.,1.);
          float edgeLit=pow(clamp(1.-dot(eyeFig,normalInk),0.,1.),2.45);
          vec3 warm=mix(vec3(.314,.087,.053),vec3(.793,.292,.137),light);
          vec3 shineDir=normalize(eyeFig+normalize(vec3(-.76,.46,.61)));
          float glintFace=pow(max(0.,dot(normalInk,shineDir)),24.);
          skinTone=warm*mix(1.,shadow,.62-.30*quiet);
          skinTone*=mix(vec3(1.),vec3(.571,.418,.426),cavities*(.88+.12*front));
          skinTone*=mix(vec3(1.),vec3(.79,.69,.74),under);
          skinTone+=vec3(.074,.027,.018)*chinBounce;
          skinTone+=vec3(.172,.086,.044)*(1.-.73*lipSoft)*glintFace*(.78+.74*nose);
          skinTone+=(studioEdge*.56*flank+vec3(1.34,.714,.39)*rimWarm)*(1.-.77*sidePlane);
          skinTone*=1.-vec3(.029,.054,.066)*sidePlane;
          skinTone+=vec3(.143,.059,.031)*edgeLit+vec3(.076,.084,.107)*rimCool;
          skinTone+=vec3(.16,.051,.018)*pen*(1.-pen);
          skinTone=mix(skinTone,skinTone*vec3(1.,.69,.66)+vec3(.086,.016,.006),ear*.82);
          vec2 blush=vec2((c.x-124.)/46.,(c.y+63.-12.*courtSmile)/29.);
          vec2 tip=vec2((c.x-6.)/19.,(c.y+108.)/8.);
          float rose=exp(-dot(blush,blush))*quiet*.80;
          skinTone*=1.-vec3(.0,.362,.319)*rose;
          skinTone+=vec3(.143,.012,.012)*rose;
          vec2 orbital=vec2((c.x-95.)/65.,(c.y-18.)/31.);
          skinTone*=1.-vec3(.156,.271,.297)*exp(-dot(orbital,orbital))*quiet;
          float browFalloff=1.-smoothstep(0.,1.,abs(c.x-96.)/56.);
          float lidArc=24.+11.*sin(3.14159*clamp((c.x-38.)/119.,.0,1.))-courtSmile*5.;
          float lidShade=exp(-abs(c.y-lidArc)*.392)*browFalloff*quiet;
          skinTone*=1.-vec3(.221,.367,.322)*lidShade;
          float laughArc=-30.+.00365*(c.x-91.)*(c.x-91.)+courtSmile*11.;
          float shelf=exp(-abs(c.y-laughArc)/3.)*browFalloff*quiet;
          skinTone+=vec3(.084,.039,.021)*shelf;
          vec2 crease=vec2((c.x-98.)/15.,(c.y+149.)/16.);
          skinTone*=1.-vec3(.14,.29,.26)*exp(-dot(crease,crease))*courtSmile*quiet;
          skinTone*=1.-vec3(.17,.24,.28)*exp(-dot(tip,tip))*quiet;
          vec2 glint=vec2((courtCheek.x+6.)/10.,(c.y+95.)/5.1);
          skinTone+=vec3(.471,.276,.154)*exp(-dot(glint,glint))*quiet;
          vec2 glimmer=vec2((c.x-123.)/29.,(c.y+47.-10.*courtSmile)/13.);
          skinTone+=vec3(.095,.042,.021)*pen*quiet*exp(-dot(glimmer,glimmer));
          vec2 nostril=vec2((c.x-25.)/12.,(c.y+106.+.16*(c.x-26.))/4.);
          skinTone*=1.-vec3(.44,.56,.61)*exp(-dot(nostril,nostril))*quiet;
          float lipTint=exp(-.000118*c.x*c.x-.0012*(c.y+172.)*(c.y+172.))*quiet;
          skinTone*=1.-vec3(.05,.331,.303)*lipTint;
          skinTone+=vec3(.061,.012,.013)*lipTint;
          skinTone+=vec3(.041,.018,.011)*quiet*smoothstep(189.,282.,-c.y);

          vec2 noseTurn=vec2((c.x-22.)/24.,(c.y+115.)/10.);
          skinTone*=1.-vec3(.12,.24,.23)*exp(-dot(noseTurn,noseTurn))*quiet;
          vec2 dimple=vec2((c.x-92.)/12.,(c.y+163.-.32*(c.x-98.))/9.);
          skinTone*=1.-vec3(.099,.144,.135)*exp(-dot(dimple,dimple))*courtSmile*quiet;
          float sunDown=exp(-.00027*(c.y-99.)*(c.y-99.));
          skinTone*=1.-vec3(.046,.123,.14)*sunDown*quiet;
          skinTone*=mix(vec3(1.),vec3(.89,.58,.53),ear*clamp(.81-nFig.z*.89,0.,1.));
          if(abs(clothThread.x)<118. && clothThread.y< -112. && front>.1){
            // Lip-chart coordinates follow the moving vertices. Delineate
            // the opening on both lips and keep a single line at rest.
            float t=(clothThread.x-.85)/98.13,q=abs(t),arch=max(0.,1.-q*q);
            float bow=3.44*exp(-20.48*(q-.234)*(q-.234))-2.56*exp(-61.*q*q);
            float tuck=3.697*smoothstep(.65,1.04,q)+.72*(.631*exp(-20.66*(q-.71)*(q-.71))-1.33*arch);
            float a=clothThread.y-(-180.16+11.64*q*q-1.64*t+tuck);
            float top=a-pow(arch,.553)*(18.618+.12*bow+.44*q);
            float bottom=-a-pow(arch,.513)*(25.455+.915*sin(t*3.141593)+1.27*q);
            float lip=max(top,bottom);
            float width=mix(1.85,3.21,smoothstep(.62,.99,q));
            float pixel=clamp(.55*max(pitch.y,.9),.46,2.6);
            float outer=(1.-smoothstep(width-pixel,width+pixel,lip))*(1.-smoothstep(.977,1.041,q));
            float inner=(1.-smoothstep(-2.2,.38,lip))*smoothstep(.07,.46,courtSmile);
            vec3 seam=vec3(.065,.014,.016),inside=vec3(.147,.026,.036);
            // A continuous ivory fill joins the individually modelled
            // incisors. Leave a slim dark crescent only at the two ends.
            float band=smoothstep(-3.,-.6,a+7.4*arch+1.)*(1.-smoothstep(.80,.94,q));
            vec3 ivory=vec3(.64,.418,.31)*(1.-.54*smoothstep(.56,.91,q))*(1.-.39*smoothstep(.31,.91,a/18.));
            vec3 fill=mix(inside,ivory,band*smoothstep(.15,.56,courtSmile));
            skinTone=mix(skinTone,mix(seam,fill,inner),outer*front);
            float chin=exp(-.028*(lip-10.)*(lip-10.)-5.*t*t)*step(top,bottom);
            skinTone+=vec3(.104,.031,.022)*chin;
            skinTone*=1.-vec3(.045,.075,.065)*exp(-.013*(lip-17.)*(lip-17.)-5.*t*t)*step(top,bottom);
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
          finalPaint*=1.+weave*(.052*stitch-.19*meshwork);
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
          // One clear highlight along each group of locks and a cool
          // turn of colour on the shadow side, like the other cel hair.
          float strand=step(-.7,clothThread.y);
          float t=max(0.,clothThread.y);
          float loft=smoothstep(.01,.69,t);
          float light=.53*penumbra+.47*lightSide;
          float broad=smoothstep(.33,.68,dot(nFig,halfV));
          float band=smoothstep(.60-aa,.67+aa,dot(nFig,halfV));
          vec3 blue=vec3(.006,.006,.012),sun=vec3(.022,.024,.039);
          locks=mix(blue,sun,light)*mix(.77,1.,strand);
          locks*=mix(1.,clamp(.88+13.*dye.r,.91,1.23),strand)*mix(.81,1.,shadow);
          locks+=vec3(.028,.021,.019)*(.48*broad+.52*band)*(.33+.67*strand);
          // A narrow reflected sky ribbon crosses the rounded locks near their crown.
          float y=(courtCheek.y-238.+.00172*courtCheek.x*courtCheek.x)*.027;
          float sky=smoothstep(.43,.9,dot(nFig,normalize(vec3(.50,.79,.37))));
          float longitudinal=cos(6.283185*clothThread.x);
          float streaks=.5+.29*cos(36.*longitudinal+4.*t)+.21*cos(68.*longitudinal-7.*t);
          float quality=1.-smoothstep(.006,.063,abs(pitch.x));
          float height=exp(-1.09*(y+.38*longitudinal)*(y+.38*longitudinal));
          locks+=vec3(.049,.071,.128)*height*sky*strand;
          locks+=vec3(.012,.015,.028)*streaks*quality*strand*height;
          locks*=1.-.16*streaks*quality*strand;
          // Two broad studio sources are reflected by the convex locks.
          // Their shapes move over the fringe and temples as the head rotates.
          vec3 bounce=reflect(-eyeFig,nFig);
          float shine=max(0.,dot(bounce,normalize(vec3(-.76,.54,.36))));
          float cool=max(0.,dot(bounce,normalize(vec3(.74,.32,.28))));
          float top=smoothstep(-.1,.5,nFig.y);
          float sheen=(.44+top*.56)*strand*(.58+.42*shadow);
          locks+=sheen*(vec3(.058,.041,.031)*pow(shine,7.)+vec3(.046,.062,.113)*pow(cool,10.));
          locks+=vec3(.011,.013,.019)*ridge*strand;
          locks+=vec3(.493,.224,.088)*rimWarm+studioEdge*(.31+.26*loft)*flank;
          float high=smoothstep(.22,.67,nFig.y)*smoothstep(.1,.88,nFig.z);
          locks+=vec3(.006,.009,.022)*high*strand;
          float hairBand=exp(-3.72*pow(abs(y+.36+.286*longitudinal),2.));
          locks=mix(locks*vec3(.486,.481,.523),locks,smoothstep(.39,.91,incidence)*.33);
          locks+=hairBand*vec3(.053,.061,.105)*(.63+.37*streaks)*smoothstep(.16,.9,nFig.z)*strand;
          locks+=vec3(.058,.026,.017)*pow(shine,15.)*sheen;
          locks*=1.-.36*smoothstep(.77,1.,t);
          finalPaint=locks;
        }
        if(abs(finishKind-8.)<.49){
          // The same signed gaze for both eyes. Let the animated upper
          // lid mask the catchlight instead of carrying it with the lid.
          vec2 p=clothThread-courtGaze;
          float r=length(p),f=clamp(.435*length(pitch),.013,.177);
          float v=clamp(dye.g,.0,1.);
          float cap=smoothstep(.445,.966,v);
          float endTint=smoothstep(1.13,2.16,r);
          vec3 white=mix(vec3(.973,.846,.756),vec3(.39,.255,.253),.67*cap+.24*endTint);
          float centre=1.-smoothstep(.54-f,.587+f,r);
          float edgeRing=1.-smoothstep(.811-f,.873+f,r);
          float amber=smoothstep(-.21,.72,-p.y);
          float a=atan(p.y,p.x+.0001);
          float rays=.075*cos(34.*a+sin(a*7.)+4.*r)*(1.-smoothstep(.04,.12,f));
          float arc=smoothstep(.38,.74,-p.y)*(1.-smoothstep(.788,.91,r));
          vec3 grain=mix(vec3(.060,.022,.026),vec3(.629,.238,.052),amber*(.944+rays));
          vec3 iris=mix(vec3(.022,.009,.017),grain,edgeRing);
          iris+=vec3(.274,.117,.047)*arc;
          iris=mix(iris,vec3(.010,.005,.013),centre);
          iris*=1.-.41*cap;
          vec2 light=p-vec2(-.257,.234);
          float reflection=exp(-10.*(light.x*light.x*.85+light.y*light.y));
          iris+=vec3(.104,.086,.096)*reflection;
          float highlight=1.-smoothstep(.144-f*.53,.169+f*.53,length(light));
          float fleck=1.-smoothstep(.035-f*.39,.072+f*.39,length(p-vec2(.316,-.408)));
          iris=mix(iris,vec3(3.25,3.2,3.07),highlight+.64*fleck);
          finalPaint=mix(white,iris,1.-smoothstep(.985-f,1.014+f,r));
          finalPaint*=1.-.31*smoothstep(.85,.99,v);
        }

        // Restrict flat ink to the head bone. Preserve the numbers on
        // the jersey, racket strings and shuttle trim on all other bones.
        if(abs(clothThread.x-2.)<.47 && (linework>.5 || metal>.5)){
          if(linework>.5 && figureSurface.w<.103){
            finalPaint=mix(vec3(.014,.006,.009),vec3(.047,.023,.018),step(.073,figureSurface.w));
          }else{
            float end=smoothstep(47.,89.,abs(courtCheek.x));
            vec3 ivory=vec3(.981,.771,.629)*(1.-.37*end);
            float groove=1.-smoothstep(.177,.322,dye.g);
            ivory*=1.-.178*groove;
            vec3 silver=vec3(.089,.116,.143)+vec3(.029,.077,.086)*smoothstep(.289,.672,dye.g);
            silver+=vec3(.43,.48,.51)*smoothstep(.88,.999,reflected);
            finalPaint=mix(ivory,silver,metal);
          }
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
        if(abs(finishKind-11.)<.46)contour*=.77;
        if(abs(finishKind-9.)<.46)contour*=.88;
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
