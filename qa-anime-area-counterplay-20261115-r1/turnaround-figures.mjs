import {fittedSoles} from "./field-gait.mjs?v=passage1";
import {sculptStudy,castMaterial} from "./cast-atelier.mjs?v=solstice1";
const parents=[-1,0,1,2,2,4,5,2,7,8,1,10,11,1,13,14];
const shapes=new Map();
export function hasStudy(id){return id===0||id>=2&&id<=5;}
export function availableStudy(id,detail){return shapes.get(id+":"+Number(detail));}
export async function loadStudy(T,id,detail){
  if(!hasStudy(id))return null;
  const key=id+":"+Number(detail);
  if(!shapes.has(key))shapes.set(key,sculptStudy(T,id,detail));
  return shapes.get(key);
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
  const skin=new T.SkinnedMesh(study.geometry,castMaterial(T));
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
  model.setBlink=level=>{skin.morphTargetInfluences[1]=level;};
  model.animate=function(time,moving,attack,face,action,...args){
    animate.call(this,time,moving,attack,face,action,...args);
    const blink=(time+study.id*.43)%3.8;model.setBlink(blink<.16?Math.sin(blink*Math.PI/.16)**2:0);
    const strike=action?.kind==="attack"||action?.kind==="skill"&&[0,3,4].includes(study.id);
    const wind=strike?Math.min(1,action.elapsed/Math.max(.01,action.windup)):0;
    skin.morphTargetInfluences[0]=Math.min(.98,restGrip+(1-restGrip)*Math.max(wind,attack>0?.67:0));
  };
  const retire=model.disposeSkin;model.disposeSkin=()=>{model.studyDisposed=true;skeleton.dispose();retire?.();};
}

