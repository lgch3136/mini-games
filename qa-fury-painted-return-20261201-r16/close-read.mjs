// The contact aid is strictly visual. Normal action clocks and world anchors stay untouched.
const normal=new Set(["jab","punch","kick","highKick","lowPunch","lowKick","sweep","overhead","airPunch","airKick"]);
export const ownFighter=id=>id==="lin"||id==="mei";
export function seamZone(fight,foreground,rear,previewOnly){
  return !previewOnly && fight.state==="fight" &&
    ownFighter(foreground.c.id) && ownFighter(rear.c.id) &&
    Math.abs(foreground.x-rear.x)<1.62 && Math.abs(foreground.y-rear.y)<.72 &&
    foreground.hp>0 && rear.hp>0 && !foreground.down && !rear.down;
}
const groundedNormals=new Set(["jab","punch","kick","highKick","lowPunch","lowKick","sweep","overhead"]);
export function groundedReadOrder(fight,a,b,previewOnly){
  if(!seamZone(fight,a,b,previewOnly) || a.y>.04 || b.y>.04) return 0;
  const weight=f=>{
    const action=f.action;
    if(f.stun || !action || !groundedNormals.has(action.name) || !action.spec) return 0;
    const {startup,active}=action.spec,end=startup+active;
    if(action.frame>=startup && action.frame<end) return 3;
    if(action.frame<startup && (action.name==="punch" || action.name==="highKick")) return 2;
    if(action.frame>=end && action.frame<end+6) return 1;
    return 0;
  };
  // Called only to break vanilla 1/1 priority ties. The first catch or new live
  // threat therefore stays above another fighter's quieter silhouette.
  return weight(a)-weight(b);
}
export function compactContact(event){
  if (!(event.type==="hit"||event.type==="block") || !normal.has(event.name) ||
      !ownFighter(event.sourceId) || !Number.isFinite(event.x) ||
      !Number.isFinite(event.sourceX) || ![-1,1].includes(event.sourceFacing)) return null;
  if (Math.abs(event.x-event.sourceX) > 1.44) return null;
  return event.type==="hit" ? "strike" : "guard";
}
export function paintCompactContact(c,kind,dir,t,r){
  c.scale(dir,1);
  c.lineWidth=Math.max(1.1,r*.11);
  c.lineCap="round";
  if(kind==="guard"){
    // Two small marks bracketing the protecting forearm, with a clear center.
    const back=(-.30+.56*t)*r, wing=(.24+.26*t)*r, reach=(.30+.18*t)*r;
    c.strokeStyle="#c1eff5";
    for(const sign of [-1,1]){
      c.beginPath();c.moveTo(back-reach,sign*wing);
      c.lineTo(back,sign*wing*.62);c.lineTo(back+reach*.48,sign*wing*.94);c.stroke();
    }
  }else{
    // Hits leave a tight fan aimed toward the defender, not a filled face-covering star.
    c.strokeStyle="#ffdc98";
    for(const [s,l] of [[-1,.70],[0,.98],[1,.55]]){
      const x=(.12+.30*t)*r;
      c.beginPath();c.moveTo(x,(.08*s)*r);
      c.lineTo(x+l*r*(.68+.32*t),(.43*s)*r);c.stroke();
    }
  }
}
