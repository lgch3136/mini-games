import {fighterSculpt,mountFighter} from "./martial-form.mjs?v=battleline2";
import {fittedSoles} from "./field-gait.mjs?v=passage1";
import {bindLitSurface} from "./surface-impact.mjs?v=likeness1";

const assets=[
  [new URL("./assets/study-naruto.webp",import.meta.url).href,new URL("./assets/field-naruto.mesh",import.meta.url).href,new URL("./assets/study-naruto.mesh",import.meta.url).href,new URL("./assets/exhibit-naruto.mesh",import.meta.url).href,new URL("./assets/exhibit-naruto.webp",import.meta.url).href],
  null,
  [new URL("./assets/study-gojo.webp",import.meta.url).href,new URL("./assets/field-gojo.mesh",import.meta.url).href,new URL("./assets/study-gojo.mesh",import.meta.url).href,new URL("./assets/exhibit-gojo.mesh",import.meta.url).href,new URL("./assets/exhibit-gojo.webp",import.meta.url).href],
  [new URL("./assets/study-goku.webp",import.meta.url).href,new URL("./assets/field-goku.mesh",import.meta.url).href,new URL("./assets/study-goku.mesh",import.meta.url).href,new URL("./assets/exhibit-goku.mesh",import.meta.url).href,new URL("./assets/exhibit-goku.webp",import.meta.url).href],
  [new URL("./assets/study-luffy.webp",import.meta.url).href,new URL("./assets/field-luffy.mesh",import.meta.url).href,new URL("./assets/study-luffy.mesh",import.meta.url).href,new URL("./assets/exhibit-luffy.mesh",import.meta.url).href,new URL("./assets/exhibit-luffy-cheek.webp",import.meta.url).href],
  [new URL("./assets/study-conan.webp",import.meta.url).href,new URL("./assets/field-conan.mesh",import.meta.url).href,new URL("./assets/study-conan.mesh",import.meta.url).href,new URL("./assets/exhibit-conan.mesh",import.meta.url).href,new URL("./assets/exhibit-conan.webp",import.meta.url).href],
  null
];
const shapes=new Map(), ready=new Map();
let recent=0, exhibitLimit=2;
const parents=[-1,0,1,2,2,4,5,2,7,8,1,10,11,1,13,14];

