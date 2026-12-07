// Distances are in battlefield units. A stride is a full left–right cycle.
const styles=[
  {cycle:2.62,width:.21,lift:.215,stance:.39}, {cycle:1.74,width:.275,lift:.115,stance:.31},
  {cycle:2.74,width:.205,lift:.18,stance:.40}, {cycle:2.43,width:.25,lift:.20,stance:.38},
  {cycle:2.60,width:.27,lift:.225,stance:.39}, {cycle:1.75,width:.148,lift:.133,stance:.33},
  {cycle:2.72,width:.205,lift:.20,stance:.40}
];
const limit=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const smooth=v=>v*v*(3-2*v);
const foot=()=>({x:0,z:0,lift:0,roll:0,yaw:0,support:true,fromX:0,fromZ:0,toX:0,toZ:0,pivotLift:0,landed:false});
export function fieldGait(id){
  const style=styles[id],feet=[foot(),foot()];
  let lastX,lastZ,lastTime,phase=0,travelYaw=0,idle=1;
  const state={feet,blend:0,phase:0,ground:null};
  state.update=(unit,time,dt,heading,ground)=>{
    state.ground=ground;
    const dx=unit.x-lastX,dz=unit.z-lastZ,dist=Math.hypot(dx,dz);
    const blocked=unit.dead||unit.skateUntil>time||unit.hero===1&&(unit.copterUntil>time||unit.hoverUntil>time);
    const discontinuity=lastTime===undefined||time<lastTime||time-lastTime>.25||dist>Math.max(.82,dt*(unit.speed||6)*2.8);
    lastX=unit.x;lastZ=unit.z;lastTime=time;
    if(blocked||discontinuity){
      phase=.02;travelYaw=heading;idle=1;state.blend=0;
      feet.forEach((f,j)=>{const side=j?1:-1;
        f.x=f.fromX=f.toX=unit.x+side*style.width*Math.cos(heading);
        f.z=f.fromZ=f.toZ=unit.z-side*style.width*Math.sin(heading);
        f.roll=f.lift=f.pivotLift=0;f.yaw=heading;f.support=true;f.landed=false;
      });
      state.phase=phase*Math.PI*2;return state;
    }
    if(dt<=0)return state;
    const moving=dist>.0005,pace=limit(dist/dt/(unit.speed||5));
    if(moving){
      const aim=Math.atan2(dx,dz);
      const diff=Math.atan2(Math.sin(aim-travelYaw),Math.cos(aim-travelYaw));
      travelYaw+=diff*(idle>.16?1:1-Math.exp(-22*dt));
      idle=0;
    }else idle+=dt;
    const activity=moving||idle<.13;
    const weight=unit.action||unit.attackT>.02?0:activity?1:0;
    state.blend=limit(state.blend+(weight-state.blend)*(1-Math.exp(-dt*(weight?17:15))));
    // Finish a foot already in flight when the player lets go of the stick.
    const coast=moving?0:idle<.19&&feet.some(f=>!f.support)?dt*1.85:0;
    phase+=(moving?dist/style.cycle:coast);state.phase=phase*Math.PI*2;
    const sx=Math.sin(travelYaw),sz=Math.cos(travelYaw);
    for(let j=0;j<2;j++){
      const f=feet[j],side=j?1:-1,cycle=(phase+.5*j)%1;
      const lateral=side*style.width;
      const widthX=unit.x+lateral*Math.cos(heading),widthZ=unit.z-lateral*Math.sin(heading);
      f.landed=false;
      if(cycle<style.stance){
        if(!f.support){f.x=f.toX;f.z=f.toZ;f.landed=moving&&state.blend>.65;}
        f.support=true;f.lift=0;
        const at=cycle/style.stance;
        f.roll=-.08*(1-smooth(limit(at/.26)))+.16*smooth(limit((at-.63)/.37));
      }else{
        const t=(cycle-style.stance)/(1-style.stance);
        const lead=moving?style.cycle*(1-cycle+style.stance*.5):0;
        const endX=widthX+sx*lead,endZ=widthZ+sz*lead;
        if(f.support){f.fromX=f.x;f.fromZ=f.z;f.toX=endX;f.toZ=endZ;f.support=false;}
        else{
          const steer=1-Math.exp(-dt*(moving?16:27));
          f.toX+=(endX-f.toX)*steer;f.toZ+=(endZ-f.toZ)*steer;
        }
        const ease=t*t*t*(10+t*(-15+6*t));
        f.x=f.fromX+(f.toX-f.fromX)*ease;f.z=f.fromZ+(f.toZ-f.fromZ)*ease;
        f.lift=style.lift*Math.sin(Math.PI*t)**2*(.73+.27*pace);
        f.roll=.16*(1-smooth(t))-.08*smooth(t)+.10*Math.sin(2*Math.PI*t);
        const turn=Math.atan2(Math.sin(heading-f.yaw),Math.cos(heading-f.yaw));
        f.yaw+=turn*(1-Math.exp(-dt*19));
      }
      // At a reversal the hips can turn through a still-planted shoe. Let that
      // heel release and step around the hip, without scissoring the two legs.
      const rightX=Math.cos(heading),rightZ=-Math.sin(heading);
      const rx=f.x-unit.x,rz=f.z-unit.z;
      const lateralReach=side*(rx*rightX+rz*rightZ);
      const foreReach=rx*(-rightZ)+rz*rightX;
      const sideCorrection=side*(limit(lateralReach,style.width*.34,style.width*1.8+.025)-lateralReach);
      const foreCorrection=limit(foreReach,-style.cycle*.235,style.cycle*.245)-foreReach;
      const release=limit((Math.abs(sideCorrection)+Math.abs(foreCorrection))/.16);
      f.x+=rightX*sideCorrection-rightZ*foreCorrection;
      f.z+=rightZ*sideCorrection+rightX*foreCorrection;
      f.pivotLift+=(release-f.pivotLift)*(1-Math.exp(-dt*(release>f.pivotLift?24:15)));
      f.lift+=style.lift*.47*f.pivotLift;
      if(f.pivotLift>.01){
        f.yaw+=Math.atan2(Math.sin(heading-f.yaw),Math.cos(heading-f.yaw))*(1-Math.exp(-dt*16*f.pivotLift));
        f.roll+=.09*f.pivotLift;
      }
    }
    return state;
  };
  return state;
}

