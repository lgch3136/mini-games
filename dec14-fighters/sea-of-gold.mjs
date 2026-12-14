import {spot,rng} from './edge-light.mjs';
// Coordinates are native to the 16:9 wharf painting, not viewport pixels.
// Only the warm stage receives the sunset; the second stage keeps its night sky.
export function wharf(container){
  if(!container||container.querySelector('.wharf'))return;
  const tile=document.createElement('canvas'), c=tile.getContext('2d');
  tile.className='wharf';tile.width=1728;tile.height=972;
  c.scale(1.8,1.8);
  const rand=rng(1764);
  function band(y,h,list){
    const g=c.createLinearGradient(0,y,0,y+h);
    for (const [u,col] of list) g.addColorStop(u,col);
    c.fillStyle=g;c.fillRect(0,y,960,h);
  }
  function path(d,fill,stroke,w=1){
    const p=new Path2D(d);if(fill){c.fillStyle=fill;c.fill(p)}
    if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke(p)}
  }
  band(0,540,[[0,'#141c3ba9'],[.32,'#9e2d322e'],[.46,'#ffa03824'],[.55,'#3727453e'],[.665,'#141e38c0'],[.69,'#16233655'],[.8,'#11183238'],[1,'#070c19de']]);
  spot(c,558,204,192,120,[[0,'#ffe78ae0'],[.43,'#ff922387'],[1,'#f7772800']],'screen');
  spot(c,558,204,63,63,[[0,'#ffffe4'],[.38,'#ffed7794'],[1,'#fc722100']],'screen');
  c.fillStyle='#fff9d9';c.beginPath();c.arc(558,204,22,0,7);c.fill();
  for(const [x,y,w] of [[509,211,59],[552,218,70],[529,195,20],[548,221,31]]){
    c.fillStyle='#ffba6266';c.beginPath();c.ellipse(x+w*.5,y,w/2,.65,0,0,7);c.fill();
  }
  for(let i=0;i<9;i++){
    c.save();c.translate(411+i*12+rand()*13,181-rand()*22+Math.sin(i)*8);
    c.scale(.31+rand()*.41,.42+rand()*.48);c.rotate(rand()*.4-.2);
    path("M-8 -3Q-3 -4 0 0Q3 -5 9 -4Q2 -2 0 3Q-4 -2 -8 -3","#483042ad");c.restore();
  }
  // Receding masts, split red battened sails and two lengths of hull.
  function sail(x,y,s,a){
    c.save();c.translate(x,y);c.scale(s,s);c.globalAlpha=a;
    path("M-32 -3Q-11 0 32 -5L25 0Q0 4 -26 1Z","#293144");
    path("M-12 -1V-39M6 -1V-51M20 -3V-27",null,"#422b32",.95);
    for(const [x,h,w] of [[-12,34,14],[6,46,17],[20,24,12]]){
      c.save();c.translate(x,0);c.scale(w/17,h/42);
      path("M0 -41Q-20 -33 -15 -7L1 -8Z","#97453c","#fcc67b",.5);
      for (let j=1;j<6;j++){const v=-40+j*5.5;path('M1 '+v+'l-'+(j<3?j*5:15)+' 2',null,'#612434',.8)}
      c.restore();
    }
    path("M6 -51l10 2 -10 1z","#c54a31");c.restore();
  }
  sail(474,303,.45,.74); sail(609,309,.73,.92);sail(420,308,.22,.65);
  for(const [x,y,w,h] of [[553,304,27,13],[98,402,34,74],[191,415,51,101],[819,405,36,104],[898,403,23,76],[547,406,70,86]]){
    c.save();c.globalCompositeOperation='screen';
    forward: for(let i=0;i<130;i++){
      const t=rand(), shift=(rand()+rand()-1)*w*(.5+t);
      const yy=y+(t-.5)*h*1.85;
      if(y>330&&yy<360)continue forward;
      const len=rand()*w*.68+.6;
      c.fillStyle='rgba(255,'+(x===553?211:164)+',89,'+((1-Math.abs(t-.45))*rand()*(y<330?.68:.28))+')';
      c.fillRect(x+shift-len*.5,yy,len,.26+rand()*.97);
    }
    c.restore();
    spot(c,x,y,w*1.4,h,[[0,'#ffb55a60'],[1,'#ff6a2000']],'screen');
  }
  // A bronze compass inlaid in the paving. The lower arc is allowed to chip.
  c.save();c.translate(480,434);c.scale(1,.24);
  for (const r of [160,164,178,183]){
    c.strokeStyle=r===178?'#ffe4a263':'#ffe4a23e';c.lineWidth=r===178?2.2:1;
    c.beginPath();c.arc(0,0,r,0,7);c.stroke();
  }
  for(let i=0;i<64;i++){
    c.rotate(Math.PI/32);
    if(i%8===0)path('M-3 -160L0 -124L3 -160L0 -181Z','#f1c68578');
    else if(rand()>.16)c.fillStyle='#f1c68561',c.fillRect(-1,-176,2,i%2?5:9);
  }
  for(let i=0;i<3;i++) {
    c.rotate(Math.PI*2/3);
    path('M0 -103C66 -110 100 -37 49 0Q80 -62 0 -103 M-30 -92Q50 -80 35 -6Q20 -59 -30 -92','#fed39336');
  }
  c.restore();
  // Amber falloff around the lit windows, reflection broken up by the tile seams.
  for(const [x,y,r] of [[86,263,99],[209,272,54],[833,252,69],[774,258,38],[258,150,43]]) {
    spot(c,x,y,r,r,[[0,'#ffae4885'],[1,'#ff872000']],'screen');
  }
  const sides=c.createLinearGradient(0,0,960,0);
  for(const [p,col] of [[0,'#080e23b6'],[.24,'#180b2200'],[.76,'#180b2200'],[1,'#080e23b6']]) sides.addColorStop(p,col);
  c.fillStyle=sides;c.fillRect(0,0,960,540);
  container.append(tile);
}
export function footprint(c,x,y,r){
  spot(c,x,y,r*45,r*6.5,[[0,'#070b1ae0'],[.5,'#0f122da6'],[1,'#0f152600']]);
}
// Short, broken reflection attached to the actual lowest opaque part of a frame.
// Draw it under the character. Do not include this in the camera or contact tests.
export function glint(c,cell,x,y,w,h,offset){
  if(!cell||offset>h*.1)return;
  const height=Math.min(h*.34,94);
  const k=height/h;
  c.save();c.translate(0,Math.max(1,offset)*(1+k)+2);c.scale(1,-k);
  const start=Math.min(1,Math.max(0,-y/h));
  for(let i=0;i<9;i++){
    const t=Math.max(0,start-.091*(i+1)), span=Math.min(.087,start-.091*i);
    if(span<=0)break;
    c.globalAlpha=.34*(1-i/9)**1.4*(1-Math.max(offset,0)/(.1*h));
    c.drawImage(cell,0,cell.height*t,cell.width,cell.height*span,
      x+Math.sin(i*5.12)*i*.52,y+t*h,w,span*h);
  }
  c.restore();
}
