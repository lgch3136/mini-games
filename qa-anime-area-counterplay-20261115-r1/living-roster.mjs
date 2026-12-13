const clips=[
  new URL("./assets/portrait-naruto.gif",import.meta.url).href,
  new URL("./assets/portrait-dora.gif",import.meta.url).href,
  new URL("./assets/portrait-gojo.gif",import.meta.url).href,
  new URL("./assets/portrait-goku.gif",import.meta.url).href,
  new URL("./assets/portrait-luffy.gif",import.meta.url).href,
  new URL("./assets/portrait-conan.gif",import.meta.url).href,
  new URL("./assets/portrait-ultraman.gif",import.meta.url).href,
  new URL("./assets/portrait-67-live.webp?v=bb36f2aeab70",import.meta.url).href
];
export function livingRoster(menu,choices){
  const media=matchMedia("(prefers-reduced-motion: reduce)"),motion=document.getElementById("draft-motion");
  const plan=document.getElementById("draft-plan"),name=document.getElementById("draft-name"),role=document.getElementById("draft-role");
  const image=new Image();image.alt="";image.className="living-face";image.decoding="async";
  let selected=-1,hover=null,owner=-1,effects=[];
  function available(){return !document.hidden&&!menu.classList.contains("hidden")&&!plan.open&&motion.getAttribute("aria-pressed")!=="false";}
  function sync(){
    const active=available(),animate=active&&!media.matches;
    menu.classList.toggle("court-running",animate);menu.classList.toggle("court-quiet",active&&media.matches);
    if(!animate){for(const effect of effects)effect.cancel();effects=[];}
    const id=animate?(hover??selected):-1;if(id===owner)return;
    image.remove();image.removeAttribute("src");owner=id;
    if(id<0||!clips[id])return;
    image.src=clips[id];const box=choices.querySelector('[data-hero="'+id+'"] .roster-window');
    image.decode().then(()=>{if(owner===id&&available()&&box)box.append(image);},()=>{});
  }
  function point(event){
    const item=event.target.closest("[data-hero]");
    if(!item||event.pointerType==="touch")return;
    hover=Number(item.dataset.hero);sync();
  }
  choices.addEventListener("pointerover",point);
  choices.addEventListener("pointerleave",()=>{hover=null;sync();});
  choices.addEventListener("focusout",()=>{hover=null;sync();});
  new MutationObserver(sync).observe(motion,{attributes:true,attributeFilter:["aria-pressed"]});
  new MutationObserver(sync).observe(menu,{attributes:true,attributeFilter:["class"]});
  document.addEventListener("draft-plan-change",sync);document.addEventListener("visibilitychange",sync);
  window.addEventListener("pagehide",()=>{owner=-1;image.remove();image.removeAttribute("src");});
  window.addEventListener("pageshow",sync);media.addEventListener("change",sync);
  return id=>{
    if(selected===id)return;selected=id;hover=null;sync();
    for(const effect of effects)effect.cancel();effects=[];
    if(!available())return;
    if(media.matches){if(name.animate)effects.push(name.animate([{opacity:.80},{opacity:1}],{duration:340}));return;}
    // Animate the real text, keeping names selectable and readable throughout a cut.
    if(name.animate){
      effects.push(name.animate([{opacity:.58,transform:"translateX(-9px)",filter:"brightness(1.35)"},{opacity:1,transform:"none",filter:"none"}],{duration:620,easing:"cubic-bezier(.16,.76,.24,1)"}));
      effects.push(role.animate([{opacity:.45,transform:"translateX(-5px)"},{opacity:1,transform:"none"}],{duration:770,easing:"ease-out"}));
    }
  };
}