// The visible costume has its own hip, shin and sole dimensions. Solve these
// bones after retargeting so the painted boot follows the actual point of contact.
export function fittedSoles(T,model,study,skin){
  const {anchors,geometry}=study,{position,skinIndex,skinWeight}=geometry.attributes;
  const vec=()=>new T.Vector3(),q=()=>new T.Quaternion(),up=vec().set(0,1,0),sideAxis=vec().set(1,0,0);
  const sets=[10,13].map(i=>{
    const sole=vec(),p=vec();let floor=Infinity,count=0;
    const belongs=k=>(skinIndex.getX(k)===i+2&&skinWeight.getX(k)>.55)||(skinIndex.getY(k)===i+2&&skinWeight.getY(k)>.55);
    for(let k=0;k<position.count;k++)if(belongs(k))floor=Math.min(floor,position.getY(k));
    const samples=[];
    for(let k=0;k<position.count;k++)if(belongs(k)&&position.getY(k)<floor+.031){
      sole.add(p.fromBufferAttribute(position,k));samples.push(k);count++;
    }
    if(count){sole.multiplyScalar(1/count);sole.y=floor;}else sole.set(anchors[i+2].x,0,anchors[i+2].z);
    const a=vec().subVectors(anchors[i+1],anchors[i]),b=vec().subVectors(anchors[i+2],anchors[i+1]);
    const thigh=a.length(),shin=b.length();
    const foldLimit=Math.sqrt(thigh*thigh+shin*shin+2*thigh*shin*Math.cos(122*Math.PI/180));
    return {index:i,offset:sole.sub(anchors[i+2]),thigh,shin,foldLimit,upper:a.normalize(),lower:b.normalize(),samples};
  });
  skin.userData.soleSamples=sets.map(s=>s.samples);
  const goal=vec(),axis=vec(),pole=vec(),knee=vec(),ankle=vec(),rest=vec(),direction=vec();
  const footRotation=q(),yaw=q(),rotation=q(),correction=q(),inverse=new T.Matrix4();
  return bones=>{
    const gait=model.body.userData.fieldGait;
    if(!gait||gait.blend<.003)return;
    inverse.copy(model.g.matrixWorld).invert();yaw.setFromAxisAngle(up,model.body.rotation.y);
    for(let j=0;j<2;j++){
      const s=sets[j],f=gait.feet[j],a=bones[s.index],b=bones[s.index+1],c=bones[s.index+2];
      footRotation.setFromAxisAngle(up,f.yaw).multiply(rotation.setFromAxisAngle(sideAxis,f.roll));
      const toeRise=Math.abs(Math.sin(f.roll))*.09;
      goal.set(f.x,gait.ground(f.x,f.z)+.012+f.lift+toeRise,f.z).applyMatrix4(inverse)
        .sub(rest.copy(s.offset).applyQuaternion(footRotation));
      axis.subVectors(goal,a.position);
      const distance=limit(axis.length(),s.foldLimit,(s.thigh+s.shin)*.998);
      axis.normalize();ankle.copy(a.position).addScaledVector(axis,distance);
      const along=(s.thigh*s.thigh-s.shin*s.shin+distance*distance)/(2*distance);
      pole.set((j?1:-1)*.11,0,1).applyQuaternion(yaw);
      pole.addScaledVector(axis,-axis.dot(pole)).normalize();
      knee.copy(a.position).addScaledVector(axis,along).addScaledVector(pole,Math.sqrt(Math.max(0,s.thigh*s.thigh-along*along)));
      for(let link=0;link<2;link++){
        const joint=link?b:a;
        rest.copy(link?s.lower:s.upper).applyQuaternion(yaw);
        direction.subVectors(link?ankle:knee,link?knee:a.position).normalize();
        correction.setFromUnitVectors(rest,direction).multiply(yaw);joint.quaternion.slerp(correction,gait.blend);
      }
      b.position.lerp(knee,gait.blend);c.position.lerp(ankle,gait.blend);c.quaternion.slerp(footRotation,gait.blend);
    }
  };
}