function once(cache,key,start){
  if(!cache.has(key))cache.set(key,start().catch(error=>{cache.delete(key);throw error;}));
  return cache.get(key);
}
async function readShape(T,url){
  const response=await fetch(url);
  if(!response.ok)throw Error("角色几何下载失败 "+response.status);
  const stream=response.body.pipeThrough(new DecompressionStream("gzip"));
  const data=await new Response(stream).arrayBuffer(),d=new DataView(data);
  if(d.getUint32(0)!==0x53545634)throw Error("角色几何版本不兼容");
  const height=d.getFloat32(4,true),anchors=[];
  for(let i=0;i<16;i++)anchors.push(new T.Vector3().fromArray(new Float32Array(data,8+i*12,3)).multiplyScalar(height));
  const n=d.getUint32(200,true),faces=d.getUint32(204,true),start=208;
  if(n<8||n>65535||data.byteLength!==start+11*n+6*faces)throw Error("角色网格不完整");
  const position=new Float32Array(n*3),raw=new Int16Array(data,start,3*n);
  const atlas=new Float32Array(n*3);
  for(let k=0;k<3;k++){
    let value=0;
    for(let i=0;i<n;i++){
      value+=raw[k*n+i];atlas[3*i+k]=value/24000;position[i*3+k]=atlas[3*i+k]*height;
    }
  }
  const ix=new Uint8Array(n*4),wt=new Float32Array(n*4),skin=new Uint8Array(data,start+6*n,5*n);
  for(let i=0;i<n;i++){ix[i*4]=skin[i];ix[i*4+1]=skin[n+i];wt[i*4]=skin[2*n+i]/255;wt[i*4+1]=1-wt[i*4];}
  const heading=new Float32Array(2*n);
  for(let i=0;i<n;i++){heading[2*i]=skin[3*n+i]/127.5-1;heading[2*i+1]=(skin[4*n+i]-128)/340;}
  const indices=new Uint16Array(3*faces),offset=start+11*n;
  for(let k=0;k<3;k++){
    let value=0;
    for(let i=0;i<faces;i++){value=(value+d.getUint16(offset+2*(k*faces+i),true))&65535;indices[i*3+k]=value;}
  }
  const geometry=new T.BufferGeometry();geometry.setIndex(new T.BufferAttribute(indices,1));
  geometry.setAttribute("position",new T.BufferAttribute(position,3));geometry.setAttribute("studyRest",new T.BufferAttribute(atlas,3));
  geometry.setAttribute("skinIndex",new T.BufferAttribute(ix,4));geometry.setAttribute("skinWeight",new T.BufferAttribute(wt,4));
  const curl=new Float32Array(n*3),p=new T.Vector3(),offsetP=new T.Vector3();
  for(const [wrist,elbow,sign] of [[6,5,-1],[9,8,1]]){
    const axis=new T.Vector3().subVectors(anchors[wrist],anchors[elbow]).normalize();
    const inward=new T.Vector3(-sign,0,.52);inward.addScaledVector(axis,-inward.dot(axis)).normalize();
    for(let i=0;i<n;i++){
      if(ix[i*4]!==wrist)continue;
      p.fromArray(position,3*i);offsetP.subVectors(p,anchors[wrist]);
      const finger=Math.max(0,offsetP.dot(axis)-.034*height);
      if(!finger)continue;
      const radius=.019*height,angle=Math.min(2.69,finger/radius),inset=inward.dot(offsetP);
      const knuckle=Math.max(radius*.68,radius-inset*.28);
      offsetP.copy(axis).multiplyScalar(knuckle*Math.sin(angle)-finger).addScaledVector(inward,knuckle*(1.-Math.cos(angle)));
      offsetP.toArray(curl,3*i);
    }
  }
  geometry.morphTargetsRelative=true;geometry.morphAttributes.position=[new T.BufferAttribute(curl,3)];
  geometry.setAttribute("paintHeading",new T.BufferAttribute(heading,2));geometry.computeVertexNormals();geometry.computeBoundingBox();geometry.computeBoundingSphere();geometry.userData.sharedStudy=true;
  return {geometry,anchors,height};
}
export function hasStudy(id){return Boolean(assets[id]);}
// The match retains its small field figures separately from the two gallery slots.
function trimGallery(protect){
  const previews=[...ready.entries()].filter(([,item])=>item.exhibit).sort(([,a],[,b])=>a.last-b.last);
  let excess=previews.length-exhibitLimit;
  for(const [key,item] of previews){
    if(excess<=0)break;
    if(key===protect||item.users)continue;
    item.geometry.dispose();item.map.dispose();item.fighter?.geometry.dispose();item.fighter?.map.dispose();ready.delete(key);shapes.delete(key);excess--;
  }
}
export function closeExhibitCache(){exhibitLimit=0;trimGallery(null);}
async function readStudy(T,id,meshUrl,textureUrl){
  const img=new Image();img.src=textureUrl;
  const [mesh,image]=await Promise.allSettled([readShape(T,meshUrl),img.decode()]);
  if(mesh.status==="rejected")throw mesh.reason;
  if(image.status==="rejected"){mesh.value.geometry.dispose();throw image.reason;}
  const map=new T.Texture(img);map.colorSpace=T.SRGBColorSpace;map.anisotropy=2;map.needsUpdate=true;
  return {id,map,...mesh.value};
}
export function loadStudy(T,id,exhibit){
  if(exhibit)exhibitLimit=2;
  if(!assets[id])return Promise.resolve(null);
  const [texture,field,detail,exhibitMesh,exhibitMap]=assets[id],key=id+":"+Number(exhibit);
  const cached=ready.get(key);
  if(cached){cached.last=++recent;return Promise.resolve(cached);}
  return once(shapes,key,async()=>{
    let result;
    if(exhibit){
      try{result=await readStudy(T,id,exhibitMesh,exhibitMap);result.fourViews=true;}
      catch{result=await readStudy(T,id,detail,texture);}
    }else result=await readStudy(T,id,field,texture);
    if(id===3){
      try{result.fighter=await fighterSculpt(T,result,exhibit);}
      catch(error){console.warn("角色雕塑暂不可用",error); }
    }
    Object.assign(result,{exhibit,users:0,last:++recent});
    ready.set(key,result);if(exhibit)trimGallery(exhibitLimit?key:null);return result;
  });
}
export function availableStudy(id,detail){return ready.get(id+":"+Number(detail));}

