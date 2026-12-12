// Speed during the recovery of a released basic. Aim, cast wind-ups and actions
// which plant or stretch a limb retain their own movement rules.
const recover=[.60,.77,.49,.64,.40,.88,.37,.86];
const spacing=[0,.66,.77,.55,0,.84,0,.83];
export const palm={step:2,reach:1.48,width:.79,splash:1.22,damage:80,stun:.25};
export function actionMovement(unit){
  const a=unit.action;if(!a)return 1;
  if(a.phase==="windup")return 0;
  return a.kind==="attack"&&unit.kind==="hero"?recover[unit.hero]??.4:.4;
}
export function spacingStep(match,unit,target,fort){
  const band=unit.kind==="hero"?spacing[unit.hero]:0;
  if(!band||!target||target.kind!=="hero"||unit.cd<.10||unit.action?.phase==="windup"||
     unit.action?.kind==="skill"||unit.retreating||target.stun>.20||unit.wardUntil>match.time)return null;
  const dx=unit.x-target.x,dz=unit.z-target.z,gap=Math.hypot(dx,dz),safe=unit.range*band;
  if(gap>=safe||gap<.001)return null;
  const step=Math.min(1.25,safe-gap),x=unit.x+step*dx/gap,z=unit.z+step*dz/gap;
  if(fort&&!fort.dead&&Math.hypot(x-fort.x,z-fort.z)<fort.range+.25)return null;
  return {x,z};
}
export function palmStrike(match,unit,visual,ops){
  const dx=Math.sin(unit.face),dz=Math.cos(unit.face),startX=unit.x,startZ=unit.z;
  let step=palm.step;
  const eligible=u=>u.team!==unit.team&&!u.dead&&u.hp>0&&
    (u.kind==="hero"||u.kind==="minion"||u.kind==="keeper"||u.kind==="camp"&&!u.returning);
  for(const u of match.units){
    if(!eligible(u))continue;
    const x=u.x-startX,z=u.z-startZ,forward=x*dx+z*dz;
    if(forward<0||Math.abs(x*dz-z*dx)>palm.width+u.radius)continue;
    step=Math.min(step,Math.max(0,forward-u.radius-.61));
  }
  // Compare every footstep to its intended end. A dash can stop on either
  // masonry or the adjacent outcrop even if the endpoint itself is free.
  function travel(body,x,z,distance,ux,uz){
    const count=Math.ceil(distance/.20);
    for(let i=1;i<=count;i++){
      const at=distance*i/count,px=x+ux*at,pz=z+uz*at;
      ops.move(body,px,pz);
      if(Math.hypot(body.x-px,body.z-pz)>.025)return false;
    }
    return true;
  }
  travel(unit,startX,startZ,step,dx,dz);
  function visiblePalm(u){
    const x=u.x-unit.x,z=u.z-unit.z,d=Math.hypot(x,z);
    const probe={x:unit.x,z:unit.z,radius:.14,team:unit.team,kind:"palm"};
    return !d||travel(probe,unit.x,unit.z,Math.max(0,d-u.radius),x/d,z/d);
  }
  let victim=null,nearest=Infinity;
  for(const u of match.units){
    if(!eligible(u))continue;
    const x=u.x-unit.x,z=u.z-unit.z,forward=x*dx+z*dz,lateral=Math.abs(x*dz-z*dx);
    if(forward<-.03||forward>palm.reach+u.radius||lateral>palm.width+u.radius)continue;
    const score=forward+.48*lateral;if(score<nearest&&visiblePalm(u)){nearest=score;victim=u;}
  }
  const endX=victim?.x??unit.x+dx*.65,endZ=victim?.z??unit.z+dz*.65;
  const release={...visual,fromX:startX,fromZ:startZ,target:victim?.id??null,targetX:endX,targetZ:endZ};
  ops.emit(match,"skill",unit,{...release,skill:0,ttl:.65});
  if(!victim)return;
  ops.emit(match,"burst",victim,{...release,source:unit.id,team:unit.team,hero:unit.hero,radius:palm.splash,ttl:.46});
  for(const foe of match.units){
    if(!eligible(foe)||foe!==victim&&(Math.hypot(foe.x-endX,foe.z-endZ)>palm.splash+foe.radius||
       (foe.x-unit.x)*dx+(foe.z-unit.z)*dz<0||!visiblePalm(foe)))continue;
    ops.damage(match,foe,palm.damage,unit,{...release,contactX:foe.x,contactZ:foe.z});
    ops.control(match,foe,palm.stun);
  }
}
