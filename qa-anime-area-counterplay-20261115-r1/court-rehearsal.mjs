// Selector time is slightly stretched. Game cooldowns and hit windows live
// in the battle simulation and do not depend on this display choreography.
export const courtRate=.83;
const ease=(t,a,b)=>{
  const x=Math.max(0,Math.min(1,(t-a)/(b-a)));
  return x*x*(3-2*x);
};
const turns=[[0,1.065],[0],[0,1.26,2.34]];
const starts=[[.628],[.61],[.979,1.899]];
const station=[0,.38,-.1748];

function stride(steps,u,dx,dz){
  const d=Math.hypot(dx,dz);
  const w=ease(u,.04,.96);
  const direction=dx+dz>0?0:1;
  const pulse=Math.sin(Math.PI*u)**2;
  // Split step. Transfer weight on a different clock from the shoes.
  // Each shoe stays at a fixed world coordinate through its support phase.
  steps.x+=dx*w;steps.z+=dz*w;
  steps.flex-=pulse*(.017+.039*Math.cos(u*2*Math.PI));
  steps.pitch+=pulse*(direction?-.064:.086);
  steps.turn+=Math.sin(2*Math.PI*u)*pulse*(direction?-.096:.11);
  for(let j=0;j<2;j++){
    const lead=j===direction;
    const v=ease(u,lead?0:.209,lead?.791:1);
    const up=Math.sin(v*Math.PI);
    steps.feet[j]={x:dx*(v-w),z:dz*(v-w),lift:up*(.063+.096*d),roll:up*(.22-.37*v)};
  }
}

export function courtStep(slot,stroke,dt,wind,reach=1){
  const last=stroke===turns[slot].length-1;
  const dive=slot===1,distance=dive?.84*reach:station[stroke];
  const steps={x:distance,z:dive?0:distance,flex:0,pitch:0,turn:0,feet:[],settle:0};
  if(dive&&dt<wind+.17){
    steps.x*=ease(dt,.043,wind+.17);
  }else if(!last){
    const begin=starts[slot][stroke],end=turns[slot][stroke+1],delta=station[stroke+1]-distance;
    const u=(dt+turns[slot][stroke]-begin)/(end-begin);
    if(u>0)stride(steps,Math.min(1,u),delta,delta);
  }else{
    // Land before moving back to the middle. A long rescue needs two
    // smaller steps so the back leg does not have to stretch to reach.
    const start=wind+(dive?.367:.398),end=wind+(dive?.987:.875);
    if(dt>start){
      const u=Math.min(1,(dt-start)/(end-start));
      if(dive){
        if(u>=.5)steps.x*=.5;
        stride(steps,u<.5?u*2:u*2-1,-distance*.5,0);
      }else stride(steps,u,-distance,-distance);
    }
    steps.settle=Math.max(0,Math.min(1,(dt-end)/.36));
  }
  return steps;
}

// Strike locations come from the same skeleton and shoulder phase as the
// rendered swing. A slow display can cross a contact between two frames.
// Sampling at the exact contact avoids launching the shot from the follow-through.
export function practiceSeries(T,model,slot,timing,start){
  const series=turns[slot].map((at,i)=>{
    const wind=i?(slot===0?.15:.33):timing.windup;
    const recover=i?(slot===0?.22:.29):timing.recover;
    const time=start+(at+wind)/courtRate;
    const action={kind:"skill",skillIndex:slot,elapsed:wind,windup:wind,recover,
      duration:wind+recover,stroke:i+1,resolved:true};
    const point=new T.Vector3();
    if(slot!==1){
      model.animate(time,false,0,0,action,0,0,{courtStep:courtStep(slot,i,wind,wind)},time);
      model.g.worldToLocal(model.castPalm.getWorldPosition(point));
    }
    return {at,wind,recover,point,hit:at+wind};
  });
  return series;
}

// Play both halves of a return right up to the next string contact, even
// during the next wind-up. Parameterise by time, not by rendered frames.
export function courtFeed(out,attitude,a,b,t,start,end,rise,bend=0){
  const u=Math.max(0,Math.min(1,(t-start)/(end-start)));
  out.lerpVectors(a,b,u);out.y+=4*rise*u*(1-u);
  out.x+=bend*Math.sin(Math.PI*u);
  const vx=b.x-a.x+Math.PI*bend*Math.cos(Math.PI*u),vz=b.z-a.z;
  attitude.yaw=Math.atan2(vx,vz);
  attitude.pitch=Math.atan2(a.y-b.y-4*rise*(1-2*u),Math.hypot(vx,vz));
}

export function approachLane(v,next,turn,yaw){
  v.copy(next.point);
  const x=v.x*Math.cos(yaw)+v.z*Math.sin(yaw),z=v.z*Math.cos(yaw)-v.x*Math.sin(yaw);
  const place=station[turn];
  return v.set(place+x,v.y,place+z);
}

// Reserve one rectangle for the whole stroke. Tracking the fast racket or
// the bouncing cork with the camera makes the court look as if it shakes.
export function courtComposition(out,slot,reach,room){
  const smash=slot===2;
  const left=smash?-1.49:slot===1?-.531:-.605;
  const right=slot===1?.84*reach+1.19:1.11*reach+.826;
  out.half=Math.max(smash?1.748:1.341,(right-left)*.51/Math.max(.1,room));
  out.x=(left+right)*.5;
  out.y=smash?1.353:1.028;
  return out;
}
