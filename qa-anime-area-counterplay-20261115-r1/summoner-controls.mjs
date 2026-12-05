import {summoners,recovery} from "./summoner-spells.mjs?v=stagecraft1";
// Each seal has its own silhouette, drawn once per choice at HUD resolution.
const marks={
 flash:"M37 5 L14 29 L26 28 L20 44 L42 18 L30 20 Z",
 smite:"M29 4 L18 23 L24 23 L18 34 L35 16 L28 17 Z M7 34 L17 37 L25 34 L33 37 L44 32 L36 42 L24 39 L13 42 Z",
 execute:"M9 7 L23 17 L38 36 L33 40 L17 21 Z M39 6 L32 21 L14 40 L9 35 L27 16 Z",
 rage:"M26 4 Q31 16 27 20 Q35 19 36 10 Q48 30 32 40 Q34 31 26 26 Q26 34 20 41 Q5 37 10 23 Q14 26 17 25 Q15 16 26 4 Z",
 sprint:"M43 10 Q31 12 24 24 L9 27 Q14 22 19 21 L8 21 Q16 13 25 13 Z M35 22 Q27 35 12 39 Q18 31 21 28 Z",
 heal:"M20 7 H29 V19 H41 V28 H29 V41 H20 V28 H8 V19 H20 Z",
 disrupt:"M12 13 H17 V19 H22 V12 H27 V19 H32 V13 H37 L35 26 L31 29 L34 40 H24 L26 30 L16 39 L20 26 L12 23 Z M29 4 L21 15 H26 L23 22 L34 9 H28 Z",
 stun:"M25 4 L30 16 L43 13 L35 24 L43 32 L30 31 L26 44 L21 32 L8 36 L14 25 L5 19 L19 18 Z",
 cleanse:"M25 5 Q32 15 39 21 Q32 22 27 19 Q26 28 31 34 Q20 32 16 24 Q16 34 23 41 Q10 37 10 25 Q11 16 25 5 Z",
 weaken:"M7 11 L24 16 L42 10 L39 29 L32 26 L28 39 L22 32 L16 40 L14 28 L9 30 Z",
 recover:"M10 31 Q9 11 40 8 Q39 31 18 33 L31 17 Q18 23 14 38 L9 41 Q10 35 10 31 Z"
};
function seal(canvas,id){
  const spell=summoners[id]||recovery,ctx=canvas.getContext("2d");
  if(!ctx||canvas.dataset.seal===id)return;
  canvas.dataset.seal=id;canvas.width=canvas.height=88;ctx.setTransform(88/48,0,0,88/48,0,0);
  const halo=ctx.createRadialGradient(22,20,1,24,24,28);
  halo.addColorStop(0,spell.ink+"66");halo.addColorStop(.65,spell.ink+"16");halo.addColorStop(1,"#0c162400");
  ctx.fillStyle=halo;ctx.fillRect(0,0,48,48);
  const path=new Path2D(marks[id]),light=ctx.createLinearGradient(10,6,33,42);
  light.addColorStop(0,"#fff5d8");light.addColorStop(.54,spell.ink);light.addColorStop(1,spell.ink+"aa");
  ctx.shadowColor=spell.ink;ctx.shadowBlur=3;ctx.fillStyle=light;ctx.fill(path);ctx.shadowBlur=0;
  ctx.lineWidth=.62;ctx.strokeStyle="#fffee49c";ctx.stroke(path);
}
export function supportDraft(){
  const by=id=>document.getElementById(id),pick=by("opening-spell"),grid=by("spell-options"),role=by("opening-role"),dock=by("draft-summoner"),summary=by("spell-description");
  let explicit=false;
  function select(id){
    const spec=summoners[id];pick.value=id;grid.querySelector('[value="'+id+'"]').checked=true;
    seal(dock.querySelector("canvas"),id);dock.querySelector("b").textContent=spec.short||spec.name;
    dock.setAttribute("aria-label","更换召唤师技能，当前"+spec.name);
    summary.querySelector("strong").textContent=spec.name;summary.querySelector("small").textContent=spec.cd+" 秒冷却";
    summary.querySelector("p").textContent=spec.description;
  }
  for(const [id,spec] of Object.entries(summoners)){
    const label=document.createElement("label"),radio=document.createElement("input"),art=document.createElement("canvas"),name=document.createElement("b");
    radio.type="radio";radio.name="support-option";radio.value=id;radio.setAttribute("aria-label",spec.name);
    name.textContent=id==="execute"?"终结/斩杀":spec.name;art.setAttribute("aria-hidden","true");label.style.setProperty("--seal",spec.ink);
    label.append(radio,art,name);grid.append(label);seal(art,id);
    radio.addEventListener("change",()=>{explicit=true;select(id);});
    label.addEventListener("click",()=>{explicit=true;});
  }
  role.addEventListener("change",()=>{if(!explicit)select(role.value==="hunt"?"smite":"flash");});
  select(role.value==="hunt"?"smite":"flash");
  return ()=>grid.querySelector(":checked").focus();
}
export function supportBar({actor,cast,project,showAim,wake}){
  const field=document.getElementById("field-summoner"),med=document.getElementById("field-recovery");
  const buttons=[field,med],models=buttons.map(button=>({button,art:button.querySelector("canvas"),name:button.querySelector("b"),clock:button.querySelector("output"),stamp:""}));
  let gesture=null;
  function clear(){if(gesture){gesture=null;field.classList.remove("aiming");showAim(null);}}
  function preview(e){
    if(!gesture||gesture.id!==e.pointerId)return;
    const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y,player=actor();
    if(!player){clear();return;}
    if(Math.hypot(dx,dy)<9){gesture.dir=null;showAim(null);return;}
    // Project around the centre so a thumb on the very edge uses the same camera axes.
    const x=innerWidth/2,y=innerHeight/2,from=project(x,y),to=project(x+dx*.45,y+dy*.45);
    if(!from||!to)return;
    const vx=to.x-from.x,vz=to.z-from.z,d=Math.hypot(vx,vz)||1;
    gesture.dir={x:vx/d,z:vz/d};
    showAim({player,key:"flash",shape:{kind:"line",range:4.2,width:.23},target:{x:player.x+4.2*vx/d,z:player.z+4.2*vz/d}});
    wake();
  }
  field.addEventListener("pointerdown",e=>{
    if(e.button!==0||actor()?.support?.selected!=="flash"||gesture||field.disabled)return;
    gesture={id:e.pointerId,x:e.clientX,y:e.clientY,dir:null};field.setPointerCapture(e.pointerId);field.classList.add("aiming");
  });
  field.addEventListener("pointermove",preview);
  field.addEventListener("pointerup",e=>{
    if(gesture?.id!==e.pointerId)return;
    preview(e);if(!gesture)return;
    const dir=gesture.dir;clear();cast(false,dir);
  });
  for(const name of ["pointercancel","lostpointercapture"])field.addEventListener(name,clear);
  field.addEventListener("click",e=>{if(!e.detail||actor()?.support?.selected!=="flash")cast(false);});
  med.addEventListener("click",()=>cast(true));
  function paint(match,u,paused=false){
    if(!u?.support)return;
    const s=u.support;
    for(let i=0;i<2;i++){
      const id=i?"recover":s.selected,spec=i?recovery:summoners[id],remaining=Math.max(0,Math.ceil((i?s.medNext:s.next)-match.time));
      const blocked=!!(u.dead||paused||match.result),stamp=[id,remaining,blocked].join("/");
      const m=models[i];if(stamp===m.stamp)continue;m.stamp=stamp;
      seal(m.art,id);m.name.textContent=spec.short||spec.name;m.button.style.setProperty("--seal",spec.ink);
      m.clock.textContent=remaining?String(remaining):"";m.clock.hidden=!remaining;
      m.button.disabled=blocked||remaining>0;m.button.title=spec.description;m.button.setAttribute("aria-label",spec.name+"（"+(i?"H":"V")+"）"+(remaining?"，冷却 "+remaining+" 秒":""));
    }
  }
  return {clear,paint};
}
