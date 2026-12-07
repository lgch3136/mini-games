export const assets=[
  [new URL("./assets/study-naruto.webp",import.meta.url).href,new URL("./assets/field-naruto.mesh",import.meta.url).href,new URL("./assets/study-naruto.mesh",import.meta.url).href,new URL("./assets/exhibit-naruto.mesh",import.meta.url).href,new URL("./assets/exhibit-naruto.webp",import.meta.url).href],
  null,
  [new URL("./assets/study-gojo.webp",import.meta.url).href,new URL("./assets/field-gojo.mesh",import.meta.url).href,new URL("./assets/study-gojo.mesh",import.meta.url).href,new URL("./assets/exhibit-gojo.mesh",import.meta.url).href,new URL("./assets/exhibit-gojo.webp",import.meta.url).href],
  [new URL("./assets/study-goku.webp",import.meta.url).href,new URL("./assets/field-goku.mesh",import.meta.url).href,new URL("./assets/study-goku.mesh",import.meta.url).href,new URL("./assets/exhibit-goku.mesh",import.meta.url).href,new URL("./assets/exhibit-goku.webp",import.meta.url).href],
  [new URL("./assets/captain-field-dyes.webp",import.meta.url).href,new URL("./assets/captain-field.mesh",import.meta.url).href,null,new URL("./assets/captain-gallery.mesh",import.meta.url).href,new URL("./assets/captain-dyes.webp",import.meta.url).href],
  [new URL("./assets/study-conan.webp",import.meta.url).href,new URL("./assets/field-conan.mesh",import.meta.url).href,new URL("./assets/study-conan.mesh",import.meta.url).href,new URL("./assets/exhibit-conan.mesh",import.meta.url).href,new URL("./assets/exhibit-conan.webp",import.meta.url).href],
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
  const abort=new AbortController(),image=new Image();image.src=list[4];
  const bytes=fetch(list[3],{signal:abort.signal}).then(r=>{if(!r.ok)throw Error("模型下载失败");return r.arrayBuffer();});
  const painted=image.decode().then(()=>image);
  bytes.catch(()=>{});painted.catch(()=>{});
  pending={id,abort,bytes,painted};
}
export function takeGallery(id){
  if(pending?.id!==id)return null;
  const value=pending;pending=null;return value;
}
