// Fixed 45 s trial only. Sidestepping creates a short-lived reward where the
// incoming echo crossed the old position; flight, hits and slots stay original.
const records=new WeakMap();
const TTL=1.45, R=14, AWARD=100;
export function plant(g,pass){
 if(!g.sameRing||g.over||!pass)return;
 let state=records.get(g);
 if(!state){state={rings:[],seen:new Set(),picked:0,expired:0};records.set(g,state)}
 if(state.seen.has(pass.id))return;
 state.seen.add(pass.id);
 state.rings.push({x:pass.x,y:pass.y,at:g.time});
}
export function sweep(g){
 const s=records.get(g);if(!s)return;
 const p=g.p;
 for(let j=s.rings.length-1;j>=0;j--){
  const q=s.rings[j];
  if(g.time-q.at>=TTL||p.invulnerable>0||g.over){
   s.rings.splice(j,1);s.expired++;continue;
  }
  if(p.dash>0||Math.hypot(p.x-q.x,p.y-q.y)>R)continue;
  s.rings.splice(j,1);s.picked++;g.score+=AWARD;
  s.last={x:q.x,y:q.y,at:g.time};
 }
}
export function afterHint(g){
 const s=records.get(g);
 if(!s)return "";
 if(s.last&&g.time-s.last.at<.65)return "折返拾环 +100";
 return s.rings.length?"看清下一弹，再折返拾环 +100":"";
}
export function ringRecap(g){
 const s=records.get(g);
 return s?" ｜ 折返拾环 "+s.picked+"/"+s.seen.size+" · +"+AWARD*s.picked+" 分":"";
}
export function paintRings(c,g){
 const s=records.get(g);if(!s||g.over)return;
 c.save();
 for(const q of s.rings){
  const a=-Math.PI/2,k=1-(g.time-q.at)/TTL;
  c.beginPath();c.arc(q.x,q.y,R,0,2*Math.PI);
  c.fillStyle="#07282bd9";c.fill();c.lineWidth=4;c.strokeStyle="#103d43";c.stroke();
  c.beginPath();c.arc(q.x,q.y,R,a,a+Math.max(0,k)*Math.PI*2);
  c.lineWidth=2.7;c.strokeStyle="#82ffe0";c.stroke();
  c.beginPath();c.moveTo(q.x-6,q.y);c.lineTo(q.x+6,q.y);c.moveTo(q.x,q.y-6);c.lineTo(q.x,q.y+6);
  c.strokeStyle="#e4fff3";c.lineWidth=2;c.stroke();
 }
 if(s.last&&g.time-s.last.at<.7){
  const k=(g.time-s.last.at)/.7,{x,y}=s.last;
  c.globalAlpha=1-k*k;c.textAlign="center";c.textBaseline="middle";
  c.font="bold 15px system-ui";c.strokeStyle="#102836";c.fillStyle="#99ffde";c.lineWidth=3;
  const ty=y-Math.sign(y||1)*(22+k*14);c.strokeText("+100",x,ty);c.fillText("+100",x,ty);
 }
 c.restore();
}
