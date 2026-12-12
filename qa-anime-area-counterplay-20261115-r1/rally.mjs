// Paul earns a second stroke with footwork. A return is neither a homing
// projectile nor a stored buff: a particular shuttle lands at one visible spot.
import {settleFooting} from "./tower-footing.mjs?v=astrolabe1";
import {keepOutsideBanks} from "./estuary-map.mjs?v=riverlight2";
import {visibleTo} from "./river-reeds.mjs?v=astrolabe1";

export const drive=Object.freeze({kind:"shuttle",length:10.8,radius:1.65,speed:16.8,damage:70,fallback:"forward"});
export const smash=Object.freeze({kind:"smash",length:11.7,width:.54,speed:24,damage:106,stun:.18});
const volley=Object.freeze({kind:"shuttle",length:11.4,width:.33,speed:23,damage:48});
export const footwork=4.2;
export const courtRadius=1.15, rallyLife=2.65, inbound=.43;
const live=u=>!!u&&!u.dead&&u.hp>0;
const body=u=>u.kind==="hero"||u.kind==="minion"||u.kind==="camp"||u.kind==="keeper";
const eligible=(u,caster)=>live(u)&&u.team!==caster.team&&body(u)&&!u.returning&&
  (u.kind!=="camp"||!Number.isFinite(u.homeX)||Math.hypot(caster.x-u.homeX,caster.z-u.homeZ)<=u.leash+.75);
