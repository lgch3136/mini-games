import {paintHall} from "./harbour-dusk.mjs?v=nocturne1";
import {moonCurrent} from "./moon-current.mjs?v=nocturne1";
// The skyline is rasterised once per layout. Only the small transparent sky canvas repaints.
export function observatorySky(menu,stage){
  const view=stage.querySelector(".observatory"),land=view.querySelector(".sky-terrain"),sky=view.querySelector(".sky-stars");
  const pen=sky.getContext("2d"),motion=document.getElementById("draft-motion"),plan=document.getElementById("draft-plan");
  const gentle=matchMedia("(prefers-reduced-motion: reduce)");
  const dyes=["#e1a58a","#a5d5df","#b9a4df","#e2a770","#e6b389","#9ebfdc","#a3c6e9"];
  const light=moonCurrent(pen);let pivot=.38;
  let w=0,h=0,phase=1.4,last=0,frame=0,timer=0,hero=0,visible=false,inPage=true;
  const rand=n=>{const v=Math.sin(n*125.731+6.1)*43158.127;return v-Math.floor(v);};
  function paintLand(){
    const cw=stage.clientWidth,ch=stage.clientHeight;if(cw<2||ch<2)return;
    const scale=Math.min(devicePixelRatio||1,2,Math.sqrt(1650000/(cw*ch)));
    const lw=Math.round(cw*scale),lh=Math.round(ch*scale);
    const next=parseFloat(getComputedStyle(stage).getPropertyValue("--pivot"))/100||.38;
    if(land.width===lw&&land.height===lh&&w&&pivot===next)return;pivot=next;
    land.width=lw;land.height=lh;w=lw;h=lh;
    sky.width=Math.min(1050,lw);sky.height=Math.round(lh*sky.width/lw);
    paintHall(land,pivot);
  }
  function draw(dt=0){
    if(sky.width&&sky.height)light.paint(sky.width,sky.height,pivot,phase,dt,stage.dataset.rehearsalPhase||"",gentle.matches||motion?.getAttribute("aria-pressed")==="false");
  }
  function step(t){
    frame=0;if(!visible)return;
    const dt=last?Math.min(.15,(t-last)/1000):0;phase+=dt;last=t;draw(dt);
    timer=setTimeout(()=>{timer=0;if(visible)frame=requestAnimationFrame(step);},40);
  }
  function sync(){
    const on=inPage&&!document.hidden&&!menu.classList.contains("hidden")&&!plan?.open&&motion?.getAttribute("aria-pressed")!=="false";
    const animate=on&&!gentle.matches;if(animate===visible){if(on)draw();return;}visible=animate;view.dataset.running=String(animate);cancelAnimationFrame(frame);clearTimeout(timer);timer=frame=0;last=0;if(on){paintLand();draw();if(animate)frame=requestAnimationFrame(step);}
  }
  new ResizeObserver(()=>{paintLand();draw();}).observe(stage);
  new MutationObserver(sync).observe(menu,{attributes:true,attributeFilter:["class"]});
  new MutationObserver(sync).observe(motion,{attributes:true,attributeFilter:["aria-pressed"]});
  gentle.addEventListener("change",sync);document.addEventListener("draft-plan-change",sync);document.addEventListener("visibilitychange",sync);
  window.addEventListener("pagehide",()=>{inPage=false;sync();});window.addEventListener("pageshow",()=>{inPage=true;sync();});
  sync();return {select(id){hero=id;light.select(id);draw();view.style.setProperty("--sky-horizon",dyes[hero]);}};
}