// Registered against the eye line, nose and jaw in each author's turnaround.
// The fourth camera faces screen-left. Its asymmetric hair and face markings
// belong only to the corresponding side of the actual, freely rotatable mesh.
const portraitFit=[
  [.195,.167,.68,-.004],null,[.177,.139,.83,-.004],
  [.227,.193,.57,.002],[.217,.189,.65,0],[.350,.309,.50,0],null
];
const atlasGLSL=`
  uniform vec4 portraitFit;
  vec2 bodyAtlas(vec2 uv){return vec2(uv.x*.96,(208.+uv.y*1536.)/1744.);}
  vec3 headAtlas(float tile,float u,float down){
    vec2 pixel=vec2(tile*250.+clamp(125.+u*200./portraitFit.x,1.,249.),
                    clamp(208.-down*200./portraitFit.x,1.,207.));
    return texture2D(map,pixel/vec2(1000.,1744.)).rgb;
  }`;
const galleryPaint=`
  vec3 paint=mix(paintSide,paintFront,mix(edge,1.,isArm));
  float down=1.-bindSurface.y;
  if(isArm>.5){
    float wrap=smoothstep(-.62,-.20,facing);
    vec3 sleeve=mix(texture2D(map,bodyAtlas(backUV)).rgb,texture2D(map,bodyAtlas(topUV)).rgb,wrap);
    paint=mix(paint,sleeve,clamp(isArm,0.,1.));
  }
  float useHead=1.-smoothstep(portraitFit.y-.006,portraitFit.y+.01,down);
  if(useHead>.001){
    vec3 front=headAtlas(0.,bindSurface.x,down);
    vec3 side=headAtlas(1.,-bindSurface.z,down);
    vec3 rear=headAtlas(2.,-bindSurface.x,down);
    vec2 eye=normalize(galleryEye+vec2(0.,.0001));
    float absAngle=acos(clamp(eye.y,-1.,1.));
    float right=sign(bindSurface.x-sectionMid)*sqrt(max(0.,1.-facing*facing));
    float towardObserver=right*sign(eye.x);
    float sine=portraitFit.z,cosine=sqrt(1.-sine*sine);
    float oblique=bindSurface.x*cosine-bindSurface.z*sine+portraitFit.w;
    vec3 quarter=headAtlas(3.,oblique,down);
    // Choose a coherent eye pair from a single source across the forward cheek.
    // Other sources only fill the part of the skull hidden in that camera.
    vec3 surface=mix(side,mix(rear,front,step(0.,facing)),smoothstep(.10,.45,abs(facing)));
    vec3 frontView=mix(surface,front,smoothstep(-.08,.19,facing));
    vec3 obliqueView=mix(surface,quarter,smoothstep(.06,.34,cosine*facing+sine*towardObserver));
    vec3 sideView=mix(surface,side,smoothstep(-.03,.29,towardObserver));
    vec3 rearView=mix(surface,rear,smoothstep(-.12,.26,-facing));
    float quarterAngle=asin(sine);
    float intoQuarter=smoothstep(quarterAngle*.62,quarterAngle*.91,absAngle);
    float intoProfile=smoothstep(quarterAngle+(1.57-quarterAngle)*.43,quarterAngle+(1.57-quarterAngle)*.88,absAngle);
    vec3 measured=mix(mix(frontView,obliqueView,intoQuarter),sideView,intoProfile);
    vec3 reverse=mix(frontView,sideView,smoothstep(.43,1.24,absAngle));
    vec3 head=mix(reverse,measured,smoothstep(-.05,.05,eye.x));
    head=mix(head,rearView,smoothstep(1.82,2.63,absAngle));
    #ifdef LEFT_CHEEK
      vec2 feature=vec2(125.+200.*bindSurface.x/portraitFit.x,200.*down/portraitFit.x)-vec2(136.,109.);
      if(all(greaterThanEqual(feature,vec2(0.)))&&all(lessThan(feature,vec2(34.,21.)))){
        vec2 uv=vec2((963.+feature.x)/1000.,1.-(31.+feature.y)/1744.);
        float ink=texture2D(map,uv).r*smoothstep(.02,.24,facing);
        head*=mix(vec3(1.),vec3(.22,.15,.11),ink);
      }
    #endif
    #ifdef SHINOBI_HAIR
      float blond=(1.-smoothstep(.077,.10,down))*smoothstep(.05,.23,head.g-head.b)*smoothstep(.05,.26,head.r-head.b);
      head*=mix(vec3(1.),vec3(1.055,1.025,.68),blond);
    #endif
    paint=mix(paint,head,useHead);
  }
  diffuseColor.rgb*=paint;`;
