const living=u=>u&&!u.dead&&u.hp>0;
const body=u=>u.kind==="hero"||u.kind==="minion";
const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const active=(point,now)=>point&&point.until>now;
const point=(actor,until)=>({x:actor.x,z:actor.z,until});

export function canReturn(match,actor,slot) {
  return actor?.hero===0&&slot===1&&active(actor.shadowStep,match.time)&&!actor.dead;
}
export function signatureRead(match,u){
  const t=match.time;
  if(u.hero===7&&u.returnBall?.until>t){
    const pad=u.returnBall,tip=u.skillRanks?.[1]&&!u.skillCds[1]&&Math.hypot(u.x-pad.x,u.z-pad.z)<5.35?"走进光圈或点按 E":"走进光圈";
    return (pad.golden?"第 "+pad.stroke+" 拍":"网前追击")+" · "+tip+" · "+(pad.until-t).toFixed(1)+" 秒";
  }
  if(u.hero===0&&canReturn(match,u,1))return "E 再按回到分身 · "+(Math.ceil((u.shadowStep.until-t)*10)/10).toFixed(1)+" 秒";
  if(u.hero===1&&active(u.echoDoor,t))return "任意门连通 · Q 从两端发炮 "+(u.echoDoor.until-t).toFixed(1)+" 秒";
  if(u.hero===2&&active(u.blueNucleus,t))return "苍核在场 · 大招瞄准蓝圈可引爆";
  if(u.hero===3&&(u.kiCells||0)>0)return "气 "+u.kiCells+"/2 · E 返还气弹，R 消耗气强化光束";
  if(u.hero===4&&active(u.grapple,t))return "橡胶手枪抓住目标 · E 牵引贴身";
  if(u.hero===5&&(u.bootUntil||0)>t)return (u.bootTravel||0)>=5?"强踢就绪 · Q 可穿过第一名小兵":"滑行蓄力 "+Math.min(5,u.bootTravel||0).toFixed(1)+"/5 格";
  if(u.hero===6&&(u.solarUntil||0)>t&&u.solar>0)return "计时器蓄光 "+Math.round(u.solar)+"/100 · 大招可释放";
  return "";
}
export function signatureTick(match,u){
  if(u.dead){
    u.nextCast=u.shadowStep=u.echoDoor=u.blueNucleus=u.grapple=null;
    u.returnBall=null;u.serveSide=0;
    u.kiCells=u.solar=u.solarUntil=u.bootUntil=u.bootTravel=0;return;
  }
  if(u.returnBall&&u.returnBall.until<=match.time)u.returnBall=null;
  if(u.shadowStep&&u.shadowStep.until<=match.time)u.shadowStep=null;
  if(u.hero===5&&u.skateUntil>match.time&&u.bootUntil>match.time){
    const travel=Math.hypot(u.x-u.skateX,u.z-u.skateZ);
    // Teleports, recalls and being moved across the map do not wind the boot.
    if(travel<.8)u.bootTravel=Math.min(5,(u.bootTravel||0)+travel);
    u.skateX=u.x;u.skateZ=u.z;
  }
  if(u.hero===6&&u.solarUntil<=match.time)u.solar=0;
}
// Called only when HP or shield actually changed. A ward can take a charge,
// while a missed shot, structure or invulnerable unit cannot build resources.
export function signatureHit(match,attacker,victim,meta,absorbed){
  if(victim.kind==="hero"&&victim.hero===6&&victim.solarUntil>match.time&&victim.solarShield>match.time&&absorbed>0)
    victim.solar=Math.min(100,(victim.solar||0)+absorbed);
  if(attacker?.kind!=="hero"||!body(victim)||attacker.team===victim.team)return;
  if(attacker.hero===3&&(meta.shotKind==="ki"||meta.roleAccent?.name==="定身蓄气"))
    attacker.kiCells=Math.min(2,(attacker.kiCells||0)+1);
  if(attacker.hero===4&&meta.skillIndex===0&&meta.punchIndex===0)
    attacker.grapple={id:victim.id,x:victim.x,z:victim.z,until:match.time+2.6};
}
export function releaseSignature(match,actor,slot,action,aim,visual,ops){
  const time=match.time;
  const mark=(kind,pos,ttl)=>ops.emit(match,"sigil",actor,{...visual,pattern:kind,targetX:pos.x,targetZ:pos.z,ttl});
  if(actor.hero===0&&slot===1){
    if(action.returnStep){
      const origin=action.returnStep;actor.shadowStep=null;
      const from=point(actor,time);ops.move(actor,origin.x,origin.z);
      ops.emit(match,"dash",actor,{...visual,fromX:from.x,fromZ:from.z,targetX:actor.x,targetZ:actor.z,returning:true,ttl:.4});return true;
    }
    actor.shadowStep=point(actor,time+2.8);mark("shadow",actor,2.8);
  }
  if(actor.hero===1&&slot===2){actor.echoDoor=point(actor,time+4.2);mark("door",actor,4.2);}
  if(actor.hero===2&&slot===0){
    const spot=aim||actor;actor.blueNucleus=point(spot,time+4.0);mark("blue",spot,4);
    for(const foe of match.units){
      if(!living(foe)||!body(foe)||foe.team===actor.team)continue;
      const dist=gap(foe,spot);if(dist>.2&&dist<=3.6+foe.radius){
        const pull=Math.min(.42,1.05/dist);ops.move(foe,foe.x+(spot.x-foe.x)*pull,foe.z+(spot.z-foe.z)*pull);
      }
    }
  }
  if(actor.hero===2&&slot===2&&active(actor.blueNucleus,time)){
    const centre=actor.blueNucleus,hit=aim||{x:actor.x+7*Math.sin(actor.face),z:actor.z+7*Math.cos(actor.face)};
    if(gap(hit,centre)<=3.6){actor.blueNucleus=null;ops.area(match,actor,centre.x,centre.z,2.35,46,.20,{...visual,convergence:true});}
  }
  if(actor.hero===3&&slot===1&&actor.kiCells>0&&actor.skillCds[0]>.01){actor.kiCells--;actor.skillCds[0]=0;visual.refund=true;}
  if(actor.hero===3&&slot===2&&actor.kiCells>0){
    const cells=actor.kiCells;actor.kiCells=0;
    const beam=ops.kiBeam;
    ops.line(match,actor,beam.length,beam.width+.22*cells,beam.damage+19*cells,beam.stun,{...visual,cells});return true;
  }
  if(actor.hero===4&&slot===1&&active(actor.grapple,time)){
    const target=match.units.find(u=>u.id===actor.grapple.id);actor.grapple=null;
    if(living(target)&&gap(actor,target)<=9&&ops.visible(match,actor.team,target)){
      const dx=target.x-actor.x,dz=target.z-actor.z,d=Math.hypot(dx,dz)||1,step=Math.min(7,Math.max(0,d-target.radius-actor.radius-.10));
      const from=point(actor,time);actor.face=Math.atan2(dx,dz);ops.move(actor,actor.x+step*dx/d,actor.z+step*dz/d);
      ops.emit(match,"dash",actor,{...visual,fromX:from.x,fromZ:from.z,targetX:actor.x,targetZ:actor.z,grapple:true,ttl:.45});
      ops.area(match,actor,actor.x,actor.z,2.4,55,.20,visual);return true;
    }
  }
  if(actor.hero===5&&slot===1){actor.bootTravel=0;actor.bootUntil=time+4.6;actor.skateX=actor.x;actor.skateZ=actor.z;}
  if(actor.hero===5&&slot===0&&actor.bootUntil>time&&actor.bootTravel>=5){
    actor.bootUntil=0;actor.bootTravel=0;ops.projectile(match,actor,{...visual,powerKick:true},{...ops.ball,speed:19.6,damage:106});return true;
  }
  if(actor.hero===6&&slot===1){actor.solar=0;actor.solarUntil=time+6;actor.solarShield=time+3.4;}
  if(actor.hero===6&&slot===2&&actor.solarUntil>time&&actor.solar>0){
    const energy=actor.solar;actor.solar=0;actor.solarUntil=0;
    const beam=ops.solarBeam;ops.line(match,actor,beam.length,beam.width+.006*energy,beam.damage+.54*energy,beam.stun,{...visual,solar:energy});return true;
  }
  return false;
}
export function echoCannon(match,actor,visual,ops){
  const gate=actor.echoDoor;if(!active(gate,match.time)||gap(actor,gate)<1)return;
  actor.echoDoor=null;
  const dx=Math.sin(actor.face),dz=Math.cos(actor.face),length=7.4,width=.9;
  const shadow={...visual,fromX:gate.x,fromZ:gate.z,echoDoor:true,face:actor.face};
  ops.emit(match,"burst",actor,{...shadow,x:gate.x,z:gate.z,shape:"line",length,width,targetX:gate.x+length*dx,targetZ:gate.z+length*dz,ttl:.65});
  for(const foe of match.units){
    if(foe.team===actor.team||!living(foe)||!body(foe))continue;
    const x=foe.x-gate.x,z=foe.z-gate.z,along=x*dx+z*dz;
    if(along>=0&&along<=length+foe.radius&&Math.abs(x*dz-z*dx)<=width+foe.radius)ops.damage(match,foe,40,actor,shadow);
  }
}
