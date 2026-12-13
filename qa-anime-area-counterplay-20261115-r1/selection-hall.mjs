// The first image and the live figure share a camera pivot and a transparent background.
import {openStage,plateView} from "./court-frame.mjs?v=courtmanga1";
import {playMedal,primeTakes,playRallyTap} from "./audio-takes.mjs?v=courtface1";
export function selectionHall(menu){
  const ranges=menu.querySelector("#hall-range"),health=menu.querySelector("#hall-life");
  let standin=menu.querySelector("#draft-standin");
  const loadout=menu.querySelector("#prepared-choice");
  const role=menu.querySelector("#opening-role"),skill=menu.querySelector("#opening-skill");
  let chime=null,tone=null,lastTone=-Infinity;
  function settings(){loadout.textContent=role.selectedOptions[0].textContent+" · "+skill.selectedOptions[0].textContent;}
  role.addEventListener("change",settings);skill.addEventListener("change",settings);
  function hush(){
    if(chime&&chime.state!=="closed")chime.close().catch(()=>{});
    chime=null;tone=null;
  }
  window.addEventListener("pagehide",hush);
  document.addEventListener("visibilitychange",()=>{if(document.hidden)hush();});
  new MutationObserver(()=>{if(menu.classList.contains("hidden"))hush();}).observe(menu,{attributes:true,attributeFilter:["class"]});
  const stage=menu.querySelector("#draft-stage");
  const roster=menu.querySelector(".foyer-cast"),bio=menu.querySelector(".foyer-bio");
  const zoom=menu.querySelector("#draft-zoom");
  let lens=true,selected=0;
  function fitPlate(){
    const rect=stage.getBoundingClientRect();
    if(!rect.width||!rect.height)return;
    const p=parseFloat(getComputedStyle(stage).getPropertyValue("--pivot"))/100;
    const axis=Number.isFinite(p)?p:.5;
    const room=axis===.5?null:openStage(rect,roster?.getBoundingClientRect(),bio?.getBoundingClientRect());
    const view=plateView(selected,lens,rect.width/rect.height,axis,room);
    standin.style.setProperty("--plate-x",(100*view.x)+"%");
    standin.style.setProperty("--plate-y",(100*view.y)+"%");
    standin.style.setProperty("--plate-size",(100*view.height)+"%");
  }
  if(typeof ResizeObserver==="function"){
    const observer=new ResizeObserver(fitPlate);
    for(const node of [stage,roster,bio])if(node)observer.observe(node);
  }
  function firstFrame(card){
    selected=Number(card.dataset.hero);
    lens=!zoom||zoom.hidden||zoom.getAttribute("aria-pressed")!=="false";
    const src=lens?card.dataset.still:card.dataset.wide;
    if(standin.getAttribute("src")!==src){
      const next=standin.cloneNode(false);
      next.removeAttribute("data-ready");
      next.src=src;
      standin.replaceWith(next);standin=next;
    }
    standin.toggleAttribute("data-wide",!lens);
    const picture=standin;
    const available=()=>{if(picture.naturalWidth)picture.dataset.ready="";};
    if(picture.complete)available();else picture.addEventListener("load",available,{once:true});
    fitPlate();
  }
  function effectsEnabled(){
    if(document.hidden||menu.classList.contains("hidden"))return false;
    try{return localStorage.getItem("crossroads-effects")!=="off"}catch{return false}
  }
  function instrument(){
    const Audio=window.AudioContext||window.webkitAudioContext;
    if(!Audio||!effectsEnabled())return null;
    if(!chime||chime.state==="closed")chime=new Audio();
    if(chime.state!=="running")chime.resume().catch(()=>{});
    return chime;
  }
  // A direct #paul link does not go through a roster click. Wait for a
  // real interaction before unlocking the same context used by the roster.
  function unlock(e){
    if(!e.isTrusted||stage?.dataset.hero!=="7"||e.target.closest?.("#start"))return;
    if(chime?.state==="running")return;
    try{const source=instrument();if(source)primeTakes(source)}catch{}
  }
  menu.addEventListener("pointerdown",unlock,{passive:true});
  menu.addEventListener("keydown",unlock);
  stage?.addEventListener("court-tap",e=>{
    if(stage.dataset.hero!=="7"||chime?.state!=="running"||!effectsEnabled())return;
    playRallyTap(chime,e.detail);
  });
  function sound(id){
    const now=performance.now();
    if(now-lastTone<100||document.hidden||menu.classList.contains("hidden"))return;
    try{
      const source=instrument();if(!source)return;
      const env=source.createGain();
      if(tone)tone.gain.setTargetAtTime(.0001,source.currentTime,.012);tone=env;lastTone=now;
      primeTakes(source).then(()=>{
        if(tone===env&&source===chime&&performance.now()-now<380&&!document.hidden)playMedal(source,id,env);
      });
    }catch{}
  }
  return {
    pick(card,hero){
      firstFrame(card);
      ranges.textContent=hero.range+" 格";health.textContent=hero.hp;settings();
    },
    skill(guide){menu.querySelector("#hall-ability").textContent=guide.type+" · "+guide.cooldown+" 秒冷却";},
    sound,hush
  };
}