function studyMaterial(T,study){
  const {map,fourViews}=study;
  const m=new T.MeshStandardMaterial({map,roughness:.79,metalness:.015});
  m.userData.studyFigure=true;m.userData.studySun={value:new T.Vector3(-.39,.81,.43)};m.userData.impactUniform={value:0};m.userData.fieldContact={value:new T.Vector3(0,1,0)};
  if(fourViews&&study.id===4)m.defines={...m.defines,LEFT_CHEEK:1};
  if(fourViews&&study.id===0)m.defines={...m.defines,SHINOBI_HAIR:1};
  m.customProgramCacheKey=()=>fourViews?"registered-gallery-four-1":"orthographic-costume-study-2";
  m.onBeforeCompile=s=>{
    const u=m.userData;
    s.uniforms.studySun=u.studySun;s.uniforms.contactFlash=u.impactUniform;s.uniforms.contactRay=u.fieldContact;
    s.vertexShader="attribute vec3 studyRest;attribute vec2 paintHeading;varying vec3 posedSurface,bindSurface,bindNormal;varying float isArm,projectionSide,sectionMid;\n"+s.vertexShader.replace("#include <project_vertex>",
      "#include <project_vertex>\nposedSurface=normalize(mat3(modelMatrix)*objectNormal);bindSurface=studyRest;bindNormal=normal;projectionSide=paintHeading.x;sectionMid=paintHeading.y;isArm=step(3.5,skinIndex.x)*(1.-step(9.5,skinIndex.x));");
    s.fragmentShader="uniform float contactFlash;uniform vec3 studySun,contactRay;varying vec3 posedSurface,bindSurface,bindNormal;varying float isArm,projectionSide,sectionMid;\n"+s.fragmentShader.replace("#include <map_fragment>",`
      vec3 nStudy=normalize(bindNormal);float facing=clamp(projectionSide*.93+nStudy.z*.07,-1.,1.);
      float edge=smoothstep(.17,.72,abs(facing)+.05*abs(nStudy.y));
      // A nose, an eyebrow or a cloth fold near the centre retains its frontal projection.
      float frontSide=smoothstep(-.36,.36,facing);
      float sameLimb=step(.065,abs(sectionMid))*step(0.,sectionMid*bindSurface.x);
      float sampleX=bindSurface.x+clamp(sectionMid-bindSurface.x,-.011,.011)*isArm*sameLimb*(1.-smoothstep(.18,.86,abs(facing)));
      vec2 topUV=vec2(.25+sampleX*.79166667,.99739583-(1.-bindSurface.y)*.49479167);
      vec2 backUV=vec2(.25-sampleX*.79166667,topUV.y-.5);
      vec2 profileUV=vec2(.75-bindSurface.z*.79166667,topUV.y);
      vec3 paintFront=mix(texture2D(map,backUV).rgb,texture2D(map,topUV).rgb,frontSide);
      vec3 paintSide=texture2D(map,profileUV-vec2(0.,.5*(1.-isArm))).rgb;
      diffuseColor.rgb*=mix(paintSide,paintFront,mix(edge,1.,isArm));
    `).replace("#include <tonemapping_fragment>",`
      vec3 faceN=normalize(posedSurface),sunN=normalize(studySun);
      float sun=smoothstep(-.37,.79,dot(faceN,sunN));
      vec3 softLight=mix(vec3(.68,.72,.85),vec3(1.10,1.04,.95),sun);
      gl_FragColor.rgb=mix(gl_FragColor.rgb,diffuseColor.rgb*softLight,.61);
      gl_FragColor.rgb+=contactFlash*smoothstep(-.23,.78,dot(faceN,normalize(contactRay)))*(vec3(.09,.061,.033)+sqrt(diffuseColor.rgb)*vec3(.45,.31,.17));
      #include <tonemapping_fragment>`);
    if(fourViews){
      s.vertexShader="varying vec2 galleryEye;\n"+s.vertexShader.replace("posedSurface=normalize",`galleryEye=vec2((modelViewMatrix*vec4(mat3(skinMatrix)*vec3(1.,0.,0.),0.)).z,(modelViewMatrix*vec4(mat3(skinMatrix)*vec3(0.,0.,1.),0.)).z);posedSurface=normalize`);
      s.fragmentShader="varying vec2 galleryEye;\n"+s.fragmentShader;
      s.uniforms.portraitFit={value:new T.Vector4(...portraitFit[study.id])};
      // map is declared by the standard shader in maps_pars_fragment.
      s.fragmentShader=s.fragmentShader.replace("#include <map_pars_fragment>","#include <map_pars_fragment>\n"+atlasGLSL);
      s.fragmentShader=s.fragmentShader.replaceAll("texture2D(map,backUV)","texture2D(map,bodyAtlas(backUV))")
        .replaceAll("texture2D(map,topUV)","texture2D(map,bodyAtlas(topUV))")
        .replace("texture2D(map,profileUV-vec2(0.,.5*(1.-isArm)))","texture2D(map,bodyAtlas(profileUV-vec2(0.,.5*(1.-isArm))))")
        .replace("diffuseColor.rgb*=mix(paintSide,paintFront,mix(edge,1.,isArm));",galleryPaint);
    }
    if(u.spellField)bindLitSurface(s,u.spellField,"study");
  };
  return m;
}

