export const football={kind:"football",length:11.3,width:.34,speed:14.2,damage:88};
export const watchDart={kind:"dart",length:10.6,width:.20,speed:21,damage:96,stun:1.22};
export const ultraDisc={kind:"halo",length:10.7,width:.60,speed:15.8,damage:86};
export const spacium={length:13.2,width:.87,damage:192,stun:.26};

export function guestCast(match,actor,slot,visual,release,hitLine,emit){
  if(actor.hero===5){
    if(slot===1){actor.skateUntil=match.time+2.65;emit(match,"skate",actor,{...visual,ttl:.44});}
    else release(match,actor,visual,slot===0?football:watchDart);
    return;
  }
  if(slot===0)release(match,actor,visual,ultraDisc);
  else if(slot===1){
    actor.shield=Math.max(actor.shield,145*visual.skillPower);actor.shieldT=Math.max(actor.shieldT,3.4);
    emit(match,"shield",actor,{...visual,radius:1.30,ttl:.64});
  }else hitLine(match,actor,spacium.length,spacium.width,spacium.damage,spacium.stun,visual);
}
