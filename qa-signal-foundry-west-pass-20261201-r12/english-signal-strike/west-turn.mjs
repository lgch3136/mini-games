import {bearingGlyph, walkClear} from "./east-turn.mjs";
// R12 reads the actual supply crate, west cover, and central building.
// Guides do not modify player input, movement, shielding, or collision.
const range=(x,a,b)=>x>=a&&x<=b;
const near=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export function westPlan(world){
  if(world.map.id!=="foundry"||world.zone!==0)return null;
  const node=world.objectives.find(o=>o.kind==="isolator"&&o.zone===0&&o.side<0&&!o.done);
  const box=world.boxes.find(b=>b.kind==="cover"&&b.x<0&&range(b.z,-15,-8));
  const hall=world.boxes.find(b=>b.kind==="building"&&Math.abs(b.x)<1&&range(b.z,-25,-14));
  const solid=world.blockers().filter(b=>!b.shootable&&b.y-b.hy<=.85);
  const supply=solid.find(b=>b.kind==="supply"&&b.x<0&&range(b.z,-9,-4));
  if(!node||!box||!hall||!supply)return null;
  const cabinet=solid.find(b=>b.kind==="cabinet"&&b.operation===node.id);
  if(!cabinet)return null;
  const sx=supply.x+supply.hx+.64,lane=(box.x+box.hx+hall.x-hall.hx)*.5;
  return {node,solid,supply,points:[
    [{x:sx,z:supply.z+supply.hz+.63},"side","先横移绕补给箱"],
    [{x:sx,z:supply.z-supply.hz-.91},"pass","沿补给箱右边前进"],
    [{x:lane,z:box.z+box.hz+.62},"lane","贴掩体内侧"],
    [{x:lane,z:hall.z-hall.hz-.65},"lane","沿西廊过中央货仓"],
    [{x:node.x,z:cabinet.z+cabinet.hz+.69},"cabinet","贴近西断路器"]
  ]};
}
export function westTurnHint(world,{playing=true,touch=false}={}){
  if(!playing||world.map.id!=="foundry"||world.zone!==0)return null;
  const p=world.p;
  if(p.x>-2.2||p.x<-12.5||p.z>2||p.z<-35)return null;
  const plan=westPlan(world);
  if(!plan)return null;
  const {node,solid,points,supply}=plan;
  const face=supply.z+supply.hz;
  if(p.z>=face+.33&&p.z<face+.56&&Math.abs(p.x-supply.x)<supply.hx+.35){
    const target={x:p.x,z:face+.67};
    if(walkClear(p,target,solid.filter(b=>b!==supply),.38))
      return {phase:"unpin",glyph:bearingGlyph(p,target),label:"后退半步，再绕补给箱",target};
  }
  if(near(p,node)<2.3&&walkClear(p,node,solid.filter(b=>b.operation!==node.id),.04))
    return {phase:"use",glyph:"◇",label:touch?"按住接入键 · 西断路器":"按住 E · 西断路器",target:null};
  for(let i=points.length-1;i>=0;i--){
    const [target,phase,label]=points[i];
    if(i<points.length-1&&p.z<target.z-.55)continue;
    if(near(p,target)>.42&&walkClear(p,target,solid,.38))return {phase,glyph:bearingGlyph(p,target),label,target};
  }
  return null;
}
