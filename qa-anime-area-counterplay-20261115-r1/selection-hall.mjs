// The first image and the live figure share a camera pivot and a transparent background.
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
      const t=chime.currentTime,osc=chime.createOscillator(),env=chime.createGain();
      if(tone)tone.gain.setTargetAtTime(.0001,t,.012);tone=env;lastTone=now;
      osc.type="sine";osc.frequency.setValueAtTime([659,740,831,659,554,740,831][id],t);
      osc.frequency.exponentialRampToValueAtTime(osc.frequency.value*1.495,t+.048);
      env.gain.setValueAtTime(.0001,t);env.gain.exponentialRampToValueAtTime(.048,t+.008);
      env.gain.exponentialRampToValueAtTime(.0001,t+.13);osc.connect(env).connect(chime.destination);
      osc.onended=()=>{osc.disconnect();env.disconnect();if(tone===env)tone=null;};osc.start(t);osc.stop(t+.14);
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
