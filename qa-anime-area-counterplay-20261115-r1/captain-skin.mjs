import {bindImpact} from "./surface-impact.mjs?v=likeness1";

// The authoring mesh is already unwrapped and smoothed. No camera-relative
// portrait blending, normal generation or three-view registration at runtime.
export function readCaptain(T,data) {
  const d=new DataView(data),height=d.getFloat32(4,true),anchors=[];
  const count=d.getUint32(200,true),faces=d.getUint32(204,true);
  if(count<8||count>65535||data.byteLength!==208+16*count+6*faces)throw Error("草帽船长网格不完整");
  for(let i=0;i<16;i++)anchors.push(new T.Vector3().fromArray(new Float32Array(data,8+i*12,3)).multiplyScalar(height));
  let offset=208;
  function unpack(rows,cols,scale) {
    const out=new Float32Array(rows*cols);
    for(let k=0;k<cols;k++){let v=0;for(let i=0;i<rows;i++){v+=d.getInt16(offset,true);offset+=2;out[i*cols+k]=v/scale;}}
    return out;
  }
  const rest=unpack(count,3,24000),positions=rest.map(x=>x*height);
  const normals=new Int8Array(count*3);
  for(let axis=0;axis<3;axis++)for(let i=0;i<count;i++)normals[i*3+axis]=d.getInt8(offset++);
  const uv=unpack(count,2,32767),joints=new Uint8Array(count*4),weights=new Uint8Array(count*4);
  for(let k=0;k<2;k++)for(let i=0;i<count;i++)joints[4*i+k]=d.getUint8(offset++);
  for(let i=0;i<count;i++){weights[4*i]=d.getUint8(offset++);weights[4*i+1]=255-weights[4*i];}
  const index=new Uint16Array(3*faces);
  for(let k=0;k<3;k++){let v=0;for(let i=0;i<faces;i++){v=(v+d.getUint16(offset,true))&65535;offset+=2;index[i*3+k]=v;}}
  const g=new T.BufferGeometry();
  g.setIndex(new T.BufferAttribute(index,1));g.setAttribute("position",new T.BufferAttribute(positions,3));
  g.setAttribute("studyRest",new T.BufferAttribute(rest,3));g.setAttribute("uv",new T.BufferAttribute(uv,2));
  g.setAttribute("normal",new T.BufferAttribute(normals,3,true));g.setAttribute("skinIndex",new T.BufferAttribute(joints,4));
  g.setAttribute("skinWeight",new T.BufferAttribute(weights,4,true));
  g.computeBoundingSphere();g.userData.sharedStudy=true;
  return {geometry:g,anchors,height,captain:true};
}
export function captainMaterial(T,study) {
  const mat=new T.MeshStandardMaterial({map:study.map,roughness:.82,metalness:.015,side:T.DoubleSide});
  mat.userData.studyFigure=true;mat.userData.impactUniform={value:0};mat.userData.fieldContact={value:new T.Vector3(0,1,0)};
  mat.onBeforeCompile=shader=>{
    shader.vertexShader="varying vec3 dyeNormal;\n"+shader.vertexShader.replace("#include <project_vertex>","#include <project_vertex>\ndyeNormal=inverseTransformDirection(normalize(transformedNormal),viewMatrix);");
    shader.fragmentShader="varying vec3 dyeNormal;\n"+shader.fragmentShader.replace("#include <tonemapping_fragment>",`
      vec3 n=normalize(dyeNormal);float key=smoothstep(-.45,.8,dot(n,normalize(vec3(-.42,.72,.52))));
      vec3 dyed=diffuseColor.rgb*mix(vec3(.65,.71,.82),vec3(1.10,1.045,.98),key);
      gl_FragColor.rgb=mix(gl_FragColor.rgb,dyed,.65);
      #include <tonemapping_fragment>`);
    bindImpact(shader,mat);
  };
  return mat;
}
