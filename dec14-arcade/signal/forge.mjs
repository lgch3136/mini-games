// A visual layer only: no extra world boxes, player state, interaction or input.
import * as T from 'three';
import {StrikeView as CityView} from '../../qa-signal-foundry-shutter-20261125-r2/english-signal-strike/view.mjs?v=qa-signal-foundry-shutter-20261125-r2';

const horizon = new URL('./horizon.webp',import.meta.url).href;
const thermal = ['#ff9c39','#60e5ff'];
function surface(w,h){
  const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
  return canvas.getContext('2d');
}
function screen(c,x,y,w,h,col,strength=1){
  c.save();c.translate(x,y);c.scale(w,h);c.globalAlpha=strength;
  const g=c.createRadialGradient(0,0,0,0,0,1);
  g.addColorStop(0,col+'e6');g.addColorStop(.47,col+'5a');g.addColorStop(1,col+'00');
  c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
}
function tex(kit,c) {
  const texture=new T.CanvasTexture(c.canvas);
  texture.colorSpace=T.SRGBColorSpace;
  texture.anisotropy=Math.min(4,kit.renderer.capabilities.getMaxAnisotropy());kit.textures.push(texture);
  return texture;
}
function flat(kit,key,make) {
  key='mill/'+key;
  if(!kit.materials.has(key))kit.materials.set(key,new T.MeshBasicMaterial({...make(),toneMapped:false}));
  return kit.materials.get(key);
}
function deck(kit) {
  // One repeating, riveted steel pattern; generated once, not on every restart.
  const c=surface(512,512), im=c.createImageData(512,512);
  let seed=151;
  const rng=()=>(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
  for(let p=0;p<512*512;p++) {
    const x=p%512,y=p>>9, a=Math.sin((x+y*.08)*.33)*2 + Math.cos(y*.04)*3;
    const v=117+Math.round((rng()-.5)*44 + a);
    im.data.set([v-12,v-1,v+9,255],p*4);
  }
  c.putImageData(im,0,0);
  for(let j=0;j<1024;j++){
    c.fillStyle=j%4?'#13263713':'#afb5b332';
    c.fillRect(rng()*512,rng()*512,rng()*3,rng()*17);
  }
  for(let i=0;i<2;i++)for(let j=0;j<2;j++){
    const x=i*256, y=j*256;
    c.strokeStyle='#263748';c.lineWidth=3;c.strokeRect(x+1,y+1,253,253);
    c.strokeStyle='#9aa4aa';c.lineWidth=1.6;c.strokeRect(x+3,y+3,249,249);
    for(let dx of [12,244])for(let dy of [12,244]){
      c.fillStyle='#334455';c.beginPath();c.arc(x+dx,y+dy,4,0,Math.PI*2);c.fill();
      c.fillStyle='#b4c2c5';c.fillRect(x+dx-2,y+dy-3,3,2);
    }
  }
  c.fillStyle='#314050';c.fillRect(12,8,24,496);
  for(let y=13;y<500;y+=9){c.fillStyle='#6d757d';c.fillRect(13,y,22,4);}
  const t=tex(kit,c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(8,35);return t;
}
function floorLight(kit) {
  // A single batched decal per zone, parallel to the live lines without painting over them.
  return flat(kit,'spill',()=>{
    const c=surface(768,1024);c.scale(24,1024/52);c.translate(16,46);
    screen(c,0,-19,8.4,9.5,'#030817',.92);
    screen(c,0,-13.2,5.4,4,'#ff650c',.9);
    screen(c,0,-13.4,3.05,2.15,'#ffb335',.84);
    for(const d of [-1,1]){
      const hue=thermal[Number(d===1)];
      screen(c,15*d,-20,6.8,26,'#020914',.86);
      screen(c,d*7.65,-12.85,3.4,4.5,hue,.45);
      screen(c,d*8,-30.5,2.6,2.65,hue,.38);
      const pts=[[1.65,0],[4.55,-3.8],[4.55,-9],[6.22,-13.25],[6.22,-25],[8,-29.9]];
      c.beginPath();pts.forEach(([x,z],i)=>i?c.lineTo(d*x,z):c.moveTo(d*x,z));
      c.lineJoin='round';c.strokeStyle='#020918ac';c.lineWidth=.83;c.stroke();
      c.strokeStyle=hue+'42';c.lineWidth=1.15;c.stroke();
      for(const [x,z] of [[4.55,-6],[6.22,-16],[6.22,-21]]) {
        c.save();c.translate(d*(x-.98),z);
        c.strokeStyle=hue+'b8';c.lineWidth=.12;c.beginPath();
        for(let k=0;k<(d===1?2:1);k++){
          c.moveTo(-.26,k*.36);c.lineTo(0,k*.36-.32);c.lineTo(.26,k*.36);
        }c.stroke();c.restore();
      }
      for(let k=0;k<9;k++) {
        c.fillStyle='#090e18ce';c.fillRect(d*11.14-.18,-8-k*2.9,.36,2.9);
        c.fillStyle=hue+'ac';c.fillRect(d*11.14-.07,-7.95-k*2.9,.14,1.65);
      }
    }
    for(let k=-4;k<=4;k++) {
      c.save();c.translate(k*.94,-12.2);c.transform(1,0,-.52,1,0,0);
      c.fillStyle='#ffc76c8d';c.fillRect(-.15,-.33,.38,.68);c.restore();
    }
    return {map:tex(kit,c),transparent:true,depthWrite:false};
  });
}
function sign(kit,side){
  return flat(kit,'route'+side,()=>{
    const c=surface(512,144),key=side===-1?'W':'E',tint=thermal[Number(side===1)];
    c.fillStyle='#080f1e';c.fillRect(0,0,512,144);
    c.strokeStyle='#5c6978';c.lineWidth=4;c.strokeRect(3,3,506,138);
    c.strokeStyle=tint;c.lineWidth=3;c.strokeRect(11,11,490,122);
    c.fillStyle=tint;c.fillRect(16,16,98,112);
    c.fillStyle='#0b1722';c.textAlign='center';c.font='900 84px sans-serif';c.textBaseline='middle';
    c.fillText(key,65,76);
    c.fillStyle=tint;c.font='bold 66px system-ui, sans-serif';c.fillText(side===-1?'西廊':'东廊',216,68);
    c.fillRect(150,110,132,side===-1?7:3);if(side===1)c.fillRect(150,102,132,3);
    c.save();c.translate(398,72);c.scale(side,1);
    c.strokeStyle=tint;c.lineWidth=14;c.lineJoin='bevel';
    for(let x of [-16,29]){
      c.beginPath();c.moveTo(x-31,-34);c.lineTo(x+8,0);c.lineTo(x-31,34);c.stroke();
    }c.restore();
    return {map:tex(kit,c)};
  });
}
function heat(kit,col) {
  return flat(kit,'heat'+col,()=>{
    const c=surface(128,128);screen(c,64,64,64,64,col);
    return {map:tex(kit,c),transparent:true,opacity:.57,depthWrite:false,blending:T.AdditiveBlending};
  });
}

export class StrikeView extends CityView {
  async preload() {
    this.millSky=new T.TextureLoader().load(horizon);
    await super.preload();
    this.millDeck=deck(this);
    this.normalSky=this.scene.background;
    this.millSky.colorSpace=T.SRGBColorSpace;this.millSky.wrapS=T.RepeatWrapping;
    this.millSky.repeat.x=-1;this.millSky.offset.x=1.14;
    this.textures.push(this.millSky);
    this.ambient=this.scene.children.find(o=>o.isHemisphereLight);
    this.defaultLights={sun:this.sun.color.clone(),power:this.sun.intensity,hemi:this.ambient.color.clone(),ground:this.ambient.groundColor.clone()};
  }
  build(world) {
    this.skyDrum=null;this.millLights=null;
    const normal=this.defaultLights;
    this.scene.background=this.normalSky;
    this.scene.environmentIntensity=.3;
    this.scene.fog.near=40;this.scene.fog.far=150;
    this.sun.color.copy(normal.sun);this.sun.intensity=normal.power;
    this.ambient.color.copy(normal.hemi);this.ambient.groundColor.copy(normal.ground);
    super.build(world);
    if(world.map.id!=='foundry')return;
    this.scene.background=new T.Color(0x443441);
    this.scene.environmentIntensity=.2;
    this.scene.fog.near=18;this.scene.fog.far=91;this.scene.fog.color.setHex(0x85544c);
    this.sun.color.setHex(0xffb880);this.sun.intensity=2.32;
    this.ambient.color.setHex(0xb7dbff);this.ambient.groundColor.setHex(0x886d67);
    const floor=this.materials.get('floor');floor.color.setHex(0xbbd3e7);floor.map=this.millDeck;
    this.materials.get('concrete').color.setHex(0x7d8992);
    const backdrop=flat(this,'sky',()=>({map:this.millSky,side:T.BackSide,fog:false,depthWrite:false}));
    this.skyDrum=this.add(new T.CylinderGeometry(220,220,275,60,1,true),backdrop);
    this.skyDrum.frustumCulled=false;this.skyDrum.renderOrder=-20;
    this.skyDrum.receiveShadow=false;
    this.millLights=[];
    const batch=this.batch(),set=new T.Group();this.group.add(set);
    const steel=this.mat('steel-blue',0x445364,.52,.24),shadow=this.mat('recess',0x121e2d,.67,.19),
          brass=this.mat('copper',0xab6330,.62,.22),lit=this.emissive('tungsten',0xff8935,1.52),
          cool=this.emissive('argon',0x52dfff,1.12);
    const box=(...args)=>batch.box(...args),lamp=(x,y,z,w,h,tint,group=set)=>{
      const panel=this.add(new T.PlaneGeometry(w,h),heat(this,tint),x,y,z,group);
      panel.receiveShadow=false;return panel;
    };
    const girder=(x,y,z,l,r,a,m)=>{
      const beam=new T.BoxGeometry(l,r,r);
      batch.geometry(beam,m,x,y,z,0,0,a);beam.dispose();
    };
    // Fill the original empty white sky with receding pipe stacks, insulated steel and service walks.
    for(let n=0;n<3;n++){
      const origin=-52*n;
      const spill=this.add(new T.PlaneGeometry(32,52),floorLight(this),0,-.004,origin-20,set);
      spill.rotation.x=-Math.PI/2;
      const z=origin-14.15;
      for(let y of [7.3,8.66])box(0,y,z,31,.24,.42,steel);
      box(0,7.59,z,30,.08,.12,brass);
      for(let k=0;k<20;k++)girder(-14.25+k*1.5,7.96,z,1.96,.14,(k%2?1:-1)*.71,shadow);
      for(let d of [-1,1]){
        const x=d*7.57,m=d<0?lit:cool,tint=thermal[Number(d>0)];
        box(d*14,8.52,z,.48,4.3,.56,steel);
        box(d*14,8.4,z+.3,.18,3.55,.056,brass);
        box(d*14,10.6,z,.7,.19,.7,m);
        // Rigid hangers and trimmed lighting balcony. The lane plate sits clear of the opening.
        for(let e of [-1,1]){
          box(x+e*1.78,6.63,z,.087,1.29,.13,shadow);
          box(x+e*.72,10.02,z,.13,2.63,.12,steel);
        }
        box(x,5.58,z,5.7,1.83,.43,shadow);
        box(x,6.47,z,5.85,.15,.62,steel);
        box(x,4.66,z,5.72,.1,.52,steel);
        const board=this.add(new T.PlaneGeometry(5.48,1.54),sign(this,d),x,5.58,z+.225,set);
        board.receiveShadow=false;
        const node=world.objectives.find(o=>o.kind==='isolator'&&o.zone===n&&o.side===d);
        const cable=this.objectiveModels.find(o=>o.id===node?.id)?.cable;
        if(cable){
          const lampBatch=this.batch();
          for(const offset of (d<0?[0]:[-1.27,1.27])){
            lampBatch.box(x+offset,4.6,z+.14,d<0?4.55:2.11,.11,.28,m);
            lampBatch.box(node.x+offset*.22,1.51,node.z+.32,d<0?.85:.27,.08,.12,m);
          }
          lampBatch.finish(cable);
          lamp(x,4.68,z+.42,7,1.5,tint,cable);
          lamp(node.x,1.19,node.z+.65,2.48,2.55,tint,cable);
        }
        // Strengthen the side hall silhouettes above the actual roof and bookend the louvres.
        for(const b of world.boxes.filter(b=>b.kind==='building'&&Math.sign(b.x)===d&&Math.abs(b.z-(origin-20))<15)){
          const top=b.hy*2,front=b.z+b.hz,side=b.x-d*b.hx;
          box(b.x,top-.78,front+.05,b.hx*1.83,.76,.12,shadow);
          for(let j=-3;j<=3;j++)box(b.x+j*.67,top-.77,front+.125,.51,.42,.053,j%3?m:brass);
          box(b.x,top+.1,front,b.hx*2+.25,.19,.49,steel);
          for(let k=0;k<5;k++){
            const at=front-.7-k*(b.hz*2-1.4)/4;
            box(side-d*.07,top-.55,at,.15,.36,2.6,shadow);
            box(side-d*.16,top-.56,at,.09,.12,1.72,m);
            box(side,top+.6,at,.13,1.3,.1,steel);
          }
          box(side,top+1.22,b.z,.14,.08,b.hz*2,steel);
          box(side,top+.78,b.z,.08,.065,b.hz*2,brass);
          for(let k of [-1,1]){
            box(b.x+k*(b.hx-.17),top*.47,front+.08,.24,top*.94,.2,steel);
            box(b.x+k*(b.hx-.17),1.4,front+.2,.12,1.7,.07,m);
          }
        }
        for(let j=0;j<3;j++){
          const px=d*(19+j*3.2),pz=origin-36-j*5,h=17+j*3.98;
          batch.cylinder(px,h*.5,pz,1.13,h,steel,12);
          for(let offset of [1.2,2.05,6.5])batch.cylinder(px,h-offset,pz,1.24,.38,offset>4?shadow:brass,12);
          batch.cylinder(px,h-.24,pz,1.15,.16,lit,12);
        }
      }
      for(const off of [-2,2]){
        box(off*1.65,3.1,origin-13.68,.19,4.4,.2,brass);
        box(off*1.65,3.1,origin-13.56,.082,3.85,.05,lit);
      }
      box(0,5.41,origin-13.57,7.55,.34,.21,shadow);
      for(let j=-5;j<=5;j++)box(j*.61,5.4,origin-13.45,.32,.11,.05,lit);
      this.millLights.push(lamp(0,2.73,origin-13.37,9,6.75,'#ff781b'));
      for(let y of [7.3,8.33,10.86])batch.cylinder(0,y,origin-19,1.34,.17,brass,14);
      for(const b of world.boxes.filter(b=>['cover','crate'].includes(b.kind)&&b.z<origin&&b.z>origin-50)){
        const front=b.z+b.hz;
        box(b.x,b.hy*2+.015,b.z,2*b.hx,.06,2*b.hz,steel);
        box(b.x,.12,front+.03,b.hx*2,.18,.1,shadow);
        for(let d of [-1,1]){
          box(b.x+d*(b.hx-.16),b.hy,front+.02,.19,b.hy*2,.12,shadow);
          box(b.x+d*(b.hx-.16),b.hy*1.57,front+.1,.1,.28,.034,lit);
        }
      }
    }
    batch.finish(set);
    this.render(world,1,0);
  }
  render(world,alpha=1,delta=0) {
    if(this.skyDrum){
      this.skyDrum.visible=!!this.millSky.image;
      this.skyDrum.position.set(world.p.x,114+world.p.y,world.p.z);
      // Animate only the bloom, not the HUD or the screen. No flashing in reduced motion.
      const q=this.reduced?1:1+.055*Math.sin(world.time*5)+.03*Math.sin(world.time*12);
      for(const b of this.millLights)b.scale.y=q;
    }
    super.render(world,alpha,delta);
  }
}
