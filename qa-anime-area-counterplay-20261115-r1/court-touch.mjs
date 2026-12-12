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
