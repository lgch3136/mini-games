import {ReadableStrike} from "../../qa-signal-foundry-west-pass-20261201-r12/english-signal-strike/read-world.mjs";
import {cellAvailable} from "../../qa-signal-foundry-west-pass-20261201-r12/english-signal-strike/spare-cell.mjs";
// No new interaction range. The E path remains the original 1.2 s charge.
export function nextSocket(w){
  if(!w||!cellAvailable(w))return null;
  const p=w.p;
  const n=w.objectives.find(n=>!n.done&&n.zone===w.zone&&n.kind!=="core"&&Math.hypot(p.x-n.x,p.z-n.z)<2.3);
  return n?.kind==="isolator"?n:null;
}
export class BridgeStrike extends ReadableStrike{
  queueBridge(){
    const n=nextSocket(this);
    if(!n||this.bridgeRequest)return false;
    this.bridgeRequest=n;return true;
  }
  step(input,dt){
    const target=this.bridgeRequest;
    this.bridgeRequest=null;
    super.step(input,dt);
    // Consume only on successful, in-range activation. An E completion, death
    // or leaving the radius this tick keeps the cell intact.
    if(!target||nextSocket(this)!==target)return;
    const left=1.2-(target.charge||0);
    this.activateOperation(target,"cell");
    if(!target.done)return;
    this.cell.used={zone:this.zone,at:this.time,side:target.side,bridge:true,left};
    this.charge=0;
    this.hint="断路器已速接 · 已耗盾芯";
    this.events.push({type:"bridged",label:target.label});
  }
}
export function bridgeText(c){
  if(!c?.used?.bridge)return "";
  const side=n=>n<0?"西":"东",u=c.used;
  return side(c.side)+"廊取芯 · 第 "+(u.zone+1)+" 区"+side(u.side)+"廊速接 · 省去 "+u.left.toFixed(2)+" 秒接入，未补盾";
}
