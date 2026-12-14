import {groundShadows} from "./follow-light.mjs?v=gloaming1";
import {extent,routes,streams,jungles,homes,keeps,rushes,garden,banks,stoneLandmarks,huntingGrounds,floorHeight,riverbedHeight,waterDistance,along,measure} from "./estuary-map.mjs?v=riverlight2";
import {addReeds} from "./river-reeds.mjs?v=astrolabe1";
import {fieldVisibility} from "./field-visibility.mjs?v=canyon-eaves-batch1";
import {terrainPaint} from "./field-mask.mjs?v=river-marching6";
import {paintedSun} from "./painted-sun.mjs?v=celadon7";
import {waveFragment} from "./combat-refraction.mjs?v=stagecraft1";
import {spellVertex,battleLight} from "./surface-impact.mjs?v=ink67b320cbdbc4";
// A periodic light field for sun refracted onto the bed. Its ridges converge
// between bent wave fronts, with a narrow focus and a softer shoulder.
export function riverCausticField(){
  const size=128,cells=6,tau=Math.PI*2,bytes=new Uint8Array(size*size);
  let seed=24893;
  function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
  const sites=Array.from({length:cells*cells},()=>[.15+.70*random(),.15+.70*random()]);
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const u=(x+.5)/size,v=(y+.5)/size;
    const px=cells*u+.25*Math.sin(tau*(u+v))+.13*Math.sin(tau*(2*v-u));
    const py=cells*v+.26*Math.sin(tau*(u-v)+.7)+.11*Math.sin(tau*(u+2*v));
    const ix=Math.floor(px),iy=Math.floor(py);
    let first=Infinity,second=Infinity,ax=0,ay=0,bx=0,by=0;
    for(let j=iy-1;j<=iy+1;j++)for(let k=ix-1;k<=ix+1;k++){
      const site=sites[((j+cells)%cells)*cells+(k+cells)%cells];
      const dx=k+site[0]-px,dy=j+site[1]-py,d=dx*dx+dy*dy;
      if(d<first){second=first;bx=ax;by=ay;first=d;ax=dx;ay=dy;}
      else if(d<second){second=d;bx=dx;by=dy;}
    }
    const edge=(second-first)/(2*Math.max(.01,Math.hypot(bx-ax,by-ay)));
    const strength=.66+.34*Math.sin(tau*(u+2*v)+.65*Math.sin(tau*v));
    const focus=Math.exp(-((edge/.041)**2)),shoulder=Math.exp(-((edge/.107)**2));
    bytes[y*size+x]=Math.round(255*strength*(.81*focus+.19*shoulder));
  }
  return bytes;
}
function riverCaustics(T){
  const tile=new T.DataTexture(riverCausticField(),128,128,T.RedFormat);
  tile.wrapS=tile.wrapT=T.RepeatWrapping;
  tile.minFilter=T.LinearMipmapLinearFilter;tile.magFilter=T.LinearFilter;
  tile.generateMipmaps=true;tile.needsUpdate=true;return tile;
}
// One 256 KiB periodic material. Red = broad drifts, green = broken leaf
// shadows, blue = raised tips / grit, alpha = a sparse flower and stone mask.
function meadowTile(T){
  const n=256,data=new Uint8Array(n*n*4);
  let seed=163;
  const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const grid=Float32Array.from({length:16384},rng);
  function noise(x,y,k){
    x*=k;y*=k;
    const i=x|0,j=y|0,b=i+1&k-1,c=(j+1&k-1)*k;
    let s=x-i,t=y-j;s*=s*(3-2*s);t*=t*(3-2*t);
    return (grid[i+j*k]*(1-s)+grid[b+j*k]*s)*(1-t)+(grid[i+c]*(1-s)+grid[b+c]*s)*t;
  }
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const x=i/n,y=j/n,p=(j*n+i)*4;
    data[p]=255*(.51*noise(x,y,4)+.29*noise(x,y,8)+.14*noise(x,y,16)+.06*noise(x,y,32));
    data[p+1]=255*(.47*noise(x,y,8)+.30*noise(x,y,16)+.15*noise(x,y,32)+.08*noise(x,y,64));
    data[p+2]=94+noise(x,y,64)*42+rng()*23;
  }
  for(let i=0;i<1880;i++){
    const x=rng()*n,y=rng()*n,h=2+rng()*4,lean=rng()*1.2-1;
    const petal=i<62;
    for(let t=0;t<h;t++){
      const j=(y-t)&255,a=(x+t*lean)&255,p=(a+j*n)*4;
      data[(((a+1)&255)+((j+1)&255)*n)*4+2]=49;
      data[p+2]=85+166*t/h;
      if(petal&&t>h*.46){data[p+3]=194;data[(((a+1)&255)+j*n)*4+3]=110;}
    }
  }
  const t=new T.DataTexture(data,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;
  t.generateMipmaps=true;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.needsUpdate=true;
  return t;
}

// Fine drifting pollen is lit by the same cast as the body and floor.
// Seed coordinates wrap in world space, so camera tracking never drags the dust.
function litPollen(T,scene,uniforms){
  const g=new T.BufferGeometry(),xyz=new Float32Array(3*114);
  for(let i=0;i<xyz.length;i++)xyz[i]=((i+3)*.61803399+Math.sin(i*14.56)*.24+1)%1;
  g.setAttribute("position",new T.BufferAttribute(xyz,3));
  const mat=new T.RawShaderMaterial({uniforms,glslVersion:T.GLSL3,transparent:true,blending:T.AdditiveBlending,
    depthTest:true,depthWrite:false,toneMapped:false,
    vertexShader:`precision highp float;
      ${spellVertex}
      uniform mat4 modelViewMatrix,projectionMatrix;uniform highp float time;
      in vec3 position;out vec3 gleam;
      void main(){
        float cycle=time*.28+position.z*57.;
        vec2 d=mod(position.xy*14.+vec2(sin(cycle)*.32+.13*time,.4*cos(cycle*.62))-heroLantern.xz+7.,14.)-7.;
        float h=.23+2.35*fract(position.z+time*.058);
        vec3 p=heroLantern.xyz+vec3(d.x,h,d.y);
        vec3 bounce=spellAt(p,vec3(0.,1.,0.));
        float gain=smoothstep(.18,.64,h)*(1.-smoothstep(1.72,2.58,h))*(1.-smoothstep(3.,6.7,length(d)));
        gleam=heroLantern.w*gain*(.62+.38*sin(cycle*4.))*(vec3(.61,.44,.20)+1.16*bounce);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
        gl_PointSize=clamp(3.+5.*position.z+3.*length(bounce),3.,11.);
      }`,
    fragmentShader:`precision mediump float;
      in vec3 gleam;out vec4 col;void main(){
        vec2 uv=gl_PointCoord*2.-1.;float f=dot(uv,uv);
        col=vec4(gleam*(.83*exp(-23.*f)+.22*exp(-3.6*f)),.83);
      }`});
  const mesh=new T.Points(g,mat);mesh.frustumCulled=false;mesh.renderOrder=2;mesh.visible=false;
  scene.add(mesh);return mesh;
}

