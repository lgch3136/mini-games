// The far shore is artwork. Everything walkable or collectible still comes from the current level.
const shore = new Image();
shore.decoding = 'async';
shore.src = new URL('./harbor.webp', import.meta.url).href;
export const shoreReady = () => shore.complete && shore.naturalWidth > 0;
const TAU = Math.PI * 2;
const wrap = (x, w) => (x%w+w)%w;
function flare(c,x,y,w,h,color,alpha=1) {
  c.save(); c.translate(x,y); c.scale(w,h); c.globalAlpha *= alpha;
  const g = c.createRadialGradient(0,0,0,0,0,1);
  g.addColorStop(0,color+'d0');g.addColorStop(.34,color+'53');g.addColorStop(1,color+'00');
  c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
}
function poly(c,fill,...a) {
  c.beginPath(); c.moveTo(a[0],a[1]); for(let k=2;k<a.length;k+=2)c.lineTo(a[k],a[k+1]);
  c.closePath();c.fillStyle=fill;c.fill();
}
export function harbor(renderer,world,cam) {
  const {ctx:c,width:w,time:t}=renderer;
  // Sized for a 540 unit field; only move along as the camera crosses the level, never wrap the painting.
  const dw=Math.max(1402,w+180);
  const p=Math.min(1,Math.max(0,cam/Math.max(1,world.level.length-w)));
  const dx=-(dw-w)*(.08+.92*p);
  c.save();c.drawImage(shore,dx,0,dw,540);
  const fade=c.createLinearGradient(0,0,0,540);
  fade.addColorStop(0,'#08142577');fade.addColorStop(.23,'#00142f10');
  fade.addColorStop(.53,'#08132e35');fade.addColorStop(.68,'#0c203bab');fade.addColorStop(.90,'#11365e30');
  c.fillStyle=fade;c.fillRect(0,0,w,540);
  // Moving beacon and water shimmer, attached to the distant harbour lights.
  for(const [px,py] of [[.107,.433],[.815,.352],[.219,.444],[.049,.474],[.897,.381]]) {
    const x=dx+px*dw;
    if(x<-70||x>w+70)continue;
    flare(c,x,540*py,28,21,'#ffaf4e',.58+Math.sin(t*2+px*6)*.13);
    for(let k=0;k<11;k++){
      const a=Math.sin(k*2.3+t*2.45+px*4);
      c.fillStyle=k%2?'#ffe3a628':'#ff96422c';
      c.fillRect(x+a*(k*.8+3)-5,362+k*k*.72,6+Math.abs(a)*k*1.65,1.3);
    }
  }
  // Low contrast, clearly behind the characters: dock chains sag between posts.
  const offset=wrap(-cam*.58,171)-171;
  for(let x=offset;x<w;x+=171){
    c.lineWidth=2.6;c.strokeStyle='#0c1c32';c.beginPath();
    c.moveTo(x,404);c.quadraticCurveTo(x+83,453,x+171,404);c.stroke();
    c.lineWidth=.9;c.strokeStyle='#48627a';c.stroke();
    c.fillStyle='#091b2e';c.fillRect(x-5,400,11,57);c.fillRect(x-8,396,17,9);
    c.fillStyle='#49728a';c.fillRect(x-8,396,17,1);c.fillRect(x-4,405,1,38);
    c.fillStyle='#b16d45';c.fillRect(x-4,405,9,3);
    c.fillStyle='#faaf5f';c.fillRect(x-3,399,7,2);flare(c,x,401,14,10,'#ff922d',.32);
  }
  for(let layer=0;layer<2;layer++){
    c.strokeStyle=layer?'#bce5ff41':'#99c9e533';c.beginPath();
    c.lineWidth=layer?1:.6;
    for(let k=0;k<(layer?33:80);k++){
      const d=layer*7+6+(k%5), y=wrap(k*173+layer*63+t*(layer?415:255),550)-18;
      const x=wrap(k*97.2+layer*37-cam*(layer?.75:.34)-y*.28,w+40)-15;
      c.moveTo(x,y);c.lineTo(x-d*.28,y+d);
    }
    c.stroke();
  }
  c.restore();
}
export function deck(o) {
  const tile=document.createElement('canvas');tile.width=Math.ceil(o.w+4);tile.height=Math.ceil(o.h+20);
  const c=tile.getContext('2d'),w=o.w,h=o.h,shelf=!!o.oneWay,accent=o.motion?'#f9b354':shelf?'#71f1e1':'#ffbc6e';
  c.translate(2,6);c.fillStyle='#061121';c.fillRect(0,0,w,h);
  const gr=c.createLinearGradient(0,0,0,h);
  gr.addColorStop(0,'#66809b');gr.addColorStop(.105,'#274561');gr.addColorStop(.48,'#132d47');gr.addColorStop(1,'#091524');
  c.fillStyle=gr;c.fillRect(1,0,w-2,h);
  c.save();c.beginPath();c.rect(0,0,w,h);c.clip();
  for(let x=0;x<w;x+=84) {
    c.fillStyle='#091725';c.fillRect(x,4,3,h);
    c.fillStyle='#688198';c.fillRect(x+3,4,1,h);
    if(!shelf) {
      c.fillStyle='#061626';c.fillRect(x+6,13,74,31);
      c.fillStyle='#1a304a';c.fillRect(x+9,15,68,26);
      for(let j=0;j<6;j++){
        let a=x+12+j*10;
        poly(c,'#12253b',a,15,a+5,15,a+8,41,a+3,41);
        c.fillStyle='#29435b';c.fillRect(a+6,16,1,23);
      }
      c.fillStyle='#070f21';c.fillRect(x+3,47,81,4);
      c.fillStyle='#2b4555';c.fillRect(x+3,50,81,1);
      c.fillStyle='#071420';c.fillRect(x+6,55,74,54);
      poly(c,'#172d42',x+8,55,x+24,55,x+66,90,x+53,90);
      if((x/84)%3===2) {
        c.fillStyle='#071225';c.fillRect(x+25,16,37,22);
        for(let j=0;j<3;j++)poly(c,'#ba834b',x+27+j*11,34,x+33+j*11,21,x+38+j*11,21,x+32+j*11,34);
      }
    }
    for(let j of [7,73]){c.fillStyle='#091526';c.fillRect(x+j,6,4,4);c.fillStyle='#94acb5';c.fillRect(x+j,6,3,2);}
    c.fillStyle='#102337';c.fillRect(x+18,5,48,7);
    c.fillStyle=accent;c.fillRect(x+20,6,43,2);c.fillStyle='#fbfff1';c.fillRect(x+25,6,28,1);
    if(shelf)for(let j=0;j<6;j++)poly(c,'#0b1a2c',x+6+j*13,15,x+12+j*13,15,x+7+j*13,h,x+1+j*13,h);
  }
  c.restore();
  c.fillStyle='#05101a';c.fillRect(0,0,w,4);
  c.fillStyle='#afc2ce';c.fillRect(1,0,w-2,1.6);
  for(let x=5;x<w-8;x+=31) {
    c.fillStyle='#e2fdf9';c.fillRect(x,-.5,Math.min(w-x,15+(x%8)),1.4);
    c.fillStyle='#49617e';c.fillRect(x-3,3,23,1);
  }
  for(let x of [0,w-4]){c.fillStyle='#0b192c';c.fillRect(x,2,4,h-2);c.fillStyle=accent;c.fillRect(x,2,4,4);}
  return tile;
}
export function reflect(renderer,e,x,y,hero,headY,shift) {
  const c=renderer.ctx;
  c.save();
  c.translate(x,y);c.scale(e.face,1);
  const col=hero?'#8bfffd':'#ff933d';
  flare(c,0,headY,31,30,col,.25);
  if(e.grounded) {
    flare(c,0,0,28,6,col,.34);c.fillStyle='#031021c7';c.beginPath();c.ellipse(0,0,19,2.5,0,0,TAU);c.fill();
    if(Math.abs(e.vx)>18)for(let n=0;n<7;n++){
      const p=wrap(renderer.time*3+n*.28,1);
      c.fillStyle='#c2e8ffa8';c.fillRect(-8-p*(24+n*2),-1-(n%4+3)*4*p*(1-p),1+3*p,1);
    }
  }
  if(hero){
    const bob=Math.sin(renderer.time*13)*(Math.abs(e.vx)>18?3:1);
    poly(c,'#671f2a',-4,headY-1,-16,headY+4+bob,-40,headY+1+bob,-32,headY-3+bob,-45,headY-8+bob,-19,headY-5+bob);
    poly(c,'#f15d42',-6,headY-2,-19,headY+1+bob,-39,headY-6+bob,-18,headY-4+bob);
    poly(c,'#ffbd87',-6,headY-3,-23,headY-3+bob,-38,headY-6+bob,-19,headY-6+bob);
  } else {
    poly(c,'#472043',-8+shift,headY,-17,headY-4,-17,headY-13,-12,headY-10,-9,headY-19,4+shift,headY-11,4,headY);
    poly(c,'#ff8a60',-15,headY-10,-12,headY-9,-9,headY-17,0,headY-13,-11,headY-7);
  }
  c.restore();
}
export function forkLight(c,x,y,up,time) {
  const color=up?'#45ffea':'#ffad41';
  c.save();c.translate(x,y);
  flare(c,0,0,45,45,color,.55);
  c.strokeStyle=up?'#aafff6':'#ffce79';c.lineWidth=1.8;c.beginPath();
  for(const side of [-1,1]){
    const d=side*(23+Math.sin(time*4)*2);
    c.moveTo(d*.71,-18);c.lineTo(d,-12);c.lineTo(d,12);c.lineTo(d*.71,18);
  } c.stroke();
  c.fillStyle=color;c.fillRect(-15,25,30,2);
  c.restore();
}
