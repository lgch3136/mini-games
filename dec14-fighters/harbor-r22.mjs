import {ExchangeFight} from "../qa-fury-versus-read-20261128-r81/exchange-r6.mjs?v=20261127-exchange-r6";

// Only the harbor duel gets the longer neutral heavy. Both sides pay the same
// cost; a jab-confirm still uses the old, quicker chain and contact schedule.
export class HarborFight extends ExchangeFight {
  ai() {
    const [player,rival]=this.f;
    // Commit on a normal decision tick at the edge of Lin's reach. Never inspect
    // the player's input, predict his next step, or turn an attack after commitment.
    const gap=Math.abs(player.x-rival.x);
    if(this.harborDuel && rival.c.id==="lin" && this.frame>=rival.aiNext &&
       this.frame>=(rival.nextBodyBlow??0) && gap>=1.54 && gap<=2.05 &&
       !rival.aiQueue && !rival.rivalOpening && !rival.buffer.length &&
       !rival.action && !rival.down && !rival.stun && !rival.freeze && !rival.land &&
       rival.y===0 && ["idle","guard","walk","run"].includes(rival.state) &&
       player.y===0 && !player.down && !player.stun && !this.projectiles.length &&
       (player.x-rival.x)*rival.facing>0) {
      rival.held.clear();
      this.queue(rival,"punch");
      rival.nextBodyBlow=this.frame+175;
      rival.aiNext=this.frame+16;
      return;
    }
    super.ai();
  }
  start(f,name) {
    const standalone=!f.action;
    if(!super.start(f,name))return false;
    if(this.harborDuel && f.c.id==="lin" && name==="punch" && standalone && f.y===0){
      const a=f.action, base=a.spec;
      const startup=13;
      a.drawStep=base.lunge;
      a.spec={...base,startup,lunge:base.lunge*base.startup/startup};
      // Root stays planted as the fighter settles; don't leak pre-attack walk
      // velocity into the idle tick after a long recovery.
      f.vx=0;
    }
    return true;
  }
  updateFighter(f) {
    super.updateFighter(f);
    const a=f.action;
    if(!this.harborDuel || !a || f.c.id!=="lin" || a.name!=="punch")return;
    if(a.drawStep && a.frame===a.spec.startup) a.spec.lunge=a.drawStep;
    // After, never during, the final active frame. No change to reach,
    // damage, blockstun, hitstop, cancellation or the shared move table.
    if(!a.connected && a.frame===a.spec.startup+a.spec.active && !a.overreach){
      a.overreach=true;
      a.spec={...a.spec,recovery:28};
    }
  }
  remember(ex){
    if(this.harborDuel && ex?.ready && !ex.invalid && ex.rival==="凌风" &&
       ex.move==="踏步重拳" && (!this.punchRead?.response || ex.response))this.punchRead={...ex};
    super.remember(ex);
  }
  exchangeLine(){
    const a=this.punchRead;
    if(!a || (!a.response && this.bestExchange?.response))return super.exchangeLine();
    const gap=a.gap<.05?"擦身而过":"还差 "+a.gap.toFixed(1)+" 格";
    const first="第"+a.round+"回合 · 剩"+a.clock+"秒，凌风重拳"+gap+"。";
    return first+(a.response?"收肩第 "+a.response.frame+" 帧，你用"+a.response.move+"反打 "+a.response.damage+" 点。":
      a.gap>.6?"退得较远，下次试试少退一步再接近。":"这次没抓住收肩，试试前进一步接站踢。");
  }
}

const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
export function linHeavyPoseCue(f,role,{live=false,overridden=false,painted=false}={}){
  const a=f.action;
  if(!live||overridden||f.c?.id!=="lin"||f.y!==0||f.hp<=0||f.down||f.stun||f.state!=="attack"||
     a?.name!=="punch"||!role.startsWith("punch/"))return null;
  const {frame,connected,spec:{startup,active,recovery}}=a;
  if(frame<startup){
    const t=frame/startup,load=smooth(t/.36)*(1-smooth((t-.52)/.35)),send=smooth((t-.52)/.41);
    return {phase:t<.62?"load":"commit",shear:.205*load-.185*send,height:1-.195*load-.07*send};
  }
  const k=frame-startup-active;
  if(connected || k<0 || k>=recovery)return null;
  // Three beats: overbalance, draw the glove in and breathe, return to guard.
  // The painted middle cel used to disable this whole animation after frame 3.
  const t=k/recovery;
  if(painted){
    const settle=smooth((t-.13)/.43),lift=smooth((t-.49)/.31);
    return {phase:"fold",shear:(-.085+.19*settle)*(1-lift),height:1-.09*(1-lift)};
  }
  const fold=smooth(t/.26)*(1-smooth((t-.56)/.4));
  return {phase:t<.25?"miss":"return",shear:-.14*(1-smooth(t/.18))+.20*fold,height:1-.13*fold};
}
