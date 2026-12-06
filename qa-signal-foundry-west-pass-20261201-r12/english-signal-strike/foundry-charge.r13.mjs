// Display only: follows the engine's current, unfinished, in-range operation.
export function foundryChargeRead(world,{playing=true,touch=false}={}){
 if(!playing||world.map.id!=="foundry")return null;
 const p=world.p;
 const node=world.objectives.find(n=>!n.done&&n.zone===world.zone&&n.kind!=="core"&&Math.hypot(p.x-n.x,p.z-n.z)<2.3);
 if(node?.kind!=="isolator")return null;
 const duration=1.2,charge=Math.min(duration,Math.max(0,Number(node.charge)||0));
 const left=Math.max(.1,Math.ceil((duration-charge)*10-1e-8)/10);
 const key=touch?"接入键":"E";
 const side=node.side<0?"西廊":"东廊";
 const detail=charge===0?`按住 ${key} · 约 1.2 秒`:`继续按住 ${key} · 还需 ${left.toFixed(1)} 秒`;
 return {label:side+"断路器 · "+detail,fill:charge/duration};
}
