// Decorative plate is cached at display resolution. Dynamics are tied to the simulation's own collisions.
const night=new Image();
night.decoding='async';night.src=new URL('./observatory.webp',import.meta.url).href;
const PI=Math.PI,TAU=PI*2;
export const nightReady=()=>night.complete&&night.naturalWidth>0;
function arc(c,r,hue,width=1,start=0,end=TAU) {
  c.beginPath();c.arc(0,0,r,start,end);c.strokeStyle=hue;c.lineWidth=width;c.stroke();
}
function kite(c,x,y,r,h,hue) {
  c.fillStyle=hue;c.beginPath();c.moveTo(x-r,y);c.lineTo(x,y-h);c.lineTo(x+r,y);c.lineTo(x,y+h);c.closePath();c.fill();
}
function aura(c,x,y,r,hue,a=1) {
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,hue+'ad');g.addColorStop(.5,hue+'38');g.addColorStop(1,hue+'00');
  c.save();c.globalAlpha*=a;c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.restore();
}
export function engrave(renderer,canvas,r) {
  const {width:w,height:h,cx,cy,dpr,scale:s}=renderer;
  const c=canvas.getContext('2d');c.save();c.setTransform(dpr,0,0,dpr,0,0);
  c.fillStyle='#040d1a';c.fillRect(0,0,w,h);
  if(nightReady()){
    const k=Math.max(w/night.width,h/night.height),tw=night.width*k,th=night.height*k;
    c.drawImage(night,w<h?-.016*tw:(w-tw)/2,(h-th)/2,tw,th);
    c.fillStyle='#08122541';c.fillRect(0,0,w,h);
    // Menu preview is offset to the right; keep its copy optically quiet.
    if(cx>w*.6) {
      const f=c.createLinearGradient(0,0,cx*.77,0);
      f.addColorStop(0,'#020c18cd');f.addColorStop(.63,'#020b18b8');f.addColorStop(1,'#040f1900');
      c.fillStyle=f;c.fillRect(0,0,cx*.77,h);
    } else {
      const f=c.createLinearGradient(0,0,0,h);
      f.addColorStop(0,'#040b1a7a');f.addColorStop(.42,'#09132422');f.addColorStop(.86,'#0d172004');f.addColorStop(1,'#0108187a');
      c.fillStyle=f;c.fillRect(0,0,w,h);
    }
  }
  renderer.etched=nightReady();
  c.translate(cx,cy);c.scale(s,s);
  const edge=c.createRadialGradient(0,0,r-30,0,0,r+120);
  edge.addColorStop(0,'#123750');edge.addColorStop(.21,'#19739592');edge.addColorStop(.6,'#1c588e35');edge.addColorStop(1,'#09244700');
  c.fillStyle=edge;c.fillRect(-r-120,-r-120,2*r+240,2*r+240);
  // Engraved orbit paths behind the outer brass housing. Large arcs disappear behind the rim.
  for(const a of [-.37,.37]) {
    c.save();c.rotate(a);c.strokeStyle='#70b8d63e';c.lineWidth=.8;
    c.beginPath();c.ellipse(0,0,r*1.81,r*.76,0,0,TAU);c.stroke();
    c.beginPath();c.ellipse(0,0,r*1.78,r*.74,0,0,TAU);c.strokeStyle='#d8b57929';c.stroke();
    for(const th of [.49,PI-.49,PI+.49,-.49]){
      const x=Math.cos(th)*r*1.81,y=Math.sin(th)*r*.76;
      aura(c,x,y,13,'#5bced2',.4);kite(c,x,y,2.4,3.9,'#d5c89e');
    }
    c.restore();
  }
  let seed=65;
  const rand=()=>(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
  for(let j=0;j<420;j++){
    const a=TAU*rand(),d=r+12+305*rand(),x=Math.cos(a)*d,y=Math.sin(a)*d;
    if(j%21===0) {aura(c,x,y,6,'#8ed0f3',.4);kite(c,x,y,1.2,2.8,'#ddeef09e');}
    else {c.fillStyle=j%3?'#a2d7e865':'#fad58f51';c.fillRect(x,y,rand()+.4,rand()+.4);}
  }
  const shell=c.createLinearGradient(-275,-300,227,303);
  for(const [a,t] of [[0,'#7e5c43'],[.2,'#f1cf94'],[.4,'#875e42'],[.65,'#413334'],[.87,'#f2c388'],[1,'#805e43']])shell.addColorStop(a,t);
  arc(c,r+14,'#091522',23);arc(c,r+24,shell,1.9);
  arc(c,r+21,'#3c4861',1);arc(c,r+5,shell,2.4);arc(c,r+3,'#88d2cf66',1);
  for(let j=0;j<12;j++) {
    const a=j*TAU/12,b=a+TAU/12;
    arc(c,r+15,shell,2.4,a+.042,b-.042);
    arc(c,r+12,'#86745a',.7,a+.042,b-.042);
    arc(c,r+18,'#4da2af7d',1,a+.073,b-.073);
    c.save();c.rotate(a);
    kite(c,r+15,0,j%3?8:12,j%3?4.8:7.2,'#ecc587');
    kite(c,r+15,0,j%3?5:9,j%3?2.8:5.8,'#091b2c');
    kite(c,r+15,0,j%3?3:5,j%3?1.5:3.5,j%3?'#73b4af':'#8ffcf6');
    if(j%3===0) {
      c.strokeStyle='#ac895e';c.beginPath();c.moveTo(r+25,-17);c.lineTo(r+31,0);c.lineTo(r+25,17);c.stroke();
      kite(c,r+29,0,2.3,1.6,'#ffe5a4');
    }
    c.restore();
  }
  c.save();
  for(let k=0;k<240;k++){
    if(k%20){c.fillStyle=k%5?'#d4b37e8c':'#efd7a6';c.fillRect(r+6,-.46,k%5?3.2:5.6,k%5?.9:1.4);}
    c.rotate(TAU/240);
  }
  c.restore();
  const glass=c.createRadialGradient(-38,-33,13,0,0,r);
  glass.addColorStop(0,'#0d263a');glass.addColorStop(.65,'#051a2d');glass.addColorStop(.93,'#0a2d42');glass.addColorStop(1,'#174654');
  c.beginPath();c.arc(0,0,r,0,TAU);c.fillStyle=glass;c.fill();
  c.restore();
}
export function etchedSurface(c,r) {
  c.save();
  for(const d of [r*.34,r*.64,r*.92])arc(c,d,'#b0daca13',.9);
  for(let i=0;i<12;i++) {
    c.rotate(TAU/12); c.lineWidth=.65;c.strokeStyle='#74acac29';
    c.beginPath();c.moveTo(r-68,0);c.lineTo(r-20,0);c.stroke();
    kite(c,r-23,0,5,1.8,'#97decc40');
  }
  c.lineWidth=.65;c.strokeStyle='#61c9d129';
  for(const a of [-.56,.56]){c.beginPath();c.ellipse(0,0,87,33,a,0,TAU);c.stroke();}
  c.restore();
}
export function strikeDial(c,r,effects,reduced) {
  if(!effects.length)return;
  c.save();
  for(const e of effects) {
    if(e.type!=='bounce'&&e.type!=='resonance')continue;
    const p=e.age/e.life,a=Math.atan2(e.y,e.x),span=e.type==='resonance'?PI:reduced?.11:.055+.25*p;
    c.globalAlpha=(1-p)**1.3*(reduced?.7:1);
    const tint=e.type==='bounce'?'#ffb459':'#82ffe0';
    arc(c,r+14,tint+'30',20,a-span,a+span);
    arc(c,r+13,tint,2,a-span,a+span);
    arc(c,r+5,'#fff5bf',2.5,a-span*.7,a+span*.7);
    if(e.type==='bounce') {
      c.save();c.rotate(a);
      for(let k=-7;k<=7;k++){
        c.save();c.rotate(k*span/7);
        c.fillStyle=k===0?'#ffffff':'#ffcc85';
        c.fillRect(r+8,-.95,4+(1-Math.abs(k/8))*(11+5*Math.sin(PI*p)),1.9);
        c.restore();
      } c.restore();
    }
  } c.restore();
}
function shape(c,f,points,stroke) {
  c.fillStyle=f;c.beginPath();c.moveTo(points[0],points[1]);
  for(let k=2;k<points.length;k+=2)c.lineTo(points[k],points[k+1]);c.closePath();c.fill();
  if(stroke){c.strokeStyle=stroke;c.lineWidth=.95;c.stroke();}
}
export function manta(c,bank,time,boost,finish,reduced) {
  const tail=(boost?17:7)+(reduced?0:2.1*Math.sin(time*29));
  for(const s of [-1,1]) {
    c.save();c.scale(1,s);
    shape(c,'#78fff19f',[-5,3,-6-tail,4,-6,5]);
    shape(c,'#e0fffb',[-5,3.3,-6-tail*.7,4,-6,4.7]);
    const d=bank*s*1.8;
    shape(c,'#0a4058',[11.7,0,-3,4,-9+d,9+d*.45,-7+d,1],'#a9fded');
    shape(c,'#6ce7d9',[-6+d,4,-8+d,8+d*.45,3,2]);
    shape(c,'#ffd89b',[-6+d,5,-8+d,9+d*.45,-6+d,8+d*.45]);
    c.restore();
  }
  shape(c,finish,[13,0,-3,-3.9,-7,0,-3,3.9],'#effffb');
  shape(c,'#0f3d54',[7,0,-1,-2.1,-3,0,-1,2.1]);kite(c,1,0,2.1,.85,'#affffa');
}
export function facet(c,e,angle,color) {
  c.save();
  const r=e.r;
  if(e.type==='split') {
    const hp=e.hp===2;
    for(const k of [-1,1]){
      c.save();c.scale(k,1);
      shape(c,hp?'#ff869890':'#fc997745',[r*.14,-r*.8,r*.83,0,r*.14,r*.8,r*.35,0]);c.restore();
    }
  } else if(e.type==='orbit') {
    arc(c,r*.59,'#e9d1ff',1.15,.5,PI*1.63);kite(c,0,0,r*.27,r*.58,'#ddc7ff');
    kite(c,r+5,0,2.5,2.5,'#fff3ff');kite(c,-r-5,0,2.5,2.5,'#cbbaff');
  } else {
    c.rotate(angle);
    for(let j of [-1,1]){
      c.save();c.scale(1,j);
      shape(c,color,[-r*.93,r*.1,-r*.25,r*.88,r*.85,r*.65,r*.07,r*.38]);
      c.restore();
    }
    kite(c,r*.35,0,3.3,2.35,'#fff5d1');
  }
  c.restore();
}
