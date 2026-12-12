// Prices and attributes are tuned to this field's health, wave income and attack ranges.
export const shelves={plan:"推荐",attack:"攻击",magic:"法术",guard:"防御",move:"移动",hunt:"打野",roam:"游走"};
export const gear={};
function stock(key,name,shelf,price,stats,parts=[],icon=shelf){
  gear[key]={key,name,shelf,price,stats,parts,icon};
}
stock("sword","铁剑","attack",250,{attack:6});
stock("haft","搏击短矛","attack",270,{attack:4,hp:18});
stock("edge","精钢长刃","attack",660,{attack:16},["sword","sword"]);
stock("lance","穿云战矛","attack",730,{attack:14,hp:63},["sword","haft"]);
stock("breaker","破阵长锋","attack",1610,{attack:32,hp:72},["edge","lance"]);
stock("warblade","逐浪战刃","attack",1440,{attack:27,haste:.08},["edge","bead"]);
stock("book","咒术典籍","magic",300,{power:.08});
stock("bead","凝神符","magic",250,{haste:.06});
stock("scroll","秘法卷轴","magic",740,{power:.19},["book","book"]);
stock("seal","流光法印","magic",650,{power:.095,haste:.09},["book","bead"]);
stock("star","星潮法杖","magic",1610,{power:.32,haste:.12},["scroll","seal"]);
stock("tome","回响秘典","magic",1310,{power:.24,hp:85},["scroll","ruby"]);
stock("ruby","红玛瑙","guard",300,{hp:58});
stock("vest","布甲","guard",220,{armor:8});
stock("veil","抗魔披风","guard",240,{resist:10});
stock("cuirass","守楼胸甲","guard",670,{hp:98,armor:15},["ruby","vest"]);
stock("ward","静水护符","guard",700,{hp:90,resist:19},["ruby","veil"]);
stock("bulwark","不屈壁垒","guard",1490,{hp:190,armor:30},["cuirass","ruby","vest"]);
stock("mantle","渡厄斗篷","guard",1460,{hp:156,resist:36},["ward","veil"]);
stock("sandals","神速之靴","move",250,{move:.105});
stock("stride","疾行战靴","move",620,{move:.22,attack:6},["sandals","sword"]);
stock("still","冷静之靴","move",610,{move:.18,haste:.12},["sandals","bead"]);
stock("greaves","守御之靴","move",610,{move:.18,armor:14},["sandals","vest"]);
stock("knife","狩猎宽刃","hunt",250,{jungle:.16});
stock("fang","巡林短斧","hunt",650,{attack:9,jungle:.30},["knife","sword"]);
stock("warden","逐兽长枪","hunt",1430,{attack:21,jungle:.43,hp:80},["fang","lance"]);
stock("gem","学识宝石","roam",260,{hp:28,aura:.12});
stock("pennant","引潮战旗","roam",660,{hp:80,aura:.22},["gem","ruby"]);
stock("standard","先登帅旗","roam",1450,{hp:145,aura:.34,haste:.08},["pennant","seal"]);

const plans=[
 ["stride","breaker","bulwark","warblade","mantle","standard"],
 ["still","star","tome","standard","mantle","bulwark"],
 ["still","star","tome","mantle","standard","bulwark"],
 ["stride","warblade","breaker","bulwark","mantle","tome"],
 ["greaves","breaker","bulwark","mantle","warblade","standard"],
  ["stride","warblade","breaker","tome","mantle","bulwark"],
  ["greaves","tome","bulwark","star","mantle","standard"],
  ["stride","warblade","tome","breaker","mantle","bulwark"]];
export function buildFor(hero){
  const usual=plans[hero.hero]??plans[0];
  return hero.hunts?["warden",...usual.filter(k=>k!=="standard")]:usual;
}
export const statLabels={attack:"物攻",power:"技能伤害",hp:"生命",armor:"物防",resist:"法防",move:"移速",haste:"冷却缩减",jungle:"对野怪伤害",aura:"附近兵线攻塔"};
export function describe(key){
  return Object.entries(gear[key].stats).map(([stat,value])=>statLabels[stat]+" +"+(value<1?Math.round(value*100)+"%":value)).join(" · ");
}
export function recipe(hero,key){
  const item=gear[key],taken=new Set(),missing=[];
  if(!item)return null;
  function match(part){
    const slot=hero.inventory.findIndex((id,i)=>id===part&&!taken.has(i));
    if(slot>=0){taken.add(slot);return;}
    missing.push(part);for(const child of gear[part].parts)match(child);
  }
  for(const part of item.parts)match(part);
  const used=[...taken],credit=used.reduce((sum,i)=>sum+gear[hero.inventory[i]].price,0);
  const footwear=item.shelf==="move"&&hero.inventory.some((id,i)=>gear[id].shelf==="move"&&!taken.has(i));
  return {cost:item.price-credit,used,missing,fits:!footwear&&hero.inventory.length-used.length<6};
}
export function nextGoal(hero){return hero.preorder||buildFor(hero).find(key=>!hero.inventory.includes(key));}
export function offer(hero,goal=nextGoal(hero)){
  if(!goal)return null;
  const plan=recipe(hero,goal);
  for(const key of new Set([goal,...plan.missing])){
    const part=key===goal?plan:recipe(hero,key);
    if(part.fits&&hero.gold>=part.cost)return {key,cost:part.cost};
  }
  return null;
}
export function gearTotals(items){
  const sums={attack:0,power:0,hp:0,armor:0,resist:0,move:0,haste:0,jungle:0,aura:0};
  for(const key of items)for(const [stat,value] of Object.entries(gear[key].stats)){
    if(["move","jungle","aura"].includes(stat))sums[stat]=Math.max(sums[stat],value);else sums[stat]+=value;
  }
  sums.haste=Math.min(.40,sums.haste);return sums;
}
export function equip(hero,items){
  const before=hero.gearStats??gearTotals([]),after=gearTotals(items);
  hero.damage+=after.attack-before.attack;
  hero.speed=hero.speed/(1+before.move)*(1+after.move);
  hero.maxHp+=after.hp-before.hp;
  if(!hero.dead&&hero.hp>0)hero.hp=Math.max(1,Math.min(hero.maxHp,hero.hp+after.hp-before.hp));
  hero.inventory=items;hero.gearStats=after;hero.haste=after.haste;
}
export function equipmentDamage(source,target,skill){
  const gear=source?.gearStats,def=target.gearStats;
  const ability=source?.kind==="hero"&&skill>=0,neutral=target.kind==="camp"||target.kind==="keeper";
  return (ability?1+(gear?.power??0):1)*(neutral?1+(gear?.jungle??0):1)*100/(100+(ability?def?.resist??0:def?.armor??0));
}
