import {cutCostume,cutLine,patternTools} from "./pattern-room.mjs?v=courtface1";
// Pattern pieces are built in thousandths of stature, then sewn into the
// shared skinned buffer once per LOD. No added children, textures or draws.
export function tailor(T,study,near){
  if(!study.captain)return;
  const {geometry:g,id}=study,a=g.attributes,n=a.position.count;
  const scale=near?65535:255;
  const points=[],normals=[],indices=[],uv=[],colors=[],bones=[],weights=[],rgb=new T.Color();
  const v=(...p)=>new T.Vector3(...p),tau=2*Math.PI,segments=near?40:18;
  function sew(shape,origin,size,dye,gloss=.2,bone=2){
    const start=n+points.length/3,m=shape.attributes;
    rgb.setHex(dye);
    const p=v(),sn=v();
    for(let i=0;i<m.position.count;i++){
      p.fromBufferAttribute(m.position,i).multiply(size).add(origin).multiplyScalar(.001);
      sn.fromBufferAttribute(m.normal,i).divide(size).normalize();
      points.push(p.x,p.y,p.z);normals.push(Math.round(127*sn.x),Math.round(127*sn.y),Math.round(127*sn.z));
      if(typeof bone==='function'){
        const [a,b,t]=bone(p.x*1000,p.y*1000,p.z*1000);
        const w=Math.min(255,Math.max(0,Math.round(255*t)));bones.push(a,b,0,0);weights.push(w,255-w,0,0);
      }else{bones.push(bone,0,0,0);weights.push(255,0,0,0);}
      const tone=m.tint?.getX(i)??1;
      colors.push(Math.min(scale,Math.round(rgb.r*scale*tone)),Math.min(scale,Math.round(rgb.g*scale*tone)),Math.min(scale,Math.round(rgb.b*scale*tone)));
      uv.push(cutting?-2:-1,gloss);
    }
    for(const k of shape.index.array)indices.push(start+k);
    shape.dispose();
  }
  const {bead,cord}=patternTools(T,sew,near);
  function ellipse(row,t){
    const [y,rx,rz,cz,sag=0]=row;
    return [rx*Math.sin(t),y-sag*Math.cos(t),cz+rz*Math.cos(t)];
  }
  function collar(rows,color,gloss=.13,bone=2){
    const p=[],ix=[];
    for(let i=0;i<rows.length;i++)for(let j=0;j<segments;j++){
      p.push(...ellipse(rows[i],tau*j/segments));
      if(i===0)continue;
      const f=(i-1)*segments+j,h=(i-1)*segments+(j+1)%segments;
      ix.push(f,h,f+segments,h,h+segments,f+segments);
    }
    const shell=new T.BufferGeometry();shell.setAttribute("position",new T.Float32BufferAttribute(p,3));shell.setIndex(ix);shell.computeVertexNormals();
    sew(shell,v(),v(1,1,1),color,gloss,bone);
  }
  const braid=(row,w,dye,g=.25,b=2)=>cord(Array.from({length:16},(_,j)=>ellipse(row,j*tau/16)),w,dye,g,b,true);
  if(id===0||id===2){
    // Gather the old inner band into the facing. The headband shares this
    // island but follows the head, not the chest.
    for(let i=0;i<n;i++){
      const px=a.uv.getX(i)*1024,py=(1-a.uv.getY(i))*2304;
      if(px<388||px>754||py<321||py>435||a.skinIndex.getX(i)!==2)continue;
      const rest=a.studyRest,rx=rest.getX(i)*.74,rz=rest.getZ(i)*.73;
      const ny=Math.min(rest.getY(i),id===0?.796:.801);
      rest.setXYZ(i,rx,ny,rz);a.position.setXYZ(i,rx*study.height,ny*study.height,rz*study.height);
    }
  }
  let cutting=near;
  if(near){
    cutCostume(T,id,study.anchors,study.height,{sew,v,cord,bead});
    cutting=false;
  }else if(id===0){
    const lip=[836,39,40,-3,4];
    collar([[783,50,47,-14,7],[793,53,47,-11,6],[813,48,43,-7,5],lip,[837,36,37,-4,4],[815,40,36,-4,5],[795,28,29,-3]],0x242736);
    if(near)for(let i=1;i<28;i++){
      const t=tau*i/28;
      cord([ellipse([797,53,47,-10,6],t),ellipse([813,48,43,-7,5],t),ellipse(lip,t)],.94,0x383745,.19);
    }
    braid(lip,1.62,0x494858);braid([797,53,47,-10,6],1.46,0x111621);
    for(const s of [-1,1])cord([[s*3.7,823,42],[s*3.7,801,40],[s*3.7,784,36],[s*3.3,765,44],[s*3.2,735,52],[s*3,689,56]],1.3,0x181c28);
    bead([0,791,39],[4.7,6,2.3],0xb2adb1,.76);
    cord([[-2.6,790,41],[-2.5,777,46],[2.5,777,46],[2.6,790,41]],1.3,0xe2d6ba,.76);
    if(near)for(let y=801;y<824;y+=3.5)cord([[-2.1,y,41.8],[2.1,y,42.4]],.77,0xa5a3a1,.74);
  }else if(id===2){
    const top=[871,54,51,-5,8];
    collar([[770,54,60,-14],[789,62,54,-11,3],[811,57,51,-8,4],[839,58,54,-5,5],top,[872,50,48,-6,8],[869,45,46,-5,8],[808,44,39,-6,4]],0x242437);
    braid(top,1.36,0x4b475d);braid([792,61,55,-10,3],1.7,0x191c2b);
    const seam=[[19,860,43],[20,839,46],[19,820,43],[16,800,43]];
    cord(seam,2.1,0x141421);cord(seam.map(([x,y,z])=>[x+2.6,y,z]),.87,0x45445c);
    for(const [x,y,z] of [[10,831,49],[8,811,46]]){
      bead([x,y,z],[3.9,3.9,1.6],0x69573c,.74);
      bead([x,y+.38,z+.86],[2.8,2.8,1.4],0xe2c58a,.77);
    }
  }else if(id===5){
    const sky=0xdddfe9;
    collar([[666,58,58,-14,2],[677,56,55,-13,2],[689,48,51,-13,3],[692,44,48,-14,4],[689,40,45,-14,4]],sky);
    for(const s of [-1,1]){
      cord([[s*49,674,19],[s*61,647,15],[s*35,616,41],[s*39,608,40],[s*6,538,60]],1.5,0x161d3c);
      bead([s*19,664,50],[19,14.4,8.2],0x9e2333,.35);
      cord([[s*5,667,56],[s*17,672,57],[s*32,674,53]],1.15,0xd24b53);
    }
    bead([0,663,55],[9.1,10.3,8.3],0xc33641,.33);
    bead([0,658,61],[5,3,2],0x8f2331);
  }else if(id===4){
    // A bound edge instead of a paper thin hat viewed in profile.
    const brim=Array.from({length:near?40:20},(_,i)=>{
      const t=tau*i/(near?40:20),wave=1.6*Math.sin(11*t+.3)+.7*Math.cos(19*t);
      return [114.21*Math.sin(t),916+2.15*Math.cos(2*t)+48.72*Math.cos(t)+1.12*Math.sin(8*t+.3)+.33*Math.cos(21*t),-15+97.51*Math.cos(t)];
    });
    cord(brim,2.55,0xbb7d3f,.22,3,true);
    if(near)cord(brim.map(([x,y,z])=>[x,y+1.87,z]),1.02,0xf2c980,.27,3,true);
    for(const s of [-1,1]){
      cord([[s*29,778,-1],[s*29,768,12],[s*34,744,29],[s*36,714,33],[s*39,672,39],[s*41,629,44]],1.6,0x852028);
    }
    for(const [x,y,z] of [[-37,759,26],[-39,731,38],[-42,697,43],[-46,663,39],[-53,628,44]]){
      bead([x,y,z],[5.9,5.8,3.9],0xba712f,.68);
      bead([x-.4,y+.34,z+1.33],[4.8,4.9,3.4],0xfed981,.76);
    }
  }
  // The source scan joins the fingers into flat fans. Retire only faces
  // beyond the wrist cuff. All five new digits keep the existing hand pivot.
  const retained=[],pos=a.studyRest,old=g.index.array,wristY=study.anchors[6].y/study.height;
  for(let i=0;i<old.length;i+=3){
    let remove=false;
    for(let c=0;c<3;c++){
      const k=old[i+c],bone=a.skinIndex.getX(k);
      if(near){
        const garment=a.uv.getY(k)<(id===4?.5:2/3);
        const arm=bone>=4&&bone<=9;
        if(arm||(garment&&1000*pos.getY(k)>cutLine[id])){remove=true;break;}
        // Old facing is folded down into the bespoke high collar.
        const trim=bone===2&&a.uv.getX(k)>.377&&a.uv.getY(k)>.81&&a.uv.getY(k)<.86;
        if(trim&&(id===0||id===2)){remove=true;break;}
      }
      if((bone===6||bone===9)&&pos.getY(k)<wristY-.003){remove=true;break;}
    }
    if(!remove)retained.push(old[i],old[i+1],old[i+2]);
  }
  for(const side of [-1,1]){
    const bone=side<0?6:9,w=study.anchors[bone].clone().multiplyScalar(1000/study.height);
    const ox=w.x,oy=w.y,oz=id===5?7:id===4?11:6;
    const folded=id===4||id===0&&side===1,pointing=id===5&&side===1;
    const k=id===5?1.11:id===4?1.02:1;
    const tone=id===4?0xe1a172:id===2?0xe8bb9b:id===5?0xf0be96:0xe7af82;

    const local=(x,d,z)=>[ox+x*side*k,oy-d*k,oz+z*k];
    function digit(path,radii,dye){
      const curve=new T.CatmullRomCurve3(path.map(p=>v(...p)));
      const cuts=near?13:6,sides=near?10:6;
      const ring=curve.computeFrenetFrames(cuts,false),buf=[],ix=[];
      for(let j=0;j<=cuts;j++){
        const p=curve.getPointAt(j/cuts),u=j/cuts*(radii.length-1),s=Math.min(Math.floor(u),radii.length-2);
        const radius=k*(radii[s]+(radii[s+1]-radii[s])*(u-s));
        for(let i=0;i<sides;i++){
          const t=tau*i/sides;
          const q=p.clone().addScaledVector(ring.normals[j],radius*Math.sin(t)).addScaledVector(ring.binormals[j],radius*Math.cos(t));
          buf.push(q.x,q.y,q.z);
          if(!j)continue;
          const base=(j-1)*sides,a=base+i,b=base+(i+1)%sides;
          ix.push(a,a+sides,b,b,a+sides,b+sides);
        }
      }
      const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(buf,3));
      geo.setIndex(ix);geo.computeVertexNormals();sew(geo,v(),v(1,1,1),dye,.19,bone);
    }
    bead(local(0,5,0),[14.8*k,18*k,19*k],tone,.17,bone);
    bead(local(1,22,0),[12.9*k,22*k,22.4*k],tone,.18,bone);
    if(id!==4){
      const dye=id===5?0xe0e4e8:id===0?0x1a202b:0x252538;
      const width=id===5?22:id===0?17:19;
      bead(local(0,-6,0),[width,11,width+4],dye,.25,bone);
      sew(new T.CylinderGeometry(1.02,.96,16,near?20:10),v(ox,oy+2,oz),v(width,1,width+3),dye,.27,bone);
      if(id===5&&side===1){
        bead(local(0,-8,19),[14,13,6],0x70727d,.83,bone);
        bead(local(0,-8,24),[11,10,3],0x273650,.66,bone);
        cord([local(-6,-12,26),local(0,-8,27),local(0,-2,26)],1.0,0xf1dbaa,.76,bone);
      }
    }
    for(let j=0;j<4;j++){
      const z=14.9-j*9.85,scale=[.94,1,.91,.77][j],base=33+(j===3?-4:0);
      const bend=folded?1:pointing?(j===0?.05:j===1?.29:.96):id===2&&side===1?(j<2?.1:.89):.33+j*.09;
      const radius=[5.45,5.44,5.01,4.7][j],path=[local(3,base-9,z*.84),local(4,base,z)];
      let x=4,y=base;
      for(const [segment,theta] of [[17,.64],[13,2.04],[9,3.15]]){
        x-=Math.sin(bend*theta-.11)*segment*scale;
        y+=Math.cos(bend*theta-.11)*segment*scale;
        path.push(local(x,y,z+(1.5-j)*2.0*(1-bend)*(y-base)/36));
      }
      digit(path,[radius*1.13,radius,1.02*radius,.89*radius,.92*radius,.78*radius,.71*radius,.10],tone);
      if(near){
        bead(local(5,base-1,z),[5.24*k,6*k,5.43*k],tone,.19,bone);
        if(bend<.32)bead([path[4][0]+side*3,path[4][1]+3,path[4][2]],[.9,3.3,2.48],0xf1c4ae,.32,bone);
      }
    }
    bead(local(-6,20,13),[8.3*k,14.4*k,10.4*k],tone,.19,bone);
    digit([local(-5,14,10),local(-12,22,20),local(-18,32,folded?17:26),local(-19,39,folded?4:24)],
      [8.3,7.9,6.4,6.2,5.1,1.7],tone);
  }

  function concat(name,tail){
    const source=a[name],ArrayType=source.array.constructor,out=new ArrayType(source.array.length+tail.length);
    out.set(source.array);out.set(tail,source.array.length);
    g.setAttribute(name,new T.BufferAttribute(out,source.itemSize,source.normalized));
  }
  concat("studyRest",points);concat("position",points.map(x=>x*study.height));concat("skinIndex",bones);
  concat("skinWeight",weights);concat("normal",normals);concat("uv",uv);
  const ArrayOfColor=near?Uint16Array:Uint8Array;
  const pigment=new ArrayOfColor(3*n+colors.length);pigment.fill(scale,0,n*3);pigment.set(colors,3*n);
  g.setAttribute("color",new T.BufferAttribute(pigment,3,true));
  const index=n+points.length/3<65536?new Uint16Array(retained.length+indices.length):new Uint32Array(retained.length+indices.length);
  index.set(retained);index.set(indices,retained.length);g.setIndex(new T.BufferAttribute(index,1));
  g.computeBoundingSphere();g.userData.trims=indices.length/3;
}
