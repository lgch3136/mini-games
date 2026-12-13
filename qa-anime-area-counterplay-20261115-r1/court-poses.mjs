// A smile, a blink and their corrective shape only address a small part
// of the portrait. WebGL2 can sample the exact same local displacements
// without materialising three RGBA32F layers over the player and racket.
// Keep the conventional Three.js morphs for the editor and Blender export.
const width=512,channels=3;
export function makePosePages(ranges,point) {
  // A span is [first vertex in the indexed draw, length, first texel].
  // Use the original indices. No welding of the mouth, eyelid or hair seams.
  const spans=new Int32Array(channels*3);
  let n=0;
  for(let pose=0;pose<channels;pose++){
    let start=Infinity,end=0;
    for(const {base,poses} of ranges){
      const a=poses[pose];
      if(!a)continue;
      // Keep a contiguous GPU lookup, trimming only the stationary ends.
      // The closed neck and skull can share a patch with moving cheeks.
      let lo=0,hi=a.length;
      while(lo<hi && a[lo]===0)lo++;
      if(lo===hi)continue;
      while(a[hi-1]===0)hi--;
      start=Math.min(start,base+Math.floor(lo/3));
      end=Math.max(end,base+Math.ceil(hi/3));
    }
    if(!Number.isFinite(start)||end<=start)throw new Error("缺少面部表情");
    spans.set([start,end-start,n],3*pose);
    n+=end-start;
  }
  const pixels=new Float32Array(width*Math.ceil(n/width)*4);
  for(const {base,axes,poses} of ranges){
    poses.forEach((delta,k)=>{
      const offset=spans[3*k]-base;
      const from=Math.max(0,offset),to=Math.min(delta.length/3,offset+spans[3*k+1]);
      let i=4*(spans[3*k+2]+from-offset);
      for(let j=from*3;j<to*3;j+=3,i+=4){
        point.fromArray(delta,j).applyMatrix3(axes);
        pixels[i]=point.x;
        pixels[i+1]=point.y;
        pixels[i+2]=point.z;
      }
    });
  }
  return {spans,pixels};
}
export function validPages(data,count) {
  if(!(data?.spans instanceof Int32Array)||data.spans.length!==channels*3||
     !(data.pixels instanceof Float32Array))return false;
  let n=0;
  for(let i=0;i<channels*3;i+=3){
    const start=data.spans[i],len=data.spans[i+1];
    if(start<0||len<1||start+len>count||data.spans[i+2]!==n)return false;
    n+=len;
  }
  return data.pixels.length===4*width*Math.ceil(n/width);
}

const pages=`
uniform highp sampler2D posePages;
uniform highp ivec3 poseSpan[3];
uniform vec3 poseWeight;
vec3 applyPose(vec3 original) {
  for(int k=0;k<3;k++) {
    int id=gl_VertexID-poseSpan[k].x;
    if(id>=0 && id<poseSpan[k].y && poseWeight[k]!=0.){
      int cell=poseSpan[k].z+id;
      ivec2 uv=ivec2(cell%${width},cell/${width});
      original+=texelFetch(posePages,uv,0).xyz*poseWeight[k];
    }
  }
  return original;
}
`;
// Use the same code before skinning in the colour and sun-shadow passes.
// The ordinary morph marker remains in place until the lid shader has
// inserted its positional correction immediately *after* the marker.
function bindPass(material,uniforms,beauty){
  const prepare=material.onBeforeCompile;
  const key=material.customProgramCacheKey();
  material.customProgramCacheKey=()=>key+"-court-shapes-1";
  material.onBeforeCompile=function(shader,renderer){
    prepare.call(this,shader,renderer);
    Object.assign(shader.uniforms,uniforms);
    let code=shader.vertexShader.replace("#include <morphtarget_vertex>","transformed=applyPose(transformed);");
    if(beauty){
      code="attribute vec3 smileNormal;\n"+code.replace("#include <beginnormal_vertex>",
        "#include <beginnormal_vertex>\nobjectNormal+=2.*smileNormal*poseWeight.x;");
    }
    shader.vertexShader=pages+code;
  };
}

export function bindPosePages(T,skin) {
  const {spans,pixels}=skin.geometry.userData.posePages;
  const map=new T.DataTexture(pixels,width,pixels.length/(width*4),T.RGBAFormat,T.FloatType);
  map.name="保罗 · 笑容与眼睑";
  map.needsUpdate=true;
  // The bind geometry is cached, but controls and GL handles are per actor.
  const weights=skin.morphTargetInfluences=[0,0,0];
  const uniforms={posePages:{value:map},poseSpan:{value:spans},poseWeight:{value:weights}};
  bindPass(skin.material,uniforms,true);
  const depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking});
  bindPass(depth,uniforms,false);
  skin.customDepthMaterial=depth;
  return ()=>{map.dispose();depth.dispose();};
}