function connect(T,root,old,skin,anchors){
  const s=old.skeleton,find=(name,fallback)=>{const i=s.bones.findIndex(b=>b.name===name);return i<0?fallback:i;};
  const names=[0,1,find("胸骨",1),2,3,7,find("左手腕",7),4,8,find("右手腕",8),5,9,find("左脚踝",9),6,10,find("右脚踝",10)];
  const bones=anchors.map(a=>{const b=new T.Bone();b.position.copy(a);return b;});
  const driver=new T.Group();driver.name="参考姿态骨骼";root.add(driver);driver.add(...bones);
  const inverse=anchors.map(a=>new T.Matrix4().makeTranslation(-a.x,-a.y,-a.z));
  const skeleton=new T.Skeleton(bones,inverse);skin.bind(skeleton,new T.Matrix4());
  const pos=()=>new T.Vector3(),quat=()=>new T.Quaternion();
  const rs=names.map(i=>s.boneInverses[i].clone().invert());
  const xAxis=pos(),yAxis=pos(),zAxis=pos(),axes=new T.Matrix4();
  // A scaled sleeve or trouser leg shears a child's matrix. Follow its length
  // first, then remove shear before deriving a unit quaternion for interpolation.
  function jointRotation(matrix,out){
    yAxis.setFromMatrixColumn(matrix,1).normalize();zAxis.setFromMatrixColumn(matrix,2);
    zAxis.addScaledVector(yAxis,-zAxis.dot(yAxis)).normalize();xAxis.crossVectors(yAxis,zAxis);
    return out.setFromRotationMatrix(axes.makeBasis(xAxis,yAxis,zAxis)).normalize();
  }
  const restP=rs.map(a=>pos().setFromMatrixPosition(a)),restQ=rs.map(a=>jointRotation(a,quat()));
  const nowP=names.map(pos),delta=names.map(quat),invRoot=new T.Matrix4(),m=new T.Matrix4(),v=pos(),q=quat(),oldSpan=pos();
  const update=driver.updateMatrixWorld.bind(driver);
  // The simulation animates the original pivots. Retarget angular displacement around the
  // independently measured shoulders, jaw, hips, elbows and knees of this study.
  driver.updateMatrixWorld=force=>{
    invRoot.copy(root.matrixWorld).invert();
    for(let i=0;i<names.length;i++){
      m.multiplyMatrices(invRoot,s.bones[names[i]].matrixWorld);
      nowP[i].setFromMatrixPosition(m);jointRotation(m,delta[i]).multiply(q.copy(restQ[i]).invert()).normalize();
      const parent=parents[i],b=bones[i];
      if(parent<0)b.position.copy(anchors[i]).add(v.subVectors(nowP[i],restP[i]));
      else{
        oldSpan.subVectors(restP[i],restP[parent]).applyQuaternion(delta[parent]);
        v.subVectors(nowP[i],nowP[parent]).sub(oldSpan);
        b.position.copy(anchors[i]).sub(anchors[parent]).applyQuaternion(delta[parent]).add(bones[parent].position).add(v);
      }
      b.quaternion.copy(delta[i]);
    }
    skin.userData.walkSolve?.(bones);
    skin.userData.exhibitSolve?.();
    skin.userData.presentPose?.(bones);
    update(force);
  };
  skin.userData.headPivot=bones[3];return skeleton;
}

