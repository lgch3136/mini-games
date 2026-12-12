// Short, deterministic foley takes. Every layer passes through the existing priority mixer.
const tau=Math.PI*2;
const rooms=new WeakMap();
export const foleyTakes=Object.freeze({
  netTap:[.15,466,190,3600,890], driveHit:[.21,430,153,3310,670], jumpSmash:[.32,344,91,2810,421], splitStep:[.21,0,0,1730,340],
  down:[.46,101,41,810,214], deflect:[.4,231,152,2440,760], fracture:[.38,131,49,1840,680],
  select:[.26,0,0,710,2170], learn:[.26,0,0,810,2840], coin:[.22,0,0,1530,3020], buy:[.28,0,0,950,2260],
  ward:[.26,0,0,870,1950], danger:[.26,0,0,1340,790], blink:[.24,0,0,3050,490],
  swish:[.23,0,0,1450,3600], spool:[.31,142,338,840,3100], chamber:[.25,125,51,780,180],
  vortex:[.38,280,91,2680,740], lens:[.30,438,312,3600,1270], ki:[.34,225,70,2350,630],
  snap:[.24,159,66,1420,411], spring:[.34,103,249,590,1470], kickball:[.23,116,51,940,221],
  tracer:[.21,808,395,4510,1560], beam:[.45,289,115,3100,1160], gate:[.36,475,690,720,2440],
  knuckle:[.19,142,63,1240,330], plate:[.27,334,245,3290,730], rubble:[.31,97,42,1670,365],
  static:[.24,752,255,4140,960], charge:[.29,162,279,490,2880], slide:[.16,0,0,1970,660]
});
export const isFoley=type=>Object.hasOwn(foleyTakes,type);
export function foleyBuffer(ctx,type){
  let cache=rooms.get(ctx);if(!cache){cache=new Map();rooms.set(ctx,cache);}
  if(cache.has(type))return cache.get(type);
  const [seconds,lo,hi,f0,f1]=foleyTakes[type],rate=Math.min(24000,ctx.sampleRate||24000),frames=Math.ceil(seconds*rate);
  const buf=ctx.createBuffer(1,frames,rate),out=buf.getChannelData(0);
  let seed=type.split("").reduce((v,c)=>Math.imul(v,31)+c.charCodeAt(0)|0,19),fast=0,slow=0,phase=0,peak=.001;
  const hit=["knuckle","plate","rubble","kickball","snap","chamber","netTap","driveHit","jumpSmash"].includes(type);
  const rise=["swish","charge","spring","gate"].includes(type);
  for(let i=0;i<frames;i++){
    seed=(Math.imul(1664525,seed)+1013904223)|0;
    const t=i/rate,u=t/seconds,white=seed/2147483648,cut=f0*(f1/f0)**u;
    fast+=(white-fast)*Math.min(.91,1-Math.exp(-tau*cut*1.7/rate));
    slow+=(fast-slow)*(1-Math.exp(-tau*cut*.28/rate));
    phase+=tau*(lo+(hi-lo)*(1-Math.exp(-5*u)))/rate;
    const grain=fast-slow,body=Math.sin(phase)+.18*Math.sin(phase*2.03);
    let sound=(lo?(hit?.69:.37)*body:0)+grain*(hit?.97:1.59);
    if(type==="plate"||type==="lens"||type==="static"||type==="tracer")
      sound+=.24*(Math.sin(tau*1411*t)+.54*Math.sin(tau*2149*t))*Math.exp(-28*t);
    if(type==="rubble"||type==="knuckle"||type==="kickball")
      sound+=grain*(1.45*Math.exp(-210*t)+.62*Math.exp(-112*Math.abs(t-.034)));
    if(type==="vortex"||type==="beam"||type==="ki")
      sound*=.72+.28*Math.sin(tau*(21*t+22*t*t));
    const env=rise?Math.sin(Math.PI*u)**1.45:(1-Math.exp(-t*(hit?1350:285)))*Math.exp(-u*(hit?5.8:3.15));
    out[i]=sound*env*Math.min(1,(frames-1-i)/(rate*.009));peak=Math.max(peak,Math.abs(out[i]));
  }
  for(let i=0;i<frames;i++)out[i]*=.93/peak;
  cache.set(type,buf);return buf;
}
const releases=[
  ["vortex","swish","vortex"],["chamber","spool","gate"],["lens","gate","static"],["ki","swish","beam"],
  ["spring","swish","snap"],["kickball","slide","tracer"],["tracer","lens","beam"],["driveHit","splitStep","jumpSmash"]
];
const detail=[["slide","snap","ki"],["swish","slide","lens"],["static","lens","rubble"],["swish","slide","ki"],
  ["snap","spring","spring"],["slide","swish","static"],["lens","gate","static"],["swish","slide","swish"]];
export function castSound(play,hero,slot,charging=false){
  const take=releases[hero]?.[slot];if(!take)return;
  const group=charging?"charge":"skill",priority=slot===2?4:3;
  const emit=(type,amp,delay=0,rate=1)=>play(rate,foleyTakes[type][0]/rate,type,amp,group,priority,delay);
  if(charging){emit(hero===4?"spring":hero===5?"slide":slot===2?"charge":"swish",slot===2?.115:.083,0,slot===2?.89:1.16);return;}
  emit(take,slot===2?.35:.29,0,hero===7?1:slot===2?.90:1.04);
  emit(detail[hero][slot],slot===2?.16:.105,slot===2?.042:.020,1.18);
  if(slot===2&&hero===4)emit("snap",.18,.104,1.29);
}
export function impactSound(play,hero,target,personal,space,guard=false){
  const type=guard?"deflect":target==="tower"||target==="core"?"rubble":target==="minion"?"plate":"knuckle";
  const priority=personal?3:1, gain=personal?.37:.19;
  const emit=(take,level,delay,rate)=>play(rate,foleyTakes[take][0]/rate,take,level,"hit",priority,delay,0,space);
  emit(type,gain,0,hero===5?.94:1.02);
  if(personal)emit(guard?"static":hero===2||hero===6?"lens":hero===5?"kickball":target==="tower"||target==="core"?"fracture":"snap",.127,.033,1.15);
}
