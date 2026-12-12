// The four cardinal buttons and the analogue surface share the same simulated movement.
export function thumbVector(dx, dy, radius) {
  if (!(radius > 0)) return {x:0, z:0, dx:0, dy:0};
  const distance = Math.hypot(dx, dy);
  if (!distance) return {x:0, z:0, dx:0, dy:0};
  const extent = Math.min(distance, radius);
  const dead = radius * .13;
  const strength = Math.max(0, (extent - dead) / (radius - dead));
  return {x:dx / distance * strength, z:dy / distance * strength,
          dx:dx / distance * extent, dy:dy / distance * extent};
}

export function riverThumb(pad, onMove, onCancel) {
  const handle=pad.querySelector(".thumb-handle"), doc=pad.ownerDocument, win=doc.defaultView;
  const active={passive:false,capture:true};
  let owner=null, centerX=0, centerY=0, radius=1;
  function reset() {
    const old=owner;
    owner=null;
    if(old?.source==="pointer"){
      try{if(pad.hasPointerCapture?.(old.id))pad.releasePointerCapture(old.id);}catch{}
    }
    handle.style.transform="";
    pad.classList.remove("engaged");
    onMove(0,0);
  }
  function cancel(){if(owner){reset();onCancel();}}
  function update(point) {
    const v=thumbVector(point.clientX-centerX,point.clientY-centerY,radius);
    handle.style.transform="translate("+v.dx.toFixed(1)+"px,"+v.dy.toFixed(1)+"px)";
    onMove(v.x,v.z);
  }
  function begin(event,source,id,point) {
    if(owner || !point)return;
    const b=pad.getBoundingClientRect();
    if(b.width<=0 || b.height<=0)return;
    owner={source,id};
    centerX=b.left+b.width/2;centerY=b.top+b.height/2;
    radius=Math.min(b.width,b.height)*.34;
    if(event.cancelable)event.preventDefault();
    // Some WebViews implement the method but reject capture. Window tracking
    // continues to follow that same finger even outside the circle.
    if(source==="pointer")try{pad.setPointerCapture?.(id);}catch{}
    pad.classList.add("engaged");update(point);
  }
  pad.addEventListener("pointerdown",e=>{
    if(e.button===0 || e.pointerType==="touch")begin(e,"pointer",e.pointerId,e);
  });
  const owns=e=>owner?.source==="pointer" && e.pointerId===owner.id;
  win.addEventListener("pointermove",e=>{if(owns(e))update(e);},true);
  win.addEventListener("pointerup",e=>{if(owns(e))reset();},true);
  win.addEventListener("pointercancel",e=>{if(owns(e))cancel();},true);
  pad.addEventListener("lostpointercapture",e=>{if(e.target===pad && owns(e))cancel();});
  // A mixed engine can expose PointerEvent but only dispatch TouchEvents.
  // The first stream to begin owns this drag. Never consume a skill finger.
  pad.addEventListener("touchstart",e=>{
    const finger=e.changedTouches[0];
    if(finger)begin(e,"touch",finger.identifier,finger);
  },active);
  function track(e) {
    if(owner?.source!=="touch")return;
    for(let i=0;i<e.changedTouches.length;i++){
      const finger=e.changedTouches[i];
      if(finger.identifier!==owner.id)continue;
      if(e.cancelable)e.preventDefault();
      if(e.type==="touchmove")update(finger);
      else if(e.type==="touchcancel")cancel();
      else reset();
      return;
    }
    if(e.type==="touchcancel" && !e.touches?.length)cancel();
  }
  // Native touch events keep the initial target. Bind locally so unrelated
  // scrolling in the equipment and draft panels never hits a blocking handler.
  for(const type of ["touchmove","touchend","touchcancel"])pad.addEventListener(type,track,active);
  for(const type of ["blur","pagehide","orientationchange"])win.addEventListener(type,cancel);
  doc.addEventListener("visibilitychange",()=>{if(doc.hidden)cancel();});
  pad.addEventListener("click",event=>{
    if(event.detail!==0 || owner)return;
    const button=event.target.closest("[data-dir]");
    if(!button)return;
    const [x,z]=button.dataset.dir.split(",").map(Number);
    onMove(x,z);onMove(0,0);
  });
  return {reset,cancel};
}
