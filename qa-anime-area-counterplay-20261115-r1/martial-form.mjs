import {bindImpact} from "./surface-impact.mjs?v=gloaming1";
// A fixed-UV skull and bind-pose limbs for the martial artist. Both gallery
// and field figures share the retargeted skeleton and keep the painted gi.
const paintURL=new URL("./assets/fighter-paint.webp",import.meta.url).href;
const fieldPaintURL=new URL("./assets/fighter-field.webp",import.meta.url).href;
const PI=Math.PI;
const skull=[
 [.798,.006,.025,-.027],[.805,.018,.031,-.041],[.815,.029,.033,-.050],
 [.828,.038,.034,-.057],[.838,.042,.033,-.064],[.851,.044,.032,-.067],
 [.865,.046,.039,-.069],[.879,.048,.041,-.070],[.893,.049,.038,-.067],
 [.906,.043,.029,-.058],[.917,.027,.012,-.043],[.921,.003,-.010,-.018]];
const white=[1,1,1],solidUV=[.994,.017];
const smooth=(a,b,v)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t);};
const skin="#de9e70",light="#e5ad7c",band="#293251";
export async function fighterSculpt(T,study,exhibit){
  const img=new Image();img.src=exhibit?paintURL:fieldPaintURL;await img.decode();
  const map=new T.Texture(img);map.colorSpace=T.SRGBColorSpace;map.anisotropy=2;map.needsUpdate=true;
  const v=(x,y,z)=>new T.Vector3(x,y,z),vec=a=>new T.Vector3(...a);
  const P=[],C=[],U=[],I=[],W=[],F=[],faces=[],seams=[];
  const rgbCache=new Map();
  const rgb=c=>{if(typeof c!=="string")return c;if(!rgbCache.has(c))rgbCache.set(c,new T.Color(c).toArray());return rgbCache.get(c);};
  let joint=3,surface=1;
  function vertex(p,col,uv=solidUV,blend=null){
    P.push(p.x*study.height,p.y*study.height,p.z*study.height);
    F.push(surface);C.push(...rgb(col));U.push(...uv);
    const b=blend||[joint,joint,1];I.push(b[0],b[1],0,0);W.push(b[2],1-b[2],0,0);
  }
  function shell(rings,sides,point,reverse=false){
    const start=P.length/3;
    for(let i=0;i<=rings;i++){
      const offset=P.length/3;
      for(let j=0;j<=sides;j++)point(i/rings,j/sides,i,j);
      seams.push([offset,offset+sides]);
    }
    for(let r=0;r<rings;r++)for(let j=0;j<sides;j++){
      const a=start+r*(sides+1)+j,b=a+sides+1;
      if(reverse)faces.push(a,b,a+1,a+1,b,b+1);else faces.push(a,a+1,b,a+1,b+1,b);
    }
  }
  // Rounded cross sections follow a spline. Different radii make a lock a
  // blade, a finger a phalanx, and a rolled cuff a sleeve with a real lip.
  function tube(points,radii,col,options={}){
    const curve=new T.CatmullRomCurve3(points.map(vec),false,"centripetal");
    const count=options.count||Math.max(exhibit?6:4,(points.length-1)*(exhibit?4:1));
    const ref=vec(options.ref||[0,0,1]),n=options.sides||(exhibit?14:7);
    shell(count,n,(t,h)=>{
      const p=curve.getPoint(t),axis=curve.getTangent(t).normalize();
      const u=ref.clone().addScaledVector(axis,-ref.dot(axis)).normalize(),w=axis.clone().cross(u);
      const at=t*(radii.length-1),k=Math.min(radii.length-2,Math.floor(at)),f=at-k;
      const a=2*PI*h;
      const width=radii[k][0]*(1-f)+radii[k+1][0]*f,depth=radii[k][1]*(1-f)+radii[k+1][1]*f;
      const ridge=options.lock?1+.065*Math.cos(3*a+.68*t)+.025*Math.cos(5*a):1;
      p.addScaledVector(u,width*Math.cos(a)*ridge).addScaledVector(w,depth*Math.sin(a)*ridge);
      const uv=options.lock?[(720.5+h*259)/1024,1-(8.5+t*359)/1024]:solidUV;
      vertex(p,typeof col==="function"?col(t,a):col,uv,options.weights?.(t,p));
    });
  }
  function oval(center,size,col,bone=joint){
    const old=joint;joint=bone;
    shell(exhibit?12:5,exhibit?22:8,(t,h)=>{
      const b=(t-.5)*PI,a=(h-.5)*2*PI,r=Math.max(.001,Math.cos(b));
      vertex(v(center[0]+size[0]*Math.sin(a)*r,center[1]+size[1]*Math.sin(b),center[2]+size[2]*Math.cos(a)*r),col);
    });joint=old;
  }
  function profile(rows,y){
    let k=0;while(k<rows.length-2&&rows[k+1][0]<y)k++;
    const f=(y-rows[k][0])/(rows[k+1][0]-rows[k][0]);
    return rows[k].slice(1).map((x,j)=>x*(1-f)+rows[k+1][j+1]*f);
  }
  // Lower jaw, cheek pads, the bridge/tip of the nose and the eye sockets
  // have depth even at ninety degrees. The portrait is registered only once.
  shell(exhibit?66:16,exhibit?100:24,(t,h)=>{
    const y=.798+t*.123,a=(h-.5)*2*PI,s=Math.sin(a),f=Math.cos(a);
    const [r,front,back]=profile(skull,y),x=r*s;
    let z=(front+back)/2+(front-back)*f/2;
    if(f>0){
      const bump=(xx,yy,wx,wy)=>Math.exp(-( ((x-xx)/wx)**2 )-( ((y-yy)/wy)**2 ));
      z+=f*(.013*bump(.001,.836,.0078,.006)+.008*bump(.001,.846,.0055,.016)
          +.0038*bump(.024,.842,.010,.009)+.0038*bump(-.024,.842,.010,.009)
          -.003*bump(.016,.852,.013,.005)-.003*bump(-.016,.852,.013,.005)
          +.0028*bump(.001,.825,.014,.005)+.003*bump(.000,.809,.014,.005));
    }
    vertex(v(x,y,z),white,[(.5+639*h)/1024,1-(.5+383*(1-t))/1024]);
  });
  tube([[0,.787,-.029],[0,.796,-.026],[0,.809,-.023],[0,.82,-.023]],
       [[.025,.029],[.029,.030],[.029,.031],[.025,.030]],skin);
  for(const sign of [-1,1]){
    // Ear bowl faces out and a little forward. The helix and antihelix turn
    // around the skull and retain their shape on the far side.
    const ctr=[sign*.046,.845,-.016];
    oval([ctr[0],ctr[1],ctr[2]],[.0050,.015,.0105],skin);
    const ear=(t,a)=>v(ctr[0]+sign*(.002+.0055*t+.0019*Math.sin(a)*t),
      ctr[1]+t*(.017*Math.sin(a)+.0032*Math.cos(a)),ctr[2]+t*(.011*Math.cos(a)-.003*Math.sin(a)));
    shell(exhibit?9:3,exhibit?32:10,(t,h)=>{
      const a=(h-.5)*2*PI,p=ear(t,a);
      p.x+=sign*(.0035*Math.exp(-( ((t-.79)/.15)**2 ))-.002*(1-t));
      vertex(p,white,[(38.5+31.5*(1-t*Math.cos(a)))/1024,1-(400.5+31.5*(1-t*Math.sin(a)))/1024]);
    },sign<0);
    const line=[[-.004,.009],[.002,.008],[.005,.003],[.003,-.002],[-.001,-.006]];
    tube(line.map(([z,y])=>[ctr[0]+sign*.0066,ctr[1]+y,ctr[2]+z]),[[.0011,.0013],[.0016,.0018],[.0015,.0016],[.0013,.0014],[.0005,.0006]],light,{ref:[1,0,0],sides:8});
    oval([ctr[0]+sign*.005,ctr[1]-.001,ctr[2]+.0065],[.0035,.0042,.003],skin);
  }
  // Hair has a low nape, open temples, and swept, unequal silhouette locks.
  surface=2;
  shell(exhibit?28:7,exhibit?60:16,(t,h)=>{
    const a=(h-.5)*2*PI,front=Math.cos(a);
    const hairline=.848+.032*front-.004*Math.sin(a*3)-.002*Math.cos(5*a);
    const y=hairline+(.934-hairline)*t;
    const [rx,zf,zb]=profile(skull,Math.min(.916,y));
    const roof=1-smooth(.913,.934,y),r=roof*rx;
    const center=(zf+zb)/2;const depth=(zf-zb)*roof/2;
    const fur=(.004+.006*smooth(0,.48,t))*roof;
    vertex(v((r+fur)*Math.sin(a),y,center+(depth+fur)*front),white,
      [(720.5+259*h)/1024,1-(8.5+359*t)/1024]);
  });
  const locks=[
    // from the crown to the large ascending and lateral fan
    [[-.010,.906,-.024],[-.019,.945,-.027],[-.026,.981,-.036],[-.049,1.001,-.041],.024,.031],
    [[-.024,.903,-.018],[-.046,.937,-.025],[-.074,.965,-.032],[-.106,.968,-.041],.026,.031],
    [[-.033,.897,-.014],[-.063,.908,-.023],[-.098,.921,-.035],[-.126,.914,-.041],.021,.025],
    [[-.038,.886,-.031],[-.075,.884,-.044],[-.111,.885,-.059],[-.132,.876,-.061],.018,.023],
    [[-.031,.867,-.040],[-.063,.857,-.062],[-.09,.851,-.065],[-.109,.842,-.069],.014,.022],
    [[.019,.901,-.030],[.045,.911,-.056],[.085,.914,-.073],[.117,.903,-.078],.020,.030],
    [[.034,.894,-.028],[.059,.889,-.052],[.094,.887,-.078],[.128,.873,-.079],.021,.025],
    [[.032,.882,-.042],[.061,.867,-.068],[.087,.859,-.090],[.106,.843,-.094],.016,.020],
    [[.020,.871,-.056],[.038,.848,-.075],[.065,.835,-.093],[.079,.827,-.101],.012,.016],
    [[-.002,.886,-.056],[-.013,.875,-.082],[-.022,.857,-.104],[-.032,.844,-.116],.014,.022],
    // Frontal bangs are separate from the brow. Their tips overlap at the roots only.
    [[.020,.917,.005],[.006,.909,.030],[-.005,.885,.045],[-.007,.856,.044],.013,.017],
    [[.033,.913,.002],[.037,.898,.023],[.032,.877,.036],[.020,.863,.042],.012,.015],
    [[-.007,.918,.005],[-.025,.905,.028],[-.034,.885,.031],[-.031,.865,.036],.013,.018],
    [[-.033,.905,-.001],[-.047,.891,.011],[-.049,.871,.014],[-.041,.848,.012],.010,.015],
    [[.034,.899,-.001],[.049,.888,.007],[.051,.871,.006],[.045,.855,.009],.009,.014],
    [[-.011,.911,-.056],[-.028,.923,-.083],[-.044,.930,-.110],[-.054,.925,-.143],.018,.021],
    [[.008,.898,-.061],[.023,.900,-.092],[.033,.892,-.119],[.035,.880,-.148],.017,.022],
    [[-.008,.877,-.061],[-.019,.866,-.083],[-.020,.851,-.106],[-.017,.830,-.123],.014,.017],
    [[.005,.913,-.046],[.012,.940,-.058],[.022,.960,-.067],[.037,.971,-.068],.014,.026]];
  for(const [a,b,c,d,width,depth] of locks){
    tube([a,b,c,d],[[width*.64,depth*.71],[width,depth],[width*.61,depth*.6],[.00038,.00055]],white,
      {ref:[0,0,1],sides:exhibit?22:7,count:exhibit?19:5,lock:true});
  }
    // The gi and sleeve are separate pieces of clothing, as on the reference.
  // No triangle connects the moving biceps to a stationary rib.
  surface=3;joint=2;
  const tunic=[
    [.597,.074,.070,-.056],[.610,.078,.070,-.059],[.627,.081,.065,-.066],
    [.651,.087,.067,-.074],[.683,.094,.070,-.080],[.709,.098,.066,-.086],
    [.732,.103,.057,-.086],[.750,.102,.045,-.083],[.763,.092,.031,-.082],
    [.776,.068,.019,-.077],[.789,.041,.012,-.068],[.799,.026,.011,-.058]];
  shell(exhibit?53:12,exhibit?76:20,(t,h)=>{
    const y=.597+t*.202,a=(h-.5)*2*PI;
    const [rx,f,b]=profile(tunic,y),c=Math.cos(a),x=rx*Math.sin(a);
    // Leave real depth in the overlapping gi lapel with a soft diagonal fold.
    const left=Math.exp(-Math.pow((x+(y-.690)*.67)/.007,2));
    const z=(f+b)/2+(f-b)*c/2+.0033*left*Math.max(0,c)*smooth(.619,.66,y);
    vertex(v(x,y,z),white,[(9.5+699*h)/1024,1-(524.5+383*(1-t))/1024],[1,2,1-smooth(.603,.666,y)]);
  });
  for(const side of [-1,1]){
    // A rolled, double-stitched neckline follows the painted wrap.
    const line=[];
    for(let i=0;i<11;i++){
      const t=i/10,y=.686+.078*t,x=side*(.003+.048*t);
      const [rx,f,b]=profile(tunic,y);
      if(Math.abs(x)>rx*.97)break;
      line.push([x,y,(f+b)/2+.5*(f-b)*Math.sqrt(1-(x/rx)**2)+.0019]);
    }
    tube(line,line.map(()=>[.0026,.0020]),"#ac4924",{sides:6,count:exhibit?22:10});
    tube(line.map(([x,y,z])=>[x+.0022*side,y,z+.0006]),line.map(()=>[.0015,.0012]),"#fc9951",{sides:6,count:exhibit?22:10});
    const upper=side<0?4:7;
    const rows=[
      [.698,.123,-.010,.026,.032],[.702,.122,-.011,.029,.034],
      [.713,.120,-.014,.030,.036],[.719,.119,-.015,.032,.038],
      [.735,.115,-.019,.033,.041],[.748,.110,-.023,.032,.043],
      [.760,.100,-.026,.027,.037],[.770,.090,-.028,.016,.024],[.774,.083,-.028,.002,.004]];
    function sleeve(lo,hi,outer){
      shell(exhibit?15:5,exhibit?40:14,(t,h)=>{
        const y=lo+(hi-lo)*t,a=(h-.5)*2*PI,l=Math.sin(a),c=Math.cos(a);
        const [cx,cz,rx,rz]=profile(rows,y);
        const cut=.009*l*side*(1-smooth(.719,.770,y));
        const fold=1+.024*Math.sin(5*a+18*(y-.7))+.012*Math.cos(3*a);
        const lip=outer?.0014*(1-smooth(0,.14,t)):0;
        const uv=[((outer?154.5:456.5)+267*h)/1024,1-(408.5+87*(1-t))/1024];
        vertex(v(side*cx+(rx*fold+lip)*l,y+cut,cz+(rz*fold+lip)*c),white,uv,
          [upper,2,1-.32*smooth(.754,.774,y)]);
      });
    }
    sleeve(.698,.718,false);sleeve(.718,.774,true);
  }
  surface=0;
  for(const side of [-1,1]){
    const upper=side<0?4:7,fore=upper+1,hand=upper+2;
    const mirror=pts=>pts.map(([x,y,z])=>[side*x,y,z]);
    // Front and rear radii define biceps, olecranon, brachioradialis and radial styloid separately.
    const rows=[
     [.727,.119,-.016,.024,.031],[.712,.120,-.015,.025,.033],[.696,.124,-.011,.028,.036],
     [.676,.128,-.007,.030,.038],[.660,.130,-.004,.026,.031],[.650,.131,-.004,.021,.024],
     [.641,.137,-.001,.025,.028],[.627,.144,.002,.029,.035],[.609,.152,.006,.030,.034],
     [.588,.160,.010,.025,.029],[.569,.169,.012,.019,.023],[.550,.175,.013,.015,.018],[.541,.176,.013,.014,.016]
    ].reverse();
    shell(exhibit?50:12,exhibit?38:11,(t,h)=>{
      const y=rows[0][0]+t*(rows.at(-1)[0]-rows[0][0]), [cx,cz,rx,rz]=profile(rows,y);
      const a=(h-.5)*2*PI,bicep=Math.exp(-( ((y-.682)/.019)**2 )),tricep=Math.exp(-( ((y-.681)/.032)**2 ));
      const forearm=Math.exp(-( ((y-.620)/.026)**2 )),f=Math.cos(a),l=Math.sin(a)*side;
      const line=bicep*Math.exp(-( ((l-.53)/.22)**2 ))*Math.max(0,f);
      const p=v(side*cx+rx*Math.sin(a)*(1+.055*forearm),y,cz+rz*f+
        .005*bicep*Math.max(0,f)**2+.003*forearm*Math.max(0,f*l)-.004*tricep*Math.max(0,-f)**2-.0016*line);
      vertex(p,white,[(736.5+270*(side<0?1-h:h))/1024,1-(524.5+374*(1-t))/1024],[upper,fore,smooth(.637,.666,y)]);
    });
    joint=fore;
    const cuff=mirror([[.165,.577,.011],[.166,.575,.011],[.170,.566,.012],[.174,.552,.013],[.175,.549,.013]]);
    tube(cuff,[[.024,.021],[.027,.024],[.025,.021],[.022,.019],[.020,.018]],(t,a)=>{
      const crease=.5+.5*Math.cos(t*PI*7+.8*Math.sin(a*2));
      return new T.Color(band).lerp(new T.Color("#43557a"),.44*crease).toArray();
    },{sides:exhibit?28:10,count:exhibit?17:4});
    joint=hand;
    // Thumb side is forward in the bind pose. Four knuckles step down toward
    // the little finger; each proximal phalanx turns at its own joint.
    const pos=(out,down,front)=>[side*(.175+out),.548-down,.013+front];
    tube([pos(0,0,0),pos(.002,.010,0),pos(.004,.024,0),pos(.003,.030,0)],
      [[.014,.013],[.018,.016],[.020,.016],[.017,.013]],skin,{ref:[0,0,1],sides:exhibit?24:9});
    for(let finger=0;finger<4;finger++){
      const z=.015-finger*.0094,short=finger*.0014,r=.0057-finger*.00038;
      tube([pos(.008,.017,z),pos(.013,.028-short,z),pos(.009,.036-short,z),pos(-.001,.036-short,z),pos(-.006,.030-short,z)],
        [[r*.88,r],[r*1.13,r],[r,r*.95],[r*.82,r*.87],[r*.49,r*.60]],light,{ref:[0,0,1],sides:exhibit?12:6});
    }
    tube([pos(-.002,.012,.014),pos(-.007,.017,.021),pos(-.012,.024,.017),pos(-.012,.028,.007),pos(-.009,.029,.001)],
      [[.008,.007],[.008,.007],[.0072,.0068],[.006,.0059],[.0032,.0042]],skin,{ref:[1,0,0],sides:exhibit?14:6});
    if(exhibit)oval(pos(-.014,.027,.005),[.0015,.0034,.0043],"#eec2a0",hand);
  }
  // Keep the jaw rooted at the collar. Widen the cheekbones and temporal
  // plane with the hair roots so side locks continue to meet the ear.
  for(let i=0;i<F.length;i++){
    if(I[i*4]!==3)continue;
    const j=3*i,u=smooth(.794,.823,P[j+1]/study.height);
    P[j]*=1+.142*u;P[j+2]*=1+.096*u;
    P[j+1]+=(P[j+1]-.798*study.height)*.070*u;
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute("position",new T.Float32BufferAttribute(P,3));
  geometry.setAttribute("uv",new T.Float32BufferAttribute(U,2));
  geometry.setAttribute("fighterSurface",new T.Float32BufferAttribute(F,1));
  geometry.setAttribute("color",new T.Float32BufferAttribute(C,3));
  geometry.setAttribute("skinIndex",new T.Uint8BufferAttribute(I,4));
  geometry.setAttribute("skinWeight",new T.Float32BufferAttribute(W,4));
  geometry.setIndex(faces);geometry.computeVertexNormals();
  const normals=geometry.attributes.normal;
  for(const [a,b] of seams){
    const n=v().fromBufferAttribute(normals,a).add(v().fromBufferAttribute(normals,b)).normalize();
    normals.setXYZ(a,n.x,n.y,n.z);normals.setXYZ(b,n.x,n.y,n.z);
  }
  geometry.computeBoundingSphere();geometry.userData.sharedStudy=true;
  // Retain the costume, sleeves and legs. Apply this cut only after the new
  // geometry and its fixed atlas have both loaded successfully.
  const body=study.geometry,idx=body.index.array,rest=body.attributes.studyRest,si=body.attributes.skinIndex;
  const keep=[];
  for(let j=0;j<idx.length;j+=3){
    let y=0,arm=0;
    for(let k=j;k<j+3;k++){y+=rest.getY(idx[k])/3;const b=si.getX(idx[k]);if(b>=4&&b<=9)arm++;}
    if(y>.604||arm>=2)continue;
    keep.push(idx[j],idx[j+1],idx[j+2]);
  }
  body.setIndex(keep);
  return {geometry,map};
}
export function mountFighter(T,sculpt,rig){
  const m=new T.MeshStandardMaterial({map:sculpt.map,vertexColors:true,roughness:.83,metalness:0,side:T.DoubleSide});
  m.userData.studyFigure=true;
  m.userData.impactUniform={value:0};
  m.userData.fieldContact={value:new T.Vector3(0,1,0)};
  m.onBeforeCompile=shader=>{
    shader.vertexShader="attribute float fighterSurface;varying float fighterFinish;varying vec3 fighterNormal;\n"+shader.vertexShader.replace("#include <project_vertex>",
      "#include <project_vertex>\nfighterFinish=fighterSurface;fighterNormal=inverseTransformDirection(normalize(transformedNormal),viewMatrix);");
    shader.fragmentShader="varying float fighterFinish;varying vec3 fighterNormal;\n"+shader.fragmentShader.replace("#include <tonemapping_fragment>",`
      vec3 n=normalize(fighterNormal);float lift=smoothstep(-.53,.80,dot(n,normalize(vec3(-.46,.73,.45))));
      vec3 wrap=mix(vec3(.68,.68,.77),vec3(1.06,1.025,1.),lift);
      vec3 brushed=diffuseColor.rgb*wrap;
      float hair=1.-step(.45,abs(fighterFinish-2.));
      brushed+=hair*vec3(.014,.020,.037)*pow(max(0.,dot(n,normalize(vec3(.24,.70,-.65)))),4.);
      gl_FragColor.rgb=mix(gl_FragColor.rgb,brushed,.76);
      vec3 dyeBeforeCast=gl_FragColor.rgb;
      #include <tonemapping_fragment>`);
    bindImpact(shader,m);
    // The core can burn white while black hair and facial ink stay readable.
    // Retain the moving rim on a turning surface, including on the far hand.
    shader.fragmentShader=shader.fragmentShader.replace("#include <tonemapping_fragment>",`
      float rim=pow(1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.),2.);
      float clothResponse=step(2.5,fighterFinish);
      float response=mix(mix(.30,.52,clothResponse),.09,hair)+(.13+.09*hair)*rim;
      gl_FragColor.rgb=mix(dyeBeforeCast,gl_FragColor.rgb,response);
      #include <tonemapping_fragment>`);

  };
  const mesh=new T.SkinnedMesh(sculpt.geometry,m);mesh.name="悟空 · 固定五官与拳架";
  mesh.frustumCulled=false;mesh.castShadow=mesh.receiveShadow=true;
  mesh.bind(rig,new T.Matrix4());return mesh;
}
