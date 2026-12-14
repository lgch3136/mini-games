// A high-resolution patch can have over 200,000 triangles. Calculate
// area-weighted normals directly on its tight float streams, retaining
// indexed seams and the winding of the source mesh.
export function patchNormals(T,g){
  const positions=g.attributes.position,tri=g.index;
  if(!tri||tri.count<12288||!positions.isBufferAttribute||positions.itemSize!==3||
     positions.normalized||g.attributes.normal){g.computeVertexNormals();return;}
  const p=positions.array,i=tri.array,n=new Float32Array(p.length);
  for(let k=0;k<i.length;k+=3){
    const a=3*i[k],b=3*i[k+1],c=3*i[k+2];
    const x=p[c]-p[b],y=p[c+1]-p[b+1],z=p[c+2]-p[b+2];
    const u=p[a]-p[b],v=p[a+1]-p[b+1],w=p[a+2]-p[b+2];
    const nx=y*w-z*v,ny=z*u-x*w,nz=x*v-y*u;
    n[a]+=nx;n[a+1]+=ny;n[a+2]+=nz;
    n[b]+=nx;n[b+1]+=ny;n[b+2]+=nz;
    n[c]+=nx;n[c+1]+=ny;n[c+2]+=nz;
  }
  for(let j=0;j<n.length;j+=3){
    const inv=1/(Math.sqrt(n[j]*n[j]+n[j+1]*n[j+1]+n[j+2]*n[j+2])||1);
    n[j]*=inv;n[j+1]*=inv;n[j+2]*=inv;
  }
  g.setAttribute('normal',new T.BufferAttribute(n,3));
}

export {sculptPortrait as sculptHead} from "./hero-visage.mjs?v=overture3";
import {actorStrides,footTrack} from "./river-roles.mjs?v=courtface1";
import {bindImpact} from "./surface-impact.mjs?v=ink67b320cbdbc4";
import {elasticHands} from "./elastic-arm.mjs?v=sculpt2";
const bound = value => Math.max(0, Math.min(1, value));
const ease = value => { const x = bound(value); return x * x * (3 - 2 * x); };

function shape(T, points, indices) {
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.Float32BufferAttribute(points,3));
  geometry.setIndex(indices); geometry.computeVertexNormals();
  return geometry;
}

export function hairLock(T, radius, height) {
  const r=radius,h=height;
  return shape(T,[-r,-.43*h,0, -.19*r,-.47*h,r*.85, .89*r,-.42*h,.11*r,
    .23*r,-.45*h,-.87*r, -.08*r,.10*h,.19*r, .31*r,.61*h,-.31*r],
    [0,1,4,1,2,4,2,3,4,3,0,4,0,4,5,4,2,5,2,3,5,3,0,5,0,3,2,0,2,1]);
}

// A dash can spawn two images in each team at once. Four slots share one posed silhouette.
export function runnerTraces(T) {
  const p=[],colors=[],indices=[];
  function taper(a,b,r1,r2,tint,n=6) {
    const start=new T.Vector3(...a),end=new T.Vector3(...b),axis=end.clone().sub(start).normalize();
    const up=Math.abs(axis.y)>.86?new T.Vector3(1,0,0):new T.Vector3(0,1,0);
    const u=up.cross(axis).normalize(),v=axis.clone().cross(u),first=p.length/3,c=new T.Color(tint);
    for(const [centre,radius] of [[start,r1],[end,r2]])for(let j=0;j<n;j++){
      const theta=j*2*Math.PI/n,cos=Math.cos(theta),sin=Math.sin(theta);
      const point=centre.clone().addScaledVector(u,cos*radius).addScaledVector(v,sin*radius);
      p.push(point.x,point.y,point.z);const light=.83+.15*cos;colors.push(c.r*light,c.g*light,c.b*light);
    }
    for(let j=0;j<n;j++){const a=first+j,b=first+(j+1)%n;indices.push(a,b,a+n,b,b+n,a+n);}
    for(let j=1;j<n-1;j++)indices.push(first+n,first+n+j,first+n+j+1);
  }
  taper([0,.86,0],[0,1.48,.28],.21,.28,"#e59a51",8);
  taper([0,1.49,.28],[0,1.77,.33],.14,.19,"#ead4a3",8);
  taper([0,1.76,.33],[0,1.87,.30],.19,.16,"#394658",8);
  for(let j=0;j<6;j++){
    const a=j*Math.PI/3,x=.13*Math.sin(a),z=.30+.13*Math.cos(a);
    taper([x,1.83,z],[x*1.49,2.08+(j%2)*.05,z-.12],.095,.012,"#f5ce63",4);
  }
  for(const side of [-1,1]){
    const knee=[side*.18,.48,side*.30],foot=[side*.20,.14,side*.26-.21];
    taper([side*.12,.89,0],knee,.14,.10,"#e78b44");taper(knee,foot,.10,.069,"#374557");
    taper(foot,[foot[0],foot[1]-.04,foot[2]+.16],.086,.055,"#475461");
    const elbow=[side*.34,1.23,.15-side*.26],hand=[side*.39,1.14,.31-side*.39];
    taper([side*.21,1.46,.23],elbow,.12,.078,"#e99551");taper(elbow,hand,.077,.052,"#e9c191");
  }
  const geo=new T.BufferGeometry();geo.setAttribute("position",new T.Float32BufferAttribute(p,3));
  geo.setAttribute("color",new T.Float32BufferAttribute(colors,3));geo.setIndex(indices);geo.computeBoundingSphere();
  const slots=Array.from({length:4},()=>{
    const material=new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.42,depthWrite:false,side:T.DoubleSide});
    material.userData.alpha=.42;return new T.Mesh(geo,material);
  });
  return {
    mount(group,face,team){
      const lease=[];
      for(const side of [-1,1]){
        const mesh=slots.find(node=>!node.parent);if(!mesh)continue;
        mesh.material.color.set(team===1?"#f1b0b6":"#e3f5dc");mesh.material.opacity=.42;
        mesh.rotation.y=face;mesh.position.set(side*Math.cos(face)*.9,0,-side*Math.sin(face)*.9);
        group.add(mesh);lease.push(mesh);
      }
      group.userData.traces=lease;
    },
    release(group){for(const mesh of group.userData.traces||[])mesh.removeFromParent();},
    dispose(){for(const mesh of slots){mesh.removeFromParent();mesh.material.dispose();}geo.dispose();}
  };
}

