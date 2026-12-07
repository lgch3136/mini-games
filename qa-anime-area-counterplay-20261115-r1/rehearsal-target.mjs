// Physical witness for a rehearsal. The base stays planted when the suspended
// target recoils. Defensive rehearsals send the practice bolt toward the ward.
export function rehearsalTarget(T,scene){
  const root=new T.Group(),head=new T.Group();
  const metal=new T.MeshStandardMaterial({color:0x998265,roughness:.37,metalness:.44});
  const enamel=new T.MeshStandardMaterial({color:0x263c56,roughness:.31,metalness:.24});
  const light=new T.MeshStandardMaterial({color:0xb9ede8,emissive:0x51ced3,emissiveIntensity:.42,roughness:.22,metalness:.18});
  function part(parent,geo,mat,x,y,z){const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
  const base=part(root,new T.CylinderGeometry(.24,.31,.08,12),enamel,0,.04,0);
  part(root,new T.CylinderGeometry(.24,.26,.028,24),metal,0,.09,0);
  const spine=part(root,new T.CylinderGeometry(.044,.085,.40,8),metal,0,.30,0);
  root.add(head);head.position.y=.77;
  part(head,new T.OctahedronGeometry(.244,0),enamel,0,0,0).scale.set(.83,1.38,.83);
  part(head,new T.TorusGeometry(.269,.024,7,36),metal,0,0,0);
  part(head,new T.TorusGeometry(.19,.012,6,28),light,0,0,.028);
  part(head,new T.OctahedronGeometry(.095),light,0,.005,.157);
  const finGeometry=new T.ConeGeometry(.046,.16,4);
  for(let j=0;j<3;j++){
    const a=2*Math.PI*j/3;part(head,finGeometry,metal,Math.sin(a)*.28,Math.cos(a)*.28,0).rotation.z=-a;
  }
  const boltMat=new T.MeshBasicMaterial({color:0xffd190,toneMapped:false});
  const bolt=part(scene,new T.OctahedronGeometry(.067),boltMat,0,0,0);bolt.castShadow=false;bolt.visible=false;
  scene.add(root);root.visible=false;
  function update(x,y,z,amount,now,impact,guard,progress,defender){
    const show=amount>.018;root.visible=show;bolt.visible=false;if(!show)return;
    root.position.set(x,0,z);root.scale.setScalar(Math.max(.01,amount));
    const age=Math.max(0,now-impact),kick=age<.66?Math.sin(age*22)*Math.exp(-age*7):0;
    spine.scale.y=(y-.38)/.40;spine.position.y=.10+.5*(y-.38);
    head.position.set(.14*kick,y+.035*Math.sin(now*2.9),-.06*kick);
    head.rotation.set(-.19*kick,.13*Math.sin(now*2.1)-.15,.34*kick);base.rotation.y=.26;
    light.emissiveIntensity=.40+.13*Math.sin(now*3.6)+(age<.50?1.85*Math.exp(-age*7):0);
    if(guard&&progress>=0&&progress<1){
      const t=progress*progress*(3-2*progress);bolt.visible=true;
      bolt.position.set(T.MathUtils.lerp(x,defender.x+.13,t),T.MathUtils.lerp(y,defender.y,t),T.MathUtils.lerp(z,defender.z,t));
      bolt.scale.set(1.8,.65,.65);
    }
  }
  return {update,reset(){root.visible=false;bolt.visible=false;}};
}
