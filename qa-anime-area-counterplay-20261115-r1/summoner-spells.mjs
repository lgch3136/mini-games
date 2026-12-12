// Durations use simulation seconds, including cooldowns while awaiting respawn.
export const summoners={
  flash:{name:"闪现",ink:"#ffdb81",cd:120,description:"沿移动方向瞬移 4.2 格。拖动战场按钮可指定方向。"},
  smite:{name:"惩击",ink:"#9edbff",cd:30,description:"对近处野怪造成 160 点真实伤害，每升一级增加 18 点。优先惩击锁定的野怪。"},
  execute:{name:"终结（斩杀）",short:"终结",ink:"#ff9783",cd:90,description:"对周围敌方英雄造成其已损生命 16% 的真实伤害。"},
  rage:{name:"狂暴",ink:"#ffad76",cd:60,description:"7 秒内伤害提高 12%，普攻冷却加快 25%，对英雄、小兵和野怪造成伤害时回复实际扣血的 18%。"},
  sprint:{name:"疾跑",ink:"#93ebce",cd:90,description:"解除减速，8 秒内移动速度提高 30%，持续免疫减速。"},
  heal:{name:"治疗术",ink:"#91ecb2",cd:120,description:"立刻为自己与附近友方英雄回复各自最大生命的 15%，并使其加速 2 秒。"},
  disrupt:{name:"干扰",ink:"#c7acff",cd:90,description:"使近处可攻击的敌塔沉默 4 秒，或让友塔免伤 4 秒。敌塔优先。"},
  stun:{name:"晕眩",ink:"#f4c786",cd:90,description:"震晕近身的敌方英雄和小兵 0.75 秒，打断未出手的攻击和技能。"},
  cleanse:{name:"净化",ink:"#b3ecfb",cd:120,description:"立即解除眩晕与减速，接下来 1.5 秒免疫这两种控制。受控时也可使用。"},
  weaken:{name:"弱化",ink:"#c9b7ee",cd:90,description:"持续 4 秒，身边敌人造成的普通伤害降低 25%，自身受到的普通伤害再降低 15%。"}
};
export const recovery={name:"恢复",ink:"#a9e1a4",cd:60,description:"5 秒内逐步回复 18% 最大生命，造成或受到伤害时会中断。"};
const ready=(until,t)=>until>t;
const alive=u=>u&&!u.dead&&u.hp>0;
const roaming=u=>["hero","minion","camp","keeper"].includes(u.kind);
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const valid=(target,me,r)=>alive(target)&&dist(target,me)<=r+(target.radius||0);
const healUnit=(unit,amount)=>{unit.hp=Math.min(unit.maxHp,unit.hp+amount);};
export function prepareSummoners(match,choice){
  const roles=["execute","heal","sprint","rage","stun","cleanse","weaken","sprint"];
  for(const u of match.units){
    if(u.kind!=="hero")continue;
    const selected=u.id===match.playerId?(Object.hasOwn(summoners,choice)?choice:u.hunts?"smite":"flash"):u.hunts?"smite":roles[u.hero];
    u.support={selected,next:0,medNext:0,recover:0,rage:0,cleanse:0,sprint:0,haste:0,weaken:0};
  }
}
export function freeOfControl(match,unit,type="stun"){
  const s=unit.support,t=match.time;
  return !!s&&(ready(s.cleanse,t)||type==="slow"&&ready(s.sprint,t));
}
export function incomingControl(match,u,seconds,type="stun"){
  if(seconds<=0||freeOfControl(match,u,type))return false;
  u[type]=Math.max(u[type]||0,seconds);return true;
}
export function supportDamage(match,attacker,target){
  if(target.towerWard>match.time)return 0;
  let scale=ready(attacker?.support?.rage,match.time)?1.12:1;
  if(ready(target.support?.weaken,match.time))scale*=.85;
  const aura=match.weakening;
  if(attacker&&aura?.some(u=>alive(u)&&ready(u.support?.weaken,match.time)&&u.team!==attacker.team&&dist(attacker,u)<=4.2))scale*=.75;
  return scale;
}
export function supportContact(match,attacker,target,lost){
  if(lost<=0)return;
  if(target.support)target.support.recover=0;
  if(attacker?.support){
    attacker.support.recover=0;
    if(alive(attacker)&&ready(attacker.support.rage,match.time)&&roaming(target))healUnit(attacker,lost*.18);
  }
}
export function advanceSupport(match,u,dt){
  const s=u.support;if(!s)return;
  if(!alive(u)){
    s.recover=s.rage=s.cleanse=s.sprint=s.haste=s.weaken=0;u.spellMove=1;return;
  }
  if(s.recover>0){
    const step=Math.min(dt,s.recover);s.recover-=step;healUnit(u,u.maxHp*.18*step/5);
  }
  if(freeOfControl(match,u))u.stun=0;
  if(freeOfControl(match,u,"slow"))u.slow=0;
  u.spellMove=ready(s.sprint,match.time)?1.30:ready(s.haste,match.time)?1.18:1;
}
export function useSummoner(match,me,med,aim,ops){
  if(!alive(me)||!me.support||match.result)return "当前无法施放";
  const s=me.support,t=match.time,id=med?"recover":s.selected,spell=med?recovery:summoners[id];
  const next=med?s.medNext:s.next;
  if(next>t)return "冷却中 · "+Math.ceil(next-t)+" 秒";
  if(me.stun>0&&id!=="cleanse")return "眩晕中";
  const nearby=(r,predicate)=>match.units.filter(u=>valid(u,me,r)&&predicate(u));
  const enemy=u=>u.team!==me.team&&ops.visible(match,me.team,u)&&ops.targetable(match,u);
  let recipients=[],origin={x:me.x,z:me.z},point=me;
  switch(id){
    case "recover":
      if(me.hp>=me.maxHp)return "生命已满";
      s.recover=5;break;
    case "flash":{
      const dx=aim?.x??Math.sin(me.face),dz=aim?.z??Math.cos(me.face),length=Math.hypot(dx,dz);
      if(length<.001)return "请选择闪现方向";
      ops.blink(match,me,4.2*dx/length,4.2*dz/length);
      if(dist(me,origin)<.08){me.x=origin.x;me.z=origin.z;return "前方无法落脚";}
      me.face=Math.atan2(dx,dz);
      if(me.id===match.playerId){match.groundOrder=null;match.touchTargetId=null;}
      break;
    }
    case "smite":{
      const foes=nearby(4.8,u=>(u.kind==="camp"||u.kind==="keeper")&&enemy(u)&&
        (u.kind!=="camp"||Math.hypot(me.x-u.homeX,me.z-u.homeZ)<=u.leash+.75));
      point=foes.find(u=>u.id===match.touchTargetId&&me.id===match.playerId)||foes.sort((a,b)=>dist(a,me)-dist(b,me))[0];
      if(!point)return "附近没有可惩击的野怪";
      ops.damage(match,point,160+18*((me.level||1)-1),me,{summonerTrue:true});break;
    }
    case "execute":
      recipients=nearby(3.05,u=>u.kind==="hero"&&enemy(u)&&u.hp<u.maxHp);
      if(!recipients.length)return "附近没有受伤的敌方英雄";
      for(const u of recipients)ops.damage(match,u,(u.maxHp-u.hp)*.16,me,{summonerTrue:true});break;
    case "heal":
      recipients=nearby(5.8,u=>u.kind==="hero"&&u.team===me.team);
      for(const u of recipients){healUnit(u,u.maxHp*.15);if(u.support)u.support.haste=t+2;}break;
    case "rage":s.rage=t+7;break;
    case "sprint":me.slow=0;s.sprint=t+8;break;
    case "cleanse":me.stun=me.slow=0;s.cleanse=t+1.5;break;
    case "stun":
      recipients=nearby(3.2,u=>(u.kind==="hero"||u.kind==="minion")&&enemy(u));
      if(!recipients.length)return "附近没有可晕眩的敌人";
      for(const u of recipients)if(incomingControl(match,u,.75)&&u.action&&!u.action.resolved)ops.interrupt(match,u);
      break;
    case "weaken":
      s.weaken=t+4;if(!match.weakening)match.weakening=[];
      if(!match.weakening.includes(me))match.weakening.push(me);break;
    case "disrupt":{
      const towers=nearby(7.5,u=>u.kind==="tower"&&(u.team===me.team||enemy(u)));
      point=towers.sort((a,b)=>Number(a.team===me.team)-Number(b.team===me.team)||dist(me,a)-dist(me,b))[0];
      if(!point)return "附近没有可干扰的防御塔";
      if(point.team===me.team)point.towerWard=t+4;
      else{point.towerSilenced=t+4;ops.interrupt(match,point);}
      break;
    }
  }
  if(med)s.medNext=t+spell.cd;else s.next=t+spell.cd;
  me.recall=null;
  ops.signal(match,"summoner",point,{spellId:id,source:me.id,sourceTeam:me.team,team:me.team,hero:me.hero,sourceKind:"hero",target:point.id,fromX:origin.x,fromZ:origin.z,targetX:point.x,targetZ:point.z,color:spell.ink,ttl:.78});
  return "";
}
