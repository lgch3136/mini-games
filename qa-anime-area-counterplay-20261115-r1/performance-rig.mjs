import {punchPose} from "./rubber-strike.mjs?v=astrolabe1";
// Distances below are in thousandths of the figure's height, in the actor's
// facing frame. The third coordinate is forward. The shoulder line is y=0.
// Each beat describes BOTH hands. The last two values turn and lower the torso.
// Timing is always the action clock from combat, including shortened windups.
const phrasing={
  0:[
    [[-83,-28,139, 163,-140,35, .32,26],[-138,-92,105, 30,-17,281,-.45,38]],
    [[-22,-97,186, 98,-124,121, .47,44],[-178,-95,12, 28,-43,278,-.58,56]],
    [[-20,-43,143, 27,-68,155, .02,48],[-207,-162,-77, 157,-135,-131,-.14,64]],
    [[-58,-105,154, 97,105,95, .42,46],[-166,48,154, 84,110,207,-.38,26]]
  ],
  2:[
    [[-152,-220,32, 85,20,147, .13,4],[-144,-247,7, 21,13,309,-.28,10]],
    [[-125,-223,-23, 71,69,136, .28,13],[-216,-160,-30, 34,12,308,-.31,18]],
    [[-27,-72,154, 43,-30,181, .03,20],[-294,3,186, 270,47,177,-.06,8]],
    [[-39,-31,154, 37,54,160, .49,25],[-8,4,259, 33,39,291,-.19,18]]
  ],
  3:[
    [[-75,-4,135, 134,-132,39, .42,31],[-110,-36,104, 51,6,256,-.54,46]],
    [[-115,-21,116, 174,-80,47, .41,45],[-148,-145,16, 39,26,256,-.44,31]],
    [[-108,-35,125, 62,42,116, .22,35],[-205,-76,-59, 58,56,86,-.29,48]],
    [[37,-112,108, 151,-125,82, .77,74],[-44,4,235, 44,-15,247,-.08,60]]
  ],
  4:[
    [[-110,-18,159, 198,-127,-42, .46,34],[-117,-99,82, 45,-33,298,-.50,46]],
    [[-94,-4,197, 190,-84,-134, .52,46],[-150,-117,-8, 59,3,290,-.31,62]],
    [[-98,-55,218, 113,-39,196, .07,61],[-226,-122,-94, 219,-144,-86,-.07,35]],
    [[-173,-125,17, 151,-177,36, .32,66],[-76,-34,205, 86,15,256,-.18,53]]
  ],
  5:[
    [[-136,-149,48, 124,-164,52, .19,17],[-223,-97,69, 141,-151,-47,-.29,24]],
    [[-118,-110,167, 210,-89,-65, .50,46],[-279,-30,-11, 63,-29,188,-.53,27]],
    [[-153,-147,4, 174,-96,88, -.28,55],[-243,-72,-88, 194,-98,146,-.67,77]],
    [[-38,-94,170, -45,-47,137, .22,28],[-24,-13,251, -46,-55,195,.21,31]]
  ]
};
const sat=x=>Math.max(0,Math.min(1,x)),ease=x=>sat(x)**2*(3-2*sat(x));
const mix=(a,b,t)=>a+(b-a)*t;

export function refineBind(study,id){
  const {geometry:g,height:h,anchors:a}=study;
  // The widest part of the silhouette used to be mistaken for the hip joint.
  if(id===2||id===4){
    const width=id===4?.061:.052;
    a[10].x=-width*h;a[13].x=width*h;
  }
  if(!study.captain)return;
  const p=g.attributes.position,r=g.attributes.studyRest;
  const neck=id===4?.023:0,scale=id===2?1.065:id===0?1.036:id===4?1.055:1;
  if(!neck&&scale===1)return;
  const base=a[3].y/h;
  for(let i=0;i<p.count;i++){
    const y=r.getY(i),t=ease((y-base+.041)/.059);
    const k=1+(scale-1)*t;
    const nx=r.getX(i)*k,nz=r.getZ(i)*k,ny=y-neck*t+(y-base)*(k-1)*.52;
    p.setXYZ(i,nx*h,ny*h,nz*h);r.setXYZ(i,nx,ny,nz);
  }
  a[3].y-=neck*h;g.computeBoundingSphere();
}

