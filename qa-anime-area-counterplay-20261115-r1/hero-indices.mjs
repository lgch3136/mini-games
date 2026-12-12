// Both mesh families delta-code each column of triangle indices. Older
// files stay small. Full resolution sculpts can pass the 16 bit boundary
// without seams or a second draw call. Validate the full stream *before*
// allocating vertex attributes to reject truncated or malformed packages.
export const FITTED=0x43505431, FITTED_HD=0x43505432;
export const STUDY=0x53545634, STUDY_HD=0x53545635;
export function readTriangles(view,vertices,faces,start){
  const version=view.getUint32(0);
  const wide=version===FITTED_HD||version===STUDY_HD;
  const bytes=wide?4:2;
  if(!wide&&version!==FITTED&&version!==STUDY)throw Error("角色几何版本不兼容");
  if(!Number.isSafeInteger(vertices)||!Number.isSafeInteger(faces)||!Number.isSafeInteger(start)||
     vertices<8||faces<1||start<4||(!wide&&vertices>65535)||start+3*bytes*faces!==view.byteLength)
    throw Error("模型网格与索引长度不符");
  const index=wide?new Uint32Array(3*faces):new Uint16Array(3*faces);
  for(let k=0;k<3;k++){
    let last=0;
    for(let i=0;i<faces;i++,start+=bytes){
      last=wide?(last+view.getUint32(start,true))>>>0:(last+view.getUint16(start,true))&0xffff;
      if(last>=vertices)throw Error("模型索引越界");
      index[3*i+k]=last;
    }
  }
  return index;
}
