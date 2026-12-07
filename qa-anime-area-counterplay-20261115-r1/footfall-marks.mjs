import {waterDistance,bridgePlan} from "./estuary-map.mjs?v=riverlight2";
// Each visible landing writes one short-lived instance. The two water crests share its quad.
export function footfallMarks(T,scene,surface){
  const capacity=24,marks=new Array(capacity),geometry=new T.PlaneGeometry(1,1);
  const ink=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false,
    uniforms:{},vertexShader:`attribute vec2 impression;varying vec2 here;varying vec2 state;
    void main(){here=uv*2.-1.;state=impression;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 here;varying vec2 state;
    void main(){
      float age=state.x,water=state.y;float r=length(here);
      float crest=exp(-52.*abs(r-(.16+.76*age)))+.45*exp(-60.*abs(r-(.03+.56*age)));
      vec2 sole=here*vec2(1.55,1.18);sole.x+=.11*sin(3.*sole.y);
      float printInk=(1.-smoothstep(.40,.89,length(sole)))*(.62+.26*cos(11.*sole.y));
      float edge=1.-smoothstep(.30,.84,length((sole-vec2(-.19,-.05))*vec2(1.2,1.)));
      float alpha=mix(printInk*.30,crest*.63,water)*(1.-age)*(1.-smoothstep(.85,1.,r));
      if(alpha<.012)discard;
      gl_FragColor=vec4(mix(mix(vec3(.16,.13,.13),vec3(.65,.60,.45),edge*.44),vec3(.72,.88,.97),water),alpha);
    }`});
  const data=new T.InstancedBufferAttribute(new Float32Array(capacity*2),2);data.setUsage(T.DynamicDrawUsage);
  geometry.setAttribute("impression",data);const batch=new T.InstancedMesh(geometry,ink,capacity);
  batch.name="落脚水纹与鞋印";batch.count=0;batch.frustumCulled=false;batch.renderOrder=1;batch.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(batch);
  const node=new T.Object3D();node.rotation.order="YXZ";let cursor=0;
  return {land(f,u,time){
    const {x,z}=f,deck=Math.abs(.8*x-.6*z)<=bridgePlan.end&&Math.abs(.6*x+.8*z)<=bridgePlan.bank;
    const wet=!deck&&waterDistance(x,z)<2.05;
    marks[cursor]={id:u.id,x,z,y:Math.max(surface(x,z)+.021,wet?.23:0),yaw:f.yaw,time,wet};
    cursor=(cursor+1)%capacity;
  },draw(match,enabled,visible){
    let count=0;
    for(let i=0;i<capacity;i++){
      const m=marks[i];if(!m)continue;const age=(match.time-m.time)/(m.wet?.53:.40);
      if(age>=1||age<0){marks[i]=null;continue;}
      const unit=match.units.find(u=>u.id===m.id);
      if(!enabled||!unit||!visible(unit))continue;
      node.position.set(m.x,m.y,m.z);node.rotation.set(-Math.PI/2,m.yaw,0,"YXZ");
      node.scale.set(m.wet?.91:.32,m.wet?.91:.46,1);node.updateMatrix();
      batch.setMatrixAt(count,node.matrix);data.setXY(count++,age,+m.wet);
    }
    batch.visible=!!count;batch.count=count;
    if(count){batch.instanceMatrix.needsUpdate=true;data.needsUpdate=true;}
  }};
}
