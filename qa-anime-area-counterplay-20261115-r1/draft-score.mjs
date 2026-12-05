// The media element owns the intro. Roster changes and rehearsal sounds never restart its phrase.
export function draftScore(menu,button) {
  const track=document.createElement("audio");
  track.id="draft-theme";track.preload="none";track.loop=true;track.playsInline=true;track.volume=.48;
  track.src=new URL("./assets/observatory-overture.m4a",import.meta.url).href;
  menu.append(track);
  let enabled=true,unlocked=false,leaving=false,attempt=0;
  try{enabled=(localStorage.getItem("crossroads-draft-score")??localStorage.getItem("crossroads-score"))!=="off";}catch{}
  function visible(){return !document.hidden&&!leaving&&!menu.classList.contains("hidden");}
  function reflect(){
    const audible=!track.paused&&!track.ended;
    button.setAttribute("aria-pressed",String(audible));
    button.setAttribute("aria-label",audible?"关闭备战配乐":"播放备战配乐");
    button.title=audible?"关闭备战配乐":"播放备战配乐";
    button.querySelector("b").textContent=audible?"配乐开":"播放配乐";
  }
  function pause(){attempt++;track.pause();reflect();}
  function play(){
    if(!enabled||!unlocked||!visible()||!track.paused)return;
    const seq=++attempt;
    track.play()?.catch(()=>{if(seq===attempt)reflect();});
  }
  function sync(){if(visible())play();else pause();}
  button.addEventListener("click",()=>{
    enabled=track.paused;unlocked=true;
    try{localStorage.setItem("crossroads-draft-score",enabled?"on":"off");}catch{}
    if(enabled)play();else pause();
  });
  function gesture(e){
    if(!e.isTrusted||button.contains(e.target)||e.target.closest("#start"))return;
    unlocked=true;play();
  }
  menu.addEventListener("pointerdown",gesture);
  menu.addEventListener("keydown",gesture);
  track.addEventListener("playing",reflect);track.addEventListener("pause",reflect);track.addEventListener("error",reflect);
  new MutationObserver(()=>{if(menu.classList.contains("hidden"))leaving=false;sync();}).observe(menu,{attributes:true,attributeFilter:["class"]});
  document.addEventListener("visibilitychange",sync);window.addEventListener("pagehide",pause);window.addEventListener("pageshow",sync);
  reflect();
  return {leave(){leaving=true;pause();},restore(){leaving=false;sync();}};
}
