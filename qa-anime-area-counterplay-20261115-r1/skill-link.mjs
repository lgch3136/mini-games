import {visibleTo} from "./river-reeds.mjs?v=astrolabe1";
// A single, short-lived intention. No movement, cooldown or animation is skipped.
// Manual aim keeps the point the player chose. Automatic aim is resolved on cast.
export function linkInput(match,actor,input,cast,canReturn){
  const now=match.time,current=actor.action;
  const n=input.q?0:input.e?1:input.r?2:-1;
  let pending=actor.nextCast;
  if(actor.dead||actor.stun>0||match.result||input.recall||input.cancel){
    actor.nextCast=null;return;
  }
  if(n>=0){
    actor.nextCast=null;
    if(!actor.skillRanks?.[n])return;
    const point=input.groundKey==="qer"[n]?input.groundPoint:null;
    if(!current&&cast(match,actor,n,input.focusStructure===true,point))return;
    const cd=canReturn(match,actor,n)?0:actor.skillCds[n];
    const busy=current?current.duration-current.elapsed:0;
    if(current&&!current.resolved||Math.max(cd,busy)>.145)return;
    if(current&&current.skillIndex===n&&current.kind==="skill"&&!canReturn(match,actor,n))return;
    actor.nextCast={slot:n,by:now+.18,structure:input.focusStructure===true,
      point:point?{x:point.x,z:point.z}:null,returning:!!canReturn(match,actor,n)};
    return;
  }
  if(!pending)return;
  if(now>pending.by||pending.returning&&!canReturn(match,actor,pending.slot)){actor.nextCast=null;return;}
  if(current||actor.skillCds[pending.slot]>0&&!pending.returning)return;
  actor.nextCast=null;
  cast(match,actor,pending.slot,pending.structure,pending.point);
}

// Remaining time is measured to the latest viable *input*, since the state
// is spent on release. Readiness never grants a level or overrides cooldown.
export function followUp(match,u,book){
  if(u.dead||match.result||u.stun>0)return null;
  const now=match.time,id=u.hero;
  let slot=0,until=0,life=0,label="",power=0;
  switch(id){
    case 0: slot=1;until=u.shadowStep?.until;life=2.8;label="归影";break;
    case 1: if(!u.echoDoor||Math.hypot(u.x-u.echoDoor.x,u.z-u.echoDoor.z)<1)return null;
      until=u.echoDoor.until;life=4.2;label="双炮";break;
    case 2: slot=2;until=u.blueNucleus?.until;life=4;label="瞄准苍核";break;
    case 3: if(!u.kiCells)return null;
      slot=u.kiCells<2&&u.skillCds[0]>.1&&u.skillRanks?.[1]&&!u.skillCds[1]?1:2;
      if(slot===2&&(!u.skillRanks?.[2]||u.skillCds[2])&&u.skillCds[0]>.1)slot=1;
      label=slot===1?"返还 Q":"聚气 ×"+u.kiCells;power=u.kiCells/2;break;
    case 4:{
      if(!(u.grapple?.until>now))return null;
      const foe=match.units.find(v=>v.id===u.grapple.id);
      if(!foe||foe.dead||foe.hp<=0||!visibleTo(match,u.team,foe)||Math.hypot(foe.x-u.x,foe.z-u.z)>9)return null;
      slot=1;until=u.grapple.until;life=2.6;label="牵引";break;}
    case 5: if(!(u.bootTravel>=5))return null;
      until=u.bootUntil;life=4.6;label="穿透";break;
    case 7:{
      const pad=u.returnBall;
      if(!pad||Math.hypot(u.x-pad.x,u.z-pad.z)>5.35)return null;
      slot=1;until=pad.until;life=pad.until-pad.started;
      label=pad.golden?"接第"+pad.stroke+"拍":"接回球";break;
    }
    case 6: if(!(u.solar>0))return null;
      slot=2;until=u.solarUntil;life=6;label="蓄光 "+Math.round(u.solar);break;
    default:return null;
  }
  if(!u.skillRanks?.[slot]||id!==0&&u.skillCds[slot]>.001)return null;
  const delay=id===0?0:book[id].skills[slot].windup;
  const left=life?(until||0)-now-delay:Infinity;
  if(left<=Math.max(0,u.action?u.action.duration-u.action.elapsed:0))return null;
  return {slot,label,left,ratio:life?Math.min(1,left/(life-delay)):power};
}
