// Read the simulation only: action/air position, true floor contact and remaining land lock.
const samples=new WeakMap();
const has=(fight,f,type)=>fight.events.some(e=>e.type===type&&e.side===f.side);
const normal=f=>f.c.id==="lin"||f.c.id==="mei";
const airName=a=>a?.name==="airKick"||a?.name==="airPunch";
function busy(f){return f.hp<=0||f.stun||f.down||["roll","backstep","hurt","ko","block"].includes(f.state)}
export function sampleAirBeat(fight) {
 for (const f of fight.f) {
  if (!normal(f)||fight.state!=="fight"||busy(f)) {samples.delete(f);continue;}
  let s=samples.get(f);
  if (s?.round!==fight.round) s=null;
  if (has(fight,f,"jump")) s={round:fight.round,airAttack:false,touch:null};
  if (f.y>0&&airName(f.action)) s={round:fight.round,airAttack:true,airName:f.action.name,touch:null};
  if (f.y===0) {
   if (has(fight,f,"land")&&s?.airAttack&&f.land===5&&!f.action)
    s={...s,touch:fight.frame};
   else if (s?.touch==null||!f.land||f.action) s=null;
  }
  if(s) samples.set(f,s);else samples.delete(f);
 }
}
export function airBeat(f) {
 const sample=samples.get(f);
 if(!sample?.airAttack||busy(f)) return null;
 if(f.y===0&&!f.action&&sample.touch!=null&&f.land>0)
  return {floor:f.land>=3?"plant":"recover",move:sample.airName};
 if(f.y<=0) return null;
 if(airName(f.action)) {
  const {frame,spec,name}=f.action;
  // The foot/hand is only extended in the existing attack window.
  if(frame>=spec.startup&&frame<spec.startup+spec.active) return {active:true,move:name};
  // A new strike chambers immediately, including on the way down.
  return {jump:frame<spec.startup?"jump/apex":f.vy<-.07?"jump/descent":"jump/apex",move:name};
 }
 if(f.action) return null;
 return {jump:f.vy>.07?"jump/rise":f.vy<-.07?"jump/descent":"jump/apex",move:sample.airName};
}