// Two strips of folded cloth extend from the knot at the back of the Leaf band.
// Their anchors follow the posed skull; the free ends lag behind the head.
function foreheadTies(T,head,height){
  const material=new T.MeshStandardMaterial({color:0x242836,side:T.DoubleSide,roughness:.85});
  const ends=[];
  for(const side of [-1,1]){
    const long=side===1?1:.72;
    const path=new T.CatmullRomCurve3([
      new T.Vector3(-.006,.078,-.046),new T.Vector3(-.020,.077,-.067),
      new T.Vector3(-.037-long*.007,.068,-.078),
      new T.Vector3(-.045-long*.017,.068-long*.036,-.084),
      new T.Vector3(-.062-long*.031,.063-long*.074,-.081-side*.013)
    ]);
    const positions=[],ix=[],n=14;
    for(let i=0;i<=n;i++){
      const t=i/n,pt=path.getPoint(t),w=(.0039+.0033*Math.sin(Math.PI*t))*(1-t**8);
      for(const cross of [-1,0,1]){
        positions.push((pt.x+cross*w*.82)*height,(pt.y+cross*w*.43)*height,(pt.z+(cross===0?.0015:0)+cross*w*.22)*height);
      }
      if(i)for(let j=0;j<2;j++){const k=(i-1)*3+j;ix.push(k,k+3,k+1,k+1,k+3,k+4);}
    }
    const geometry=new T.BufferGeometry();geometry.setAttribute("position",new T.Float32BufferAttribute(positions,3));
    geometry.setIndex(ix);geometry.computeVertexNormals();
    const mesh=new T.Mesh(geometry,material);mesh.name="木叶护额系带";head.add(mesh);ends.push(mesh);
  }
  return t=>{for(let i=0;i<ends.length;i++)ends[i].rotation.x=.044*Math.sin(t*1.74+i*.81);};
}

// Six individually placed, swept locks pick up the silhouette breaks visible
// above the Leaf headband. The sculpted underside stays inside the existing crown.
function shinobiCrown(T,head,height){
  const strands=[
    [[-.040,.058,.009],[-.055,.041,.011],[-.071,.030,-.003],.013],
    [[-.033,.041,-.007],[-.043,.024,-.009],[-.050,.009,-.016],.015],
    [[-.010,.035,.011],[-.013,.014,.008],[-.022,-.003,0],.015],
    [[.009,.034,-.009],[.014,.016,-.012],[.024,-.002,-.018],.014],
    [[.029,.042,.010],[.043,.028,.006],[.056,.010,-.011],.015],
    [[.042,.060,-.008],[.062,.051,-.015],[.074,.034,-.020],.013]
  ];
  const positions=[],colors=[],indices=[],right=new T.Vector3(),depth=new T.Vector3(),point=new T.Vector3(),tangent=new T.Vector3();
  const cameraFront=new T.Vector3(0,0,1),rootTone=new T.Color(0xc69640),tipTone=new T.Color(0xf5cf63),pigment=new T.Color();
  const local=p=>new T.Vector3(p[0],.167-p[1],p[2]);
  for(const [start,bend,tip,girth] of strands){
    const curve=new T.QuadraticBezierCurve3(local(start),local(bend),local(tip));
    const base=positions.length/3,sides=9,rows=9;
    for(let j=0;j<=rows;j++){
      const t=j/rows,mid=curve.getPoint(t),w=girth*(.87+.19*Math.sin(Math.PI*t))*(1-t**1.45)+.0001;
      curve.getTangent(t,tangent);right.crossVectors(tangent,cameraFront).normalize();depth.crossVectors(right,tangent).normalize();
      for(let k=0;k<sides;k++){
        const a=k*2*Math.PI/sides,c=Math.cos(a),sn=Math.sin(a);
        point.copy(mid).addScaledVector(right,w*c).addScaledVector(depth,w*.60*sn).multiplyScalar(height);
        positions.push(point.x,point.y,point.z);pigment.copy(rootTone).lerp(tipTone,.19+.47*t+.22*(sn*.5+.5));
        colors.push(pigment.r,pigment.g,pigment.b);
        if(j){const h=base+(j-1)*sides+k,n=base+(j-1)*sides+(k+1)%sides;indices.push(h,h+sides,n,n,h+sides,n+sides);}
      }
    }
  }
  const geometry=new T.BufferGeometry();geometry.setAttribute("position",new T.Float32BufferAttribute(positions,3));geometry.setAttribute("color",new T.Float32BufferAttribute(colors,3));
  geometry.setIndex(indices);geometry.computeVertexNormals();
  const mesh=new T.Mesh(geometry,new T.MeshStandardMaterial({vertexColors:true,roughness:.78,side:T.DoubleSide}));
  mesh.name="鸣人发束";head.add(mesh);
}

