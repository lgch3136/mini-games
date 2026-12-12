import {signatureRead} from "./signature-play.mjs?v=courtface1";
export const actorStrides=[1.92,1.36,1.78,1.90,1.82,1.38,1.85,1.57];
const limitStride=(v,a,b)=>Math.max(a,Math.min(b,v));
// During support the shoe travels backwards in model space at exactly the body's ground speed.
// The return arc has continuous position and velocity at toe-off and heel strike.
export function footTrack(out,phase,stride,stance,height) {
  const cycle=phase-Math.floor(phase),half=stride*stance*.5;
  if(cycle<stance){
    const t=cycle/stance;
    out.z=half-stride*cycle;out.lift=0;
    const ease=v=>{const u=Math.max(0,Math.min(1,v));return u*u*(3-2*u);};
    out.roll=-.16*(1-ease(t/.23))+.31*ease((t-.65)/.35);
  }else{
    const t=(cycle-stance)/(1-stance),arc=t*t*(3-2*t);
    out.z=half*(2*arc-1)-stride*(1-stance)*t*(1-t)*(1-2*t);
    out.lift=height*Math.sin(Math.PI*t)**1.65*(1.24-.54*t);
    out.roll=.31-.47*arc+.22*Math.sin(Math.PI*2*t)*Math.sin(Math.PI*t);
  }
  return out;
}
export function bendLeg(out,down,forward,thigh,shin) {
  const c=limitStride((down*down+forward*forward-thigh*thigh-shin*shin)/(2*thigh*shin),-1,1);
  out.knee=Math.acos(c);
  out.hip=-Math.atan2(forward,down)-Math.atan2(shin*Math.sin(out.knee),thigh+shin*c);
  return out;
}

export function trackFighterFooting(actor,dt) {
  if(actor.hero!==3||actor.kind!=="hero")return;
  const distance=Number.isFinite(actor.priorKiX)?Math.hypot(actor.x-actor.priorKiX,actor.z-actor.priorKiZ):Infinity;
  actor.priorKiX=actor.x;actor.priorKiZ=actor.z;
  actor.plantTime=actor.dead||actor.stun>0||distance>.008?0:Math.min(1,(actor.plantTime||0)+dt);
}
export function combatAccent(match,attacker,target,skill) {
  if(skill||attacker.kind!=="hero"||target.kind!=="hero"&&target.kind!=="minion")return null;
  const dx=attacker.x-target.x,dz=attacker.z-target.z,range=Math.hypot(dx,dz);
  if(attacker.hero===3){
    if(range<4.2||(attacker.plantTime||0)<.8||match.time<(attacker.nextKi||0))return null;
    attacker.nextKi=match.time+2.7;attacker.plantTime=0;
    return {name:"定身蓄气",bonus:18,color:"#ffe08c"};
  }
  return null;
}
export function roleRead(match,player) {
  if(player.dead)return "";
  const signature=signatureRead(match,player);if(signature)return signature;
  const hit=player.accentResult;
  if(hit?.until>match.time)return hit.label;
  if(player.hero===7)return "轻吊或扣杀命中后，走入光圈自动回击 · 点按扑救接球，拖动自选方向";
  if(player.hero===5)return player.skating?"滑板疾行 · 加速中":"足球会被前排挡住，绕侧面寻找出脚角度";
  if(player.hero===6)return player.shield>0?"奥特屏障 · 护盾 "+Math.ceil(player.shield):"八分光轮打前排，斯派修姆光线可贯穿整条直线";
  if(player.hero===2){
    if(player.wardUntil>match.time&&player.shield>0)return "护盾 "+Math.ceil(player.shield)+" · 贴近队友，迎向来弹";
    return "无下限 · 靠近友军，开盾挡住射向它的飞弹";
  }
  if(player.hero===1){
    const left=(player.copterUntil||0)-match.time;
    if(left>0)return "竹蜻蜓 · 飞行加速 "+left.toFixed(1)+" 秒";
    return "空气炮推开敌人 · 拖动任意门选择落点";
  }
  if(player.hero===3)return (player.nextKi||0)>match.time?"蓄气恢复 · 可以移动走位":
    player.plantTime>=.8?"蓄气就绪 · 隔开距离发射":"站稳片刻 · 远距普攻可蓄气";
  return "";
}
