import {rng,spot} from './edge-light.mjs';
const TAU=Math.PI*2;
function bez(c,path,color,size=1){
  c.strokeStyle=color;c.lineWidth=size;c.stroke(new Path2D(path));
}
// Half-open lantern vents, bowed bamboo ribs, woven gold thread and a tied tassel.
// Painted once with the maple on an offscreen surface, not rebuilt in each frame.
function lantern(c,x,y,s){
  c.save();c.translate(x,y);c.scale(s,s);
  bez(c,"M0 -320V-48M-9 -37L0 -48L9 -37","#121826",2.2);
  bez(c,"M.8 -320V-48L10 -37","#e6b68768",.6);
  spot(c,0,0,94,110,[[0,'#ffbe5785'],[.46,'#ff8f3658'],[1,'#ff6c2000']]);
  c.fillStyle='#671e24';c.fillRect(-14,-39,28,77);
  const silk=new Path2D('M-13 -35Q-29 -22 -23 11 Q-19 32 -12 34 H12 Q23 26 23 -1 Q24 -27 13 -35Z');
  const r=c.createRadialGradient(-3,-3,0,0,0,35);
  r.addColorStop(0,'#fff7c9');r.addColorStop(.42,'#ffbf57');r.addColorStop(.8,'#df5930');r.addColorStop(1,'#852836');
  c.fillStyle=r;c.fill(silk);c.save();c.clip(silk);
  for(let i=-3;i<=3;i++){
    c.beginPath();c.moveTo(-26,i*8);c.quadraticCurveTo(0,i*8+5,26,i*8);c.strokeStyle='#7a1a2647';c.lineWidth=.9;c.stroke();
  }
  for(const a of [-1,1]){
    for(const j of [1,2]){
      c.beginPath();c.moveTo(j*5*a,-37);c.bezierCurveTo(12*a*j,-20,10*a*j,23,a*5*j,35);
      c.strokeStyle='#74202c88';c.lineWidth=1;c.stroke();
    }
  }
  c.restore();
  for(const yy of [-38,32]){
    c.fillStyle='#271928';c.fillRect(-15,yy,30,6);
    c.fillStyle='#edb469';c.fillRect(-15,yy+.7,30,.9);
  }
  bez(c,'M0 37V45L5 52L0 59L-5 52L0 45V62','#dd8c4e',1.5);
  for(let i=-5;i<6;i++){
    c.fillStyle=i%2?'#ce402b':'#8e2531';c.fillRect(i*.84,61,.91,24-Math.abs(i));
  }
  c.fillStyle='#ffd46e';c.fillRect(-3.8,60,7.6,3);
  c.restore();
}
const maple=new Path2D("M0 1L-5 5 -4 2 -10 1 -7 -1 -11 -5 -4 -4 -6 -10 -2 -7 0 -15 2 -7 6 -10 4 -4 11 -6 7 -1 10 1 4 2 5 5Z");
function leaf(c,x,y,r,s,color){
  c.save();c.translate(x,y);c.rotate(r);c.scale(s,s);
  c.fillStyle=color;c.fill(maple);c.restore();
}
function canopy(c,seed){
  const rand=rng(seed), tones=['#230f28','#532036','#7a2739','#a63939','#df5539','#f48e4b'];
  c.lineCap='round';
  function twig(x,y,a,w,length,depth){
    const u=Math.cos(a)*length,v=Math.sin(a)*length,hand=rand()>.5?1:-1;
    const nx=x+u, ny=y+v;
    const bend=(rand()*.39-.18)*length;
    bez(c,'M'+x+' '+y+' Q'+(x+u*.7)+' '+(y+v*.35+bend)+' '+nx+' '+ny,'#131323',w);
    if(w>2)bez(c,'M'+x+' '+(y+w*.34)+' Q'+(x+u*.7)+' '+(y+v*.35+bend+w*.34)+' '+nx+' '+(ny+w*.34),'#97413f70',w*.15);
    if(depth>0){
      twig(nx,ny,a-.28*hand+rand()*.26,w*.62,length*.69,depth-1);
      twig(x+u*.68,y+v*.57+bend*.5,a+.64*hand,w*.48,length*.58,depth-1);
    }else{
      for(let i=0;i<9;i++){
        const X=nx+(rand()-.5)*42,Y=ny+(rand()-.3)*30;
        leaf(c,X,Y,a+rand()*4,.32+rand()*.66,tones[Math.min(5,Math.floor(5*rand()+.8*(Y>85)))]);
      }
    }
  }
  twig(-32,3,.26,13,107,4);twig(-9,21,1.37,8,76,3);
  twig(8,12,.05,8,72,3);
}
// Parallax ink screen is always *behind* actors and artifacts, even at the walls.
export function courtFresco(view) {
  const narrow=view.w/view.h<1.2, fog=view.stage>0;
  const art=document.createElement('canvas');art.width=view.powerSaving?760:1392;art.height=Math.round(art.width*.5625);
  const c=art.getContext('2d');
  c.scale(art.width/960,art.height/540);
  const g=c.createLinearGradient(0,0,0,540);
  for(const [pos,col] of [[0,'#08122ab8'],[.2,'#12223c20'],[.49,'#35649b12'],[.68,'#99dace16'],[.8,'#08101d6f'],[1,'#050d16c9']])g.addColorStop(pos,col);
  c.fillStyle=g;c.fillRect(0,0,960,540);
  const gas=fog?[[0,'#ffbb6757'],[.4,'#ff826331'],[1,'#ff8b4400']]:[[0,'#cdfdf2a8'],[.32,'#9cf4fb4a'],[1,'#30cbf100']];
  spot(c,fog?467:249,fog?120:89,179,153,gas,'screen');
  if(!fog){
    const rand=rng(853);
    c.save();c.globalCompositeOperation='screen';
    for(let i=0;i<280;i++){
       const x=rand()*960,y=rand()*170,q=rand()*.95;
       c.fillStyle='rgba(200,241,255,'+(rand()*.7)+')';c.fillRect(x,y,q,q);
    }
    c.restore();
  }
  // Two cool banks of low mist make the warm bodies readable over dark roof tiles.
  spot(c,382,296,471,138,[[0,'#88dafa3d'],[.64,'#4dabc630'],[1,'#74bbe600']],'screen');
  spot(c,824,326,283,82,[[0,'#75d8da39'],[1,'#7bc0e800']],'screen');
  c.save();c.translate(969,-18);c.scale(-1,1);
  canopy(c,fog?7812:8422);c.restore();
  c.save();c.translate(-29,-13);c.scale(.76,.76);canopy(c,2774);c.restore();
  if(!narrow)lantern(c,52,176,.49);
  lantern(c,884,137,.8);lantern(c,935,82,.41);
  return art;
}
export function middleInk(view){
  const c=view.context,w=view.w,h=view.h;
  if(!view.canopy)view.canopy=courtFresco(view);
  const drift=view.reduced?0:Math.sin(view.cx*.073)*13;
  c.drawImage(view.canopy,drift-15,0,w+30,h);
  if(view.powerSaving||view.reduced)return;
  for(let i=0;i<19;i++){
    const t=view.elapsed*.14+i*.6137;
    const x=((i*.5225+t*.103-.003*view.cx+73)%1)*w;
    const y=((t*.421+i*.043)%1)*h*.72;
    const z=.53+Math.sin(t*7)*.33;
    leaf(c,x+Math.cos(t*6.4)*33,y,t*8+i,z*Math.min(.7,w/1670),i%3?'#ef6a3fae':'#f4974dc1');
  }
}
// Hand-placed glints along the actual traversable silhouette. Avoid creating
// a crossing over a gap. Eaves have copper studs; stone has a chipped edge.
export function lintel(v,x,y,w,p){
  const c=v.context,u=v.unit;
  if(!Number.isFinite(w)||w<=0)return;
  const l=Math.max(0,x),r=Math.min(v.w,x+w);
  const stone=p.kind==='stone';
  c.fillStyle=stone?'#efdebeaa':'#bcfcf5d6';c.fillRect(l,y,r-l,Math.max(1,u*.017));
  if(v.powerSaving)return;
  const step=u*(stone?1.42:1.05);
  for(let n=Math.floor((l-x)/step);n<Math.ceil((r-x)/step);n++){
    const a=x+n*step, b=Math.min(a+step,x+w);
    if(b-a<3)continue;
    c.fillStyle=stone?'#f4c7838c':'#81ecf765';
    const run=.24+.19*Math.sin(23+n*4.75);
    c.fillRect(a+(b-a)*.35,y+1,(b-a)*run,1.4);
    if(stone)continue;
    c.save();c.translate((a+b)*.5,y+.1*u);c.scale(u*.047,u*.047);
    c.fillStyle='#253344';c.beginPath();c.arc(0,0,1.14,0,TAU);c.fill();
    c.fillStyle='#f9b95e';c.beginPath();c.arc(0,-.12,.60,0,TAU);c.fill();c.restore();
  }
}
// Stance gestures: a vertical lift draws a fan up the back, sweep compresses
// it into a heel arc, rush drives loose grit behind the pivot. No hitbox paint.
export function rhythm(v,e,face) {
  if(e.kind!=='boss'||e.dead||e.stun>0)return;
  const tell=e.state==='tell', go=['sweep','rush','leap'].includes(e.state);
  if(!tell&&!go)return;
  const p=tell?Math.max(0,Math.min(1,1-e.timer/(e.tellLength||.55))):1;
  const c=v.context;
  c.save();c.scale(v.unit,v.unit);c.lineCap='round';
  c.globalAlpha=v.reduced?.45:(.32+.68*p);
  if(e.choice===2){
    // Iris-like, inclined lift; switches to downward wakes after the apex.
    for(let i=0;i<3;i++){
      const x=-.43-i*.14;
      const Y=(go?.55:0)-(i*.13);
      const a=go&&e.vy<0?1:-1;
      c.beginPath();c.moveTo(x+.15,Y-.32);
      c.quadraticCurveTo(x-.38,Y-.23+a*p*.76,x-.20,Y-.41+a*p*(1.78-i*.34));
      c.strokeStyle=['#fff1b0d6','#ffbd4c9e','#f78b539c'][i];c.lineWidth=.045-i*.012;c.stroke();
    }
  }else if(e.choice===1){
    for(let i=0;i<2;i++){
      c.beginPath();c.ellipse(-.12,-.08-i*.10,.72+i*.18+p*.35,.14+i*.04,.06,Math.PI*(.57-p*.6),Math.PI*1.45);
      c.lineWidth=.033-i*.012;c.strokeStyle=i?'#ffd285df':'#fc8842db';c.stroke();
    }
  }else{
    for(let j=0;j<3;j++){
      const y=-.5-j*.39;
      const span=(.42+p*(go?1.06:.72))*(j%2?.8:1);
      c.beginPath();c.moveTo(-.21,y);c.quadraticCurveTo(-.67,y-.15,-.55-span,y-.1);
      c.lineWidth=.045-j*.01;c.strokeStyle=j%2?'#fac28fc2':'#ffc566d1';c.stroke();
    }
  }
  c.restore();
}
// A two-colour, rapidly dissipating hair & cape streak, attached to the drawn
// body rather than a particle emitter at the root. Nothing persists on teleport.
export function veil(v,p,sx,sy,pose,phase){
  if(v.reduced||p.stun>0||!['runFront','runPass','runBack','gather','rise','fall'].includes(pose))return;
  const c=v.context,u=v.unit;
  c.save();c.translate(sx,sy);c.scale(u*p.facing,u);
  const speed=Math.min(1,Math.abs(p.vx)/7.5);
  const y=pose==='gather'?-1.39:pose==='fall'?-1.64:pose==='rise'?-1.67:-1.61;
  c.translate(0,y);c.lineCap='round';
  const end=-.7-.68*speed-(p.dash>0?.37:0), flutter=Math.sin(phase*2+v.elapsed*3)*.13;
  c.beginPath();c.moveTo(-.04,0);
  c.bezierCurveTo(-.48,.03,-.62,.19,end,flutter-.16);
  c.bezierCurveTo(-.63,.29,-.45,.12,-.07,.135);
  c.closePath();
  const silk=c.createLinearGradient(end,0,0,0);
  silk.addColorStop(0,'#e67f5f11');silk.addColorStop(.52,'#e8764ce3');silk.addColorStop(1,'#ffb65e');
  c.fillStyle=silk;c.fill();
  if(p.dash>0){
    bez(c,"M-.2 .38Q-1 .59 -1.87 .51","#b7f7ecae",.038);
    bez(c,"M-.1 .59Q-1.1 .65 -2 .60","#adf6f897",.018);
  }
  c.restore();
}
