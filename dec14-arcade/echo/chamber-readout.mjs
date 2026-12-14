import {sweep} from "./after-ring.mjs";
import{advanceLaneReadout}from"./return-choice.mjs?v=echo-tail-return-r7";
const ledgers=new WeakMap;
const stepGame=(game,dt,input)=>game.step(dt,input);
export const RECALL_NOTICE=.85;
export const FOLLOWUP_WINDOW=1.2;
export function liveChamber(g){
 const a=g.bullets[0],b=g.bullets[1];
 return (a&&!a.dead?1:0)+(b&&!b.dead?1:0);
}
export function stepChamber(g,dt,input){
 let memo=ledgers.get(g);
 if(!memo){memo={noticeUntil:-1,link:null,total:0,last:null};ledgers.set(g,memo);}
 const before=liveChamber(g);
 const eventStart=g.events.length,first=g.bullets[0]?.id,second=g.bullets[1]?.id;
 const link=memo.link;
 const survivorWasLive=before===1&&link&&g.bullets.some(b=>b.id===link.survivor&&!b.dead);
 advanceLaneReadout(memo,g,dt,input,stepGame);sweep(g);
 let fire=false,caught=false,hit=false;
 for(let i=eventStart;i<g.events.length;i++){
  const type=g.events[i].type;
  fire ||= type==="shot";
  caught ||= type==="catch";
  hit ||= type==="hurt";
 }
 if(link){
  if(survivorWasLive&&g.time-link.at<=FOLLOWUP_WINDOW+1e-9&&fire){
   memo.total++;
   memo.last={at:g.time,delay:g.time-link.at};
  }
  if(fire||g.time-link.at>FOLLOWUP_WINDOW+1e-9||!g.bullets.some(b=>b.id===link.survivor&&!b.dead))memo.link=null;
 }
 if(fire&&g.shots===1)memo.firstShotAt=g.time;
 if(fire||hit)memo.noticeUntil=-1;
 if(caught){
  if(!hit&&liveChamber(g)<2)memo.noticeUntil=g.time+RECALL_NOTICE;
  const eligible=before===2&&!fire&&liveChamber(g)===1;
  const survivor=g.bullets.find(b=>!b.dead);
  // If deaths or another cause removed the other bullet too, do not claim a causal follow-up.
  if(eligible&&survivor&&(survivor.id===first||survivor.id===second)){
   memo.link={at:g.time,survivor:survivor.id};
  }
 }
}
export function interruptChamber(g){
 const memo=ledgers.get(g);
 if(memo){memo.link=null;memo.noticeUntil=-1;memo.pass=null;memo.firstShotAt=undefined;}
}
export function chamberStats(g){const m=ledgers.get(g);return {total:m?.total||0,passes:m?.passes||0};}
export function chamberRecap(g,showZero=false){
 const memo=ledgers.get(g);
 const lines=[];
 if(showZero&&!memo?.total)lines.push("满仓回收后补射 0 次");
 if(showZero&&!memo?.passes)lines.push("横移让回弹继续飞 0 次");
 if(memo?.total)lines.push(`满仓回收后补射 ${memo.total} 次 · 最近 ${memo.last.delay.toFixed(2)} 秒（${Math.floor(memo.last.at/60)}:${String(Math.floor(memo.last.at%60)).padStart(2,"0")}）`);
 if(memo?.passes)lines.push(`横移让回弹继续飞 ${memo.passes} 次 · 最近 ${Math.floor(memo.passAt/60)}:${String(Math.floor(memo.passAt%60)).padStart(2,"0")}`);
 return lines.join(" ｜ ");
}
export function chamberVisual(g){
 const occupied=liveChamber(g),cooling=g.p.shootCooldown>0;
 const notice=occupied<2&&g.time<(ledgers.get(g)?.noticeUntil??-1);
 return {occupied,cooling,notice,refill:notice?(cooling?"cooling":"ready"):null};
}
export function openingSlot(g){
 const at=ledgers.get(g)?.firstShotAt;
 if(!g.sameRing||g.over||g.shots!==1||liveChamber(g)!==1||!Number.isFinite(at)||g.time-at>=.66)return null;
 return g.p.shootCooldown>0?"cooling":"ready";
}
export function openingCueScale(viewScale=1){
 const scale=Number.isFinite(viewScale)&&viewScale>0?viewScale:1;
 return Math.max(1,Math.min(4.65,10/(12*scale)));
}
export function openingActionHint(stage,touch){
 if(stage==="first")return touch?"点「开火」先射一发":"轻点 J 先射一发";
 if(stage==="cooling")return "等机尾菱形点亮";
 if(stage==="ready")return touch?"第二弹槽已亮 · 再点「开火」":"第二弹槽已亮 · 再点一发";
 return "";
}
function drawOpeningSlot(ctx,state,viewScale){
 const hot=state==="ready";
 ctx.save();const size=openingCueScale(viewScale);ctx.translate(-34-(size-1)*4,7);ctx.scale(size,size);
 ctx.lineJoin="round";ctx.lineWidth=4;ctx.strokeStyle="#101e2b";
 ctx.beginPath();ctx.moveTo(0,-5);ctx.lineTo(6,0);ctx.lineTo(0,5);ctx.lineTo(-6,0);ctx.closePath();ctx.stroke();
 ctx.fillStyle=hot?"#a6ffe1":"#122330";ctx.fill();
 ctx.lineWidth=1.5;ctx.strokeStyle=hot?"#e7fff6":"#f0c884";ctx.stroke();
 if(hot){ctx.strokeStyle="#0f5149";ctx.beginPath();ctx.moveTo(-2,1);ctx.lineTo(0,3);ctx.lineTo(3,-2);ctx.stroke();}
 ctx.restore();
}
export function drawChamberReadout(ctx,g,x,y,viewScale=1){
 const angle=g.aimLocked?g.p.aim:Math.hypot(x,y)>12?Math.atan2(-y,-x):g.p.aim;
 const {occupied,cooling,notice,refill}=chamberVisual(g);
 const glow=refill==="cooling"?"#ffcf87":"#b2f3e1";
 ctx.save();
 ctx.translate(x,y);ctx.rotate(angle);
 ctx.lineWidth=1.05;ctx.lineJoin="round";
 for(let i=0;i<2;i++){
  const v=i===0?-5:5;
  if(i<occupied){
   ctx.fillStyle="#93a9bc";ctx.fillRect(-25,v-2,5,4);
  }else if(cooling){
   ctx.strokeStyle="#e4bc77";ctx.beginPath();
   ctx.moveTo(-20,v-2);ctx.lineTo(-25,v-2);ctx.lineTo(-25,v+2);ctx.lineTo(-22,v+2);ctx.stroke();
  }else{
   ctx.strokeStyle="#b2f3e1";ctx.strokeRect(-25,v-2,5,4);
  }
 }
 const opening=openingSlot(g);
 if(opening)drawOpeningSlot(ctx,opening,viewScale);
 // Focus exactly the newly available chamber aperture, still behind the hull.
 if(refill){
  const v=occupied===0?-5:5;
  ctx.lineWidth=1.85;ctx.strokeStyle=glow;ctx.beginPath();
  if(refill==="ready"){
   ctx.moveTo(-21,v-5);ctx.lineTo(-28,v-5);ctx.lineTo(-28,v-2);
   ctx.moveTo(-28,v+2);ctx.lineTo(-28,v+5);ctx.lineTo(-21,v+5);
  }else{
   ctx.moveTo(-23,v-5);ctx.lineTo(-28,v-5);ctx.lineTo(-28,v+5);ctx.lineTo(-25,v+5);
  }
  ctx.stroke();
 }
 ctx.restore();
 if(notice){
  ctx.save();
  const tx=x-Math.cos(angle)*36-Math.sin(angle)*7,ty=y-Math.sin(angle)*36+Math.cos(angle)*7;
  ctx.font=`bold ${Math.max(14,Math.min(28,11/viewScale))}px system-ui,sans-serif`;ctx.textAlign="center";ctx.textBaseline="middle";
  ctx.strokeStyle="#0c1a21";ctx.lineWidth=Math.max(3,Math.min(5,2/viewScale));ctx.strokeText("+1",tx,ty);
  ctx.fillStyle=glow;ctx.fillText("+1",tx,ty);ctx.restore();
 }
}
