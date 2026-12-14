// R5 / first light. This scenery is never entered into travel, targeting or
// obstruction lists. Its own random stream cannot alter drops, spawns or combat.
const TAU=2*Math.PI;
const random=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
function summit(T,scene){
  // The ridge follows the viewing direction, not the player's screen. A broad
  // beach of amber haze closes gaps between the far edge of terrain and sky.
  const dome=new T.Mesh(new T.SphereGeometry(178,40,18),
    new T.ShaderMaterial({
      side:T.BackSide,depthWrite:false,depthTest:true,toneMapped:false,
      vertexShader:[
        'varying vec3 air;',
        'void main(){ air=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }'
      ].join('\n'),
      fragmentShader:[
        'varying vec3 air;',
        'float h(float k){ return fract(sin(k*29.7)*217.23); }',
        'float n(float x){float i=floor(x); return mix(h(i),h(i+1.),smoothstep(0.,1.,fract(x)));}',
        'float hill(float a) {return n(a*8.)*.081+n(a*18.)*.063+n(a*53.)*.018+n(a*160.)*.005;}',
        'void main(){',
        ' vec3 d=normalize(air); float y=d.y; float a=atan(d.x,-d.z);',
        ' vec3 gold=vec3(1.,.688,.35);',
        ' vec3 sun=normalize(vec3(-.21,.222,-1.));',
        ' float sd=length(d-sun);',
        ' vec3 base=mix(vec3(1.,.545,.263),vec3(.125,.30,.52),smoothstep(.11,.38,y));',
        ' base=mix(base,vec3(.022,.093,.265),smoothstep(.29,.9,y));',
        ' float mist=.25+.037*n(a*4.)+.009*n(a*17.);',
        ' float silk=sin(y*118.+n(a*7.)*1.8+n(a*19.)*.56);',
        ' base=mix(base,vec3(1.,.765,.55),.28*smoothstep(.45,1.,silk)*(1.-smoothstep(.01,.073,abs(y-mist))));',
        ' base+=gold*.38*(1.-smoothstep(.03,.31,sd));',
        ' base+=vec3(.58,.59,.72)*(1.-smoothstep(.027,.031,sd));',
        ' float farTop=.088+hill(a+1.08);',
        ' base=mix(base,mix(vec3(.68,.425,.32),vec3(.4,.285,.345),smoothstep(.02,.20,y)),1.-smoothstep(farTop-.001,farTop+.001,y));',
        ' float nearTop=.006+hill(a+24.17);',
        ' base=mix(base,mix(vec3(.46,.33,.315),vec3(.13,.182,.255),smoothstep(.005,.155,y)),1.-smoothstep(nearTop-.001,nearTop+.001,y));',
        ' base+=gold*.28*(1.-smoothstep(.022,.13,sd));',
        ' gl_FragColor=vec4(base,1.);',
        '#include <colorspace_fragment>',
        '}'
      ].join('\n')
    }));
  dome.name='R5 / apricot sky and saddle ridge';dome.renderOrder=5;
  dome.frustumCulled=false;scene.add(dome);
  return dome;
}
function flowers(T,scene,height,path,compact){
  // A single double-sided draw call. Root, bend and tip are vertex colours.
  // Align the two trails with the actual path and leave the walking line clear.
  const r=random(9351), xyz=[], rgb=[], styles=new Map();
  function swatch(html){
    if(!styles.has(html))styles.set(html,new T.Color(html));
    return styles.get(html);
  }
  function tri(a,b,c,base,tip){
    xyz.push(...a,...b,...c);
    const A=swatch(base),B=swatch(tip);
    rgb.push(A.r,A.g,A.b,A.r,A.g,A.b,B.r,B.g,B.b);
  }
  const leaves=['#7c9360','#939e54','#b5a050','#c9b769','#6e975a'];
  function spray(x,z,s,bloom){
    const y=height(x,z)-.022;
    const stalk=s*(.11+r()*.15);
    for(let k=0;k<(compact?3:5);k++){
      const a=TAU*r(),w=(.019+r()*.022)*s,h=stalk*(.5+r()*.55);
      const dx=Math.sin(a),dz=Math.cos(a);
      const X=x+dx*h*.65,Z=z+dz*h*.65;
      tri([x-dz*w,y,z+dx*w],[x+dz*w,y,z-dx*w],[X,y+h,Z],'#21473b',leaves[Math.floor(5*r())]);
    }
    if(!bloom)return;
    const yy=y+stalk*1.52,k=.03*s,X=x+.05*Math.sin(z*9),Z=z+.032;
    tri([x-.012,y,z],[x+.012,y,z],[X,yy,Z],'#325534','#8ba653');
    if(bloom===1){
      for(let j=0;j<3;j++){
        const a=yy+j*k*1.35,K=k*(1.26-j*.22),h=K*2.6;
        const left=j%2?'#8668b3':'#7959a0';
        tri([X-K,a,Z],[X+K,a,Z],[X+.008,a+h,Z],left,'#eee3f3');
        tri([X,a,Z+K],[X,a,Z-K],[X+.008,a+h,Z],left,'#ddcbed');
      }
    }else{
      const q=bloom===2?'#fff8cc':'#ffb13c';
      for(let j=0;j<5;j++){
        const rad=j*TAU/5, dx=Math.cos(rad)*k,dz=Math.sin(rad)*k;
        tri([X+1.25*dx+dz*.6,yy+.009,Z+1.25*dz-dx*.6],[X+1.25*dx-dz*.6,yy+.025,Z+1.25*dz+dx*.6],[X,yy,Z],q,'#ff9a2e');
      }
    }
  }
  const safe=(x,z)=>((z<1||z>8||x>1.3||x<-8.3)&&Math.hypot(x-1,z-3)>2.6&&Math.hypot(x-3,z-1)>.85);
  for(let i=0;i<(compact?104:218);i++){
    const z=i<60?12-r()*16:12-r()*82;
    const s=(i%2?1:-1);
    const x=path(z)+s*(2.75+r()*6);
    const type=1+(i%3), count=compact?8:15;
    for(let j=0;j<count;j++){
      const u=x+(r()+r()-1)*1.3, v=z+(r()+r()-1)*1.18;
      if(!safe(u,v)||Math.abs(u-path(v))<2.48)continue;
      spray(u,v,.55+r(),j%3?0:type);
    }
  }
  for(const [x,z] of [[2.3,10.1],[3.6,9.3],[-3.65,10.1],[-5.7,9.3],[2.78,5.75],[5.54,1.8],[-4.1,.2]]){
    for(let i=0;i<(compact?24:52);i++){
      const u=x+(r()-.5)*1.6,v=z+(r()-.5)*1.09;
      if(Math.abs(u-path(v))>2.45&&Math.hypot(u-1.48,v-10)>.44)spray(u,v,.58+r(),i%3===0?1+(i%7===0?0:i%2?1:2):0);
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  const field=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
  field.name='R5 / fireweed meadow';scene.add(field);
}
function awning(T,shelter){
  // Gold-stitched pennons and a braided cord hung on the existing shelter's
  // front beam. Everything is shelter-local, so it inherits visibility/LOD.
  const b=document.createElement('canvas');b.width=256;b.height=320;
  const c=b.getContext('2d'),g=c.createLinearGradient(0,0,256,0);
  for(const [at,s]of [[0,'#41162d'],[.22,'#bc4835'],[.45,'#dc6733'],[.77,'#a33833'],[1,'#72202b']])g.addColorStop(at,s);
  c.fillStyle=g;c.fillRect(0,0,256,320);
  c.strokeStyle='#f4c369';c.lineWidth=6;c.beginPath();
  c.moveTo(16,2);c.lineTo(128,300);c.lineTo(240,2);c.stroke();
  c.beginPath();c.arc(128,98,40,0,TAU);c.stroke();
  c.lineWidth=4;
  for(let i=0;i<12;i++){
    const x=Math.sin(i*TAU/12),y=Math.cos(i*TAU/12);
    c.beginPath();c.moveTo(128+x*46,98+y*46);c.lineTo(128+x*57,98+y*57);c.stroke();
  }
  c.fillStyle='#fff1bb';c.fill(new Path2D("M128 60Q118 88 106 99Q95 115 128 130Q159 117 146 93L136 100Q140 84 128 60"));
  const texture=new T.CanvasTexture(b);texture.colorSpace=T.SRGBColorSpace;
  const xyz=[],uv=[],tone=[], poses=[];
  function v(x,y,z,u,w,k=1){xyz.push(x,y,z);uv.push(u,w);tone.push(k,k,k);}
  const drop=x=>2.625-.26*(1-(x/2.55)**2);
  for(let i=0;i<32;i++){
    const a=-2.57+i*.161,b=a+.161,y=drop(a),z=drop(b);
    v(a,y,2.21,.5,.90);v(b,z-.018,2.21,.5,.9);v(b,z,2.21,.51,.9);
    v(a,y,2.21,.5,.90);v(a,y-.018,2.21,.5,.9);v(b,z-.018,2.21,.51,.9);
  }
  for(let i=-4;i<=4;i++){
    const x=i*.53,y=drop(x),h=i%2?.46:.65;
    const base=xyz.length;
    v(x-.21,drop(x-.21),2.21,0,1);
    v(x+.21,drop(x+.21),2.21,1,1);
    v(x+.06,y-h,2.20,.5,0);
    poses.push({i,end:base+6});
  }
  const geo=new T.BufferGeometry(),a=new T.Float32BufferAttribute(xyz,3);
  geo.setAttribute('position',a);geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  const trim=new T.Mesh(geo,new T.MeshBasicMaterial({map:texture,side:T.DoubleSide}));
  trim.name='R5 / hearth pennons';shelter.add(trim);
  return t=>{
    for(const {i,end} of poses){
      a.array[end]=xyz[end]+Math.sin(t*1.89+i*.43)*.045;
      a.array[end+2]=xyz[end+2]+Math.sin(t*2.15+i*.95)*.093;
    }
    a.needsUpdate=true;
  };
}
function lanterns(T,scene,height,path){
  // Depth-tested warm haloes instead of shadow-casting lights on every lamp.
  const b=document.createElement('canvas');b.width=b.height=96;
  const c=b.getContext('2d'),g=c.createRadialGradient(48,48,0,48,48,48);
  g.addColorStop(0,'#fff3ce');g.addColorStop(.14,'#ffcf808e');g.addColorStop(.44,'#ff971f36');g.addColorStop(1,'#ef762200');
  c.fillStyle=g;c.fillRect(0,0,96,96);
  const t=new T.CanvasTexture(b);t.colorSpace=T.SRGBColorSpace;
  const mat=new T.SpriteMaterial({map:t,depthWrite:false,transparent:true,blending:T.AdditiveBlending,opacity:.84});
  const glow=(x,y,z,s)=>{
    const lamp=new T.Sprite(mat);lamp.name='R5 / lamp halo';lamp.scale.set(s,s,1);
    lamp.position.set(x,y,z);scene.add(lamp);return lamp;
  };
  for(const z of [10,-6,-17,-26,-43,-50,-58]){
    const x=path(z)+2.35;
    glow(x,height(x,z)+1.64,z+.49,1.35);
  }
  const fire=glow(1,height(1,3)+.55,3,2.72);
  return time=>{const pulse=2.7+Math.sin(time*5.3)*.13;fire.scale.set(pulse,pulse,1)};
}
function fireflies(T,scene,compact){
  const r=random(7239),xyz=[];
  for(let i=0;i<(compact?38:104);i++)xyz.push((r()-.5)*19,.65+r()*3.3,11-r()*23);
  const a=new T.Float32BufferAttribute(xyz,3);
  const g=new T.BufferGeometry();g.setAttribute('position',a);
  const p=new T.Points(g,new T.PointsMaterial({size:.026,color:'#ffd06b',transparent:true,opacity:.8,depthWrite:false,blending:T.AdditiveBlending}));
  p.name='R5 / drifting pollen';scene.add(p);
  return t=>{
    for(let i=0;i<xyz.length;i+=3){
      a.array[i]=xyz[i]+Math.sin(i+t*.68)*.43;
      a.array[i+1]=xyz[i+1]+Math.sin(i+t*.98)*.22;
    }
    a.needsUpdate=true;
  };
}
export function daybreak(T,scene,cam,height,path,shelter,quality){
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sky=summit(T,scene),cheap=quality==='low';
  flowers(T,scene,height,path,cheap);deerSign(T,scene);
  const cloth=awning(T,shelter), lamps=lanterns(T,scene,height,path), pollen=fireflies(T,scene,cheap);
  let t=0;
  return (dt,paused)=>{
    sky.position.copy(cam.position);
    if(!paused&&!reduced){t+=dt;cloth(t);lamps(t);pollen(t);}
  };
}

// A readable, world-space trail sign on the existing interactable mount post.
// It follows the post rather than occupying HUD space or introducing another POI.
function deerSign(T,scene){
  const post=scene.getObjectByName('camp_mount_post_r14');
  if(!post)return;
  const board=document.createElement('canvas');board.width=512;board.height=156;
  const c=board.getContext('2d'),r=random(4385);
  const bg=c.createLinearGradient(0,0,0,156);
  bg.addColorStop(0,'#66422b');bg.addColorStop(.22,'#61341c');bg.addColorStop(1,'#36221d');
  c.fillStyle=bg;c.fillRect(0,0,512,156);
  for(let i=0;i<75;i++){
    const x=r()*512,y=r()*156;
    c.strokeStyle=i%2?'#eac0861e':'#170f1155';c.lineWidth=r()*3+.4;
    c.beginPath();c.moveTo(x-100,y);c.quadraticCurveTo(x,y+9*r(),x+120,y-3);c.stroke();
  }
  c.strokeStyle='#f4c876';c.lineWidth=5;c.strokeRect(6,6,500,144);
  for(const x of [25,487]){
    c.beginPath();c.arc(x,78,6,0,TAU);c.fillStyle='#f4c876';c.fill();
  }
  c.lineWidth=7;c.lineJoin='round';c.lineCap='round';
  for(const dir of [-1,1]){
    c.save();c.translate(122,80);c.scale(dir,1);
    c.stroke(new Path2D("M10 0Q36 -18 42 -56M24 -15L61 -28L72 -46 M37 -37L26 -54"));
    c.restore();
  }
  c.fillStyle='#ffe094';
  c.fill(new Path2D("M122 62L144 71L170 60L161 82L144 84L130 128H114L99 84L83 81L75 60L100 71Z"));
  c.fillStyle='#28191a';c.fillRect(104,86,8,5);c.fillRect(132,86,8,5);c.fillRect(116,113,12,6);
  c.fillStyle='#ffdd90';c.textAlign='center';c.textBaseline='middle';
  c.font="bold 98px 'Noto Serif CJK SC','Songti SC','Microsoft YaHei',serif";c.fillText('驿 站',322,84,247);
  const tex=new T.CanvasTexture(board);tex.colorSpace=T.SRGBColorSpace;
  const art=new T.Mesh(new T.BoxGeometry(1.095,.348,.064),new T.MeshBasicMaterial({map:tex}));
  art.name='R5 / antler post';art.position.set(0,1.43,.119);post.add(art);
}
