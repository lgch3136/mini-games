export function oneLetterLeft(word){
  return typeof word?.en==="string" && word.en.length-word.progress===1;
}
export function forkRightLines(word){
  return oneLetterLeft(word)?["补末字","成词回血＋盾"]:["补一枚字母"];
}
export function beginFork(world,id){
  const choice={id,m:Math.round(world.distance),recover:0,shield:false,letter:"",completed:"",magnet:0};
  world.lastForkChoice=choice;
  return choice;
}
export function forkReceipt(choice){
  if(!choice)return "";
  const {id,m,recover,shield,letter,completed,magnet}=choice;
  const detail=id==="calm"?[recover?`回复 ${recover} 格生命`:"生命未增加",shield?"护符就绪":""]
    :id==="word"?[letter?`拿到 ${letter.toUpperCase()}`:"未接到词印",completed?`拼成 ${completed.toUpperCase()}`:"",recover?`回复 ${recover} 格生命`:"",shield?"护符就绪":""]
    :[magnet?`获得 ${magnet} 秒磁力`:"已有磁力继续生效"];
  return `${m} m · ${{calm:"稳行",word:"词印",relic:"寻宝"}[id]} · ${detail.filter(Boolean).join("、")}`;
}
