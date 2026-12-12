// The first image and the live figure share a camera pivot and a transparent background.
import {playMedal,primeTakes} from "./audio-takes.mjs?v=gloaming1";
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
  function sound(id){
    const now=performance.now();
    if(now-lastTone<100||document.hidden||menu.classList.contains("hidden"))return;
    try{
      if(localStorage.getItem("crossroads-effects")==="off")return;
      const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;
      if(!chime)chime=new Audio();
      chime.resume().catch(()=>{});
      const source=chime,env=source.createGain();
      if(tone)tone.gain.setTargetAtTime(.0001,source.currentTime,.012);tone=env;lastTone=now;
      primeTakes(source).then(()=>{
        if(tone===env&&source===chime&&performance.now()-now<380&&!document.hidden)playMedal(source,id,env);
      });
    }catch{}
  }
  return {
    pick(card,hero){
      if(standin.getAttribute("src")!==card.dataset.still){
        const next=standin.cloneNode(false);next.src=card.dataset.still;standin.replaceWith(next);standin=next;
      }
      ranges.textContent=hero.range+" 格";health.textContent=hero.hp;settings();
    },
    skill(guide){menu.querySelector("#hall-ability").textContent=guide.type+" · "+guide.cooldown+" 秒冷却";},
    sound,hush
  };
}
