export const sameRingId="chamber-fixed";
export const sameRingSeconds=45;
export const sameRingSeed=20261129;
export function sameRingProgress(g,stats={}){
 const survived=!!g.won, reloads=stats.total||0, dodges=stats.passes||0;
 const goals=[
  {label:"撑到 45 秒",value:Math.min(45,Math.floor(g.time)),target:45,unit:"秒",done:survived},
  {label:"满仓回收并补射",value:Math.min(1,reloads),target:1,unit:"次",done:reloads>0},
  {label:"横移让回弹飞过",value:Math.min(1,dodges),target:1,unit:"次",done:dodges>0}
 ];
 return {timed:true,remaining:Math.max(0,Math.ceil(sameRingSeconds-g.time)),fraction:Math.min(1,g.time/sameRingSeconds),goals,stars:goals.filter(o=>o.done).length};
}
export function paintSameRing(root,progress,finished=false){
 root.replaceChildren();
 for(const text of [`${finished?"结算":"本局"} ${progress.stars}/3 星 · 生存与两种回弹处理各一星`,
  ...progress.goals.map(g=>`${g.done?"★":"☆"} ${g.label} · ${g.value}/${g.target}${g.unit}`)]){
  const el=root.ownerDocument.createElement("p");el.textContent=text;root.append(el);
 }
}
