// Choreography is evaluated from a captured pose, in hero-local space. The feet
// and face-contact targets use the proportions of the visible exhibition skin.
const tau=Math.PI*2;
const periods=[7.4,6.7,8.6,7.1,8.2,7.9,8.7,6.2];
const leads=[-1,1,1,-1,1,1,-1];
const ramp=x=>{x=Math.min(1,Math.max(0,x));return x*x*x*(10+x*(-15+6*x));};
const beat=(t,a,b,c,d)=>ramp((t-a)/(b-a))*(1-ramp((t-c)/(d-c)));

function stagePhase(t,hero){
  return t%periods[hero];
}
export function performing(t,hero){return stagePhase(t,hero)<3.35;}
function studyControls(model,hero){
  const skin=model.study;if(!skin)return null;
  model.g.updateMatrixWorld(true);
  const bones=skin.skeleton.bones;
  const v=()=>bones[0].position.clone(),q=()=>bones[0].quaternion.clone();
  const rest=bones.map(b=>({p:b.position.clone(),q:b.quaternion.clone()}));
  const bind=skin.skeleton.boneInverses.map(inv=>v().setFromMatrixPosition(inv.clone().invert()));
  // Combat can stretch a sleeve separately from the palm. For portraits
  // reconstruct the links from the fitted bind lengths and actual joint
  // rotations instead of inheriting offsets from the simulation skeleton.
  const links=[4,5,7,8].map(k=>({k,span:v().subVectors(bind[k+1],bind[k])}));
  for(const {k,span} of links)rest[k+1].p.copy(span).applyQuaternion(rest[k].q).add(rest[k].p);
  const floor=(rest[12].p.y+rest[15].p.y)*.5;
  skin.geometry.computeBoundingBox();const height=skin.geometry.boundingBox.max.y-floor;
  // Project the actual two outsoles into a shared stage plane. Retargeting
  // a proxy ankle also transferred its toe pitch, sinking the front foot on
  // short boots. Keep the horizontal heading, but measure depth separately.
  const tread=skin.userData.soleSamples,up=v().set(0,1,0);
  let settleY=0;
  if(tread?.every(indices=>indices.length)){
    const positions=skin.geometry.attributes.position;
    for(let j=0;j<2;j++){
      const key=12+3*j,foot=rest[key],forward=v().set(0,0,1).applyQuaternion(foot.q);
      const bottom=tread[j].reduce((y,k)=>Math.min(y,positions.getY(k)),Infinity);
      const contact=bind[key].y+.012-bottom;
      foot.q.setFromAxisAngle(up,Math.atan2(forward.x,forward.z));
      settleY+=.5*(contact-foot.p.y);
      foot.p.y=contact;
    }
    skin.userData.stageContact=true;
  }
  const hands=[null,null],baked=[null,null],travel={phase:0};
  const axis=v(),pole=v(),mid=v(),end=v(),upper=v(),lower=v(),oldTop=v(),oldLower=v(),dir=v();
  const q1=q(),q2=q(),q3=q(),oldA=q(),oldB=q(),oldW=q(),delta=q(),current=q();
  const unitX=v().set(1,0,0),ax=v(),ay=v(),az=v(),basis=model.g.matrix.clone();
  const local=(out,a,b)=>out.copy(a).invert().multiply(b);
  function frame(orientation,hinge,out){
    ay.copy(orientation).normalize().negate();
    ax.copy(hinge).addScaledVector(ay,-hinge.dot(ay)).normalize();
    az.crossVectors(ax,ay);return out.setFromRotationMatrix(basis.makeBasis(ax,ay,az));
  }
  function joint(a,b,c,target,side,arm){
    const l=a.distanceTo(b),m=b.distanceTo(c);axis.subVectors(target,a);
    const max=Math.sqrt(l*l+m*m+2*l*m*(arm?.98163:.99756));
    const min=Math.sqrt(l*l+m*m+2*l*m*(arm?-.78801:-.57358));
    const raw=axis.length(),soft=(arm?.075:.012)*(l+m);
    const d=Math.max(min,raw>max-soft?max-soft*Math.exp(-(raw-max+soft)/soft):raw);
    axis.normalize();end.copy(a).addScaledVector(axis,d);
    pole.set(side*(arm?.91:.10),arm?-.53:.01,arm?-.36:1);
    pole.addScaledVector(axis,-pole.dot(axis)).normalize();
    const along=(l*l-m*m+d*d)/(2*d);
    mid.copy(a).addScaledVector(axis,along).addScaledVector(pole,Math.sqrt(Math.max(0,l*l-along*along)));
  }
  const fingers=[[[.56,.78,.14],[-.32,.91,.14]],null,[[-.36,-.85,.14],[-.73,.66,-.1]],null,[[-.2,-.9,.2],[-.78,.59,-.1]],[[.84,.05,.42],[-.32,.86,-.26]]];
  // The exhibition has a fixed set of hand destinations. Solve those poses
  // once in the rest chest frame, with a shared hinge for the upper arm and forearm.
  // Both ends of each subsequent joint interpolation thus stay on the same branch.
  function bakeArm(j,h){
    const i=4+3*j,a=rest[i],b=rest[i+1],w=rest[i+2],head=rest[3].p;
    const heading=fingers[hero]?.[j];
    const fingertip=heading?v().set(...heading).normalize():v().set(j?.22:-.22,.42,1).normalize();
    const target=v().set(head.x+h[0]*height,floor+h[1]*height,head.z+h[2]*height).addScaledVector(fingertip,-.034*height);
    joint(a.p,b.p,w.p,target,j?1:-1,true);
    upper.subVectors(mid,a.p).normalize();lower.subVectors(end,mid).normalize();
    const hinge=v().crossVectors(lower,upper).normalize();
    oldTop.subVectors(bind[i+1],bind[i]);oldLower.subVectors(bind[i+2],bind[i+1]);
    const ua=frame(upper,hinge,q()).multiply(frame(oldTop,unitX,q1).invert());
    const ub=frame(lower,hinge,q()).multiply(frame(oldLower,unitX,q1).invert());
    // Retain a small amount of forearm roll in the palm. Finger direction
    // comes from the arm, and the wrist stays within 28 degrees of the forearm.
    const natural=oldLower.normalize().applyQuaternion(ub);
    delta.setFromUnitVectors(natural,fingertip);
    const flex=delta.angleTo(q1.identity());
    q2.identity().slerp(delta,Math.min(1,.49/Math.max(.0001,flex))).multiply(ub);
    const wrist=local(q(),ub,q2);
    return {shoulder:local(q(),rest[2].q,ua),elbow:local(q(),ua,ub),wrist};
  }
  // Two in-between poses shape the reach around the outside of the ribcage.
  // All knots are solved in the same bend plane as the contact pose, once per hand.
  const strand=q(),jointTarget=q();
  function moveArm(j,h){
    if(!h||h[3]<=0)return;
    const sign=j?1:-1,i=4+3*j,a=bones[i],b=bones[i+1],w=bones[i+2];
    if(!baked[j]){
      const close=hero===2||hero===4||hero===5;
      const approach=[h[0]+sign*(close?.041:.056),h[1]-.052,h[2]+.057];
      const release=[h[0]+sign*(close?.024:.058),h[1]-(close?.015:.032),h[2]+.034];
      baked[j]=[bakeArm(j,approach),bakeArm(j,h),bakeArm(j,release)];
    }
    const poses=baked[j],weight=h[3],phase=travel.phase,lead=j===Number(leads[hero]>0)?0:.072;
    // A turn of the head precedes the shoulder; the forearm and then the palm
    // complete the approach. The return follows a separate arc.
    function sample(name,delay,out){
      const t=phase-lead-delay;
      const arrive=ramp((t-.66)/.90),leave=ramp((t-1.69)/.92);
      return out.copy(poses[0][name]).slerp(poses[1][name],arrive).slerp(poses[2][name],leave).slerp(poses[0][name],ramp((t-2.94)/1.2));
    }
    oldTop.subVectors(b.position,a.position);oldLower.subVectors(w.position,b.position);
    oldA.copy(a.quaternion);oldB.copy(b.quaternion);oldW.copy(w.quaternion);
    a.quaternion.slerp(jointTarget.copy(bones[2].quaternion).multiply(sample("shoulder",0,strand)),weight);
    current.copy(local(q2,oldA,oldB)).slerp(sample("elbow",.072,strand),weight);
    b.quaternion.copy(a.quaternion).multiply(current);
    current.copy(local(q2,oldB,oldW)).slerp(sample("wrist",.14,strand),weight);
    w.quaternion.copy(b.quaternion).multiply(current);
    oldTop.applyQuaternion(delta.copy(a.quaternion).multiply(q3.copy(oldA).invert()));
    oldLower.applyQuaternion(delta.copy(b.quaternion).multiply(q3.copy(oldB).invert()));
    b.position.copy(a.position).add(oldTop);w.position.copy(b.position).add(oldLower);
  }
  function apply(){
    // Driver restores all retargeted positions before each solve, so this
    // is an absolute adjustment, independent of frame count or resize.
    for(const {k,span} of links)bones[k+1].position.copy(span).applyQuaternion(bones[k].quaternion).add(bones[k].position);
    if(settleY)for(const b of bones)b.position.y+=settleY;
    for(let j=0;j<2;j++){
      const i=10+3*j,a=bones[i],b=bones[i+1],c=bones[i+2],foot=rest[i+2];
      joint(a.position,b.position,c.position,foot.p,j?1:-1,false);
      oldTop.subVectors(b.position,a.position).normalize();oldLower.subVectors(c.position,b.position).normalize();
      a.quaternion.premultiply(q1.setFromUnitVectors(oldTop,dir.subVectors(mid,a.position).normalize()));
      b.quaternion.premultiply(q1.setFromUnitVectors(oldLower,dir.subVectors(end,mid).normalize()));
      b.position.copy(mid);c.position.copy(foot.p);c.quaternion.copy(foot.q);
      moveArm(j,hands[j]);
    }
  }
  return {hands,travel,apply};
}