export function fitStudy(T,model,study){
  if(!study||model.study)return;
  const old=model.g.getObjectByName("骨架角色");if(!old)return;
  for(const sign of model.legacySigns||[]){sign.removeFromParent();sign.traverse(node=>node.geometry?.dispose());}
  const skin=new T.SkinnedMesh(study.geometry,studyMaterial(T,study));
  old.name="动作骨架";old.visible=false;skin.name="骨架角色";skin.frustumCulled=false;skin.castShadow=true;skin.receiveShadow=true;
  // Its animated sockets still drive the hand-held gadgets and projectiles.
  const skeleton=connect(T,model.g,old,skin,study.anchors);model.g.add(skin);model.study=skin;
  if(study.fighter)model.g.add(mountFighter(T,study.fighter,skeleton));
  skin.userData.walkSolve=fittedSoles(T,model,study,skin);
  if(study.id===0){
    const oldPose=model.exhibit;
    const cloth=study.exhibit?foreheadTies(T,skin.userData.headPivot,study.height):null;
    if(cloth){model.studyCloth=cloth;shinobiCrown(T,skin.userData.headPivot,study.height);}
    const cuffs=["左手腕","右手腕"].map(name=>old.skeleton.bones.find(b=>b.name===name));
    model.exhibit=t=>{
      oldPose?.(t);const breathe=Math.sin(t*1.73)*.015;
      model.arms[0].rotation.set(-.18+breathe,.08,-.12);
      model.arms[1].rotation.set(-.34,-.12,.11);
      old.skeleton.bones[7].rotation.set(-.35,-.08,-.17);
      old.skeleton.bones[8].rotation.set(-.71,.07,.07);
      // The guard uses relaxed wrists. The crossed-finger seal belongs to the spell pose.
      cuffs[0]?.rotation.set(.035,-.08,-.04);
      cuffs[1]?.rotation.set(-.08,.06,.07);
    };
  }
  if(study.id===3&&study.exhibit){
    const guard=model.exhibit;
    model.exhibit=t=>{
      guard?.(t);
      // One hand guards the ribs while the other stays free to lead. Elbows
      // sit below the shoulder line and the wrists follow the forearm.
      model.arms[0].rotation.set(-.11,.19,-.16);model.arms[1].rotation.set(-.24,-.20,.26);
      old.skeleton.bones[7].rotation.set(-.69,.10,.26);old.skeleton.bones[8].rotation.set(-1.30,-.12,-.24);
    };
  }
  const animate=model.animate,restGrip=[.46,0,.22,.90,.42,.24,0][study.id];
  model.animate=function(time,moving,attack,face,action,...args){
    animate.call(this,time,moving,attack,face,action,...args);
    const strike=action?.kind==="attack"||action?.kind==="skill"&&[0,3,4].includes(study.id);
    const wind=strike?Math.min(1,action.elapsed/Math.max(.01,action.windup)):0;
    skin.morphTargetInfluences[0]=Math.min(.98,restGrip+(1-restGrip)*Math.max(wind,attack>0?.67:0));
  };
  study.users++;
  const retire=model.disposeSkin;model.disposeSkin=()=>{
    if(model.studyDisposed)return;
    model.studyDisposed=true;skeleton.dispose();study.users--;trimGallery(null);retire?.();
  };
}

