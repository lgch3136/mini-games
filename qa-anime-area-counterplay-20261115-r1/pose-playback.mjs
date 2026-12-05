// Cap joint travel only around a combat gesture. Positions and gameplay hit timing
// continue to come from the simulation. A single pose is presented per display frame.
const parents=[-1,0,1,2,2,4,5,2,7,8,1,10,11,1,13,14];
const radiansPerSecond=[0,0,7.5,8.5,10.8,12,12,10.8,12,12];
function fittedPlayback(T,skin){
 const cache=skin.skeleton.bones.map(()=>({position:new T.Vector3(),rotation:new T.Quaternion(),outP:new T.Vector3(),outQ:new T.Quaternion()}));
 const inv=new T.Quaternion(),desired=new T.Quaternion(),offset=new T.Vector3();
 let dt=0,serial=0,processed=-1;
 skin.userData.presentPose=bones=>{
   if(processed!==serial){
     for(let i=0;i<bones.length;i++){cache[i].position.copy(bones[i].position);cache[i].rotation.copy(bones[i].quaternion);}
     for(let i=0;i<bones.length;i++){
       const n=cache[i],p=cache[parents[i]],limit=radiansPerSecond[i];
       if(!dt||!limit){n.outP.copy(n.position);n.outQ.copy(n.rotation);continue;}
       inv.copy(p.rotation).invert();
       offset.subVectors(n.position,p.position).applyQuaternion(inv).applyQuaternion(p.outQ);
       n.outP.copy(p.outP).add(offset);
       desired.copy(p.outQ).multiply(inv).multiply(n.rotation);
       n.outQ.rotateTowards(desired,dt*limit).normalize();
     }
     processed=serial;
   }
   for(let i=2;i<=9;i++){bones[i].position.copy(cache[i].outP);bones[i].quaternion.copy(cache[i].outQ);}
 };
 return step=>{dt=step;serial++;};
}
function nativePlayback(model){
 const rig=model.g.getObjectByName("骨架角色");
 const nodes=[model.head,...model.arms,...(rig?.skeleton.bones.slice(7,9)||[]),...["左手腕","右手腕"].map(id=>rig?.skeleton.bones.find(n=>n.name===id))].filter(Boolean);
 const previous=nodes.map(n=>n.quaternion.clone());
 return dt=>{for(let i=0;i<nodes.length;i++){
   const q=nodes[i].quaternion;
   if(dt)q.copy(previous[i].rotateTowards(q,dt*(i===0?8.5:11)));
   else previous[i].copy(q);
 }};
}
export function presentHero(T,model,time,action){
 const source=model.study||model.body;
 let state=model.presentation;
 if(!state||state.source!==source){
   state=model.presentation={source,time:null,lastAction:-Infinity,advance:model.study?fittedPlayback(T,model.study):nativePlayback(model)};
 }
 const elapsed=state.time===null?0:time-state.time;
 if(action)state.lastAction=time;
 const smooth=time-state.lastAction<.40&&elapsed>0&&elapsed<=.25;
 state.advance(smooth?Math.min(.05,elapsed):0);state.time=time;
}
