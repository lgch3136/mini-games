const LIMIT=50, OUTPUT=18;
export function grantCell(world,node){
 if(world.map.id!=="foundry"||world.cell||node?.kind!=="isolator"||node.zone!==0||!node.done)return false;
 world.cell={side:node.side,grantAt:world.time,used:null};
 return true;
}
export function cellAvailable(w){
 return w?.map.id==="foundry"&&w.cell&&!w.cell.used&&!w.dead&&!w.finished;
}
export function consumeCell(w){
 if(!cellAvailable(w))return null;
 const before=w.p.shield;
 if(!Number.isFinite(before)||LIMIT-before<1)return null;
 const after=Math.min(LIMIT,before+OUTPUT);
 w.p.shield=after;
 return w.cell.used={zone:w.zone,before,after,at:w.time};
}
export function cellText(c){
 if(!c)return "";
 const from=c.side<0?"西":"东",base=from+"廊先断电";
 if(!c.used)return base+" · 备用盾芯未使用";
 const u=c.used;
 return base+" · 第 "+(u.zone+1)+" 区使用盾芯 · 护盾 "+Math.ceil(u.before)+" → "+Math.ceil(u.after);
}
