import {armillaryDial,hasPaint} from "./armillary-dial.mjs?v=courtface1";
import {paintHall} from "./harbour-dusk.mjs?v=courtface1";
import {moonCurrent} from "./moon-current.mjs?v=nocturne1";
// The skyline is rasterised once per layout. Only the small transparent sky canvas repaints.
export function observatorySky(menu,stage){
  const view=stage.querySelector(".observatory"),land=view.querySelector(".sky-terrain"),sky=view.querySelector(".sky-stars");
  const pen=sky.getContext("2d"),motion=document.getElementById("draft-motion"),plan=document.getElementById("draft-plan");
  const gentle=matchMedia("(prefers-reduced-motion: reduce)");
  const dyes=["#e1a58a","#a5d5df","#b9a4df","#e2a770","#e6b389","#9ebfdc","#a3c6e9","#fba97f"];
  const dial=armillaryDial(view),light=moonCurrent(pen);let pivot=.38;
  let w=0,h=0,phase=1.4,last=0,frame=0,timer=0,hero=0,visible=false,inPage=true;
  // The control is live while the 3D performer is still streaming.
  function setMotion(on){
    motion.disabled=false;motion.setAttribute("aria-pressed",String(on));
    motion.setAttribute("aria-label",on?"暂停角色与星盘动作":"开启角色与星盘动作");
    motion.querySelector("b").textContent=on?"暂停动作":"开启动作";
  }
  let enabled=true;try{enabled=localStorage.getItem("crossroads-foyer-idle")!=="off";}catch{}
  setMotion(enabled);
  motion.addEventListener("click",()=>{
    const on=motion.getAttribute("aria-pressed")!=="true";setMotion(on);
    try{localStorage.setItem("crossroads-foyer-idle",on?"on":"off");}catch{}
  });
  function paintLand(){
    if(!inPage||menu.classList.contains("hidden"))return;
    const cw=stage.clientWidth,ch=stage.clientHeight;if(cw<2||ch<2)return;
    const scale=Math.min(devicePixelRatio||1,2,Math.sqrt(1650000/(cw*ch)));
    const lw=Math.round(cw*scale),lh=Math.round(ch*scale);
    const next=parseFloat(getComputedStyle(stage).getPropertyValue("--pivot"))/100||.38;
    dial.resize(cw,ch,next);
    if(land.width===lw&&land.height===lh&&w&&pivot===next)return;pivot=next;
    land.width=lw;land.height=lh;w=lw;h=lh;
    sky.width=Math.min(1050,lw);sky.height=Math.round(lh*sky.width/lw);
    paintHall(land,pivot);
  }
  function draw(dt=0){
    if(!w||!h)return;
    light.paint(sky.width,sky.height,pivot,phase,dt,stage.dataset.rehearsalPhase||"",gentle.matches||motion?.getAttribute("aria-pressed")==="false");
    dial.illuminate(pen,sky.width,sky.height,pivot,stage.dataset.rehearsalPhase,gentle.matches);
  }
  function step(t){
    frame=0;if(!visible)return;
    const dt=last?Math.min(.15,(t-last)/1000):0;phase+=dt;last=t;draw(dt);
    timer=setTimeout(()=>{timer=0;if(visible)frame=requestAnimationFrame(step);},40);
  }
  function sync(){
    const inDraft=inPage&&!menu.classList.contains("hidden");
    const shown=inDraft&&!document.hidden&&!plan?.open;
    const on=shown&&motion.getAttribute("aria-pressed")==="true",animate=on&&!gentle.matches;
    view.dataset.running=String(animate);view.dataset.dialMotion=on?(gentle.matches?"gentle":"full"):"paused";
    dial.run(on,gentle.matches);
    if(!inDraft)dial.release();
    if(shown){paintLand();draw();}
    if(animate===visible)return;
    visible=animate;cancelAnimationFrame(frame);clearTimeout(timer);timer=frame=0;last=0;
    if(animate)frame=requestAnimationFrame(step);
  }
  // In-app browsers may discard 2D backing stores while the 3D canvas
  // stays alive. Restoring a context is not a CSS resize. Repaint the
  // affected surface even when the player has paused the presentation.
  view.addEventListener("contextrestored",event=>{
    if(event.target===land)w=h=0;
    else if(event.target!==sky)dial.invalidate();
    sync();
  },true);
  // The first WebGL swap can silently clear an existing 2D surface.
  // Validate once at the handoff, never per animation frame. The hero
  // appears immediately whether or not the background needs a repaint.
  let inspect=0;
  function checkOnShow(){
    if(inspect||!stage.classList.contains("studio-ready"))return;
    inspect=requestAnimationFrame(()=>{
      inspect=0;
      if(!inPage||document.hidden||menu.classList.contains("hidden")||!stage.classList.contains("studio-ready"))return;
      if(!hasPaint(land,land.width/2,land.height/2))w=h=0;
      dial.checkArtwork();
      paintLand();draw();
    });
  }
  new MutationObserver(checkOnShow).observe(stage,{attributes:true,attributeFilter:["aria-busy"]});
  document.addEventListener("visibilitychange",()=>{if(!document.hidden)checkOnShow();});
  new ResizeObserver(()=>{paintLand();draw();}).observe(stage);
  new MutationObserver(sync).observe(menu,{attributes:true,attributeFilter:["class"]});
  new MutationObserver(sync).observe(motion,{attributes:true,attributeFilter:["aria-pressed"]});
  gentle.addEventListener("change",sync);document.addEventListener("draft-plan-change",sync);document.addEventListener("visibilitychange",sync);
  window.addEventListener("pagehide",()=>{inPage=false;sync();});window.addEventListener("pageshow",event=>{
    if(event.persisted){w=h=0;dial.invalidate();}
    inPage=true;sync();
  });
  sync();return {select(id){hero=id;light.select(id);draw();view.style.setProperty("--sky-horizon",dyes[hero]);}};
}