const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const bound=n=>Math.max(-32.92,Math.min(32.92,n));
export function lobPoint(actor,point){
  const k=Math.min(1,drive.length/(gap(actor,point)||1));
  return {x:bound(actor.x+(point.x-actor.x)*k),z:bound(actor.z+(point.z-actor.z)*k)};
}
export function courtAssist(match,u){
  const pad=u.returnBall;
  return pad?.until>match.time&&gap(u,pad)<=footwork+courtRadius?pad:null;
}
export function playRally(match,u,slot,visual,ops){
  const stroke=visual.stroke??1;
  if(slot===1){
    const x=u.x,z=u.z,d=Math.min(footwork,Math.hypot(visual.targetX-x,visual.targetZ-z));
    ops.move(u,x+d*Math.sin(u.face),z+d*Math.cos(u.face));
    const pad=courtAssist(match,u);
    if(pad&&gap(u,pad)<=courtRadius)pad.dived=true;
    ops.emit(match,"dash",u,{...visual,fromX:x,fromZ:z,targetX:u.x,targetZ:u.z,ttl:.39});
    return;
  }
  if(slot===0&&stroke===1){
    const point=lobPoint(u,{x:visual.targetX,z:visual.targetZ}),length=gap(u,point);
    // A short drop still has a distinct arc, giving opponents time to move.
    const flight=.22+length/drive.speed;
    ops.projectile(match,u,{...visual,stroke,drop:true,flight,length,targetX:point.x,targetZ:point.z},
      {...drive,length,speed:length/flight});
    return;
  }
  const spell=slot===0?volley:stroke===1?smash:
    {...smash,damage:stroke===2?76:103,stun:stroke===2?0:.34};
  ops.projectile(match,u,{...visual,stroke,winner:slot===2&&stroke===3},spell);
}
function rebound(match,shot,u,victim){
  const v=shot.visual,golden=shot.skin==="smash",stroke=v.stroke??1;
  if(!live(u)||!victim||stroke>=(golden?3:2))return;
  if(!golden&&u.returnBall?.golden&&u.returnBall.until>match.time)return;
  // Try the opposite service box each time. Resolve against real tower plinths,
  // rocks, bridge edges and map bounds, falling back towards open ground.
  const side=-(u.serveSide||-1),r=golden?3.05:2.67;
  let best=null,score=-Infinity;
  for(const theta of [0,-.58,.58,1.18,-1.18,Math.PI,2.6,-2.6]){
    const h=Math.atan2(shot.dx,shot.dz)+side*(Math.PI/2+theta);
    const p={x:bound(u.x+Math.sin(h)*r),z:bound(u.z+Math.cos(h)*r),radius:u.radius,team:u.team,kind:"hero"};
    keepOutsideBanks(p);settleFooting(match,p,u.x,u.z);
    const d=gap(u,p);
    if(d>footwork||d<1.48)continue;
    const quality=-Math.abs(d-r)-Math.abs(theta)*.36-1.4*Math.max(0,gap(p,shot)-10.7);
    if(quality>score){best=p;score=quality;}
    if(quality>-.04)break;
  }
  if(!best)return;
  u.serveSide=(best.x-u.x)*shot.dz-(best.z-u.z)*shot.dx<0?-1:1;
  u.returnBall={x:best.x,z:best.z,fromX:shot.x,fromZ:shot.z,started:match.time,
    liveAt:match.time+inbound,until:match.time+rallyLife,stroke:stroke+1,golden,
    target:victim.id,skillPower:v.skillPower||1};
}
// The lob flies over the front line. Its fixed point and area never follow a target.
export function advanceDrop(match,shot,hit,emit){
  const v=shot.visual,t=Math.min(1,(match.time-shot.launchedAt)/v.flight);
  shot.x=v.fromX+(v.targetX-v.fromX)*t;shot.z=v.fromZ+(v.targetZ-v.fromZ)*t;
  shot.remaining=v.length*(1-t);
  if(t<1)return;
  shot.ttl=0;
  const u=match.units.find(o=>o.id===shot.source);
  if(!u)return;
  let first=null,priority=Infinity;
  for(const other of match.units){
    if(!eligible(other,u))continue;
    const d=gap(shot,other);
    if(d>drive.radius+other.radius)continue;
    const value=d+(other.kind==="hero"?0:5);
    if(value<priority){first=other;priority=value;}
    hit(match,other,shot.damage,u,{...v,shotKind:"shuttle",contactX:other.x,contactZ:other.z});
    if(live(other)&&(other.kind==="hero"||other.kind==="minion"))other.slow=Math.max(other.slow||0,.95);
  }
  emit(match,first?"burst":"miss",u,{...v,x:shot.x,z:shot.z,radius:drive.radius,shotKind:"shuttle",ttl:first?.46:.30});
  rebound(match,shot,u,first);
}
export function rallyImpact(match,shot,first,caster,guarded,hit,emit){
  if(guarded||!caster||!body(first)||shot.skin!=="smash")return;
  const radius=2.2;
  emit(match,"burst",caster,{...shot.visual,x:shot.x,z:shot.z,targetX:shot.x,targetZ:shot.z,radius,ttl:.52});
  for(const foe of match.units){
    if(foe===first||!eligible(foe,caster))continue;
    if(gap(foe,shot)<=radius+foe.radius)
      hit(match,foe,.45*shot.damage,caster,{...shot.visual,shotKind:"smash",contactX:foe.x,contactZ:foe.z});
  }
  if(!first.returning&&(first.kind!=="camp"||!Number.isFinite(first.homeX)||Math.hypot(caster.x-first.homeX,caster.z-first.homeZ)<=first.leash+.75))
    rebound(match,shot,caster,first);
}
// Only the extra stroke bypasses the originating skill's cooldown. It still
// has a wind-up, can be interrupted and uses the normal collision/guard checks.
export function catchReturn(match,u,begin){
  const pad=u.returnBall;
  if(!pad||pad.until<=match.time||pad.liveAt>match.time||!live(u)||u.stun>0||u.action||u.nextCast||
     gap(u,pad)>courtRadius)return false;
  let aim={x:pad.fromX,z:pad.fromZ},score=Infinity;
  for(const unit of match.units){
    if(!eligible(unit,u)||!visibleTo(match,u.team,unit)||gap(u,unit)>(pad.golden?smash:volley).length+unit.radius)continue;
    const d=gap({x:pad.fromX,z:pad.fromZ},unit);
    if(unit.id!==pad.target&&d>3.5)continue;
    const value=unit.id===pad.target?-1:d+(unit.kind==="hero"?0:5);
    if(value<score){score=value;aim={x:unit.x,z:unit.z};}
  }
  if(!begin(match,u,"skill",pad.golden?2:0,{...aim,manualAim:true},pad))return false;
  if(pad.dived)u.skillCds[1]=Math.max(0,u.skillCds[1]-5.5);
  u.returnBall=null;
  return true;
}
