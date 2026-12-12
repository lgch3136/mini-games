// A rally is earned at contact and spent only on release.
export const drive=Object.freeze({kind:"shuttle",length:10.8,width:.35,speed:19,damage:78});
export const smash=Object.freeze({kind:"smash",length:11.7,width:.58,speed:24,damage:155,stun:.36});
export const footwork=4.2;
export function playRally(match,u,slot,visual,ops){
  if(slot===1){
    const x=u.x,z=u.z;
    ops.move(u,x+footwork*Math.sin(u.face),z+footwork*Math.cos(u.face));
    u.shield=Math.max(u.shield,55*visual.skillPower);
    u.shieldT=Math.max(u.shieldT,1.8);
    ops.emit(match,"dash",u,{...visual,fromX:x,fromZ:z,targetX:u.x,targetZ:u.z,ttl:.44});
    ops.emit(match,"shield",u,{...visual,radius:.90,ttl:.42});
    return;
  }
  const winner=slot===2&&u.rallyUntil>match.time;
  if(slot===2)u.rallyUntil=0;
  ops.projectile(match,u,{...visual,winner},slot===0?drive:winner?{...smash,damage:smash.damage+52}:smash);
}
export function rallyImpact(match,shot,first,caster,guarded,hit,emit){
  if(guarded||!caster||!["hero","minion","keeper","camp"].includes(first.kind))return;
  if(shot.skin==="shuttle"&&first.hp>0&&(first.kind==="hero"||first.kind==="minion")){
    first.slow=Math.max(first.slow||0,1.1);
  }
  if(shot.skin!=="smash")return;
  const radius=2.2;
  emit(match,"burst",caster,{...shot.visual,x:shot.x,z:shot.z,targetX:shot.x,targetZ:shot.z,radius,ttl:.52});
  for(const foe of match.units){
    if(foe===first||foe.dead||foe.hp<=0||foe.team===caster.team||!["hero","minion","keeper","camp"].includes(foe.kind))continue;
    if(Math.hypot(foe.x-shot.x,foe.z-shot.z)<=radius+foe.radius)
      hit(match,foe,.45*shot.damage,caster,{...shot.visual,shotKind:"smash",contactX:foe.x,contactZ:foe.z});
  }
}
