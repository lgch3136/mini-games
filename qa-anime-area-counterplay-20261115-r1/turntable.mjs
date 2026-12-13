// Same rig, surface shader and shadow camera as the selection hall.
// Distances are half-gates in scene units, measured from the fitted head
// joint (not the hair tips, the jaw, or the centre of the source atlas).
const portraitGates=[
  [.317,.174,.268], [1.04,-.022,.764], [.310,.155,.255], [.433,.201,.464],
  [.366,.147,.358], [.405,.200,.354], [.561,.160,.296], [.344,.104,.25]
];
const eased=t=>{t=Math.min(1,Math.max(0,t));return t*t*t*(10+t*(-15+6*t));};
const mix=(a,b,k)=>a+(b-a)*k;
export function yawGap(to,from){
  return Math.atan2(Math.sin(to-from),Math.cos(to-from));
}
export function directionFor(hero,view){
  // Paul holds his racket arm behind him. His relaxed head is turned
  // toward the front, while the back number is in the shirt's frame.
  if(view==="side")return Math.PI*.5-(hero===7?.18:0);
  if(view==="back")return Math.PI+(hero===7?.12:0);
  return hero===7?-.167:0;
}
export function portraitCamera(out,id,aspect,yaw){
  const [half,centre,span]=portraitGates[id];
  const rear=eased((-Math.cos(yaw)-.32)/.62);
  out.rear=rear;
  // Widen to see the knot of the scarf, the back emblem, or the full
  // 67 panel. Following the cloth prevents a cut at the profile.
  const base=half+rear*(id===7?.267:.136);
  // The occipital curve and the tip of the nose sweep a wider arc
  // than the ears. Pull back continuously towards either profile.
  const hairSweep=(id===2?.09:id===7?.043:0)*Math.sin(yaw)**2;
  out.half=Math.max(base,(span+hairSweep+rear*(id===7?.107:.023))/aspect);
  // Move the head toward the upper third on a tall display. Only spend
  // the extra space introduced by the horizontal fit, never hair room.
  out.y=centre-(id===7?.305:.139)*rear-.63*(out.half-base);
  out.x=.024*Math.sin(yaw);
  return out;
}

// Elapsed-time interpolation, including interrupted turns. The caller
// owns the yaw so that a drag or the arrow keys can take over at any point.
export function portraitRail(){
  let focus=0,fromFocus=0,toFocus=0,progressFace=1;
  let origin=0,gap=0,span=0,progress=0,zoom=1,zoom0=1,zTime=1,goal=1;
  return {
    reset(){span=progress=0;goal=zoom=zoom0=zTime=1;focus=fromFocus=toFocus=0;progressFace=1;},
    expression(on){
      if(Number(on)===toFocus)return;
      fromFocus=focus;toFocus=Number(on);progressFace=0;
    },
    get concentration(){return focus;},
    cancelTurn(){span=0;},
    turn(yaw,to){
      origin=yaw;gap=yawGap(to,yaw);progress=0;
      span=.27+.40*Math.sqrt(Math.abs(gap)/Math.PI);
    },
    magnify(on){zoom0=zoom;goal=Number(on);zTime=0;},
    get magnification(){return zoom;},
    get moving(){return progress<span||zTime<1||progressFace<1;},
    advance(yaw,dt,snap){
      if(progressFace<1){
        progressFace=snap?1:Math.min(1,progressFace+dt/.68);
        focus=mix(fromFocus,toFocus,eased(progressFace));
      }
      if(zTime<1){
        zTime=snap?1:Math.min(1,zTime+dt/.49);
        zoom=mix(zoom0,goal,eased(zTime));
      }
      if(progress>=span)return yaw;
      progress=snap?span:Math.min(span,progress+dt);
      return origin+gap*eased(progress/span);
    }
  };
}

export function installTurntable(slot,controls){
  const launch=document.getElementById("study-open"),bar=document.getElementById("study-bar");
  if(!launch||!bar)return null; // Atlas author, with a virtual stage only.
  const menu=document.getElementById("menu"),name=document.getElementById("draft-name");
  const heading=document.getElementById("draft-heading"),byline=heading.parentNode.querySelector("span");
  const caption=heading.textContent,secondary=byline?.textContent;
  const lens=bar.querySelector("#study-scale"),leave=bar.querySelector("#study-close");
  const presets=Array.from(bar.querySelectorAll("[data-direction]"));
  const rear=bar.querySelector('[data-direction="back"]');
  const rail=portraitRail();
  const expression=document.getElementById("study-expression");
  const looks=Array.from(expression?.querySelectorAll("[data-look]")||[]);
  function showFace(button){
    for(const b of looks)b.setAttribute("aria-pressed",String(b===button));
    rail.expression(button?.dataset.look==="focus");
  }
  for(const b of looks)b.addEventListener("click",()=>{
    if(!active||hero!==7)return;
    showFace(b);controls.wake();
  });
  let active=false,hero=-1,near=true,stored=0;
  function mark(dir){
    for(const b of presets)b.setAttribute("aria-pressed",String(b.dataset.direction===dir));
  }
  function lensText(){
    lens.textContent=near?"看全身":"看特写";
    lens.setAttribute("aria-pressed",String(near));
    rear.textContent=hero===7&&near?"看背号":"背面";
  }
  function enter(){
    if(active||!slot.classList.contains("studio-ready"))return;
    hero=Number(slot.dataset.hero);active=true;
    stored=controls.getAngle();near=true;rail.reset();lensText();mark("front");
    controls.setAngle(directionFor(hero,"front"));
    if(expression){expression.hidden=hero!==7;showFace(looks[0]);}
    menu.classList.add("in-study");bar.hidden=false;
    heading.textContent=name.textContent;
    if(byline)byline.textContent="英雄特写";
    launch.setAttribute("aria-expanded","true");
    controls.layout();leave.focus({preventScroll:true});
  }
  function exit(refocus=true){
    if(!active)return;
    active=false;rail.reset();controls.setAngle(stored);
    if(expression)expression.hidden=true;
    menu.classList.remove("in-study");bar.hidden=true;
    heading.textContent=caption;if(byline)byline.textContent=secondary;
    launch.setAttribute("aria-expanded","false");
    controls.layout();
    if(refocus)launch.focus({preventScroll:true});
  }
  launch.addEventListener("click",enter);
  leave.addEventListener("click",()=>exit());
  menu.addEventListener("keydown",e=>{
    if(!active||e.key!=="Escape")return;
    e.preventDefault();e.stopPropagation();exit();
  });
  lens.addEventListener("click",()=>{
    near=!near;rail.magnify(near);lensText();controls.wake();
  });
  for(const b of presets)b.addEventListener("click",()=>{
    const d=b.dataset.direction;
    mark(d);rail.turn(controls.getAngle(),directionFor(hero,d));controls.wake();
  });
  return {
    get active(){return active;},
    get close(){return rail.magnification;},
    get concentration(){return rail.concentration;},
    get moving(){return rail.moving;},
    advance:(angle,dt,reduced)=>rail.advance(angle,dt,reduced),
    manual(){if(active){mark("");rail.cancelTurn();}},
    reset(){exit(false);}
  };
}
