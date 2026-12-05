// Local rotations around the existing joints. The pelvis, legs and floor contact stay at their authored rest pose.
const performances = [
  // breath cycle, gesture period, side to lead, amplitude of head turn, near elbow, far elbow, shoulder
  {breath:3.6, period:6.8, lead:1, gaze:.10, elbow:-.26, other:.10, shoulder:-.12},
  {breath:3.9, period:6.4, lead:-1,gaze:.16, elbow:-.05, other:.04, shoulder:-.19},
  {breath:4.6, period:8.2, lead:1, gaze:-.12,elbow:-.17, other:.04, shoulder:-.075},
  {breath:3.2, period:6.3, lead:-1,gaze:-.10,elbow:-.22, other:-.12,shoulder:-.13},
  {breath:4.0, period:7.3, lead:1, gaze:.14, elbow:-.21, other:.09, shoulder:-.11},
  {breath:3.5, period:6.6, lead:1, gaze:.15, elbow:-.14, other:.035,shoulder:-.07},
  {breath:4.8, period:8.0, lead:-1,gaze:-.09,elbow:-.14, other:-.07,shoulder:-.085}
];
const tau=Math.PI*2;
function ease(x) {
  x=Math.max(0,Math.min(1,x));
  return x*x*(3-2*x);
}
// A look leads the arm. The shoulder settles before the gaze returns.
function phrase(t) {
  return ease(t/.21)*(1-ease((t-.32)/.35));
}
export function foyerIdle(model,hero) {
  const profile=performances[hero], lead=profile.lead>0?1:0;
  const rig=model.g.getObjectByName("动作骨架")||model.g.getObjectByName("骨架角色");
  const chest=model.g.getObjectByName("胸廓");
  const elbows=rig?.skeleton.bones.slice(7,9)||[];
  const wrists=["左手腕","右手腕"].map(name=>rig?.skeleton.bones.find(b=>b.name===name));
  const parts=[chest,model.head,...model.arms,...elbows,...wrists].filter(Boolean);
  const neutral=parts.map(node=>({node,position:node.position.clone(),rotation:node.rotation.clone()}));
  return function idle(t,still=false) {
    for(const {node,position,rotation} of neutral){
      node.position.copy(position);node.rotation.copy(rotation);
    }
    if(still)return;
    const phase=t*tau/profile.breath, breath=Math.sin(phase-.38), shoulderBreath=Math.sin(phase-.65);
    const weight=Math.sin(tau*t/(profile.breath*2.31)+hero*.41);
    const beat=(t+.18+hero*.08)%profile.period/profile.period;
    const look=phrase(beat), gesture=phrase(beat-.045), wrist=phrase(beat-.085);
    if(chest){
      chest.position.y+=.012*breath;
      chest.position.x+=.014*weight;
      chest.rotation.x+=.022*breath;
      chest.rotation.y+=.038*weight+profile.lead*.030*gesture;
      chest.rotation.z+=.016*weight;
    }
    model.head.rotation.y+=profile.gaze*look-.027*weight;
    model.head.rotation.x+=.025*breath+(hero===5?.046:-.026)*look;
    model.head.rotation.z+=.029*weight+(hero===1?.076:.015)*look;
    for(let j=0;j<model.arms.length;j++){
      const side=j?1:-1,active=j===lead,arm=model.arms[j];
      arm.position.y+=.014*shoulderBreath;
      arm.rotation.x+=.041*shoulderBreath+(active?profile.shoulder:.030)*gesture;
      arm.rotation.y+=side*(.024*weight+(active?.051:.018)*gesture);
      arm.rotation.z+=side*(.030*breath+(hero===1&&active?.17:.045)*gesture);
      if(elbows[j])elbows[j].rotation.x+=-.051*shoulderBreath+(active?profile.elbow:profile.other)*gesture;
      if(wrists[j])wrists[j].rotation.z+=side*(.029*breath+(active?.082:.033)*wrist);
    }
  };
}