export function combatPose(T,model,study,skin){
  const {id,height:h,anchors:bind}=study,book=phrasing[id],bones=skin.skeleton.bones;
  const v=()=>new T.Vector3(),q=()=>new T.Quaternion();
  const axis=v(),pole=v(),up=v().set(0,1,0),pos=v(),foot=v(),next=v(),turn=q(),twist=q(),inv=q(),joint=q(),origin=v();
  const chestPivot=v(),delta=v(),bend=v(),thrust=v(),sweep=v();
  const scale=h/1000;
  const palms=[6,9].map(k=>{
    const socket=new T.Object3D();socket.name='掌心';
    socket.position.subVectors(bind[k],bind[k-1]).normalize().multiplyScalar(.033*h);
    bones[k].add(socket);return socket;
  });
  const toe=new T.Object3D();toe.position.set(0,-.043*h,.061*h);toe.name='鞋尖';bones[15].add(toe);
  const centre=new T.Object3D();
  centre.name="合掌";bones[0].parent.add(centre);
  let action=null,face=0,travel=0;
  model.soles=[bones[12],bones[15]];
  // The simulation proxy is hidden. Read effects from the final, visible pose.
  const selector=()=>{
    if(id===3&&action?.kind==="skill"&&action.skillIndex===2||id===0&&action?.kind==="skill"&&action.skillIndex===1)return centre;
    if(id===5)return action?.kind==='skill'&&action.skillIndex===2?palms[0]:toe;
    return palms[1];
  };
  Object.defineProperties(model,{castPalm:{get:selector,configurable:true},effectPalm:{get:selector,configurable:true}});
  const joints=[4,7,10,13].map(i=>({
    i,A:bind[i].distanceTo(bind[i+1]),B:bind[i+1].distanceTo(bind[i+2]),
    first:v().subVectors(bind[i+1],bind[i]).normalize(),
    last:v().subVectors(bind[i+2],bind[i+1]).normalize()
  }));
  // Align each member in facing space, not world space. This prevents a
  // 180-degree roll when the player turns through the camera's rear quadrant.
  function align(b,direction,rest,weight){
    next.copy(direction).applyQuaternion(inv).normalize();
    joint.setFromUnitVectors(rest,next).premultiply(turn);
    b.quaternion.slerp(joint,weight);
  }
  function solve(link,target,side,leg,weight,roll=0){
    const {i,A,B,first,last}=link,a=bones[i],b=bones[i+1],c=bones[i+2];
    axis.subVectors(target,a.position);
    const max=(A+B)*(leg?.998:.993),soft=.051*max;
    let d=Math.max(.36*max,axis.length());axis.normalize();
    if(d>max-soft)d=max-soft*Math.exp((max-soft-d)/soft);
    pole.set(side*(leg?.12:.75),leg?.02:-.86,leg?1:-.58).applyQuaternion(turn);
    pole.addScaledVector(axis,-pole.dot(axis)).normalize();
    const along=(A*A-B*B+d*d)/(2*d);
    bend.copy(axis).multiplyScalar(along).addScaledVector(pole,Math.sqrt(Math.max(0,A*A-along*along)));
    thrust.copy(axis).multiplyScalar(d).sub(bend);
    align(a,bend,first,weight);align(b,thrust,last,weight);
    // Reconstruct from quaternions to keep limb length constant in transitions.
    b.position.copy(a.position).addScaledVector(next.copy(first).applyQuaternion(a.quaternion),A);
    c.position.copy(b.position).addScaledVector(next.copy(last).applyQuaternion(b.quaternion),B);
    if(leg)c.quaternion.slerp(joint.setFromAxisAngle(sweep.set(1,0,0),roll).premultiply(turn),weight);
    else c.quaternion.slerp(b.quaternion,weight);
  }
  // Solve the *visible* arm chain in metres. The support leg drives the
  // opposite shoulder, the elbow catches up, then the hand rolls past the hip.
  const running=[ // forward pitch, upper arm rest, stroke, elbow flex, spread
    [.325,.84,.31,.36,.18],null,[.138,.26,.47,.91,.085],
    [.219,.27,.64,1.20,.19],[.215,.28,.67,1.09,.115],[.228,.25,.59,1.19,.084]
  ][id];
  const lateral=v().set(1,0,0),rollAxis=v().set(0,0,1),temp=q();
  function runCycle(gait){
    const weight=gait.blend*ease(travel/.69);
    if(!running||weight<.002)return;
    const [pitch,rest,stroke,flex,spread]=running;
    const phase=gait.phase,step=Math.cos(phase+.39),load=Math.cos(2*phase-1.76);
    const lean=pitch+.021*load+.218*gait.push,bank=gait.bank;
    turn.setFromAxisAngle(up,face);inv.copy(turn).invert();
    twist.setFromAxisAngle(up,face-.155*step+.108*bank)
      .multiply(temp.setFromAxisAngle(lateral,lean))
      .multiply(temp.setFromAxisAngle(rollAxis,-.119*bank+.034*Math.cos(phase-.86)));
    const chest=bones[2],head=bones[3];
    chest.quaternion.slerp(twist,weight);
    for(const k of [3,4,7]){
      pos.subVectors(bind[k],bind[2]).applyQuaternion(chest.quaternion).add(chest.position);
      bones[k].position.lerp(pos,weight);
    }
    head.quaternion.slerp(twist.setFromAxisAngle(up,face+.24*bank-.035*step)
      .multiply(temp.setFromAxisAngle(lateral,.17*lean-.018*load))
      .multiply(temp.setFromAxisAngle(rollAxis,-.055*bank)),weight);
    for(let j=0;j<2;j++){
      const side=j?1:-1,chain=joints[j],{i,A,B,first,last}=chain;
      const drive=side*step,lag=side*Math.cos(phase+.077);
      const upper=rest-stroke*drive+.091*gait.push;
      const lower=upper-flex-lag*(id===0?.083:.248);
      const a=bones[i],b=bones[i+1],c=bones[i+2];
      bend.set(side*(spread+.068*(1-drive)),-Math.cos(upper),-Math.sin(upper)).applyQuaternion(turn);
      thrust.set(-side*(.079+.159*(1+lag)),-Math.cos(lower),-Math.sin(lower)).applyQuaternion(turn);
      align(a,bend,first,weight);align(b,thrust,last,weight);
      b.position.copy(a.position).addScaledVector(next.copy(first).applyQuaternion(a.quaternion),A);
      c.position.copy(b.position).addScaledVector(next.copy(last).applyQuaternion(b.quaternion),B);
      c.quaternion.slerp(temp.copy(b.quaternion).multiply(joint.setFromAxisAngle(lateral,.107*side*Math.sin(phase-.19))),weight);
    }
  }
  const stretch={},elastic=[4,7].map(()=>[0,1,2].map(()=>({p:v(),q:q()})));
  const result={
    update(a,f,speed){
      action=(a?.kind==='skill'||a?.kind==='attack')?a:null;
      face=Number.isFinite(f)?f:0;travel=sat(speed||0);
    },
    sockets(){
      if(selector()!==centre)return;
      centre.position.set(0,0,0);
      for(let j=0;j<2;j++){
        const b=bones[j?9:6];
        centre.position.addScaledVector(pos.copy(palms[j].position).applyQuaternion(b.quaternion).add(b.position),.5);
      }
    },
    solve(){
      const gait=model.body.userData.fieldGait;
      if(gait)runCycle(gait);
      if(!action)return;
      const slot=action.kind==='skill'?action.skillIndex+1:0,notes=book[slot];if(!notes)return;
      const [start,end]=notes,wind=Math.max(.01,action.windup),after=action.elapsed-wind,
        t=action.elapsed/wind,r=after/Math.max(.01,action.recover||action.duration-wind);
      const load=ease(t/.44),extend=ease((t-.38)/.62),release=ease((r-.22)/.78),strength=load*(1-release);
      if(!(strength>.0001))return;
      const rebound=Math.sin(Math.PI*sat(r/.43))*.072,shot=extend-rebound;
      const kick=id===5&&slot<=1,board=id===5&&slot===2;
      const feet=strength*(1-travel),tw= mix(start[6],end[6],ease((t-.29)/.66));
      const crouch=mix(start[7],end[7],ease((t-.44)/.62))+(r>0?rebound*95:0);
      turn.setFromAxisAngle(up,face);inv.copy(turn).invert();
      const hip=bones[1],chest=bones[2];
      // Lower the pelvis before the hands accelerate. Face remains trained on the target.
      origin.set((kick?-50:board?-11:12)*scale,(bind[1].y-crouch*scale)+(board?.108:0),scale*(kick?-4:30)*extend).applyQuaternion(turn);
      delta.subVectors(origin,hip.position).multiplyScalar(feet);
      for(let i=1;i<bones.length;i++)bones[i].position.add(delta);
      hip.quaternion.slerp(joint.setFromAxisAngle(up,face+tw*.44),feet);
      twist.setFromAxisAngle(up,face+tw).multiply(joint.setFromAxisAngle(sweep.set(1,0,0),board?.35:kick?-.05:.08+.11*extend));
      chest.quaternion.slerp(twist,strength);
      for(const i of [3,4,7]){
        pos.subVectors(bind[i],bind[2]).applyQuaternion(chest.quaternion).add(chest.position);
        bones[i].position.lerp(pos,strength);
      }
      bones[3].quaternion.slerp(joint.setFromAxisAngle(sweep.set(1,0,0),kick?.22:board?.075:-.034).premultiply(turn),strength*.81);
      chestPivot.copy(chest.position);chestPivot.y+=(bind[7].y-bind[2].y);
      for(let j=0;j<2;j++){
        const side=2*j-1,k=j*3;
        // Stretch punches are solved by collision-aware elastic sleeves.
        const arm=4+k;
        const extension=id===4&&punchPose(action,j,stretch)?stretch.blend:0;
        if(extension<1){
          if(extension>0)for(let m=0;m<3;m++){
            const save=elastic[j][m],b=bones[arm+m];save.p.copy(b.position);save.q.copy(b.quaternion);
          }
          pos.set(mix(start[k],end[k],shot),mix(start[k+1],end[k+1],shot)+Math.sin(Math.PI*extend)*18,mix(start[k+2],end[k+2],shot));
          pos.multiplyScalar(scale).applyQuaternion(turn).add(chestPivot);
          solve(joints[j],pos,side,false,strength);
          if(extension>0)for(let m=0;m<3;m++){
            const save=elastic[j][m],b=bones[arm+m];b.position.lerp(save.p,extension);b.quaternion.slerp(save.q,extension);
          }
        }
        if(feet<.0001)continue;
        const leg=joints[j+2],root=bones[leg.i],ankle=bind[leg.i+2];
        root.position.lerp(pos.subVectors(bind[leg.i],bind[1]).applyQuaternion(hip.quaternion).add(hip.position),feet);
        const span=id===4?151:id===5?101:id===3?143:123;
        const stagger=board?107:kick?22:id===2?46:84;
        foot.set(side*span*scale,ankle.y+(board?.108:0),-side*stagger*scale);
        let roll=0;
        if(kick&&j){
          // Heel drawn back, pass under the knee, drive with the instep then follow through.
          const arc=ease((t-.47)/.57),follow=ease(r/.27);
          foot.x=(89-42*arc)*scale;foot.z=mix(-173,slot===0?187:265,arc)*scale;
          foot.y+=(83*(1-arc)**2+(slot===0?34:75)*arc**3+follow*92)*scale;
          roll=.40-.85*arc-.16*follow;
        }
        solve(leg,foot.applyQuaternion(turn),side,true,feet,roll);
      }
    }
  };
  return result;
}

