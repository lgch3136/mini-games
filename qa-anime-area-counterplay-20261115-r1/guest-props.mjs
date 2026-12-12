// The 12 pentagons and 20 hexagons on the football share their trimmed icosahedron edges.
import {shuttleGeometry} from "./shuttle.mjs?v=sculpt2";
export function footballGeometry(T,radius=.23){
  const source=new T.IcosahedronGeometry(1,0),raw=source.attributes.position;
  const verts=[],faces=[],neighbours=[];
  function vertex(n){
    const v=new T.Vector3().fromBufferAttribute(raw,n).normalize();
    let id=verts.findIndex(p=>p.distanceToSquared(v)<1e-7);
    if(id<0){id=verts.length;verts.push(v);neighbours.push(new Set());}return id;
  }
  for(let i=0;i<raw.count;i+=3){
    const a=vertex(i),b=vertex(i+1),c=vertex(i+2);faces.push([a,b,c]);
    for(const [p,q] of [[a,b],[b,c],[c,a]]){neighbours[p].add(q);neighbours[q].add(p);}
  }
  source.dispose();
  const pos=[],normal=[],color=[],index=[],black=new T.Color(0x253344),cream=new T.Color(0xfff1cb);
  const point=(a,b)=>verts[a].clone().lerp(verts[b],1/3).normalize();
  function panel(polygon,dark){
    const centre=polygon.reduce((acc,p)=>acc.add(p),new T.Vector3()).normalize();
    const side=polygon[0].clone().addScaledVector(centre,-polygon[0].dot(centre)).normalize(),up=centre.clone().cross(side);
    polygon.sort((a,b)=>Math.atan2(a.dot(up),a.dot(side))-Math.atan2(b.dot(up),b.dot(side)));
    const base=pos.length/3,ink=dark?black:cream;
    function put(v,r,light){pos.push(v.x*r,v.y*r,v.z*r);normal.push(v.x,v.y,v.z);color.push(light*ink.r,light*ink.g,light*ink.b);}
    put(centre,radius,1);
    for(const [amount,height,light] of [[.47,1,.98],[.966,.989,.86],[1,.966,.40]])for(const p of polygon)put(centre.clone().lerp(p,amount).normalize(),radius*height,light);
    const n=polygon.length;
    for(let i=0;i<n;i++){
      const a=base+1+i,b=base+1+(i+1)%n;index.push(base,a,b);
      for(let j=0;j<2;j++)index.push(a+j*n,a+(j+1)*n,b+j*n,b+j*n,a+(j+1)*n,b+(j+1)*n);
    }
  }
  for(let i=0;i<verts.length;i++)panel([...neighbours[i]].map(j=>point(i,j)),true);
  for(const [a,b,c] of faces)panel([point(a,b),point(b,a),point(b,c),point(c,b),point(c,a),point(a,c)],false);
  const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("normal",new T.Float32BufferAttribute(normal,3));g.setAttribute("color",new T.Float32BufferAttribute(color,3));g.setIndex(index);return g;
}

export function haloGeometry(T){
  const p=[],c=[],ix=[],steps=80;
  for(let j=0;j<5;j++)for(let i=0;i<steps;i++){
    const a=i*Math.PI*2/steps,notch=.5+.5*Math.cos(16*a);
    const r=[.11,.245,.34,.40+.11*notch,.338][j],h=[.018,.047,.024,.002,-.027][j];
    p.push(r*Math.cos(a),h,r*Math.sin(a));const dye=[[.36,.71,1],[.84,1,1],[.22,.71,1],[.91,1,1],[.12,.35,.81]][j];c.push(...dye);
    if(j){const b=(j-1)*steps+i,d=(j-1)*steps+(i+1)%steps;ix.push(b,d,b+steps,d,d+steps,b+steps);}
  }
  const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(p,3));g.setAttribute("color",new T.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();return g;
}

export function guestBarrier(T){
  const material=new T.ShaderMaterial({uniforms:{clock:{value:0},strength:{value:1}},
    transparent:true,depthWrite:false,side:T.FrontSide,blending:T.AdditiveBlending,
    vertexShader:`varying vec3 eye,normalEye,local;
      void main(){local=position;vec4 v=modelViewMatrix*vec4(position,1.);
        normalEye=normalize(normalMatrix*normal);eye=-v.xyz;gl_Position=projectionMatrix*v;}`,
    fragmentShader:`varying vec3 eye,normalEye,local;uniform float clock,strength;
      void main(){float rim=pow(1.-abs(dot(normalize(normalEye),normalize(eye))),2.4);
        float line=1.-smoothstep(.018,.088,abs(fract(local.y*2.8-clock*.59)-.5));
        float soft=.5+.5*cos(local.y*10.-clock*3.);
        gl_FragColor=vec4(mix(vec3(.09,.38,.68),vec3(.62,.94,1.),rim+.14*line),
          strength*(.025+.71*rim+.13*line+.025*soft));}`});
  const dome=new T.Mesh(new T.SphereGeometry(.95,32,24),material);
  dome.name="奥特屏障";dome.position.y=1.15;dome.scale.y=1.35;dome.visible=false;return dome;
}

export function guestFlights(T,scene,preview=false){
  const batches=new Map(),matrix=new T.Matrix4(),rotation=new T.Quaternion(),axis=new T.Euler(),scale=new T.Vector3(1,1,1);
  function get(kind){
    if(batches.has(kind))return batches.get(kind);
    let g,m;
    if(kind==="shuttle"||kind==="smash"){g=shuttleGeometry(T,kind==="smash"?(preview?.47:.88):(preview?.35:.71),kind==="smash");m=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false});}
    else if(kind==="football"){g=footballGeometry(T);m=new T.MeshStandardMaterial({roughness:.66,vertexColors:true});}
    else if(kind==="halo"){g=haloGeometry(T);m=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false});}
    else{g=new T.ConeGeometry(.066,.53,8);g.rotateX(Math.PI/2);m=new T.MeshBasicMaterial({color:0x9ee6fa});}
    const mesh=new T.InstancedMesh(g,m,24);mesh.frustumCulled=false;mesh.count=0;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    mesh.name={shuttle:"追风平抽",smash:"凌空扣杀",football:"旋转足球",halo:"八分光轮",dart:"腕表光针"}[kind];scene.add(mesh);batches.set(kind,mesh);return mesh;
  }
  return {begin(){for(const batch of batches.values())batch.count=0;},place(kind,point,face,age,pitch=0){
    const batch=get(kind);if(batch.count>=24)return;
    if(kind==="shuttle"||kind==="smash")axis.set(pitch,face,age*21,"YXZ");
    else if(kind==="football")axis.set(-age*16,face,.14,"YXZ");
    else if(kind==="halo")axis.set(.19,age*15,-.10,"YXZ");
    else axis.set(0,face,0);
    rotation.setFromEuler(axis);matrix.compose(point,rotation,scale);batch.setMatrixAt(batch.count++,matrix);
  },end(){for(const b of batches.values()){b.visible=b.count>0;if(b.visible)b.instanceMatrix.needsUpdate=true;}},
  reset(){for(const b of batches.values()){b.visible=false;b.count=0;}},
  dispose(){for(const b of batches.values()){b.geometry.dispose();b.material.dispose();b.dispose();b.removeFromParent();}batches.clear();}};
}
