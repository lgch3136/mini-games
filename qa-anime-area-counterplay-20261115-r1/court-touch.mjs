// The WeChat WebView can advertise a mouse (or no primary pointer), especially
// in landscape. Look for positive evidence, never require a particular engine.
export function usesCourtStick({width, height, coarse, touches, observed, mobile, ua=""}) {
  if (observed || coarse || touches > 0 || mobile) return true;
  if (/iPhone|iPad|iPod|Android|Mobile|HarmonyOS|OpenHarmony|Windows Phone/i.test(ua)) return true;
  if (/MicroMessenger/i.test(ua) && !/Windows NT|WindowsWechat|Macintosh|MacWechat|X11/i.test(ua)) return true;
  // Retain the old compact UI and cover an anonymous landscape phone on first paint.
  return width > 0 && (width <= 750 || (width <= 1050 && height > 0 && height <= 480));
}

export function mountCourtStick(stick, select, win=window) {
  const doc=win.document, root=doc.documentElement, nav=win.navigator;
  const mq=q=>win.matchMedia?.(q), coarse=mq("(pointer: coarse)"), any=mq("(any-pointer: coarse)");
  const key="crossroads.stick.1", allowed=["auto","on","off"];
  let pref="auto", observed=root.dataset.touched==="yes";
  try {const p=win.localStorage.getItem(key);if(allowed.includes(p))pref=p;}catch{}
  const override=new URLSearchParams(win.location.search).get("stick");
  if(override==="1")pref="on";
  if(override==="0")pref="off";
  select.value=pref;
  function sync() {
    const enabled=pref==="on" || (pref==="auto" && usesCourtStick({
      width:win.innerWidth,height:win.innerHeight,observed,
      coarse:coarse?.matches||any?.matches,touches:nav.maxTouchPoints||nav.msMaxTouchPoints,
      mobile:nav.userAgentData?.mobile,ua:nav.userAgent
    }));
    if(!enabled && root.dataset.stick==="on")stick.cancel();
    root.dataset.stick=enabled?"on":"off";
  }
  function touch(e) {
    if(observed || (e.type==="pointerdown" && e.pointerType!=="touch"))return;
    observed=true;sync();
  }
  select.addEventListener("change",()=>{
    pref=select.value;
    try{win.localStorage.setItem(key,pref);}catch{}
    sync();
  });
  for(const type of ["pointerdown","touchstart"])win.addEventListener(type,touch,{capture:true,passive:true});
  for(const type of ["resize","pageshow","orientationchange"])win.addEventListener(type,sync);
  for(const query of [coarse,any]){
    if(query?.addEventListener)query.addEventListener("change",sync);
    else query?.addListener?.(sync);
  }
  sync();
}

// WebViews may send both streams for one finger or lose pointer capture
// crossing an iframe. Keep one owner per skill, independent of the stick.
export function bindCourtAction(button,down,move,release) {
  const doc=button.ownerDocument,win=doc.defaultView;
  const opts={capture:true,passive:false};
  let owner=null;
  const owns=e=>owner?.id===e.pointerId;
  function pointerMove(e){if(owns(e))move(e);}
  function pointerUp(e){if(owns(e))end(e,e.type!=="pointerup");}
  function cancel(){if(owner)end({pointerId:owner.id},true);}
  function visibility(){if(doc.hidden)cancel();}
  function end(e,canceled){
    owner=null;
    win.removeEventListener("pointerup",pointerUp,true);
    win.removeEventListener("pointercancel",pointerUp,true);
    win.removeEventListener("pointermove",pointerMove,true);
    for(const type of ["blur","pagehide","orientationchange"])win.removeEventListener(type,cancel);
    doc.removeEventListener("visibilitychange",visibility);
    release(e,canceled);
  }
  function begin(e,touch=false){
    if(owner||!down(e))return;
    owner={id:e.pointerId,touch};
    if(!touch){
      try{button.setPointerCapture?.(e.pointerId);}catch{}
      win.addEventListener("pointerup",pointerUp,true);
      win.addEventListener("pointercancel",pointerUp,true);
      win.addEventListener("pointermove",pointerMove,true);
    }
    for(const type of ["blur","pagehide","orientationchange"])win.addEventListener(type,cancel);
    doc.addEventListener("visibilitychange",visibility);
  }
  button.addEventListener("pointerdown",e=>begin(e));
  button.addEventListener("lostpointercapture",pointerUp);
  function touch(e){
    for(let i=0;i<e.changedTouches.length;i++){
      const f=e.changedTouches[i];
      const event={pointerId:"court:"+f.identifier,button:0,pointerType:"touch",
        clientX:f.clientX,clientY:f.clientY,preventDefault:()=>{if(e.cancelable)e.preventDefault();}};
      if(e.type==="touchstart"){begin(event,true);return;}
      if(!owns(event))continue;
      event.preventDefault();
      if(e.type==="touchmove")move(event);
      else end(event,e.type==="touchcancel");
      return;
    }
    if(e.type==="touchcancel"&&!e.touches?.length&&owner?.touch)cancel();
  }
  for(const type of ["touchstart","touchmove","touchend","touchcancel"])button.addEventListener(type,touch,opts);
}

// Browsers that only partly implement touch-action can still zoom on two
// nearby releases. Only suppress the compatibility gesture on pointer-driven
// play surfaces. Click-only HUD buttons, links, text and dialogs stay native.
export function guardBattleTaps(playing,win=window){
  const doc=win.document,root=doc.documentElement,vp=win.visualViewport;
  const surfaces="#world,#minimap,#pad,.skills [data-key]";
  const hud=surfaces+",#bottom,#field-support,#mapPanel,#top,#aim-cancel";
  let previous=null,blocked=false;
  function forget(){previous=null;blocked=true;}
  function fit(){
    if(vp?.scale>1.015)root.dataset.courtZoomed="yes";
    else delete root.dataset.courtZoomed;
    forget();
  }
  function start(e){
    if(e.touches.length!==1)forget();
    else blocked=false;
  }
  function release(e){
    const last=previous;
    previous=null;
    if(blocked||!playing()||root.dataset.courtZoomed||e.touches.length||e.changedTouches.length!==1||
        !e.target.closest?.(surfaces))return;
    const {clientX:x,clientY:y}=e.changedTouches[0],t=e.timeStamp;
    previous={x,y,t};
    if(last&&t>=last.t&&t-last.t<375&&Math.hypot(x-last.x,y-last.y)<34&&e.cancelable)
      e.preventDefault();
  }
  fit();
  vp?.addEventListener("resize",fit);
  for(const name of ["pageshow","orientationchange","resize"])win.addEventListener(name,fit);
  win.addEventListener("blur",forget);
  doc.addEventListener("visibilitychange",forget);
  const passive={capture:true,passive:true};
  doc.addEventListener("touchstart",start,passive);
  for(const name of ["touchmove","touchcancel"])doc.addEventListener(name,forget,passive);
  doc.addEventListener("touchend",release,{capture:true,passive:false});
  doc.addEventListener("dblclick",e=>{
    if(playing()&&e.cancelable&&e.target.closest?.(hud)&&
       !e.target.closest("a,select,input,textarea,[contenteditable],#battle-options"))e.preventDefault();
  },true);
}
