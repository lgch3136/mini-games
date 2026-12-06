export function oneLetterLeft(word){
  return typeof word?.en==="string" && word.en.length-word.progress===1;
}
export function forkRightLines(word){
  return oneLetterLeft(word)?["补末字","成词回血＋盾"]:["补一枚字母"];
}
export function beginFork(world,id){
  const choice={id,m:Math.round(world.distance),recover:0,shield:false,letter:"",completed:"",magnet:0,acrossCoins:0,baseMagnetEnds:world.time+world.magnet};
  world.firstForkChoice ??= choice;
  world.lastForkChoice=choice;
  return choice;
}
export function forkReceipt(choice){
  if(!choice)return "";
  const {id,m,recover,shield,letter,completed,magnet}=choice;
  const detail=id==="calm"?[recover?`回复 ${recover} 格生命`:"生命未增加",shield?"护符就绪":""]
    :id==="word"?[letter?`拿到 ${letter.toUpperCase()}`:"未接到词印",completed?`拼成 ${completed.toUpperCase()}`:"",recover?`回复 ${recover} 格生命`:"",shield?"护符就绪":""]
    :[magnet?`获得 ${magnet} 秒磁力`:"已有磁力继续生效",`本岔口隔道多吸 ${choice.acrossCoins} 枚金币`];
  return `${m} m · ${{calm:"稳行",word:"词印",relic:"寻宝"}[id]} · ${detail.filter(Boolean).join("、")}`;
}

export const FORK_STASH=Object.freeze([8,16,24]);
export function addForkStash(world,z){
  for(const offset of FORK_STASH)for(const lane of [0,1]){
    world.items.push({id:world.nextId++,type:"coin",lane,z:z+offset,h:.42,taken:false,forkStash:z});
  }
}
export function creditForkStash(world,item,x){
  const choice=world.lastForkChoice;
  const across=Math.abs(x-item.lane);
  if(choice?.id==="relic" && choice.magnet>0 && Number.isFinite(choice.gate) && item.forkStash===choice.gate &&
     world.magnet>0 && world.time>=choice.baseMagnetEnds && world.flow<=0 && across>.5 && across<=2.1){
    choice.acrossCoins++;
  }
}

export function drawForkRecap(world, root, firstLine, lastLine){
  const first=world.firstForkChoice, last=world.lastForkChoice;
  const show=!world.rhythm && !!last;
  const multiple=show && !!first && first!==last;
  root.hidden=!show;
  firstLine.textContent=show ? (multiple ? "首个岔口｜"+forkReceipt(first) : forkReceipt(last)) : "";
  lastLine.hidden=!multiple;
  lastLine.textContent=multiple ? "最后岔口｜"+forkReceipt(last) : "";
}

export const FORK_SIGNS=Object.freeze([
  Object.freeze({name:"寻宝",color:"#f5cb75"}),
  Object.freeze({name:"稳行",color:"#b7e7c5"}),
  Object.freeze({name:"词印",color:"#a6ddef"})
]);
export function forkSign(world,lane){
  const {name,color}=FORK_SIGNS[lane];
  const canHeal=world.hp<world.maxHp, hasShield=world.shield>0;
  let hint;
  if(lane===0)hint="磁力吸币";
  if(lane===1)hint=canHeal?(hasShield?"回一格血":"回血＋护符"):(hasShield?"保住护符":"补一枚护符");
  if(lane===2)hint=oneLetterLeft(world.word)?"补末字成词":"补一枚字母";
  return {name,hint,color};
}
export function paintForkSign(ctx,sign){
  const {name,hint,color}=sign;
  ctx.clearRect(0,0,256,160);
  ctx.fillStyle="#132d37";ctx.fillRect(2,2,252,156);
  ctx.strokeStyle=color;ctx.lineWidth=5;ctx.strokeRect(5,5,246,150);
  ctx.textBaseline="middle";ctx.textAlign="center";
  ctx.fillStyle=color;ctx.font="800 55px system-ui, sans-serif";
  ctx.fillText(name,128,48,220);
  ctx.fillStyle="#fff9e7";ctx.font="650 35px system-ui, sans-serif";
  ctx.fillText(hint,128,111,222);
}