export function foyerIdle(model,hero){
  if(model.rallyIdle)return model.rallyIdle;
  const rig=model.g.getObjectByName("动作骨架")||model.g.getObjectByName("骨架角色");
  const hip=model.hip,chest=model.g.getObjectByName("胸廓"),head=model.head;
  const elbows=rig?.skeleton.bones.slice(7,9)||[];
  const wrists=["左手腕","右手腕"].map(name=>rig?.skeleton.bones.find(b=>b.name===name));
  const parts=[hip,chest,head,...model.arms,...elbows,...wrists,...(model.legs||[])].filter(Boolean);
  const neutral=[...new Set(parts)].map(n=>({n,p:n.position.clone(),r:n.rotation.clone()}));
  const study=studyControls(model,hero),lead=leads[hero];
  const restGrip=model.study?.morphTargetInfluences?.[0]||0;
  // The robot cat has solid shoes fixed directly to the pelvis.
  const shoeRest=hero===1?model.legs.map(leg=>{hip.updateMatrix();leg.updateMatrix();return hip.matrix.clone().multiply(leg.matrix);}):null;
  const compensation=hip.matrix.clone();
  const handTargets=[new Array(4),new Array(4)];
  return function idle(t,amplitude=1,portrait=false){
    for(const {n,p,r} of neutral){n.position.copy(p);n.rotation.copy(r);}
    model.lookAtCourt?.(t,amplitude);
    // Hold the hands clear of the face during a close inspection.
    const phase=portrait?6.2:stagePhase(t,hero);
    if(study)study.travel.phase=phase;
    const g=amplitude,prep=beat(phase,0,.43,.48,.99)*g;
    const look=beat(phase,.06,.68,1.99,3.18)*g;
    const lift=beat(phase,.29,1.28,1.91,3.10)*g,contact=beat(phase,.41,1.45,1.90,3.00)*g;
    const follow=beat(phase,1.25,2.14,2.45,3.35)*g;
    const breathing=Math.sin(t*tau/(3.25+hero*.17))*g;
    const balance=Math.sin(t*tau/(5.2+hero*.18))*.36*g;
    // Weight arrives at the pelvis first. Sternum, gaze and loose hands
    // catch up at separate rates throughout the quiet part of each performance.
    const breathAngle=t*tau/(3.25+hero*.17);
    const inhale=(Math.sin(breathAngle-.35)+.16*Math.sin(2*breathAngle-.82))*g;
    const settle=Math.sin(t*tau/(6.4+hero*.23)+.38*hero)*g;
    const glance=beat(phase,3.50,4.67,4.76,6.15)*g;
    const shift=lead*(.052*prep-.096*lift+.046*balance);
    hip.position.x+=shift;hip.position.y-=.016+.039*prep+.042*lift-.010*breathing;
    hip.rotation.y+=lead*(.15*prep-.18*lift+.055*balance);hip.rotation.z-=shift*.75;
    if(chest){chest.rotation.y+=lead*(-.26*prep+.32*lift+.10*follow);chest.rotation.x+=.050*prep-.058*lift+.023*breathing;chest.rotation.z+=shift*.54;}
    head.rotation.y+=lead*(.26*look-.16*follow-.10*balance);
    head.rotation.x+=.13*prep-.075*look+.020*breathing;
    head.rotation.z+=lead*(.065*look-.038*follow);
    if(chest){
      chest.rotation.y+=.043*settle-.055*lead*glance;
      chest.rotation.x+=.022*inhale;
      chest.rotation.z+=.020*Math.sin(breathAngle-.68)*g;
    }
    head.rotation.y+=lead*(.16*glance+.052*settle);
    head.rotation.x-=.026*inhale+.041*glance;
    head.rotation.z-=.031*settle;
    hip.rotation.y-=.031*settle;
    const arm=model.arms;
    for(let j=0;j<2;j++){
      const sign=j?1:-1;
      const trailing=Math.sin(breathAngle-.52-j*.31)*g;
      arm[j].rotation.x+=.055*trailing-.12*prep+.057*sign*settle;
      arm[j].rotation.y+=sign*(.046*inhale+.065*glance);
      if(wrists[j]){wrists[j].rotation.y+=sign*(.082*trailing+.11*glance);wrists[j].rotation.z+=.028*settle;}
      arm[j].rotation.z+=sign*(.033*breathing+.075*lift);
      if(elbows[j])elbows[j].rotation.x+=-.079*Math.sin(breathAngle-.82-j*.31)*g-.12*lift-.065*glance;
    }
    const hand=(j,x,y,z,w)=>{const h=handTargets[j];h[0]=x;h[1]=y;h[2]=z;h[3]=w;if(study)study.hands[j]=h;};
    if(hero===0){
      hand(0,-.010,.662,.153,.56*g+.44*lift);hand(1,.011,.683,.156,.33*g+.67*contact);
      head.rotation.x+=.13*contact;chest.rotation.x+=.074*contact;
    }else if(hero===1){
      const wave=Math.sin((phase-1.02)*10.4)*beat(phase,.92,1.16,1.94,2.18)*g;
      arm[1].rotation.z+=1.66*lift+.25*wave;arm[1].rotation.x-=.37*lift;
      arm[0].rotation.z-=.26*follow;head.rotation.z-=.17*lift;
      hip.updateMatrix();compensation.copy(hip.matrix).invert();
      for(let j=0;j<2;j++){const leg=model.legs[j];leg.matrix.multiplyMatrices(compensation,shoeRest[j]);leg.matrix.decompose(leg.position,leg.quaternion,leg.scale);}
    }else if(hero===2){
      if(portrait){
        arm[1].rotation.set(.053+.048*breathing,-.15,.018);
        elbows[1].rotation.set(-.83-.056*settle,-.14,-.26);
      }
      hand(1,.074,.843,.126,(portrait?0:.51)*g+.42*contact);hand(0,-.16,.47,.035,.56*lift);head.rotation.x+=.14*contact;
    }else if(hero===3){
      hand(0,-.124,.605,.119,.46*g+.36*lift);hand(1,.100,.731,.132,.48*g+.52*contact);
      chest.rotation.y-=.19*follow;head.rotation.x+=.063*lift;
    }else if(hero===4){
      hand(1,.071,.936,.064,.087*g+.883*contact);hand(0,-.135,.466,.054,.49*lift);
      head.rotation.x-=.13*follow;head.rotation.y+=.21*follow;
    }else if(hero===5){
      if(portrait){
        arm[1].rotation.set(-.13+.035*breathing,-.10,-.061);
        elbows[1].rotation.set(-.54-.056*settle,-.14,-.084);
      }
      hand(1,.02,.815,.187,contact*(1-.78*follow));hand(0,-.027,.574,.206,follow);
      head.rotation.x+=.32*follow;head.rotation.y-=.22*follow;
    }else{
      model.exhibitReach(0,.087+.022*follow,.48-.032*prep,.34+.032*look,-.74,-.6,.18,lift);
      model.exhibitReach(1,-.035+.024*prep,.85-.028*follow,.32+.031*lift,.75,-.65,.13,contact);
      head.rotation.x+=.09*contact;
    }
    if(study){
      model.study.userData.exhibitSolve=study.apply;
      const grip=hero===3?.97:hero===0?.13:.08;
      if(model.study.morphTargetInfluences)model.study.morphTargetInfluences[0]=restGrip+(grip-restGrip)*contact;
    }
    else model.plantExhibit?.();
  };
}