// A single depth-tested fan. Rays narrow upwards and meet the same
// world-space ellipse as the warm pool, so pan and zoom do not move the light.
function sunShaft(T,scene,uniforms){
  const g=new T.BufferGeometry();
  g.setAttribute("position",new T.Float32BufferAttribute([-1,0,0,1,0,0,1,1,0,-1,1,0],3));
  g.setIndex([0,1,2,0,2,3]);
  const mat=new T.RawShaderMaterial({glslVersion:T.GLSL3,uniforms,transparent:true,
    blending:T.AdditiveBlending,side:T.DoubleSide,depthWrite:false,depthTest:true,toneMapped:false,
    vertexShader:`precision highp float;
      uniform highp vec4 heroLantern;uniform mat4 modelViewMatrix,projectionMatrix;
      in vec3 position;out vec2 st;
      void main(){
        st=position.xy;float v=position.y;
        vec3 p=heroLantern.xyz+vec3(-2.84*v, .035+5.7*v,-1.61*v);
        p.x+=position.x*(2.38-.66*v);
        p.z+=.25*position.x;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`precision highp float;
      uniform highp vec4 heroLantern;uniform highp float time;uniform highp float motion;
      uniform vec3 spellTintA;uniform vec4 spellPointA;
      in vec2 st;out vec4 colour;
      void main(){
        float x=st.x+.037*sin(.68*time)*motion;
        float rays=.44*exp(-4.*x*x)+.45*exp(-47.*(x+.28)*(x+.28))
          +.52*exp(-920.*(x+.51)*(x+.51))+.38*exp(-147.*(x-.29)*(x-.29));
        float fade=smoothstep(.0,.2,st.y)*(1.-smoothstep(.35,1.,st.y))*(1.-smoothstep(.76,.99,abs(st.x)));
        float castEnergy=step(.0001,spellPointA.w)*(1.-smoothstep(1.,3.,length(spellPointA.xz-heroLantern.xz)));
        vec3 hue=vec3(.99,.80,.46)+.47*castEnergy*min(spellTintA,vec3(1.));
        colour=vec4(hue,fade*rays*.181*heroLantern.w);
      }`});
  mat.forceSinglePass=true;
  const mesh=new T.Mesh(g,mat);mesh.visible=false;mesh.frustumCulled=false;mesh.renderOrder=2;
  scene.add(mesh);return mesh;
}

export function estuaryFloor(T,scene,lighting=battleLight(T,floorHeight)){
  let filterLevel=1;
  const p=[],uv=[],kind=[],flat=[],ix=[],flow=[],n=73;
  const middleOfRiver=measure(streams,0,0).at;
  function streamCoords(x,z,wet){
    if(wet>5.5){flow.push(0,0);return;}
    const at=measure(streams,x,z).at,axis=along(streams,at),bank=along(streams,at,1);
    flow.push(at-middleOfRiver,(x-axis.x)*(bank.x-axis.x)+(z-axis.z)*(bank.z-axis.z));
  }
  const terrain=terrainPaint(),classes=terrain[3],road=terrain[1];
  const fallbacks=[[.42,.54,.31],[.73,.69,.56],[.28,.58,.56]];
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const u=i/(n-1),v=j/(n-1),x=(2*u-1)*extent,z=(2*v-1)*extent,wet=waterDistance(x,z);
    const cell=j*n+i,bridge=classes[cell]&4;
    const y=riverbedHeight(x,z);
    p.push(x,y,z);uv.push(u,1-v);kind.push(wet);
    // End the paving at the bank, including under the separately modelled bridge.
    streamCoords(x,z,wet);
    road[cell]=Math.round(road[cell]*Math.min(1,Math.max(0,(wet-2.66)/.72)));
    flat.push(...fallbacks[bridge&&wet<2.65?2:classes[cell]&3]);
    if(i<n-1&&j<n-1){const a=j*n+i;ix.push(a,a+n,a+1,a+1,a+n,a+n+1);}
  }
  // Continue the banks beyond the playable square so the base camera looks onto land.
  const border=[];
  for(let i=0;i<n;i++)border.push(i);
  for(let j=1;j<n;j++)border.push(j*n+n-1);
  for(let i=n-2;i>=0;i--)border.push((n-1)*n+i);
  for(let j=n-2;j>0;j--)border.push(j*n);
  let inside=border;
  for(const reach of [2.2,7.0,16,32]){
    const outside=[];
    for(const edge of border){
      const x=p[edge*3],z=p[edge*3+2],wx=x*(1+reach/extent),wz=z*(1+reach/extent);
      const inward=Math.min(reach*.35,4.1),sx=x*(1-inward/extent),sz=z*(1-inward/extent);
      const wet=waterDistance(sx,sz),land=Math.min(1,Math.max(0,(wet-2)/4));
      const hill=reach*(.036+.027*Math.sin(x*.28+z*.16))+.18*Math.sin(wx*.40-wz*.36);
      outside.push(p.length/3);p.push(wx,p[edge*3+1]+land*hill,wz);
      uv.push((sx/extent+1)/2,(1-sz/extent)/2);kind.push(wet);
      streamCoords(sx,sz,wet);
      flat.push(...fallbacks[land>.3?0:2]);
    }
    for(let i=0;i<inside.length;i++){
      const j=(i+1)%inside.length;
      ix.push(inside[i],inside[j],outside[i],outside[i],inside[j],outside[j]);
    }
    inside=outside;
  }
  const g=new T.BufferGeometry();g.setIndex(ix);g.setAttribute("position",new T.Float32BufferAttribute(p,3));g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
  // Culling reorders the draw indices. Keep only the original outer-bank faces for ground marks.
  const bankFaces=g.index.array.slice((n-1)*(n-1)*6);
  g.setAttribute("river",new T.Float32BufferAttribute(kind,1));g.setAttribute("fallback",new T.Float32BufferAttribute(flat,3));
  g.setAttribute("flowCoord",new T.Float32BufferAttribute(flow,2));
  const paving=new Uint8Array(p.length/3);
  paving.set(road);
  g.setAttribute("paving",new T.Uint8BufferAttribute(paving,1,true));
  const exposure=new T.Uint8BufferAttribute(new Uint8Array(p.length/3).fill(255),1,true).setUsage(T.DynamicDrawUsage);
  g.setAttribute("exposure",exposure);let lastField=null,fieldRevision=-1;
  const blank=new T.DataTexture(new Uint8Array([205,206,169,255]),1,1);blank.needsUpdate=true;
  let caustics=null;
  const mossTile=meadowTile(T);
  const uniforms={meadowGrain:{value:mossTile},field:{value:blank},ready:{value:0},flags:{value:blank},flagsReady:{value:0},
    court:{value:blank},courtReady:{value:0},caustics:{value:null},
    time:{value:0},motion:{value:0},...lighting.uniforms};
  const pollen=litPollen(T,scene,uniforms),shaft=sunShaft(T,scene,uniforms);
  const mat=new T.RawShaderMaterial({uniforms,glslVersion:T.GLSL3,toneMapped:false,
    vertexShader:`precision highp float;
    in vec3 position,fallback;in vec2 uv;in float river;
    in float paving;out mediump float laneCover;
    in vec2 flowCoord;
    in float exposure;out lowp float sight;
    uniform mat4 modelViewMatrix,projectionMatrix;uniform highp float time,motion;
    out highp vec2 coord,groundXZ;out lowp vec3 base;out lowp vec3 reflection;
    out highp vec3 flowInk;out highp float receiverY;out mediump vec3 shoreInk;
    void main(){
      coord=uv;base=fallback;reflection=vec3(0.);sight=exposure;laneCover=paving;
      groundXZ=position.xz;
      flowInk=vec3(0.,0.,river);shoreInk=vec3(0.);
      shoreInk.z=.50+.26*sin(position.x*.69+position.z*.42)+.22*sin(position.z*1.03-position.x*.27);
      receiverY=position.y;
      if(river<4.6){
        float travel=time*motion;
        float along=flowCoord.x,across=flowCoord.y;
        vec2 crest=sin(vec2(along*.88+across*.42-travel*.62,along*2.03+across*.85-travel*.63));
        float leafShade=.5+.5*sin(along*.46+across*.24);
        float depth=1.-smoothstep(.95,3.02,river);
        reflection=mix(vec3(-.021,.014,.013),vec3(-.043,-.004,.018),leafShade)*depth;
        // Refraction distorts only the submerged receiver. Dry land, the bridge
        // surface and the gameplay projection keep their world coordinates.
        float immersed=1.-smoothstep(1.42,2.54,river);
        coord+=motion*immersed*(.00066*crest+.00023*crest.yx);
        shoreInk.y=.54*crest.x+.30*crest.y+.16*sin(along*3.4+travel*.41);
        flowInk.xy=vec2(along*.152+across*.032,across*.194-along*.029)
          +crest*.023+vec2(travel/128.,-travel/256.);
        shoreInk.x=.48+.52*smoothstep(2.,5.8,abs(along));
      }
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
    fragmentShader:`precision mediump float;
    ${spellVertex}
    ${waveFragment}
    ${groundShadows}
    uniform sampler2D meadowGrain;
    uniform sampler2D field;uniform float ready;
    uniform sampler2D flags,court;uniform float flagsReady,courtReady;
    uniform highp float time;uniform highp float motion;
    uniform sampler2D caustics;
    in highp vec2 coord,groundXZ;in lowp vec3 base,reflection;in lowp float sight;out vec4 paint;
    in mediump float laneCover;
    in highp vec3 flowInk;in highp float receiverY;in mediump vec3 shoreInk;
    void main(){
      // Projected stone shadow shares the ordinary ground fetch. Alpha is
      // transmittance for the red channel; unshadowed terrain is exactly opaque.
      vec4 bed=ready>.5?texture(field,coord):vec4(base,1.);
      highp vec2 terrain=groundXZ*.207;
      vec4 grain=texture(meadowGrain,terrain);
      vec4 drift=texture(meadowGrain,mat2(.32,-.19,.19,.32)*terrain+vec2(.21,.63));
      // Continue the slope past the actual playable border in world space.
      float outside=smoothstep(35.28,36.82,max(abs(groundXZ.x),abs(groundXZ.y)));
      float ridge=drift.r*.74+grain.r*.26;
      float crag=smoothstep(.48,.72,ridge);
      vec3 moor=mix(vec3(.146,.243,.238),vec3(.52,.585,.36),smoothstep(.17,.76,ridge));
      moor=mix(moor,vec3(.36,.405,.403)+.18*grain.g,.67*crag);
      moor+=.10*(grain.b-.5)+.086*(grain.g-.5);
      bed=mix(bed,vec4(moor,1.),outside*smoothstep(2.55,3.95,flowInk.z));
      vec3 colour=bed.rgb;vec2 paverSlope=vec2(0.);float polish=0.;
      // Nine repeats across 72 world units. Derivatives outside the branch keep
      // the same mip level across road edges, also when the whole map is visible.
      highp vec2 slabUV=vec2(coord.x,1.-coord.y)*9.;
      highp vec2 dx=dFdx(slabUV),dz=dFdy(slabUV);
      float vergeAA=clamp(fwidth(laneCover)*.75,.014,.16);
      float edgeAA=clamp(fwidth(flowInk.z),.025,.16);
      if((laneCover>.04 || flowInk.z<3.15) && flagsReady>.5){
        vec4 slab=textureGrad(flags,slabUV,dx,dz);
        float verge=1.-smoothstep(.49,.94,laneCover);
        float damp=1.-smoothstep(3.05,6.7,flowInk.z);
        float moss=verge*(.26+.48*damp)*clamp((.824-slab.r)*3.78,0.,1.);
        vec3 stone=slab.rgb*(.76+.38*colour);
        stone=mix(stone,stone*vec3(.79,.96,.74),moss);
        float key=clamp((slab.a*255.-192.)/63.,0.,1.);
        float cut=mix(.22,.67,key);
        float cover=smoothstep(cut-vergeAA,cut+vergeAA,laneCover);
        // Height of the neighbouring stone samples gives the joint a lip
        // facing the sun on one side and a contact shadow on the other.
        if(cover>.02){
          vec2 texel=1./vec2(textureSize(flags,0));
          vec4 east=textureGrad(flags,slabUV+vec2(texel.x*2.,0.),dx,dz);
          vec4 north=textureGrad(flags,slabUV+vec2(0.,texel.y*2.),dx,dz);
          vec3 luma=vec3(.26,.56,.18);
          paverSlope=clamp(vec2(dot(east.rgb-slab.rgb,luma),dot(north.rgb-slab.rgb,luma))*3.8,vec2(-.56),vec2(.56))*cover;
          float bevel=dot(paverSlope,vec2(-.81,.55));
          stone*=1.+.26*bevel;
          polish=smoothstep(.46,.83,dot(stone,luma))*(.3+.7*damp)*cover;
        }
        colour=mix(colour,stone,cover);
        // Shore and bed share the same stone coordinates as the road. The
        // pigment of the submerged stone recedes as the water column deepens.
        float shallows=smoothstep(.32,2.61,flowInk.z);
        float depth=1.-shallows;
        vec3 water=mix(bed.rgb*.93+vec3(.009,.032,.041),vec3(.21,.55,.60),.13*depth);
        float stoneLuma=dot(slab.rgb,vec3(.27,.56,.17));
        float ford=1.-smoothstep(2.25,4.8,length(groundXZ));
        float broken=smoothstep(.22,.79,shoreInk.z+.15*shoreInk.y);
        float bottomDetail=mix(.015,.55,shallows*shallows)*mix(.30,1.,max(ford,broken));
        water+=(stoneLuma-.72)*bottomDetail*vec3(.80,.90,.83);
        water=mix(water,slab.rgb*vec3(.61,.80,.72),.17*shallows*shallows*max(ford,broken));
        water+=smoothstep(.08,.86,shoreInk.y)*vec3(.013,.028,.025)*(.60+.40*shallows);
        float line=flowInk.z-2.62-.12*shoreInk.y-.12*(shoreInk.z-.5);
        float bank=smoothstep(-.12,.33,line);
        vec3 wetBank=colour*vec3(.78,.85,.70);
        colour=mix(water,mix(wetBank,colour,smoothstep(.13,.50,line)),bank);
        float lip=(1.-smoothstep(.018,.047+edgeAA,abs(line)))*smoothstep(-.24,.63,shoreInk.y+.62*shoreInk.z);
        colour+=lip*vec3(.138,.158,.119);
      }
      // Small, oriented cuts in turf have an unlit root and a sunward edge.
      // Fade subpixel blades out on the scouting map instead of letting them shimmer.
      highp vec2 turf=vec2(coord.x+.29*coord.y,coord.y-.17*coord.x)*214.;
      highp vec2 cell=floor(turf),local=fract(turf)-.5;
      highp float seed=fract(sin(dot(mod(cell,128.),vec2(11.91,31.77)))*18673.67);
      float grass=(1.-smoothstep(.10,.67,laneCover))*smoothstep(2.5,3.7,flowInk.z)
        *smoothstep(.008,.075,colour.g-colour.b)*(1.-smoothstep(.30,.60,max(fwidth(turf.x),fwidth(turf.y))));
      float blade=abs(local.x+.43*local.y-(seed-.5)*.54);
      float tuft=(1.-smoothstep(.025,.12,blade))*(1.-smoothstep(.16,.43,abs(local.y)))*smoothstep(.32,.65,seed);
      float meadow=(1.-smoothstep(.08,.70,laneCover))*smoothstep(2.9,4.1,flowInk.z)
        *smoothstep(.01,.10,colour.g-colour.b);
      colour+=meadow*mix(vec3(-.008,-.008,.006),vec3(.013,.009,-.002),shoreInk.z);
      colour+=grass*tuft*mix(vec3(-.063,-.052,-.031),vec3(.058,.087,.042),smoothstep(-.14,.09,local.y));
      float sprig=grain.b-.495;
      float blush=smoothstep(.5,.8,grain.r*.52+drift.g*.48);
      vec3 ecotone=mix(vec3(-.071,-.009,.048),vec3(.083,.029,-.009),blush);
      colour+=meadow*(.62*ecotone+sprig*vec3(.25,.278,.13)+(drift.r-.47)*vec3(.21,.205,.176));
      colour=mix(colour,vec3(1.,.856,.56),grain.a*meadow*(.51+.33*blush));
      // Both courts are cut into the terrain itself. Marks and unit feet
      // therefore keep their original depth and use the same shadow receiver.
      highp vec2 home=groundXZ.x<0.?vec2(-28.,26.):vec2(28.,-26.);
      highp vec2 offset=groundXZ-home;
      highp vec2 courtDx=dFdx(groundXZ)/14.,courtDy=dFdy(groundXZ)/14.;
      if(dot(offset,offset)<40.96 && courtReady>.5){
        vec4 course=textureGrad(court,offset/14.+.5,courtDx,courtDy);
        float jade=clamp((course.a*255.-192.)/63.,0.,1.);
        vec3 stone=course.rgb;
        if(home.x>0.)stone=mix(stone,stone.brg*vec3(1.22,1.02,.89),jade);
        colour=mix(colour,stone*(.91+.15*bed.rgb),1.-smoothstep(6.12,6.40,length(offset)));
      }
      // Low-frequency skylight stays anchored in map space. The baked canopy already
      // knows where the trees stand; parallax and the moving light only modulate its penumbra.
      float shelterEdge=smoothstep(.09,.86,1.-bed.a);
      highp vec2 sunPlane=groundXZ*vec2(.39,.29);
      float canopy=.5+.26*sin(sunPlane.x+sunPlane.y*1.83+.12*motion*sin(time*.37))
                        +.24*sin(sunPlane.x*2.27-sunPlane.y+.14*motion*cos(time*.29));
      vec3 daylight=colour*mix(vec3(1.055,1.015,.962),vec3(.79,.84,.96),shelterEdge*(.58+.42*canopy))+reflection;
      highp vec2 breeze=vec2(.025*sin(.56*time),.018*cos(.47*time))*motion;
      vec4 leaf=texture(meadowGrain,terrain*.54+breeze);
      float dapple=smoothstep(.36,.59,.43*drift.r+.38*leaf.g+.19*grain.g);
      float pools=(.24+.66*meadow+.17*shelterEdge)*smoothstep(2.5,4.1,flowInk.z);
      daylight*=mix(vec3(1.),mix(vec3(.705,.792,.905),vec3(1.126,1.071,1.01),dapple),pools);
      daylight+=vec3(.047,.032,.016)*dapple*meadow*smoothstep(.59,.75,leaf.g);
      float waterMask=1.-smoothstep(1.58,2.72,flowInk.z);
      float ripA=sin(groundXZ.x*3.23+groundXZ.y*1.18+time*.92*motion);
      float ripB=sin(groundXZ.y*4.12-groundXZ.x*.88-time*1.17*motion);
      float riffle=sin(groundXZ.x*7.13+groundXZ.y*5.64-time*1.47*motion+.65*ripA);
      float lobes=sin(groundXZ.y*5.07-groundXZ.x*2.42+time*.76*motion+.9*ripB);
      vec3 waterN=normalize(vec3(.16*ripA+.095*ripB+.039*riffle,1.,.14*ripB-.07*ripA+.040*lobes));
      vec3 skyRay=reflect(-normalize(vec3(.04,.85,.53)),waterN);
      float sunPath=smoothstep(.66,.92,dot(skyRay,normalize(vec3(-.27,.79,-.48))));
      float focus=0.;
      if(waterMask>.01&&motion>.5){
        vec2 crossFlow=flowInk.xy*vec2(.69,.87)+vec2(.021*ripA,.014*ripB);
        focus=texture(caustics,crossFlow).r;
      }
      float sparkle=focus*sunPath*(.46+.54*shoreInk.z);
      daylight=mix(daylight,daylight*vec3(.92,.966,1.025)+vec3(.021,.038,.056)*sunPath+vec3(.102,.121,.089)*sparkle,waterMask*(.31+.69*bed.a));
      if(waterMask>.015){
        // Low banks break the sky reflection. A narrow sun lobe travels with
        // the water normal while the bright bed below moves in the opposite direction.
        float mirror=.5+.5*sin(flowInk.x*12.1+2.3*sin(flowInk.y*6.4)+waterN.x*3.);
        vec3 banks=mix(vec3(.069,.136,.161),vec3(.49,.65,.73),smoothstep(.16,.76,mirror+.33*waterN.z));
        float fres=.12+.32*pow(1.-max(0.,dot(waterN,normalize(vec3(.04,.64,.76)))),2.);
        daylight=mix(daylight,banks,waterMask*fres);
        float flake=smoothstep(.945,.994,dot(skyRay,normalize(vec3(-.20,.78,-.57))));
        daylight+=waterMask*vec3(.23,.182,.102)*flake*(.33+.67*max(0.,riffle));
      }
      // Sky light fractures at the stream edge. Short glints follow the ripple slope,
      // with a wider, cooler bounce catching the bank beyond the waterline.
      float wetLip=smoothstep(1.65,2.25,flowInk.z)*(1.-smoothstep(2.25,4.05,flowInk.z));
      float lipFocus=pow(max(0.,.52+.29*ripA+.19*lobes),3.);
      daylight+=wetLip*lipFocus*vec3(.037,.072,.091)*(.47+.53*bed.a);
      float bankFoam=(1.-smoothstep(.04,.22,abs(flowInk.z-(2.20+.17*ripA))))*smoothstep(.23,.82,.54+.40*lobes);
      daylight+=vec3(.099,.107,.093)*bankFoam;
      #ifdef RIVER_CROSS_LIGHT
      highp vec2 flowDx=dFdx(flowInk.xy),flowDy=dFdy(flowInk.xy);
      if(flowInk.z<2.75){
        highp vec2 crossed=flowInk.yx*.69+vec2(time/128.,-time/64.)+.37;
        float ripple=textureGrad(caustics,crossed,flowDx.yx*.69,flowDy.yx*.69).r;
        float lit=(1.-smoothstep(2.26,2.75,flowInk.z))*smoothstep(.61,.99,bed.a);
        daylight+=vec3(.047,.073,.058)*ripple*lit*shoreInk.x;
      }
      #endif
      float shelter=1.-bed.a;
      daylight*=vec3(bed.a,1.-.73*shelter,1.-.49*shelter);
      highp vec3 world=vec3(groundXZ.x,receiverY,groundXZ.y);
      vec3 stoneN=normalize(vec3(-.10*shoreInk.z-paverSlope.x,1.,.08*shoreInk.y-paverSlope.y));
      // Raking daylight picks out the beveled side of wet paving, even between attacks.
      vec3 halfLight=normalize(vec3(-.22,1.,.31));float relief=dot(stoneN,halfLight);
      float faceted=smoothstep(.916,.973,relief);
      float dampPaving=(1.-smoothstep(3.1,8.3,flowInk.z))*(1.-waterMask);
      daylight+=vec3(.091,.086,.069)*polish*faceted*dampPaving*bed.a;
      float transmission;
      vec3 receiver=normalize(mix(stoneN,waterN,waterMask));
      vec3 castLight=floorRadiance(world,receiver,transmission);
      // The focus is a feathered shaft with an offset sunlit shoulder, not a second selection ring.
      vec2 rel=world.xz-heroLantern.xz;
      float shaft=followFall(world)*(.59+.41*leaf.r);
      float sunLine=rel.x+.51*rel.y+.18;
      vec3 lightBreak=vec3(1.,.815,.514)*(.22+.78*exp(-1.2*sunLine*sunLine))*shaft;
      daylight+=lightBreak*(1.-clamp(daylight,0.,1.))*.21;
      daylight+=vec3(.135,.23,.265)*waterMask*shaft*smoothstep(.36,.76,shoreInk.y);
      float wet=(1.-smoothstep(1.7,2.9,flowInk.z));
      float glint=.35+.65*smoothstep(-.28,.69,shoreInk.y);
      vec3 reflectedCast=castLight*(.27+.56*colour+wet*glint*vec3(.33,.42,.51));
      if(polish>.01&&(spellPointA.w>0.||spellPointB.w>0.))
        reflectedCast+=polish*.58*spellSheen(world,stoneN,normalize(vec3(.02,.81,.59)),.66);
      if(wet>.01&&(spellPointA.w>0.||spellPointB.w>0.)){
        vec3 rippleNormal=normalize(mix(waterN,vec3(.23*shoreInk.y+.10*sin(flowInk.x*56.),1.,.17*sin(flowInk.y*72.+shoreInk.y)),.36));
        vec3 mirrorSample=world+vec3(.64*waterN.x,0.,.78*waterN.z);
        vec3 reflectedFoot=spellAt(mirrorSample,rippleNormal);
        reflectedCast+=wet*reflectedFoot*(.08+.31*sunPath+.15*max(0.,riffle))*vec3(.73,.89,1.);
        reflectedCast+=wet*spellSheen(mirrorSample,rippleNormal,normalize(vec3(0.,.84,.54)),.91)*(.35+.65*glint);
      }
      // Reserve the brightest white for the beam itself. Compress irradiance in
      // the remaining highlight range so the stone joints and riverbed survive a hit.
      daylight+=(1.-clamp(daylight,0.,.94))*(1.-exp(-reflectedCast*(.43+.87*transmission)));
      daylight=surfaceWaves(daylight,world.xz,wet);
      vec3 shade=daylight*vec3(.63,.64,.72)+vec3(.031,.028,.041);
      paint=vec4(mix(shade,daylight,smoothstep(0.,1.,sight)),1.);
      // field-shadow
    }`
  });
  const mesh=new T.Mesh(g,mat);const sun=paintedSun(T,mesh,mat,uniforms);mesh.renderOrder=2;scene.add(mesh);
  let loading=null,closed=false,texture=null,flagTexture=null,courtTexture=null;
  // Match the very triangles seen by the GPU, including the lowered bed under the bridge.
  function groundY(x,z){
    const u=Math.max(0,Math.min(n-1.00001,(x+extent)*(n-1)/(2*extent)));
    const v=Math.max(0,Math.min(n-1.00001,(z+extent)*(n-1)/(2*extent)));
    const i=Math.floor(u),j=Math.floor(v),a=(j*n+i)*3+1,dx=u-i,dz=v-j,row=n*3;
    if(dx+dz<=1)return p[a]+dx*(p[a+3]-p[a])+dz*(p[a+row]-p[a]);
    const far=p[a+row+3];return far+(1-dx)*(p[a+row]-far)+(1-dz)*(p[a+3]-far);
  }
  // Marks reuse the actual triangles, including the lowered riverbed and the outer banks.
  function visitTops(x0,z0,x1,z1,visit){
    const spacing=2*extent/(n-1);
    const first=(v)=>Math.max(0,Math.floor((v+extent)/spacing));
    const last=(v)=>Math.min(n-2,Math.floor((v+extent)/spacing));
    function face(a,b,c){
      a*=3;b*=3;c*=3;
      visit(p[a],p[a+1],p[a+2],p[b],p[b+1],p[b+2],p[c],p[c+1],p[c+2]);
    }
    const right=last(x1),bottom=last(z1);
    for(let j=first(z0);j<=bottom;j++)for(let i=first(x0);i<=right;i++){
      const a=j*n+i;face(a,a+n,a+1);face(a+1,a+n,a+n+1);
    }
    if(x0>=-extent&&z0>=-extent&&x1<=extent&&z1<=extent)return;
    for(let t=0;t<bankFaces.length;t+=3){
      const a=3*bankFaces[t],b=3*bankFaces[t+1],c=3*bankFaces[t+2];
      if(Math.min(p[a],p[b],p[c])>x1||Math.max(p[a],p[b],p[c])<x0||
         Math.min(p[a+2],p[b+2],p[c+2])>z1||Math.max(p[a+2],p[b+2],p[c+2])<z0)continue;
      face(bankFaces[t],bankFaces[t+1],bankFaces[t+2]);
    }
  }
  return {groundY,visitTops,cull:fieldVisibility(T,g),see(field){
    if(lastField===field&&fieldRevision===field.version)return;
    lastField=field;fieldRevision=field.version;
    exposure.array.set(field.values);
    for(let i=n*n;i<exposure.count;i++)exposure.array[i]=field.values[border[(i-n*n)%border.length]];
    exposure.needsUpdate=true;
  },start(){
    if(!loading&&!closed){
      const loader=new T.TextureLoader();
      function load(url,bind){
        return loader.loadAsync(url).then(image=>{
          if(closed){image.dispose();return;}
          image.colorSpace=T.NoColorSpace;image.anisotropy=filterLevel;bind(image);
        }).catch(()=>{});
      }
      const bedURL=new URL("./assets/highland-daylight.webp",import.meta.url).href;
      loading=Promise.all([
        load(bedURL,image=>{
          texture=image;uniforms.field.value=image;uniforms.ready.value=1;
        }),
        load(new URL("./assets/river-schist.webp",import.meta.url).href,image=>{
          flagTexture=image;image.flipY=false;image.wrapS=image.wrapT=T.RepeatWrapping;
          image.anisotropy=filterLevel>=4?2:1;
          image.minFilter=T.LinearMipmapLinearFilter;image.magFilter=T.LinearFilter;
          uniforms.flags.value=image;uniforms.flagsReady.value=1;
        }),
        load(new URL("./assets/sapphire-court.webp",import.meta.url).href,image=>{
          courtTexture=image;image.flipY=false;
          uniforms.court.value=image;uniforms.courtReady.value=1;
        })
      ]);
    }
    return loading;
  },filter(level){
    filterLevel=level;
    if(texture&&texture.anisotropy!==level){texture.anisotropy=level;texture.needsUpdate=true;}
    if(courtTexture&&courtTexture.anisotropy!==level){courtTexture.anisotropy=level;courtTexture.needsUpdate=true;}
    const slabFilter=level>=4?2:1;
    if(flagTexture&&flagTexture.anisotropy!==slabFilter){flagTexture.anisotropy=slabFilter;flagTexture.needsUpdate=true;}
  },setTier(tier){
    if(tier<2&&!caustics){caustics=riverCaustics(T);uniforms.caustics.value=caustics;}
    sun.tier(tier);
    if(tier===2&&caustics){caustics.dispose();caustics=null;uniforms.caustics.value=blank;}
  },
  tick(time,tier){pollen.visible=tier===0;shaft.visible=tier<2;uniforms.time.value=time%2048;uniforms.motion.value=tier<2?1:0;},
  dispose(){closed=true;shaft.removeFromParent();shaft.geometry.dispose();shaft.material.dispose();pollen.removeFromParent();pollen.geometry.dispose();pollen.material.dispose();mossTile.dispose();mesh.removeFromParent();g.dispose();texture?.dispose();flagTexture?.dispose();courtTexture?.dispose();caustics?.dispose();blank.dispose();sun.dispose();mat.dispose();}};
}
export function estuaryStonework(T){
  const p=[],c=[],palette=new Map();
  function tri(a,b,d,col,f=1){if(!palette.has(col))palette.set(col,new T.Color(col));const k=palette.get(col);
    p.push(...a,...b,...d);for(let j=0;j<3;j++)c.push(k.r*f,k.g*f,k.b*f);}
  function face(a,b,d,e,col,f){tri(a,b,d,col,f);tri(a,d,e,col,f);}
  function block(a,b,width,height,seed,bridge){
    const dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz)||1,nx=-dz/len*width,nz=dx/len*width;
    const base=bridge?.49:Math.min(floorHeight(a.x,a.z),floorHeight(b.x,b.z))-.025;
    const ab=[[a.x+nx,base,a.z+nz],[b.x+nx,base,b.z+nz],[b.x-nx,base,b.z-nz],[a.x-nx,base,a.z-nz]];
    const top=ab.map(([x,y,z],i)=>[x*.9983+(a.x+b.x)*.00085,y+height+.022*Math.sin(seed+i*.57),z*.9983+(a.z+b.z)*.00085]);
    const sw=["#b8ae8c","#c1b596","#b9b399","#c3b89a"];for(let i=0;i<4;i++)face(ab[i],ab[(i+1)%4],top[(i+1)%4],top[i],i===1||i===2?"#89876d":"#9a9478");
    face(...top,sw[seed%4],1);
  }
  for(const [l,r] of routes.entries())for(const side of [-1,1]){
    const width=l===1?2.07:1.87;
    for(let d=4.15,k=0;d<r.length-4.15;d+=1.34,k++){
      const shift=side*(width+.035*Math.sin(k*.93));const a=along(r,d+.03,shift),b=along(r,d+1.30,shift),rd=waterDistance(a.x,a.z);
      const bridge=l===1&&rd<4.1&&Math.abs(a.x)<6&&Math.abs(a.z)<6;
      if(homes.some(h=>Math.hypot(a.x-h.x,a.z-h.z)<6.48||Math.hypot(b.x-h.x,b.z-h.z)<6.48))continue;
      // Short curb groups mark a tower approach; the remainder of the path meets the turf directly.
      const nearFort=keeps.some(f=>(a.x-f.x)**2+(a.z-f.z)**2<15.5);
      if(bridge||rd<3.1||!nearFort&&k%9>2||k%8===4)continue;
      block(a,b,.085,.074+(k%3)*.012,k+l,false);
    }
  }
  for(const site of huntingGrounds){
    const stag=site.species==="stag",sign=site.side?-1:1;
    function point(x,z,h){const xx=site.x+sign*x,zz=site.z+sign*z;return [xx,floorHeight(xx,zz)+h,zz];}
    // Low outcrops taper into the turf. The two habitats have different skyline and spacing.
    const stones=stag?[[-1.65,-.70,.61,.36],[-1.28,-1.12,.29,.19],[.38,1.72,.39,.17],[1.24,1.25,.20,.10]]:
      [[-1.74,-.39,.54,.25],[-1.68,.15,.22,.13],[-.69,1.47,.40,.22],[.97,-1.35,.27,.11]];
    for(const [i,[x,z,r,h]] of stones.entries()){
      const count=7,base=[],band=[],crest=point(x-r*.17,z+r*.06,h);
      const top=stag?["#9eab8f","#a7aa88","#8e9d80"]:["#a59b7d","#a69e82","#989775"];
      for(let j=0;j<count;j++){
        const a=j*2*Math.PI/count+i*.94,noise=.88+.12*Math.sin(i*3.1+j*2.7);
        const dx=r*noise*Math.cos(a),dz=r*.72*noise*Math.sin(a);
        base.push(point(x+dx,z+dz,-.022));
        band.push(point(x+.81*dx,z+.77*dz,h*(.39+.16*Math.cos(a-.64))));
      }
      for(let j=0;j<count;j++){
        const k=(j+1)%count;
        face(base[j],base[k],band[k],band[j],["#6b725f","#74755e","#7c8068"][j%3]);
        tri(band[j],band[k],crest,top[(j+i)%3]);
      }
      // A little vegetation at the buried edge bridges stone and grass colour.
      for(let leaf=0;leaf<4;leaf++){
        const at=leaf*.83+i,px=x+r*.84*Math.cos(at),pz=z+r*.63*Math.sin(at);
        tri(point(px-.045,pz,.012),point(px+.050,pz,.014),
          point(px+.10*Math.cos(at),pz+.11*Math.sin(at),.10+.03*(leaf%3)),
          ["#7b8358","#92935d","#677b53","#85915c"][leaf]);
      }
    }
    for(let i=0;i<9;i++){
      const x=1.95-i*.30,z=.54*Math.sin(i*.64)+(i%2?.16:-.16);
      // Two narrow toes, pressed into the earth along the path.
      for(const side of [-1,1]){
        const toe=z+side*.063;
        tri(point(x-.09,toe,.031),point(x+.09,toe-.046,.032),point(x+.04,toe+.041,.033),stag?"#716f53":"#78634d");
      }
    }
  }
  addReeds((a,b,d,col)=>{const ox=(a[0]+b[0]+d[0])/3,oz=(a[2]+b[2]+d[2])/3,dy=floorHeight(ox,oz)-.055;
    tri([a[0],a[1]+dy,a[2]],[b[0],b[1]+dy,b[2]],[d[0],d[1]+dy,d[2]],col);});
  const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(p,3));g.setAttribute("color",new T.Float32BufferAttribute(c,3));g.computeBoundingSphere();
  const mesh=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false}));
  mesh.userData.cull=fieldVisibility(T,g);return mesh;
}
export {growRiverGarden as estuaryGarden} from "./forest-volumes.mjs?v=ink67b320cbdbc4";
export function fieldMini(ctx,width,height){
  const map=v=>(v+extent)/(2*extent),x=v=>map(v)*width,z=v=>map(v)*height,unit=width/(2*extent);
  const land=ctx.createRadialGradient(width*.45,height*.52,0,width*.5,height*.5,width*.71);
  land.addColorStop(0,'#686950');land.addColorStop(1,'#2c3b46');
  ctx.fillStyle=land;ctx.fillRect(0,0,width,height);ctx.lineCap='round';ctx.lineJoin='round';
  function trace(line,tint,w){
    ctx.strokeStyle=tint;ctx.lineWidth=w*unit;ctx.beginPath();
    line.points.forEach((p,i)=>i?ctx.lineTo(x(p.x),z(p.z)):ctx.moveTo(x(p.x),z(p.z)));ctx.stroke();
  }
  function patch(px,pz,rx,rz,colour){
    ctx.fillStyle=colour;ctx.beginPath();ctx.ellipse(x(px),z(pz),rx*unit,rz*unit,0,0,2*Math.PI);ctx.fill();
  }
  for(const t of garden)if(t.kind<2)patch(t.x,t.z,t.size*.54,t.size*.43,'#405547');
  for(const b of banks){patch(b.x,b.z,b.rx+.34,b.rz+.34,'#212f35');patch(b.x-.1,b.z-.13,b.rx,b.rz,'#6a776b');}
  ctx.beginPath();ctx.fillStyle='#849184';
  for(const rock of stoneLandmarks)if(rock){
    const edge=rock.hull;ctx.moveTo(x(edge[0].x),z(edge[0].z));
    for(let i=1;i<edge.length;i++)ctx.lineTo(x(edge[i].x),z(edge[i].z));
    ctx.closePath();
  }
  ctx.fill();
  for(const r of jungles)trace(r,'#72816b',1.05);
  trace(streams,'#244b62',6.7);trace(streams,'#4d849a',5.6);trace(streams,'#86adc0',2.5);
  for(const r of routes){trace(r,'#35473f',3.75);trace(r,'#ada18c',2.82);trace(r,'#c5b99a',1.28);}
  const mid=routes[1],a=along(mid,mid.length*.457),b=along(mid,mid.length*.543);
  trace({points:[a,b]},'#5c6056',3.55);trace({points:[a,b]},'#d4bd91',2.55);
  for(const r of rushes)patch(r.x,r.z,r.rx,r.rz,'#9bac70');
  for(const [i,h] of homes.entries()){
    patch(h.x,h.z,4.35,4.1,i?'#784951':'#37656c');patch(h.x,h.z,2.55,2.38,i?'#b47672':'#6fa9ac');
  }
}
export function fieldCamera(actor,aspect,wide,opponent=null){
  if(wide)return {x:0,z:1.8,height:72,back:37};
  const narrow=Math.min(1,Math.max(0,(1.05-aspect)/.56));
  const height=18.9+1.8*narrow,back=15.7+1.6*narrow;
  let x=actor?.x??0,z=actor?.z??0,scale=1;
  if(aspect>0&&aspect<.88){
    const distance=Math.hypot(height,back);
    // At 390×844 this leaves about seven world units on either side of the engagement.
    scale=Math.max(1,Math.min(2.05,6.95/(Math.tan(41*Math.PI/360)*aspect*distance)));
    if(actor&&opponent&&!opponent.dead){
      const dx=opponent.x-actor.x,dz=opponent.z-actor.z,d=Math.hypot(dx,dz);
      if(d>.01&&d<10){
        const lead=Math.min(.25,1.65/d);
        x+=dx*lead;z+=dz*lead;
      }
    }
  }
  return {x:Math.max(-31,Math.min(31,x)),z:Math.max(-31,Math.min(31,z))-.65,
    height:height*scale,back:back*scale};
}
