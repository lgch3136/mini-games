export const assets=[
  [new URL("./assets/rig-naruto-field.webp?v=6029465dee31",import.meta.url).href,new URL("./assets/rig-naruto-lane.mesh?v=e2d9bd108f3d",import.meta.url).href,null,new URL("./assets/rig-naruto-court.mesh?v=6ed4c4d8fdb4",import.meta.url).href,new URL("./assets/rig-naruto-dyes.webp?v=844e625667b5",import.meta.url).href],
  null,
  [new URL("./assets/rig-gojo-field.webp?v=1837cf89b0df",import.meta.url).href,new URL("./assets/rig-gojo-lane.mesh?v=47ac2ed92a3a",import.meta.url).href,null,new URL("./assets/rig-gojo-court.mesh?v=7b460c98b2bd",import.meta.url).href,new URL("./assets/rig-gojo-dyes.webp?v=cea8305546d8",import.meta.url).href],
  [new URL("./assets/study-goku.webp?v=a8275333a971",import.meta.url).href,new URL("./assets/field-goku.mesh?v=d54bfcc7a216",import.meta.url).href,new URL("./assets/study-goku.mesh?v=dd8b60ac1703",import.meta.url).href,new URL("./assets/exhibit-goku.mesh?v=d00375e30b14",import.meta.url).href,new URL("./assets/exhibit-goku.webp?v=29764618cbbf",import.meta.url).href,new URL("./assets/fighter-paint.webp?v=683566a07e08",import.meta.url).href],
  [new URL("./assets/captain-field-dyes.webp?v=76bf0287c7a7",import.meta.url).href,new URL("./assets/captain-lane.mesh?v=94d7d0b447bf",import.meta.url).href,null,new URL("./assets/captain-gallery.mesh?v=8a22dc6b548d",import.meta.url).href,new URL("./assets/captain-dyes.webp?v=86c4c1d84c52",import.meta.url).href],
  [new URL("./assets/rig-conan-field.webp?v=c99f49bc51dd",import.meta.url).href,new URL("./assets/rig-conan-lane.mesh?v=c6898c4dad15",import.meta.url).href,null,new URL("./assets/rig-conan-court.mesh?v=2f8039f5220b",import.meta.url).href,new URL("./assets/rig-conan-dyes.webp?v=a9321ea709a2",import.meta.url).href],
  null
];
// Start the selected transfer alongside the ES module graph. Keep one pending
// pair and share it with the decoder, including in browsers with no disk cache.
const resident=new Set();
export function galleryResident(id,ready){if(ready)resident.add(id);else resident.delete(id);}
let pending=null;
export function primeGallery(id){
  const list=assets[id];
  if(resident.has(id)||!list||list[3].startsWith("data:"))return;
  if(pending?.id===id)return;
  if(pending){pending.abort.abort();pending=null;}
  const abort=new AbortController(),image=new Image();image.src=list[5]||list[4];
  // The fitted martial uniform builds directly from the sixteen pivots.
  const bytes=list[5]?Promise.resolve(null):fetch(list[3],{signal:abort.signal}).then(r=>{if(!r.ok)throw Error("模型下载失败");return r.arrayBuffer();});
  const painted=image.decode().then(()=>image);
  bytes.catch(()=>{});painted.catch(()=>{});
  pending={id,abort,bytes,painted};
}
export function takeGallery(id){
  if(pending?.id!==id)return null;
  const value=pending;pending=null;return value;
}
