import {fittedSoles} from "./field-gait.mjs?v=passage1";
import {bindLitSurface} from "./surface-impact.mjs?v=stagecraft1";

const assets=[
  [new URL("./assets/study-naruto.webp",import.meta.url).href,new URL("./assets/field-naruto.mesh",import.meta.url).href,new URL("./assets/study-naruto.mesh",import.meta.url).href],
  null,
  [new URL("./assets/study-gojo.webp",import.meta.url).href,new URL("./assets/field-gojo.mesh",import.meta.url).href,new URL("./assets/study-gojo.mesh",import.meta.url).href],
  [new URL("./assets/study-goku.webp",import.meta.url).href,new URL("./assets/field-goku.mesh",import.meta.url).href,new URL("./assets/study-goku.mesh",import.meta.url).href],
  [new URL("./assets/study-luffy.webp",import.meta.url).href,new URL("./assets/field-luffy.mesh",import.meta.url).href,new URL("./assets/study-luffy.mesh",import.meta.url).href],
  [new URL("./assets/study-conan.webp",import.meta.url).href,new URL("./assets/field-conan.mesh",import.meta.url).href,new URL("./assets/study-conan.mesh",import.meta.url).href],
  null
];
const textures=new Map(), shapes=new Map(), ready=new Map();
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
export function loadStudy(T,id,exhibit){
  if(!assets[id])return Promise.resolve(null);
  const [texture,field,detail]=assets[id],key=id+":"+Number(exhibit);
  return once(shapes,key,async()=>{
    const [map,shape]=await Promise.all([once(textures,id,async()=>{
      const img=new Image();img.src=texture;await img.decode();
      const map=new T.Texture(img);map.colorSpace=T.SRGBColorSpace;map.anisotropy=2;map.needsUpdate=true;return map;
    }),readShape(T,exhibit?detail:field)]);
    const result={id,map,...shape};ready.set(key,result);return result;
  });
}
export function availableStudy(id,detail){return ready.get(id+":"+Number(detail));}

function studyMaterial(T,map){
  const m=new T.MeshStandardMaterial({map,roughness:.79,metalness:.015});
  m.userData.studyFigure=true;m.userData.studySun={value:new T.Vector3(-.39,.81,.43)};m.userData.impactUniform={value:0};m.userData.fieldContact={value:new T.Vector3(0,1,0)};
  m.customProgramCacheKey=()=>"orthographic-costume-study-2";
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
      float sampleX=mix(bindSurface.x,sectionMid,isArm*.56*(1.-smoothstep(.18,.86,abs(facing))));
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

export function fitStudy(T,model,study){
  if(!study||model.study)return;
  const old=model.g.getObjectByName("骨架角色");if(!old)return;
  for(const sign of model.legacySigns||[]){sign.removeFromParent();sign.traverse(node=>node.geometry?.dispose());}
  const skin=new T.SkinnedMesh(study.geometry,studyMaterial(T,study.map));
  old.name="动作骨架";old.visible=false;skin.name="骨架角色";skin.frustumCulled=false;skin.castShadow=true;skin.receiveShadow=true;
  // Its animated sockets still drive the hand-held gadgets and projectiles.
  const skeleton=connect(T,model.g,old,skin,study.anchors);model.g.add(skin);model.study=skin;
  skin.userData.walkSolve=fittedSoles(T,model,study,skin);
  if(study.id===0){
    const oldPose=model.exhibit;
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
  const animate=model.animate,restGrip=[.46,0,.22,.90,.42,.24,0][study.id];
  model.animate=function(time,moving,attack,face,action,...args){
    animate.call(this,time,moving,attack,face,action,...args);
    const strike=action?.kind==="attack"||action?.kind==="skill"&&[0,3,4].includes(study.id);
    const wind=strike?Math.min(1,action.elapsed/Math.max(.01,action.windup)):0;
    skin.morphTargetInfluences[0]=Math.min(.98,restGrip+(1-restGrip)*Math.max(wind,attack>0?.67:0));
  };
  const retire=model.disposeSkin;model.disposeSkin=()=>{model.studyDisposed=true;skeleton.dispose();retire?.();};
}

