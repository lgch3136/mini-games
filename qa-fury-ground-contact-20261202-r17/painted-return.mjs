// View-only keyframe intervals, sampled from the actual action clock.
// A hit, block, cancel, launch or knockdown keeps its existing priority.
export function paintedReturnKey(f){
  if(f.y!==0||f.hp<=0||f.down||f.stun||f.state!=="attack"||!f.action)return null;
  const {name,frame,connected,spec}=f.action, k=frame-spec.startup-spec.active;
  if(!Number.isFinite(k)||k<0||k>=spec.recovery)return null;
  // Let the unconsumed shoulder-down beat hold before returning to the neutral guard.
  if(f.c.id==="lin"&&name==="punch"&&!connected&&k>=3&&k<Math.floor(spec.recovery*.80))return "whiff-settle";
  if(f.c.id==="mei"&&name==="kick"&&k>=Math.floor(spec.recovery*.40)&&k<Math.ceil(spec.recovery*.83))return "heel-return";
  return null;
}
