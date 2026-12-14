import { forkLight } from "./harbor.mjs";
// The opening reward pair shares one physical slot. Its state belongs to a run,
// not to storage: restarting at a later beacon never materializes a pickup.
const pairs=new WeakMap();
export const forkBrief="跳上货架拿散射，或走下层拿一格护盾。先取其一，另一件熄灭。";
export function bookFork(w){
  if(w.stage!==3||w.encounter==="radio"||pairs.has(w))return;
  const crate=w.pickups.find(item=>item.type==="spread"&&item.x===450&&item.y===320&&!item.dead);
  pairs.set(w,crate?{crate,route:"",saved:0}:null);
}
export function stepFork(w){
  if(w.stage!==3||w.encounter==="radio"||w.status!=="playing")return;
  bookFork(w);
  const state=pairs.get(w);
  if(!state||state.route||state.crate.attracted||state.crate.dead)return;
  const p=w.player;
  if(!p.grounded||Math.abs(p.y-454)>2||Math.abs(p.x-450)>26)return;
  state.route="ward";state.ward=true;
  w.pickups=w.pickups.filter(q=>q!==state.crate);
  w.ring(450,423,34,"#ffd77e");
  w.emit("forkWard");
}
export function noteTop(w,pickup){
  const s=pairs.get(w);
  if(!s||s.route||s.crate!==pickup)return;
  s.route="spread";
}
export function hasWard(w){return !!pairs.get(w)?.ward;}
export function chosenRoute(w){return pairs.get(w)?.route||"";}
export function defend(w,damage,kind){
  const s=pairs.get(w);
  if(!s?.ward||kind==="fall"||!(damage>0))return damage;
  s.ward=false;s.saved=Math.min(1,damage);s.at=w.time;
  w.ring(w.player.x,w.player.y-31,43,"#ffda8c");
  w.emit("forkBlock");
  return damage-s.saved;
}
export function forkRecap(w){
  const s=pairs.get(w);
  if(!s?.route)return "";
  if(s.route==="spread")return "开局上架 · 选了散射，放弃护盾";
  return s.ward?"开局下路 · 护盾未用":("开局下路 · "+s.at.toFixed(1)+" 秒抵掉 "+s.saved+" 点伤害");
}
function badge(c,x,y,size){
  c.save();c.translate(x,y);c.scale(size,size);c.lineJoin="round";
  c.beginPath();c.moveTo(-12,-10);c.lineTo(0,-15);c.lineTo(12,-10);
  c.lineTo(11,2);c.quadraticCurveTo(10,11,0,16);c.quadraticCurveTo(-10,11,-11,2);c.closePath();
  c.fillStyle="#392821";c.fill();c.strokeStyle="#ffdc8b";c.lineWidth=2;c.stroke();
  c.beginPath();c.moveTo(-7,-6);c.lineTo(0,-9);c.lineTo(7,-6);
  c.lineTo(6,3);c.lineTo(0,10);c.lineTo(-6,3);c.closePath();
  c.fillStyle="#f3a34a";c.fill();c.beginPath();c.moveTo(-4,0);c.lineTo(0,4);c.lineTo(5,-3);
  c.lineWidth=2;c.strokeStyle="#fff7d0";c.stroke();c.restore();
}
export function paintFork(renderer,cam,w){
  const s=pairs.get(w);
  if(!s||cam>500)return;
  const c=renderer.ctx,x=450-cam;
  c.save();
  if(!s.route&&!s.crate.dead&&!s.crate.attracted){
    const y=423+Math.sin(w.time*4)*2;
    c.beginPath();c.ellipse(x,448,19,3,0,0,Math.PI*2);
    c.fillStyle="#ffd98488";c.fill();forkLight(c,x,y,false,w.time);badge(c,x,y,1.08);
    c.fillStyle="#10232cd9";c.fillRect(x-31,373,62,19);
    c.font="700 12px system-ui";c.textAlign="center";c.textBaseline="middle";c.fillStyle="#ffdf9d";
    c.fillText("二选一",x,383);
  }else if(s.route){
    const y=s.route==="spread"?423:318;
    c.beginPath();c.arc(x,y,12,0,Math.PI*2);c.moveTo(x-8,y+8);c.lineTo(x+8,y-8);
    c.strokeStyle="#15303a";c.lineWidth=5;c.stroke();c.lineWidth=2;c.strokeStyle="#9db0ae";c.stroke();
  }
  c.restore();
}
export function paintWard(renderer,x,y,w){
  if(!hasWard(w))return;
  const c=renderer.ctx;c.save();
  c.beginPath();c.ellipse(x,y-30,24,34,0,0,Math.PI*2);
  c.strokeStyle="#ffdd91bd";c.lineWidth=1.5;c.stroke();badge(c,x-20,y-54,.51);c.restore();
}
