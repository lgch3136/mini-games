// The selection stage borrows the match canvas. Only one renderer and one hero rig are active.
export function heroStudio(T, renderer, makeHero, restoreSize) {
  const canvas=renderer.domElement, slot=document.getElementById("draft-stage");
  const scene=new T.Scene(), camera=new T.OrthographicCamera(-2,2,2,-2,.05,36);
  scene.background=new T.Color(0x233c48);scene.fog=new T.FogExp2(0x3e5660,.047);
  const matte=(color,roughness=.86,metalness=.04)=>new T.MeshStandardMaterial({color,roughness,metalness});
  const stone=matte(0x43575c),edge=matte(0x948164,.35,.55),tile=matte(0x899da0,.63);
  const dark=matte(0x263e46),bronze=matte(0x817258,.44,.45);
  function mesh(shape,material,x,y,z) {
    const object=new T.Mesh(shape,material);object.position.set(x,y,z);
    object.receiveShadow=true;scene.add(object);return object;
  }
  const drum=(top,bottom,h,mat,y)=>mesh(new T.CylinderGeometry(top,bottom,h,64),mat,0,y,0);
  mesh(new T.PlaneGeometry(40,40),dark,0,-.27,0).rotation.x=-Math.PI/2;
  drum(1.72,1.79,.16,stone,-.16);drum(1.65,1.72,.045,edge,-.061);drum(1.62,1.64,.075,tile,-.014);
  // Fitted stone sectors have real radial joints, inset brass and a bevel at the rim.
  for(let i=0;i<16;i++){
    const a=i*Math.PI/8;
    const inlay=mesh(new T.RingGeometry(1.36,1.385,9,1,a+.026,Math.PI/8-.052),edge,0,.025,0);
    inlay.rotation.x=-Math.PI/2;
    const joint=mesh(new T.BoxGeometry(.012,.005,.27),stone,Math.sin(a)*1.485,.026,Math.cos(a)*1.485);
    joint.rotation.y=a;
  }
  // The far arcade and a second row of piers give the moving camera actual parallax.
  const limestone=matte(0x718081),slate=matte(0x304752,.75),trim=matte(0xc7a46c,.40,.48);
  const shaft=new T.CylinderGeometry(.115,.172,2.36,12),cap=new T.BoxGeometry(.48,.115,.47);
  const arch=new T.TorusGeometry(1.01,.104,7,40,Math.PI),fillet=new T.TorusGeometry(1.13,.023,5,40,Math.PI);
  for(let i=-5;i<=5;i++){
    const x=i*2.04;
    mesh(shaft,limestone,x,.94,-3.45);
    for(const y of [.05,.18,1.78,1.96])mesh(cap,y===1.78?trim:stone,x,y,-3.45);
    if(i<5){
      mesh(arch,limestone,x+1.02,1.99,-3.45);
      mesh(fillet,trim,x+1.02,1.99,-3.47);
      const keystone=mesh(new T.BoxGeometry(.17,.30,.29),bronze,x+1.02,3.01,-3.45);keystone.rotation.z=.02;
    }
    mesh(shaft,slate,x+1.02,1.22,-5.9);
  }
  // Carved balcony parapet, receding slab joints and distant silhouettes.
  for(const z of [-2.25,-3.32,-4.36,-5.4]){
    mesh(new T.BoxGeometry(20,.040,.035),bronze,0,-.246,z);
  }
  mesh(new T.BoxGeometry(22,.46,.26),slate,0,.01,-4.35);
  mesh(new T.BoxGeometry(22,.070,.38),limestone,0,.27,-4.35);
  const skyline=new T.BufferGeometry(),ridge=[],facets=[];
  for(let i=0;i<36;i++){
    const x=(i-18)*.66,h=2.2+1.27*Math.sin(i*.42)+.66*Math.sin(i*1.32);
    ridge.push(x,-.3,-7.1,x,h,-7.1);if(i){let j=i*2;facets.push(j-2,j-1,j,j,j-1,j+1);}
  }
  skyline.setAttribute("position",new T.Float32BufferAttribute(ridge,3));skyline.setIndex(facets);
  mesh(skyline,new T.MeshBasicMaterial({color:0x607e89,side:T.DoubleSide}),0,0,0);
  // Individually milled stone faces and circular tooling, fine enough to read up close.
  const capStone=new T.ShaderMaterial({uniforms:{},vertexShader:
    'varying vec3 st;void main(){st=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec3 st;float h(vec2 p){return fract(sin(dot(p,vec2(27.1,61.7)))*43758.545);}
      void main(){vec2 p=st.xy;float r=length(p);float grain=h(floor(p*95.));
        float seams=1.-smoothstep(.003,.011,abs(r-1.15));
        float turn=atan(p.y,p.x),line=abs(fract(turn*2.54648+.5)-.5)*r;
        seams=max(seams,(1.-smoothstep(.002,.012,line))*smoothstep(1.13,1.19,r));
        float broad=.45+.27*p.y-.14*p.x+.07*sin(12.*p.y+3.*sin(4.*p.x));
        vec3 c=mix(vec3(.22,.31,.33),vec3(.49,.62,.61),broad)+.032*(grain-.5);
        gl_FragColor=vec4(mix(c,vec3(.18,.24,.24),seams*.67),1.);}`});
  mesh(new T.CircleGeometry(1.607,80),capStone,0,.0245,0).rotation.x=-Math.PI/2;
  scene.add(new T.HemisphereLight(0xd7e9f0,0x554640,1.38));
  function directional(c,p,x,y,z){const l=new T.DirectionalLight(c,p);l.position.set(x,y,z);scene.add(l);return l;}
  const key=directional(0xffe7c4,3.05,-3.6,5,4.5);directional(0x80c4db,2.15,3.6,3,-3.2);
  key.castShadow=true;key.shadow.mapSize.set(512,512);
  Object.assign(key.shadow.camera,{left:-2.2,right:2.2,top:3.3,bottom:-1.8,near:.1,far:13});key.shadow.camera.updateProjectionMatrix();
  key.shadow.bias=-.00038;key.shadow.normalBias=.012;
  // Analytic soft foot contact also reads at the economical quality setting.
  const contact=mesh(new T.PlaneGeometry(1.7,1.12),new T.ShaderMaterial({
    vertexShader:'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec2 v;void main(){float d=dot(v,v);gl_FragColor=vec4(.09,.14,.15,.30*(1.-smoothstep(.045,1.,d)));}',
    transparent:true,depthWrite:false}),0,.031,.03);contact.rotation.x=-Math.PI/2;
  // Batch the fixed architecture once. Rotating a hero never redraws a hundred individual fittings.
  const staticParts=new Map(),oldShapes=new Set(),point=new T.Vector3(),normal=new T.Vector3(),normalMatrix=new T.Matrix3();
  for(const obj of [...scene.children]){
    if(!obj.isMesh||obj===contact||obj.material.isShaderMaterial)continue;
    obj.updateMatrixWorld();normalMatrix.getNormalMatrix(obj.matrixWorld);
    const geo=obj.geometry,ps=geo.attributes.position,ns=geo.attributes.normal;
    if(!ns){geo.computeVertexNormals();}
    let out=staticParts.get(obj.material);
    if(!out){out={p:[],n:[]};staticParts.set(obj.material,out);}
    const index=geo.index,count=index?.count??ps.count;
    for(let j=0;j<count;j++){
      const ix=index?.getX(j)??j;point.fromBufferAttribute(ps,ix).applyMatrix4(obj.matrixWorld);
      normal.fromBufferAttribute(geo.attributes.normal,ix).applyMatrix3(normalMatrix).normalize();
      out.p.push(point.x,point.y,point.z);out.n.push(normal.x,normal.y,normal.z);
    }
    oldShapes.add(geo);obj.removeFromParent();
  }
  for(const g of oldShapes)g.dispose();
  for(const [mat,out] of staticParts){
    const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(out.p,3));
    g.setAttribute("normal",new T.Float32BufferAttribute(out.n,3));mesh(g,mat,0,0,0);
  }
  staticParts.clear();oldShapes.clear();
  let model=null,hero=-1,angle=.35,frame=0,active=false,start=0,last=0,until=0,skill=-1,drag=null;
  const original=canvas.parentNode, next=canvas.nextSibling, reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
  const target=new T.Vector3();
  function dropModel(){
    if(!model)return;
    model.disposeSkin?.();
    const materials=new Set(),geometry=new Set();
    model.g.traverse(n=>{if(n.isMesh){geometry.add(n.geometry);for(const m of [].concat(n.material||[]))materials.add(m);}});
    for(const g of geometry)g.dispose();for(const m of materials)m.dispose();
    model.g.removeFromParent();model=null;
  }
  function draw(t){
    frame=0;if(!active||document.hidden||!model)return;
    const w=Math.max(1,slot.clientWidth),h=Math.max(1,slot.clientHeight);
    if(t-last>=39||!last){
      const ratio=Math.min(1.8,window.devicePixelRatio||1,Math.sqrt(660000/(w*h)));
      if(canvas.width!==Math.floor(w*ratio)||canvas.height!==Math.floor(h*ratio))renderer.setDrawingBufferSize(w,h,ratio);
      const seconds=t/1000,dt=(t-start)/1000,wind=[.45,.48,.58][skill]??.38;
      const move=skill>=0&&dt<wind+.47?{kind:"skill",skillIndex:skill,elapsed:dt,windup:wind,recover:.47,duration:wind+.47,face:0,targetX:0,targetZ:4,resolved:dt>=wind}:null;
      model.animate(seconds,false,0,0,move,0,0,{x:0,z:0,dead:false,face:0},seconds);
      const level=hero===1?1.14:1.18,half=Math.max(1.55,1.12*h/w);
      camera.top=half;camera.bottom=-half;camera.right=half*w/h;camera.left=-camera.right;
      camera.position.set(Math.sin(angle)*6.2,level+1.24,Math.cos(angle)*6.2);
      target.set(0,level,0);camera.lookAt(target);camera.updateProjectionMatrix();
      renderer.render(scene,camera);last=t;
      slot.classList.add("studio-ready");
    }
    if(t<until)frame=requestAnimationFrame(draw);
  }
  function wake(duration=0){if(!active||document.hidden)return;until=Math.max(until,performance.now()+duration);last=0;if(!frame)frame=requestAnimationFrame(draw);}
  function select(id){
    if(!active){active=true;slot.prepend(canvas);}
    if(id!==hero||!model){
      dropModel();hero=id;model=makeHero(id);model.teamRing.visible=false;
      model.g.traverse(n=>{if(n.isMesh&&!n.material?.transparent)n.castShadow=true;});
      model.g.position.y=.031;scene.add(model.g);angle=[.34,-.42,-.30,.45,-.42][id];skill=-1;
    }
    wake(reduced?0:600);
  }
  function pose(index){skill=index;start=performance.now();wake(1100);}
  function hide(){
    if(!active)return;active=false;cancelAnimationFrame(frame);frame=0;until=0;skill=-1;
    slot.classList.remove("studio-ready");original.insertBefore(canvas,next);dropModel();key.shadow.map?.dispose();key.shadow.map=null;restoreSize();
  }
  slot.addEventListener("pointerdown",e=>{if(!active||e.button!==0)return;drag={id:e.pointerId,x:e.clientX};slot.setPointerCapture(e.pointerId);});
  slot.addEventListener("pointermove",e=>{if(drag?.id!==e.pointerId)return;angle-=(e.clientX-drag.x)*.012;drag.x=e.clientX;wake();});
  const end=e=>{if(drag?.id===e.pointerId)drag=null;};slot.addEventListener("pointerup",end);slot.addEventListener("lostpointercapture",end);
  slot.addEventListener("keydown",e=>{if(!active||!["ArrowLeft","ArrowRight"].includes(e.key))return;e.preventDefault();angle+=(e.key==="ArrowLeft"?-1:1)*.17;wake();});
  new ResizeObserver(()=>wake()).observe(slot);
  document.addEventListener("visibilitychange",()=>{if(document.hidden){cancelAnimationFrame(frame);frame=0;}else wake();});
  return {select,pose,hide};
}
