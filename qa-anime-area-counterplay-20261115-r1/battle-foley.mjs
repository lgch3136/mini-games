// Keep live effects on their own dynamics processor. A dense wave can lose some
// of its own peak without changing the level or stereo image of the orchestra.
export function effectsDesk(ctx,master){
  const body=ctx.createGain(),action=ctx.createGain(),distant=ctx.createGain(),ui=ctx.createGain();
  body.gain.value=.92;action.gain.value=.78;distant.gain.value=.53;ui.gain.value=.68;
  const sum=ctx.createGain(),limiter=ctx.createDynamicsCompressor();
  limiter.threshold.value=-16;limiter.knee.value=7;limiter.ratio.value=3.5;
  limiter.attack.value=.004;limiter.release.value=.095;
  const trim=ctx.createBiquadFilter();trim.type="highpass";trim.frequency.value=45;trim.Q.value=.66;
  for(const bus of [body,action,distant])bus.connect(sum);
  sum.connect(trim);trim.connect(limiter);limiter.connect(master);ui.connect(master);
  return {out(group,priority){
    if(group==="receipt")return ui;
    if(priority<=1)return distant;
    return group==="hit"||group==="death"?body:action;
  },dispose(){for(const node of [body,action,distant,ui,sum,trim,limiter])node.disconnect();}};
}

// Frequencies describe the object producing a sound. Individual notes start at
// different instants so that the impact can occupy the gap left by the launch.
export function castFoley(play,hero,slot,charging=false){
  const group=charging?"charge":"skill",priority=slot===2?4:3;
  const note=(hz,end,duration,level,type="sine",delay=0)=>play(hz,duration,type,level,group,priority,delay,end);
  const air=(from,to,duration,level,delay=0)=>note(from,to,duration,level,"breath",delay);
  if(charging){
    const a=[465,360,840,172,315,560,610][hero]??350;
    if(hero===4)note(a,a*.59,.085,.055,"triangle");
    else{air(a,a*(slot===2?4.2:2.25),slot===2?.25:.13,.081);note(a*.52,a*.87,.12,.027);}
    return;
  }
  if(hero===0){
    if(slot===1){air(1480,510,.11,.19);note(174,78,.07,.075,"triangle",.022);}
    else{const k=slot===2?1.4:1;air(2250*k,570,.20*k,.20);note(303,145,.15,.095,"triangle",.016);note(866,530,.17*k,.041,"sine",.042);}
  }else if(hero===1){
    if(slot===0){air(1380,218,.15,.27);note(150,53,.14,.17,"sine",.015);note(720,360,.048,.042,"triangle");}
    else if(slot===1){air(560,1580,.20,.15);note(205,350,.14,.075,"triangle",.012);note(410,690,.14,.032,"sine",.06);}
    else{note(434,354,.18,.08);note(652,558,.23,.060,"sine",.048);air(1380,690,.22,.12,.052);}
  }else if(hero===2){
    if(slot===1){note(913,920,.26,.062);note(1404,1390,.18,.044,"sine",.032);}
    else{note(slot===2?190:283,slot===2?54:112,.22,.13);note(923,slot===2?345:1330,.21,.075,"sine",.020);air(1800,540,.26,.12,.048);}
  }else if(hero===3){
    if(slot===1){air(2400,420,.085,.22);note(290,97,.085,.075,"triangle",.016);}
    else{const d=slot===2?.34:.135;note(259,73,d,.125,"triangle");air(1570,470,d,.18,.012);note(670,330,d,.049,"sine",.028);}
  }else if(hero===5){
    if(slot===0){note(150,54,.12,.14,"sine");air(1500,490,.15,.12,.02);}
    else if(slot===1){air(685,1740,.27,.11);note(209,323,.21,.066,"triangle");}
    else{note(1620,1240,.11,.07);air(1900,760,.09,.08,.055);}
  }else if(hero===6){
    if(slot===0){note(590,1760,.17,.09,"triangle");air(2100,1130,.19,.10);}
    else if(slot===1){note(622,624,.28,.08);note(934,938,.24,.052,"sine",.045);}
    else{note(188,79,.35,.14);air(2000,760,.40,.16);note(746,522,.31,.077,"triangle",.041);}
  }else{
    if(slot===2){for(let k=0;k<3;k++)air(1090+85*k,410,.046,.12,k*.071);}
    else{note(slot===0?261:185,slot===0?125:375,.125,.107,"triangle");air(1370,490,.08,.12,.024);}
  }
}
export function contactFoley(play,hero,target,personal,space){
  const rank=personal?4:1,weight=personal?1:.57;
  const note=(hz,end,seconds,level,type,delay=0)=>play(hz,seconds,type,level*weight,"hit",rank,delay,end,space);
  if(target==="tower"||target==="core"){note(192,82,.105,.145,"triangle");note(1390,730,.078,.096,"breath",.015);return;}
  const low=hero===4?151:hero===0?175:hero===2?286:193;
  note(low,low*.42,.082,.133,"sine");
  note(hero===2?1830:1260,hero===2?880:425,.063,.143,"breath",.004);
  if(personal&&target==="hero")note(hero===2?695:510,hero===2?475:320,.062,.044,"triangle",.027);
}
