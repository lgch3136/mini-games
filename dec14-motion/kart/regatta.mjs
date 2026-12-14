// The skyline wraps the driver's heading; the boats, rock, marker and foliage
// are real geometry in the two coastal inlets. No update loop or track edits.
import * as T from "three";
import { coastTerrainY, LIGHTHOUSE } from "../../qa-kart-coast-20261123-r3/coast-scene.mjs";

function roll(seed) {
  return () => ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296);
}
function paint(view, w, h, draw, repeatY=false) {
  const c=document.createElement("canvas"); c.width=w; c.height=h;
  draw(c.getContext("2d"),w,h);
  const t=new T.CanvasTexture(c);
  t.colorSpace=T.SRGBColorSpace; t.wrapS=T.RepeatWrapping;
  if(repeatY)t.wrapT=T.RepeatWrapping;
  // Avoid a derivative wrap scar at ±π, and save the extra anisotropic taps
  // on the balanced preset. Use mip chains only for the two tilted planes.
  if(!repeatY){t.generateMipmaps=false;t.minFilter=T.LinearFilter;}
  view.textures.push(t);
  return t;
}
function sky(c,w,h){
  const r=roll(192),gr=c.createLinearGradient(0,0,0,h);
  gr.addColorStop(0,'#176abe'); gr.addColorStop(.43,'#41b5eb');
  gr.addColorStop(.78,'#94ddf1'); gr.addColorStop(.86,'#ffeabd'); gr.addColorStop(1,'#7eccda');
  c.fillStyle=gr;c.fillRect(0,0,w,h);
  const sun=c.createRadialGradient(2210,311,17,2210,311,195);
  sun.addColorStop(0,'#fffbee');sun.addColorStop(.02,'#ffeeb3bd');sun.addColorStop(1,'#ffebb000');
  c.fillStyle=sun;c.fillRect(2000,100,425,425);
  function cloud(x,y,sz){
    c.save();c.translate(x,y);c.scale(sz,sz);
    // Hand cut faces on the sunlit tops, flat blue-violet lower shelf.
    c.fillStyle='#c1e4f0';
    c.beginPath(); c.moveTo(-129,2);
    c.bezierCurveTo(-101,-4,-95,-30,-73,-24);
    c.bezierCurveTo(-67,-51,-51,-56,-28,-48);
    c.bezierCurveTo(-29,-95,40,-115,51,-58);
    c.bezierCurveTo(84,-62,95,-39,93,-21);
    c.bezierCurveTo(120,-30,136,-6,157,-2);
    c.quadraticCurveTo(98,8,60,3);c.quadraticCurveTo(12,13,-129,2);c.fill();
    c.fillStyle='#fffbed';
    c.beginPath();c.moveTo(-100,-11);c.quadraticCurveTo(-91,-28,-72,-23);
    c.bezierCurveTo(-70,-46,-50,-60,-28,-49);
    c.bezierCurveTo(-25,-105,45,-108,51,-58);
    c.bezierCurveTo(82,-64,94,-37,93,-21);
    c.quadraticCurveTo(120,-29,135,-9);
    c.quadraticCurveTo(100,-13,90,-9);
    c.quadraticCurveTo(78,-27,57,-21);
    c.quadraticCurveTo(45,-53,16,-31);
    c.quadraticCurveTo(-18,-41,-31,-19);c.lineTo(-35,-28);c.quadraticCurveTo(-62,-36,-74,-12);c.fill();
    c.fillStyle='#f9ffff'; c.beginPath();c.ellipse(-71,3,89,1.7,0,0,Math.PI*2);c.fill(); c.restore();
  }
  for(let i=0;i<19;i++){
    const x=i*w/19+r()*67,y=393-r()*19,s=.48+r()*.76;
    for(const dx of [-w,0,w]) cloud(x+dx,y,s);
  }
  for(const [x,y,s] of [[321,290,1.13],[715,330,1.37],[1295,300,.97],[1716,335,1.63],[2505,308,1.24],[2885,185,1.06],[53,210,.54]]) cloud(x,y,s);
  // Near and far islands are continuous across the panorama seam.
  for(let layer=0;layer<2;layer++){
    c.fillStyle=layer?'#4796a7':'#66b7c9'; c.beginPath();c.moveTo(0,h);
    for(let i=0;i<=180;i++){
      const f=i/180*2*Math.PI;
      c.lineTo(w*i/180,425+layer*12-14*Math.cos(f*7+layer*2)-9*Math.cos(f*15+layer)-6*Math.sin(f*29)-4*Math.sin(f*52));
    }
    c.lineTo(w,h);c.fill();
  }
  c.lineWidth=1.8;c.strokeStyle='#326c89';c.lineCap='round';
  for(const [x,y,s] of [[1050,330,9],[1072,320,6],[1062,307,5],[1724,211,12],[1750,225,7],[1994,306,7],[1972,296,10],[1956,315,5],[2550,356,9]]){
    c.beginPath();c.moveTo(x-s,y-2);c.quadraticCurveTo(x-s*.42,y-2,x,y+2);c.quadraticCurveTo(x+s*.45,y-s*.56,x+s,y-s*.46);c.stroke();
  }
}
function asphalt(c,w,h){
  const r=roll(37),gr=c.createLinearGradient(0,0,w,0);
  for(const [u,col] of [[0,'#bec3ce'],[.08,'#ece9ee'],[.15,'#f8f8fb'],[.24,'#e6e7ec'],[.33,'#f8f9fc'],[.42,'#e5e7e9'],[.5,'#f7f7fd'],[.58,'#e5e7e9'],[.67,'#f8f9fc'],[.76,'#e6e7ec'],[.85,'#f8f8fb'],[.92,'#ece9ee'],[1,'#bec3ce']])gr.addColorStop(u,col);
  c.fillStyle=gr;c.fillRect(0,0,w,h);
  for(let i=0;i<49000;i++){
    c.fillStyle=r()<.5?'#33446320':'#ffffff59';c.fillRect(r()*w,r()*h,.4+r()*1.9,.6+r()*2.6);
  }
  c.fillStyle='#3d415523';for(let i=0;i<60;i++)c.fillRect(r()*w,r()*h,.45,r()*85);
  for(const x of [.032,.968]){c.fillStyle='#9d9fa9';c.fillRect(x*w-1,0,1.6,h);}
}
function water(c,w,h){
  const r=roll(7354);c.fillStyle='#188fbb';c.fillRect(0,0,w,h);
  for(let i=0;i<162;i++){
    const x=r()*w,y=r()*h,l=12+r()*92;
    c.fillStyle=i%4?'#12b2c98c':'#0f6ead87';
    for(const dx of [-w,0,w]){
      c.beginPath(); c.moveTo(x+dx-l,y);c.lineTo(x+dx,y-5);c.lineTo(x+dx+l,y);c.lineTo(x+dx+14,y+4);c.fill();
      if(i%4===0){c.save();c.fillStyle=i%8?'#7ce4e9':'#dcfffa';c.fillRect(x+dx,y,l*.52,1.96);c.restore();}
    }
  }
}
export function warmSky(view){
  if(view.regatta)return;
  const skyline=paint(view,3072,512,sky), surface=paint(view,512,512,asphalt,true),sea=paint(view,512,512,water,true);
  const contact=paint(view,96,96,(c)=>{
    const g=c.createRadialGradient(48,48,8,48,48,47);
    g.addColorStop(0,'#0e1a2ac2');g.addColorStop(.56,'#1a273b92');g.addColorStop(1,'#12243700');
    c.fillStyle=g;c.fillRect(0,0,96,96);
  });
  view.regatta={surface,sea,contact};
  const mat=view.sky.material;
  mat.uniforms={skyline:{value:skyline}};
  mat.fragmentShader=`varying vec3 ray;uniform sampler2D skyline;
    void main(){
      vec3 d=normalize(ray);
      vec2 at=vec2(.5+atan(d.x,d.z)/6.2831853,.14+d.y);
      gl_FragColor=texture2D(skyline,at);
      #include <colorspace_fragment>
    }`;
  mat.needsUpdate=true;
  view.scene.fog.color.set(0xacdfeb);
  view.scene.fog.near=130;view.scene.fog.far=383;
  view.materials.get("mochi-paint").color.set(0x02b8b6);
}
// Coloured geometry is merged only during build. Small fixtures do not
// individually incur draw calls and stay out of the costly shadow pass.
function ink(view,parent,name){
  const p=[],col=[],tint=new T.Color(),v=new T.Vector3(),rot=new T.Euler();
  function put(g,x,y,z,color,rx=0,ry=0,rz=0){
    const a=g.attributes.position; tint.set(color);rot.set(rx,ry,rz);
    for(let i=0;i<(g.index?.count??a.count);i++){
      v.fromBufferAttribute(a,g.index?g.index.getX(i):i).applyEuler(rot);
      p.push(v.x+x,v.y+y,v.z+z);col.push(tint.r,tint.g,tint.b);
    }
    g.dispose();
  }
  function tri(a,b,c,co){tint.set(co);p.push(...a,...b,...c);for(let i=0;i<3;i++)col.push(tint.r,tint.g,tint.b);}
  function box(x,y,z,w,h,d,co,ry=0,rz=0){put(new T.BoxGeometry(w,h,d),x,y,z,co,0,ry,rz);}
  function blob(x,y,z,w,h,d,co){const g=new T.IcosahedronGeometry(1,0);g.scale(w,h,d);put(g,x,y,z,co);}
  function pole(x,y,z,r,h,co,top=r){put(new T.CylinderGeometry(top,r,h,9),x,y,z,co);}
  function finish(){
    const g=new T.BufferGeometry();
    g.setAttribute("position",new T.Float32BufferAttribute(p,3));g.setAttribute("color",new T.Float32BufferAttribute(col,3));g.computeVertexNormals();
    const m=view.mat("regatta-trim",0xffffff,.86);m.vertexColors=true;m.side=T.DoubleSide;
    const mesh=view.add(g,m,0,0,0,parent);mesh.name=name;mesh.castShadow=false;
  }
  return {tri,box,blob,pole,put,finish};
}
function fleet(art,x,z,dir,h,accent){
  const at=(u,v,w=0)=>[x+Math.cos(dir)*u+Math.sin(dir)*w,v-3.15,z-Math.sin(dir)*u+Math.cos(dir)*w];
  art.box(...at(0,.47),h*.68,1.42,h*.17,0x17476c,dir);
  art.box(...at(0,1.14),h*.7,.32,h*.18,0xfff4dd,dir);
  art.pole(...at(0,h*.51),.104,h,0x203959);
  art.tri(at(.22,1.9),at(.22,h),at(h*.34,1.9),0xfff9e2);
  art.tri(at(-.18,2),at(-.18,h*.82),at(-h*.28,2),accent);
  art.tri(at(.1,h-.62),at(.1,h+.54),at(h*.21,h+.18),accent);
  for(const side of [-1,1])art.box(...at(-1,.07,side*h*.13),h*.77,.07,.36,0x86f7ed,dir+side*.09);
}
function plants(art,track,list){
  const r=roll(642);
  for(const [s,off,h] of list){
    const {x,z}=track.at(s,off);const y=coastTerrainY(track.nearest(x,z),x,z);
    art.blob(x,y-.1,z,3,.42,2.7,0x629472);
    art.pole(x,y+h*.32,z,.36,h*.8,0x925f46,.18);
    // Monterey cypress: leeward branches fan over the trunk.
    for(let j=0;j<3;j++){
      const dx=(j-1)*h*.18,dz=r()*1.6-.8;
      art.box(x+dx*.51,y+h*.58,z+dz*.51,.25,h*.42,.27,0x855539,0,-dx/h*2.61);
      art.blob(x+dx,y+h*(j===1?.92:.75),z+dz,h*.34,h*.22,h*.30,j===1?0x208871:0x17615d);
      art.blob(x+dx+.1,y+h*(j===1?1:.83),z+dz,h*.29,h*.17,h*.28,j===1?0x82c552:0x53b277);
    }
    if(h<6)continue;
    for(let j=0;j<3;j++)art.blob(x+(r()-.5)*4,y+.33,z+(r()-.5)*3,1.4,1.3,1.1,0x4f9873);
  }
}
function player(view){
  const root=view.playerCar,art=ink(view,root,'Regatta tail · player only');
  const navy=0x193758,coral=0xf64350,ivory=0xfff6d6;
  art.box(0,.699,1.10,1.45,.25,.13,navy);
  art.box(0,.78,1.19,.51,.267,.07,ivory);
  for(const side of [-1,1]){
    art.box(.22*side,1.081,1.121,.09,.212,.44,ivory);
    art.box(.934*side,1.081,1.12,.082,.28,.48,navy);
    art.box(.72*side,.59,1.34,.294,.112,.088,coral);
    art.box(.72*side,.61,1.397,.16,.032,.01,0xffd670);
    art.box(.42*side,.493,1.431,.245,.055,.025,navy);
    art.box(.092*side,.788,1.23,.043,.13,.022,navy,.0,-.12);
  }
  art.finish();
  const head=root.getObjectByName("rider-head");
  if(head){
    const a=ink(view,head,'Ear defenders');
    for(const s of [-1,1]){
      a.put(new T.SphereGeometry(1,12,7).scale(.097,.179,.144),s*.586,.124,.13,navy);
      a.put(new T.SphereGeometry(1,12,7).scale(.09,.118,.092),s*.624,.126,.139,0xffa434);
    }
    a.put(new T.TorusGeometry(.437,.057,6,24).scale(1.2,1,.85),0,-.17,.075,coral,Math.PI*.5);
    a.box(-.201,-.23,.449,.27,.09,.058,coral,0,.5);
    a.finish();
  }
}
export function coastline(view,track){
  const road=view.materials.get("asphalt");
  const clouds=view.materials.get("cloud-cream");
  if(clouds)clouds.visible=false;
  if(!road.map){road.map=view.regatta.surface;road.needsUpdate=true;}
  view.regatta.surface.repeat.set(5/track.width,.42);
  view.regatta.surface.offset.x=.5;
  if(track.id!==0)return;
  for(const [key,value] of Object.entries({asphalt:0x687b93,rumble:0xf05452,'coast-signal':0xf22f20,verge:0xf5cf85,guardrail:0xfff6d6,posts:0x2c7180,'coast-cut-terrain':0xc4efd3,'coast-depot-tile':0xc63a24,'coast-depot-shutters':0x0d405d})){
    view.materials.get(key)?.color.set(value);
  }
  for(const key of ["coast-body-contact","coast-tyre-contact"]){
    const mat=view.materials.get(key);
    if(mat){mat.map=view.regatta.contact;mat.opacity=key==="coast-body-contact"?.82:.96;}
  }
  const lamp=view.materials.get("lighthouse-lamp");
  if(lamp){lamp.emissive.set(0xffbd32);lamp.emissiveIntensity=1.28;}
  const sea=view.materials.get("coast-bay-rings");
  for(const o of view.group.children)if(o.material===sea){
    const a=o.geometry.attributes.position,uv=[];
    for(let i=0;i<a.count;i++)uv.push((a.getX(i)+a.getZ(i)*.38)/53,a.getZ(i)/44);
    o.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    if(!sea.map){sea.map=view.regatta.sea;sea.emissiveMap=view.regatta.sea;sea.emissive.set(0x85b9e7);sea.emissiveIntensity=.72;sea.needsUpdate=true;}
  }
  const a=ink(view,view.group,'Regatta · inner harbour');
  fleet(a,459,-96,.94,18,0xf05236);fleet(a,434,-53,-.52,13,0xfbb230);
  fleet(a,502,-15,.18,19,0x1c82bd);
  plants(a,track,[[905,22,10],[913,20,6],[931,30,13],[956,18,8],[962,29,11],[982,23,8],[1004,37,12],[1022,16,6],[1030,21,8],[1055,28,15],[1103,18,8],[1114,22,6]]);
  const {x,z}=LIGHTHOUSE,y=coastTerrainY(track.nearest(x,z),x,z)-.9;
  // Gallery rail, sea-facing windows and a swallowtail over the real tower.
  a.pole(x,y+26.1,z,.12,5.7,0x152e4c);
  for(const h of [5,10,14,19])for(const ang of [0,Math.PI*.5,Math.PI,Math.PI*1.5]){
    const r=3.22-(h-2.3)*.076;
    a.box(x+Math.sin(ang)*r,y+h,z+Math.cos(ang)*r,.88,1.34,.12,0x17364a,ang);
  }
  a.tri([x,y+28.8,z],[x,y+26.55,z],[x+6,y+27.6,z+1],0xf63328);
  const r=roll(513);
  for(let j=0;j<21;j++){
    const ang=.25+j*.116,dx=x+Math.cos(ang)*16,dz=z-Math.sin(ang)*16;
    const v=coastTerrainY(track.nearest(dx,dz),dx,dz);
    a.blob(dx,Math.max(-3,v)-1,dz,2+r()*2,2+r()*2,2+r()*2,j%2?0xba946d:0xe2c68d);
  }
  // Faceted rock shelf beneath the existing berm. All stones are sampled
  // against the actual cut, never anchored to a point over the driving lane.
  for(let s=898;s<1107;s+=3.5){
    const off=-20-r()*13, q=track.at(s,off);
    const y=coastTerrainY(track.nearest(q.x,q.z),q.x,q.z);
    if(y>1||y< -6)continue;
    a.blob(q.x,Math.max(-4.2,y)-.65,q.z,2.4+r()*2,1+r()*2,2+r()*3,r()<.6?0xbe976d:0xa4836d);
  }
  // Two-colour painted fins on the right of the harbour approach make
  // the curved rows of chevrons read as trackside objects in profile.
  for(const [s,top] of [[910,0xe94b32],[915,0xff9031],[920,0xf8c641],[992,0x0eafa2],[997,0x344882]]){
    const q=track.at(s,14.8),y=coastTerrainY(track.nearest(q.x,q.z),q.x,q.z);
    a.pole(q.x,y+2.5,q.z,.074,5.5,0x16465c);
    const row=(d,h)=>[q.x+Math.cos(q.yaw)*d,y+h,q.z-Math.sin(q.yaw)*d];
    a.tri(row(0,4.94),row(2.3,4.33),row(0,3.71),top);
    a.tri(row(0,1.7),row(.5,2.4),row(0,3.2),0xfff3cb);
  }
  a.finish();
  const b=ink(view,view.group,'Regatta · start cove');
  fleet(b,-41,-57,-.25,19,0xf05236);fleet(b,-59,-82,.6,13,0xffac28);
  plants(b,track,[[19,17,9],[35,19,7],[45,28,13],[78,18,8],[96,23,12],[106,-17,6],[130,-23,13],[136,-17,8]]);
  b.finish();player(view);
}