// Merge opaque geometry into one skin. The chest can turn over a planted
// pelvis while the sleeve remains attached to both the chest and the arm.
export function articulate(T, model, hero, exclusions, panels, sheet, bladeMount) {
  const {root,body,hip,head,arms,legs}=model;
  const ribcage=hero===1?null:new T.Group();
  if(ribcage){
    ribcage.name="胸廓";hip.add(ribcage);ribcage.add(head,...arms);
  }
  root.updateWorldMatrix(true,true);
  const hipRest=new T.Matrix4().copy(hip.matrixWorld).invert();
  const roots=[body,hip,head,...arms,...legs];
  const bones=roots.map(group=>{const b=new T.Bone();group.add(b);return b;});
  const joints=[], anchor=new Map(roots.map((group,i)=>[group,i]));
  const {armGain=0,legGain=0}=model;
  const inverseLimb=[], elbowY=[-.33,-.33,-.33,-.35,-.34][hero]-.507*armGain;
  const kneeY=(hero===4?-.36:-.37)-.565*legGain;
  for(const [i,limb] of [...arms,...legs].entries()){
    const joint=new T.Bone();joint.position.y=i<2?elbowY:kneeY;limb.add(joint);
    bones.push(joint);joints.push(joint);
    inverseLimb.push(new T.Matrix4().copy(limb.matrixWorld).invert());
  }
  if(bladeMount){
    joints[1].attach(bladeMount);
    const wrist=new T.Bone();bladeMount.add(wrist);
    anchor.set(bladeMount,bones.length);bones.push(wrist);
  }
  for(const panel of panels){
    const bone=new T.Bone();panel.add(bone);anchor.set(panel,bones.length);bones.push(bone);
  }
  const chestIndex=bones.length;
  if(ribcage){const bone=new T.Bone();bone.name="胸骨";ribcage.add(bone);bones.push(bone);}
  const wrists=[],wristIndex=bones.length,handY=(hero===3?-.627:hero===4?-.65:-.61)-armGain;
  if(ribcage)for(let j=0;j<2;j++){
    const wrist=new T.Bone();wrist.position.set((j?1:-1)*.008,handY+.065-elbowY,.033);
    wrist.name=j?"右手腕":"左手腕";joints[j].add(wrist);wrists.push(wrist);bones.push(wrist);
  }
  const shoulders=[],shoulderIndex=bones.length;
  if(ribcage)for(let j=0;j<2;j++){
    const cap=new T.Bone();cap.name=j?"右肩峰":"左肩峰";cap.position.copy(arms[j].position);
    ribcage.add(cap);shoulders.push(cap);bones.push(cap);
  }
  let palm=null,fingers=null,tips=null,thumb=null;
  const fingerIndex=bones.length;
  if(hero===3||hero===0){
    const wrist=wrists[1];
    // Locations are in the right hand's bind frame. Four fingers share two
    // bend axes and remain part of the same opaque skin and draw call.
    fingers=new T.Bone();fingers.name="右掌指节";fingers.position.set(-.008,-.124,.014);
    tips=new T.Bone();tips.name="右手指端";tips.position.set(0,-.061,.010);
    thumb=new T.Bone();thumb.name="右手拇指";thumb.position.set(-.055,-.030,.016);
    wrist.add(fingers,thumb);fingers.add(tips);bones.push(fingers,tips,thumb);
    palm=new T.Object3D();palm.name=hero===0?"螺旋丸掌心":"气弹掌心";palm.position.set(-.008,hero===0?-.117:-.098,hero===0?.254:.084);wrist.add(palm);
  }
  // The clone seal extends the index and middle fingers only. The other
  // two remain folded. Both hands still use the single merged character skin.
  const sealHands=hero===0?wrists.map((wrist,j)=>{
    const side=j?1:-1;
    function bone(parent,label,x,y,z){
      const joint=new T.Bone();joint.name=(j?"右":"左")+label;joint.position.set(x,y,z);
      parent.add(joint);bones.push(joint);return joint;
    }
    const folded=j?fingers:bone(wrist,"屈指掌节",-.008*side,-.124,.014);
    const ends=j?tips:bone(folded,"屈指指端",0,-.061,.010);
    const big=j?thumb:bone(wrist,"拇指",-.055*side,-.030,.016);
    const index=bone(wrist,"结印掌节",-.008*side,-.124,.014),tip=bone(index,"结印指端",0,-.061,.010);
    return {folded,ends,big,index,tip,normal:[bones.indexOf(folded),bones.indexOf(ends),bones.indexOf(big)],
      sign:[bones.indexOf(index),bones.indexOf(tip),bones.indexOf(big)]};
  }):null;
  let effectPalm=palm;
  if(!palm&&wrists[1]){
    effectPalm=new T.Object3D();effectPalm.name="施法掌心";effectPalm.position.set(0,-.105,.072);wrists[1].add(effectPalm);
  }
  const elastic=hero===4?elasticHands(T,root,body,arms,legs,joints,wrists,bones,shoulders):null;
  // Only eye surfaces use this bone. Closing from the upper lid keeps eyebrows and cheeks at rest.
  const lidIndex=bones.length;
  const lids=model.blinks||hero===0||hero===3||hero===4?new T.Bone():null;
  if(lids){lids.name="眼睑";lids.position.y=hero===4?.140:.143;head.add(lids);bones.push(lids);}
  function setBlink(amount){
    if(!lids)return;
    const fraction=bound(amount);
    lids.scale.y=1-.985*fraction;lids.position.z=.0016*fraction;
    if(model.expression?.lid)model.expression.lid.value=lids.scale.y;
    if(model.expression?.portrait){
      const mix=skin.morphTargetInfluences;
      mix[0]=bound(model.expression.smile);mix[1]=fraction;mix[2]=fraction*mix[0];
    }
  }
  // Shoe vertices rotate around the ankle, independently of shin pitch.
  const ankleY=[-.675,0,-.675,-.651,-.735][hero]-legGain;
  const soleDepth=legGain?.108:[.105,0,.099,.115,.10][hero];
  const feet=hero===1?[]:legs.map((leg,j)=>{
    let index=elastic?.sandals[j],ankle=index===undefined?null:bones[index];
    if(!ankle){
      ankle=new T.Bone();ankle.name=j?"右脚踝":"左脚踝";
      ankle.position.y=ankleY-kneeY;joints[j+2].add(ankle);index=bones.length;bones.push(ankle);
    }
    return {leg,knee:joints[j+2],ankle,index,track:{}};
  });
  // Corners of the mouth carry the adjacent cheek as well as the lip ink.
  // Expression therefore survives a three-quarter view and the same skin draw.
  const smileBones=hero===1?[]:[-1,1].map(side=>{
    const bone=new T.Bone();bone.name=side<0?"左颊":"右颊";head.add(bone);
    const index=bones.length;bones.push(bone);return {bone,index,side};
  });
  model.freeHand?.bind(wrists,bones,anchor);
  model.flex?.bind(arms,joints,bones);
  root.updateWorldMatrix(true,true);
  const skeleton=new T.Skeleton(bones);
  // Finger signs stay switchable, with their root attached to the moving forearm.
  for(const node of exclusions){
    if(!node?.isGroup || !arms.includes(node.parent))continue;
    const arm=arms.indexOf(node.parent);(wrists[arm]||joints[arm]).attach(node);
  }
  const point=new T.Vector3();
  const g=model.reusableSkin||mergeBindPose();
  function mergeBindPose(){
    const portraitRanges=[];
    const parts=[],retired=[];
    let count=0,indexCount=0,bodyIndices=0;
    const local=new T.Vector3(),normal=new T.Vector3(),normals=new T.Matrix3();
    root.traverse(mesh=>{
      if(!mesh.isMesh||!mesh.material?.isMeshStandardMaterial||mesh.material.transparent)return;
      let parent=mesh,bind=-1;
      while(parent&&bind===-1){if(exclusions.has(parent))return;bind=anchor.get(parent)??-1;parent=parent.parent;}
      if(bind<0)return;
      // A fitted character keeps the gameplay pivots, sockets and sole calibration.
      // Its torso and head already exist in the downloaded geometry.
      if(model.poseOnly&&bind!==5&&bind!==6){retired.push(mesh);return;}
      const geom=mesh.geometry;
      const total=geom.index?.count??geom.attributes.position.count;
      parts.push({mesh,bind,base:count});
      count+=geom.attributes.position.count;
      indexCount+=total;
      if(!geom.userData.pocketProp)bodyIndices+=total;
    });
    // Size typed streams once. Copying millions of boxed numbers through
    // growing arrays briefly exceeded mobile memory on the larger heads.
    const g=new T.BufferGeometry();
    // 16-bit normal/weight streams are decoded by the GPU. Positions,
    // expression deltas and paint coordinates keep full float precision.
    const compact=!!(model.detailUV&&model.expression?.portrait&&bones.length<=256);
    const field=(name,dim,Type=Float32Array,unit=false)=>{
      const attr=new T.BufferAttribute(new Type(count*dim),dim,unit);
      g.setAttribute(name,attr);
      return attr;
    };
    const out={p:field("position",3),n:field("normal",3,compact?Int16Array:Float32Array,compact),c:field("color",3),
      gloss:field("fieldGloss",1),finish:field("figureFinish",1,Uint8Array),
      bone:field("skinIndex",4,compact?Uint8Array:Uint16Array),weight:field("skinWeight",4,compact?Uint16Array:Float32Array,compact)};
    if(sheet||model.detailUV)out.uv=field("uv",2);
    const ixStream=count>=65536?new Uint32Array(indexCount):new Uint16Array(indexCount);
    // Bulk transform the rigid head, grip and equipment. The body still
    // uses the per-vertex IK weights below. Only plain, non-interleaved
    // streams qualify, so other costume layouts keep their own UV rules.
    function solid(attr,mat,mesh,base,bind){
      const data=mesh.geometry.userData;
      if(!compact||sheet||bind!==2&&bind<7||data.expressionSurface||
         attr.hipBlend||attr.chestWeight||attr.jointSpan||attr.position.count<256||
         ![attr.position,attr.normal,attr.uv,attr.color,attr.figureFinish,attr.fieldGloss].every(
           a=>!a||a.isBufferAttribute&&!a.normalized&&!a.isInterleavedBufferAttribute
         )||attr.position.itemSize!==3||attr.normal.itemSize!==3||
         attr.uv&&attr.uv.itemSize!==2||attr.color&&attr.color.itemSize!==3)return false;
      const p=attr.position.array,n=attr.normal.array,col=attr.color?.array,em=mesh.matrixWorld.elements,en=normals.elements;
      const position=out.p.array,direction=out.n.array,colour=out.c.array,bone=out.bone.array,weight=out.weight.array;
      const gloss=data.fieldGloss??(data.faceUV?.25:data.uniformUV?.11:.15);
      const finish=data.figureFinish??(gloss>=.67?4:data.handJoint?2:gloss>=.22&&gloss<.32&&bind===2?2:1);
      const end=base+attr.position.count;
      if(attr.uv)out.uv.array.set(attr.uv.array,base*2);
      if(attr.fieldGloss)out.gloss.array.set(attr.fieldGloss.array,base);
      else out.gloss.array.fill(gloss,base,end);
      if(attr.figureFinish)out.finish.array.set(attr.figureFinish.array,base);
      else out.finish.array.fill(finish,base,end);
      const {r,g,b}=mat.color;
      for(let i=3*base,j=0,k=4*base;j<p.length;i+=3,j+=3,k+=4){
        const x=p[j],y=p[j+1],z=p[j+2];
        position[i]=em[0]*x+em[4]*y+em[8]*z+em[12];
        position[i+1]=em[1]*x+em[5]*y+em[9]*z+em[13];
        position[i+2]=em[2]*x+em[6]*y+em[10]*z+em[14];
        const X=n[j],Y=n[j+1],Z=n[j+2];
        const a=en[0]*X+en[3]*Y+en[6]*Z,u=en[1]*X+en[4]*Y+en[7]*Z,v=en[2]*X+en[5]*Y+en[8]*Z;
        const len=32767/(Math.sqrt(a*a+u*u+v*v)||1);
        direction[i]=Math.round(a*len);direction[i+1]=Math.round(u*len);direction[i+2]=Math.round(v*len);
        colour[i]=r*(col?col[j]:1);colour[i+1]=g*(col?col[j+1]:1);colour[i+2]=b*(col?col[j+2]:1);
        bone[k]=bone[k+1]=bind;weight[k]=65535;
      }
      return true;
    }
    let next=0,pocket=bodyIndices;
    for(let {mesh,bind,base} of parts){
      const geom=mesh.geometry,attr=geom.attributes,mat=mesh.material;
      if(lids&&geom.userData.lidSide)bind=lidIndex;
      // Offsets are vectors in the sculpt's local axes. Include the scale of the
      // head in bind space, but never translate a displacement or skin it twice.
      if(geom.userData.portraitDeltas)portraitRanges.push({
        base,axes:new T.Matrix3().setFromMatrix4(mesh.matrixWorld),poses:geom.userData.portraitDeltas,source:geom
      });
      normals.getNormalMatrix(mesh.matrixWorld);
      if(!solid(attr,mat,mesh,base,bind))for(let j=0;j<attr.position.count;j++){
        const i=base+j;
        point.fromBufferAttribute(attr.position,j).applyMatrix4(mesh.matrixWorld);out.p.setXYZ(i,point.x,point.y,point.z);
        normal.fromBufferAttribute(attr.normal,j).applyNormalMatrix(normals);out.n.setXYZ(i,normal.x,normal.y,normal.z);
        if(sheet){
          if(geom.userData.robotFaceUV)out.uv.setXY(i,attr.uv.getX(j),.0625+.9375*attr.uv.getY(j));
          else if(hero===1)out.uv.setXY(i,.5,.018);
          else if(geom.userData.uniformUV||geom.userData.strawWeave)out.uv.setXY(i,attr.uv.getX(j),attr.uv.getY(j));
          else if(geom.userData.faceUV)out.uv.setXY(i,attr.uv.getX(j),.5+.5*attr.uv.getY(j));
          else out.uv.setXY(i,5/6,.625);
        }
        if(!sheet&&model.detailUV){
          out.uv.setXY(i,attr.uv?.getX(j)??0,attr.uv?.getY(j)??0);
        }
        const col=attr.color;
        const gloss=attr.fieldGloss?.getX(j) ?? geom.userData.fieldGloss ?? (geom.userData.faceUV ? .25 : geom.userData.uniformUV ? .11 : hero===1 ? .56 : .15);
        out.gloss.setX(i,gloss);
        out.finish.setX(i,attr.figureFinish?.getX(j)??geom.userData.figureFinish??(gloss>=.67?4:hero===1?5:geom.userData.handJoint?2:gloss>=.22&&gloss<.32&&bind===2?2:1));
        out.c.setXYZ(i,mat.color.r*(col?col.getX(j):1),mat.color.g*(col?col.getY(j):1),mat.color.b*(col?col.getZ(j):1));
        const limb=bind-3;
        let first=bind,second=bind,w=0;
        const coat=attr.chestWeight?.getX(j) || 0;
        if(limb>=0 && limb<4){
          local.copy(point).applyMatrix4(inverseLimb[limb]);
          if(limb<2&&compact&&geom.userData.courtArm&&model.flex.weight(out,i,limb,local.y))continue;
          const pivot=limb<2?elbowY:kneeY;
          w=ease((pivot+.064-local.y)/.128);
          second=7+limb;
          if(elastic&&limb>=2&&mesh.userData.sandal){
            second=elastic.sandals[limb-2];w=1;
          }else if(limb>=2&&!elastic&&feet.length&&local.y<ankleY+.055){
            first=7+limb;second=feet[limb-2].index;w=ease((ankleY+.055-local.y)/.086);
          }else if(ribcage && limb<2 && geom.userData.handJoint){
            const finger=attr.castFinger?.getX(j)||0;
            if(finger&&sealHands){
              const hand=sealHands[limb];
              second=(attr.sealDigit.getX(j)?hand.sign:hand.normal)[finger-1];
            }else second=finger?fingerIndex+finger-1:wristIndex+limb;
            w=1;
          }
          else if(ribcage && limb<2 && attr.chestWeight && local.y<handY+.12){
            first=7+limb;second=wristIndex+limb;w=ease((handY+.12-local.y)/.085);
          }
          else if(elastic&&limb<2&&attr.chestWeight&&local.y<elbowY-.055){
            const span=elbowY-.055-(handY+.12),along=bound((elbowY-.055-local.y)/span);
            first=7+limb;second=elastic.bends[limb];w=Math.sin(Math.PI*along)**2;
          }
        }else if(ribcage && bind===1){
          local.copy(point).applyMatrix4(hipRest);
          w=model.detailUV?ease((local.y-.053)/.369):ease((local.y-.12)/.49);second=chestIndex;
        }
        if(bind===2&&geom.userData.expressionSurface&&smileBones.length){
          const x=attr.position.getX(j),y=attr.position.getY(j),z=attr.position.getZ(j);
          const cheek=smileBones[x<0?0:1];
          w=ease((z-.073)/.087)*ease((.109-y)/.108)*ease((y+.095)/.077)*ease((Math.abs(x)+.014)/.097);
          second=cheek.index;
        }
        if(coat>0){
          // Interpolate two short rotations across the cap. Blending the full
          // overhead arm rotation directly with the chest pinches the armpit.
          if(coat>=.5){first=chestIndex;second=shoulderIndex+limb;w=2*(1-coat);}
          else{first=shoulderIndex+limb;second=bind;w=1-2*coat;}
        }
        if(attr.jointSpan){
          const span=attr.jointSpan.getX(j);
          first=bind+(span>=1?1:0);second=first+1;w=span-(first-bind);
        }
        if(attr.hipBlend){first=bind;second=1;w=attr.hipBlend.getX(j);}
        if(compact){
          const j=4*i;
          const q=w>=.99999?0:Math.round(w*65535);
          out.bone.array[j]=w>=.99999?second:first;
          out.bone.array[j+1]=second;
          out.weight.array[j]=65535-q;out.weight.array[j+1]=q;
        }
        else if(w>=.99999){out.bone.setXYZW(i,second,second,0,0);out.weight.setXYZW(i,1,0,0,0);}
        else{out.bone.setXYZW(i,first,second,0,0);out.weight.setXYZW(i,1-w,w,0,0);}
      }
      if(geom.userData.palmBlend){
        // A continuous palm has shared web vertices between adjacent
        // fingers. The sculpt stores relative bones, starting at the wrist.
        const {links,weight}=geom.userData.palmBlend;
        for(let a=0,k=base*4;a<links.length;a++,k++){
          out.bone.array[k]=bind+links[a];
          out.weight.array[k]=compact?weight[a]:weight[a]/65535;
        }
      }
      const ix=geom.index;
      const size=ix?ix.count:attr.position.count;
      const held=geom.userData.pocketProp,start=held?pocket:next;
      if(ix)for(let k=0;k<size;k++)ixStream[start+k]=base+ix.array[k];
      else for(let k=0;k<size;k++)ixStream[start+k]=base+k;
      if(held)pocket+=size;else next+=size;
      retired.push(mesh);
    }
    for(const mesh of retired){mesh.removeFromParent();mesh.geometry.dispose();}
    g.setIndex(new T.BufferAttribute(ixStream,1));
    if(pocket!==bodyIndices)g.userData.setPocketProp=shown=>g.setDrawRange(0,shown?pocket:bodyIndices);
    if(portraitRanges.length){
      g.morphTargetsRelative=true;
      if(model.expression?.pages){
        g.userData.posePages=model.expression.pages(portraitRanges,point);
      }else{
        const morphs=[0,1,2].map(()=>new T.BufferAttribute(new Float32Array(out.p.array.length),3));
        for(const {base,axes,poses} of portraitRanges)poses.forEach((delta,k)=>{
          for(let j=0;j<delta.length;j+=3){
            point.fromArray(delta,j).applyMatrix3(axes);
            morphs[k].setXYZ(base+j/3,point.x,point.y,point.z);
          }
        });
        g.morphAttributes.position=morphs;
      }
      // The lifted cheek and turning lip need their new surface directions.
      // Pack a single signed delta instead of a normal texture per blink pose.
      const change=new T.BufferAttribute(new Int8Array(out.n.array.length),3,true);
      const faced=new T.Vector3();
      for(const {base,source,axes,poses} of portraitRanges){
        const a=source.attributes.position;
        const lifted=a.clone(),temp=new T.BufferGeometry();
        for(let i=0;i<lifted.array.length;i++)lifted.array[i]+=poses[0][i];
        temp.setAttribute('position',lifted);
        temp.setIndex(source.index);patchNormals(T,temp);
        for(let j=0;j<a.count;j++){
          faced.fromBufferAttribute(temp.attributes.normal,j).applyMatrix3(axes).normalize();
          if(faced.lengthSq()<.25)continue;
          normal.fromBufferAttribute(g.attributes.normal,base+j);
          faced.sub(normal).multiplyScalar(.5);
          change.setXYZ(base+j,faced.x,faced.y,faced.z);
        }
        temp.dispose();
      }
      g.setAttribute('smileNormal',change);
    }
    if(compact){
      // The display just needs a conservative frustum bound. Rig and
      // expression motion are already padded on skin.boundingSphere.
      const array=out.p.array;
      const box=new T.Box3();
      for(let i=0;i<array.length;i+=3)box.expandByPoint(point.fromArray(array,i));
      g.boundingSphere=box.getBoundingSphere(new T.Sphere());
      g.boundingSphere.radius+=.08;
    }else g.computeBoundingSphere();
    return g;
  }
  const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.76,metalness:.025,side:T.FrontSide});
  if(sheet)material.map=sheet;
  material.userData.robotFaceSheet=hero===1&&Boolean(sheet);material.userData.riverFigure=true;material.userData.impactUniform={value:0};material.userData.fieldContact={value:new T.Vector3(0,.5,1)};
  material.userData.figureKey={value:new T.Vector3(-13,30,10).normalize()};
  material.onBeforeCompile=shader=>bindImpact(shader,material);material.customProgramCacheKey=()=>"field-celadon-finish-v2";
  const skin=new T.SkinnedMesh(g,material);skin.name="骨架角色";skin.castShadow=true;skin.receiveShadow=true;
  root.add(skin);skin.bind(skeleton);
  skin.boundingSphere=g.boundingSphere.clone();skin.boundingSphere.radius+=elastic?elastic.reach+.4:2.2;
  const ready=[[-.62,-.80],[-.68,-.87],[-.40,-1.02],[-.95,-.93],[-.60,-.69]][hero];
  const direction=new T.Vector3(),rightFoot=new T.Vector3(),pole=new T.Vector3(),upFoot=new T.Vector3(),goal=new T.Vector3();
  const hipInverse=new T.Matrix4(),axes=new T.Matrix4(),hingeTurn=new T.Quaternion(),shoeTurn=new T.Quaternion();
  const lateral=new T.Vector3(1,0,0),shoeAngles=new T.Euler(0,0,0,"YXZ");
  // Use the character's actual sole, including open sandals and thick boots.
  // Eight rim samples and the centroid are baked once from the bind skin.
  const calibration=new T.Matrix4(),worldPoint=new T.Vector3(),soleWorld=new T.Vector3();
  const bindPoints=g.attributes.position.array;
  for(const f of feet){
    let low=Infinity;const sign=f===feet[0]?-1:1;
    for(let i=0;i<bindPoints.length;i+=3){
      if(bindPoints[i]*sign>0&&bindPoints[i+1]<low)low=bindPoints[i+1];
    }
    f.contacts=Array.from({length:8},()=>new T.Vector3());
    f.center=new T.Vector3();const scores=new Array(8).fill(-Infinity);let count=0;
    calibration.copy(f.ankle.matrixWorld).invert();
    for(let i=0;i<bindPoints.length;i+=3){
      if(bindPoints[i+1]>low+.012||bindPoints[i]*sign<=0)continue;
      point.fromArray(bindPoints,i).applyMatrix4(calibration);f.center.add(point);count++;
      for(let j=0;j<8;j++){
        const heading=j*Math.PI/4,score=point.x*Math.sin(heading)+point.z*Math.cos(heading)-1.6*point.y;
        if(score>scores[j]){scores[j]=score;f.contacts[j].copy(point);}
      }
    }
    f.center.multiplyScalar(1/Math.max(1,count));
  }
  const stanceWidth=[.180,0,.160,.239,.192],restDepth=[.158,0,.070,.206,.127];
  function plant(phase,w,action,ground,exhibit=false,between=null){
    if(!feet.length)return;
    if(elastic&&action?.kind==="skill"&&(action.skillIndex===0||action.skillIndex===2))return;
    hip.updateWorldMatrix(true,false);body.updateWorldMatrix(true,false);
    hipInverse.copy(hip.matrixWorld).invert();
    const world=body.matrixWorld.elements,heading=Math.atan2(world[8],world[10]);
    const bodyY=Math.hypot(world[4],world[5],world[6]),bodyZ=Math.hypot(world[8],world[9],world[10]);
    const floor=body.parent.matrixWorld.elements[13],velocity=bound(w),stride=actorStrides[hero]/bodyZ;
    const actionTime=action?bound(action.elapsed/action.windup):0;
    const pushing=action?ease(actionTime/.64)*(1-ease((action.elapsed-action.windup)/Math.max(.04,action.recover))):0;
    const walk=velocity*(1-.81*pushing),gait=exhibit?null:body.userData.fieldGait;
    const lock=gait?.blend||0;
    for(let j=0;j<feet.length;j++){
      const f=feet[j],side=j?1:-1,leg=f.leg,scale=leg.scale;
      const track=footTrack(f.track,phase/(2*Math.PI)+j*.5,stride,hero===2?.57:.54,hero===0?.25:.225);
      const step=gait?.feet[j],chasse=between?.feet[j];
      const pitch=track.roll*walk*(1-lock)+(step?.roll||0)*lock+(chasse?.roll||0);
      const lift=track.lift*walk*bodyY*(1-lock)+(step?.lift||0)*lock+(chasse?.lift||0);
      const toe=pitch>0?.208:.089;
      const ready=model.expression?.portrait&&exhibit;
      const z=-side*(ready?.148:restDepth[hero])*(1-walk)*(exhibit?1.22:1)+track.z*walk;
      goal.set(side*((ready?.184:stanceWidth[hero])+(between?0:.020*pushing)+.014*(1-walk)),0,z).applyMatrix4(body.matrixWorld);
      if(chasse){goal.x+=chasse.x;goal.z+=chasse.z;}
      if(lock){goal.x+=(step.x-goal.x)*lock;goal.z+=(step.z-goal.z)*lock;}
      const gx=goal.x,gz=goal.z,y=ground?ground(gx,gz):floor;
      // Approximate slope along travel with a single extra height sample. The
      // ankle is lifted as the sole pivots from the heel onto the toe.
      const grade=ground?Math.atan2(ground(goal.x+Math.sin(heading)*.18,goal.z+Math.cos(heading)*.18)-y,.18):0;
      goal.y=y+.012+bodyY*(soleDepth*scale.y*Math.cos(pitch)+toe*Math.abs(Math.sin(pitch)) )+lift;
      goal.applyMatrix4(hipInverse);direction.subVectors(goal,leg.position);
      const dist=Math.max(.001,direction.length());direction.multiplyScalar(1/dist);
      const thigh=-kneeY*scale.y,lower=(kneeY-ankleY)*scale.y,lowerZ=(kneeY-ankleY)*scale.z;
      // Physical segment length after the model's non-uniform trouser scaling.
      const delta=lower*lower-lowerZ*lowerZ,b=thigh*lower,c=thigh*thigh+lowerZ*lowerZ-dist*dist;
      const cosine=Math.max(-.98,Math.min(.99998,-c/(b+Math.sqrt(Math.max(.00001,b*b-delta*c)))));
      const bend=Math.acos(cosine),offset=Math.atan2(lowerZ*Math.sin(bend),thigh+lower*cosine);
      pole.set(side*.105,0,1);pole.addScaledVector(direction,-pole.dot(direction)).normalize();
      rightFoot.crossVectors(pole,direction).normalize();upFoot.copy(direction).negate();
      leg.quaternion.setFromRotationMatrix(axes.makeBasis(rightFoot,upFoot,pole));
      leg.quaternion.multiply(hingeTurn.setFromAxisAngle(lateral,-offset));f.knee.rotation.set(bend,0,0);
      f.ankle.position.y=ankleY-kneeY;f.knee.position.y=kneeY;
      // Undo the accumulated hip and shin swing before adding sole roll.
      shoeAngles.set(pitch-grade,heading+side*.084*(1-.74*walk),0,"YXZ");
      shoeTurn.setFromEuler(shoeAngles);
      f.ankle.quaternion.copy(f.knee.getWorldQuaternion(hingeTurn).invert()).multiply(shoeTurn);
      f.ankle.updateWorldMatrix(true,false);
      let low=Infinity;
      for(const sample of f.contacts){
        worldPoint.copy(sample).applyMatrix4(f.ankle.matrixWorld);
        low=Math.min(low,worldPoint.y+(worldPoint.z-gz)*(-Math.cos(heading)*Math.tan(grade))-(worldPoint.x-gx)*Math.sin(heading)*Math.tan(grade));
      }
      soleWorld.copy(f.center).applyMatrix4(f.ankle.matrixWorld);
      const expectedX=gx+bodyZ*(Math.cos(heading)*f.center.x*scale.x+Math.sin(heading)*f.center.z*scale.z);
      const expectedZ=gz+bodyZ*(-Math.sin(heading)*f.center.x*scale.x+Math.cos(heading)*f.center.z*scale.z);
      const dx=expectedX+(gx-expectedX)*lock-soleWorld.x,dy=y+.010+lift-low,dz=expectedZ+(gz-expectedZ)*lock-soleWorld.z;
      // A rotated boot inherits its trousers' non-uniform scale. Correct the
      // last few millimetres in hip space so heel strike uses the drawn sole.
      const m=hipInverse.elements;
      leg.position.x+=m[0]*dx+m[4]*dy+m[8]*dz;
      leg.position.y+=m[1]*dx+m[5]*dy+m[9]*dz;
      leg.position.z+=m[2]*dx+m[6]*dy+m[10]*dz;
    }
  }
  const sockets=arms.map(arm=>arm.position.clone()),axis=new T.Vector3(),pivot=new T.Vector3(0,.23,0);
  const neutral=new T.Quaternion();
  const palmFrame=new T.Quaternion(),desiredPalm=new T.Quaternion(),basis=new T.Matrix4();
  const palmNormal=new T.Vector3(),fingerAxis=new T.Vector3(),acrossHand=new T.Vector3();
  function facePalm(action){
    if(!palm||action?.kind!=="skill"||action.skillIndex!==0)return;
    const t=action.elapsed/action.windup;
    const strength=ease(hero===0?(t-.06)/.59:(t-.46)/.52)*(1-ease((action.elapsed-action.windup-.04)/.19));
    if(!strength)return;
    const wrist=wrists[1],forearm=joints[1];
    // The palm shows its heel to the target and the fingers rise over it.
    // Share the turn with the forearm so the cuff follows the hand.
    forearm.rotateY((hero===0?-.59:-.88)*strength);
    body.getWorldQuaternion(palmFrame);
    palmNormal.set(hero===0?.24:0,hero===0?.76:.095,1).normalize().applyQuaternion(palmFrame);
    fingerAxis.set(-.34,.94,0).applyQuaternion(palmFrame);
    fingerAxis.addScaledVector(palmNormal,-fingerAxis.dot(palmNormal)).normalize().negate();
    acrossHand.crossVectors(fingerAxis,palmNormal).normalize();
    basis.makeBasis(acrossHand,fingerAxis,palmNormal);desiredPalm.setFromRotationMatrix(basis);
    desiredPalm.premultiply(forearm.getWorldQuaternion(palmFrame).invert());
    wrist.quaternion.slerp(desiredPalm,strength);
  }
  function upperMotion(beat,step,action,coil,release){
    const twoHands=action?.kind==="skill"&&action.skillIndex===2;
    const opening=palm&&action?.kind==="skill"&&action.skillIndex===0?
      ease(action.elapsed/Math.max(.01,action.windup*.78))*(1-ease((action.elapsed-action.windup-.04)/.21)):0;
    if(palm){
      fingers.rotation.x=-1.24*(1-opening)-(hero===0?.26*opening:0);tips.rotation.x=-1.32*(1-opening)-(hero===0?.40*opening:0);
      thumb.rotation.set(0,-.36*opening,-.95*opening);
    }
    if(sealHands){
      sealHands[0].folded.rotation.x=-1.24;sealHands[0].ends.rotation.x=-1.32;
      for(const hand of sealHands){
        hand.index.quaternion.copy(hand.folded.quaternion);hand.tip.quaternion.copy(hand.ends.quaternion);
      }
    }
    const turn=(hero===3?.36:hero===4?.28:hero===0?.23:.19)*(twoHands?.42:1);
    ribcage.rotation.set(.017*step-.033*coil+.046*release,
      -.11*beat*step+turn*(.63*coil-release),.021*beat*step+.024*release);
    // Rotate the ribcage about the lower ribs. Hip-local bind coordinates of
    // the head and arms stay valid for every pre-existing pose.
    ribcage.position.copy(pivot).applyQuaternion(ribcage.quaternion).multiplyScalar(-1).add(pivot);
    for(let j=0;j<arms.length;j++){
      const arm=arms[j],side=j?1:-1,home=sockets[j];
      axis.set(0,-1,0).applyQuaternion(arm.quaternion);
      const lift=1+axis.y,forward=axis.z,across=Math.max(0,-side*axis.x);
      arm.position.set(home.x+side*(.011*lift-.042*across),home.y+.049*lift,
        home.z+.061*forward+.021*across);
      const cap=shoulders[j];cap.position.copy(home).lerp(arm.position,.5);
      cap.quaternion.slerpQuaternions(neutral,arm.quaternion,.5);
      cap.scale.y=1+(arm.scale.y-1)*.3;
      const active=j||twoHands?1:.30;
      wrists[j].rotation.set(-.065*coil*active+(j ? .96*opening : 0),side*(.19+.12*coil*active-.61*release*active),
        side*(.034+.049*coil*active-.035*release));
    }
  }
  const elbowsOut=new T.Vector3(),elbowSite=new T.Vector3(),wristSite=new T.Vector3(),fore=new T.Vector3(),down=new T.Vector3(0,-1,0);
  const armTurn=new T.Quaternion(),foreTurn=new T.Quaternion(),handTurn=new T.Quaternion();
  function cloneSeal(amount){
    if(!sealHands||amount<=0)return;
    for(let j=0;j<2;j++){
      const side=j?1:-1,arm=arms[j],elbow=joints[j],wrist=wrists[j],digit=sealHands[j];
      wristSite.set(j?.047:-.140,j?.508:.663,j?.338:.378);
      fore.subVectors(wristSite,arm.position);
      const distance=fore.length(),first=-elbowY,second=wrist.position.length();
      fore.divideScalar(distance);
      const along=(first*first-second*second+distance*distance)/(2*distance);
      elbowsOut.set(side*.70,-.76,.05);elbowsOut.addScaledVector(fore,-elbowsOut.dot(fore)).normalize();
      elbowSite.copy(fore).multiplyScalar(along).addScaledVector(elbowsOut,Math.sqrt(Math.max(0,first*first-along*along)));
      armTurn.setFromUnitVectors(down,axis.copy(elbowSite).normalize());
      fore.subVectors(wristSite,arm.position).sub(elbowSite).normalize();
      foreTurn.setFromUnitVectors(axis.copy(wrist.position).normalize(),fore);
      arm.quaternion.slerp(armTurn,amount);
      elbow.quaternion.slerp(handTurn.copy(armTurn).invert().multiply(foreTurn),amount);
      fingerAxis.set(j?.045:-.994,j?-.995:-.108,j?-.072:-.026).normalize();
      palmNormal.set(j?-.32:.09,j?.012:-.73,j?.95:.68);
      palmNormal.addScaledVector(fingerAxis,-fingerAxis.dot(palmNormal)).normalize();
      acrossHand.crossVectors(fingerAxis,palmNormal).normalize();
      handTurn.setFromRotationMatrix(basis.makeBasis(acrossHand,fingerAxis,palmNormal));
      wrist.quaternion.slerp(foreTurn.invert().multiply(handTurn),amount);
      digit.index.rotation.x*=1-.98*amount;digit.tip.rotation.x*=1-.97*amount;
      digit.big.rotation.z+=side*.30*amount;
      shoulders[j].quaternion.slerpQuaternions(neutral,arm.quaternion,.5);
    }
  }
  function pose(phase,weight,action,clock){
    if(lids&&Number.isFinite(clock)){
      const at=(clock+hero*.53)%(3.9+hero*.19);
      const closing=at<.070?ease(at/.070):1-ease((at-.070)/.135);
      setBlink(action?0:closing);
    }
    const beat=Math.sin(phase),w=bound(weight||0);
    let coil=0,release=0,left=0,right=0,stance=0;
    if(action&&Number.isFinite(action.elapsed)){
      const wind=Math.max(.001,action.windup),duration=Math.max(wind+.001,action.duration);
      const at=action.elapsed/wind;
      const fade=action.elapsed<=wind?1:1-ease((action.elapsed-wind)/(duration-wind));
      coil=ease(at/.57)*(1-ease((at-.68)/.32))*fade;
      release=ease((at-.66)/.34)*fade;
      if(action.kind==="attack"){
        const recovery=Math.max(0,(action.elapsed-wind)/(duration-wind));
        coil=.92*ease(at/.64)*(1-ease((at-.63)/.37));
        release=ease((at-.62)/.38)*(1-ease((recovery-.13)/.87));
      }
      right=action.kind==="attack"||action.skillIndex===0?1:.74;
      left=hero===1||hero===3&&action.skillIndex===2?.78:.35;
      stance=fade;
    }
    const breath=Number.isFinite(clock)?Math.sin(clock*2.18+hero):0;
    for(const cheek of smileBones){
      const open=model.expression?model.expression.smile:hero===4?.50+.16*breath+release*.70:hero===0?.08+.18*breath+release*.57:hero===2?.27+.16*breath-.25*coil:.09-.31*coil;
      cheek.bone.position.set(cheek.side*.016*open,(cheek.side>0&&hero===2?1.5:1)*.016*open-.010*coil,.004*open);
    }
    joints[0].rotation.set(ready[0]+beat*w*.17-coil*left*.72+release*left*.56,0,-.08);
    joints[1].rotation.set(ready[1]-beat*w*.17-coil*right*.78+release*right*.73,0,.08);
    elastic?.reset(action?.kind==="skill"&&(action.skillIndex===0||action.skillIndex===2));
    if(ribcage)upperMotion(beat,w,action,coil,release);
    if(hero!==1)for(let j=0;j<2;j++){
      const side=j?1:-1,carry=Math.cos(phase+.09)*side;
      const running=hero===0?-.32-.18*carry:hero===2?-.68-.22*carry:-1.06-.23*carry;
      const joint=joints[j];joint.rotation.x+=(running-joint.rotation.x)*w*(1-stance);
    }

  }
  return {pose,plant,feet,wrists,shoulders,cloneSeal,joints,skin,palm,effectPalm,facePalm,setBlink:lids?setBlink:null,brace:elastic?.brace,strike:elastic?.strike,knuckles:elastic?.knuckles,dispose(){skeleton.dispose();}};
}
