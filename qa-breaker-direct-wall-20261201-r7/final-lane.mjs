// Forecast an unspun one-wall return. This draws a cue only; the live core
// still owns catches, bounces, collisions and the bonus for ANY legal route.
const PAD_LIMIT=1.05;
const inside=(x,a,b)=>x>=a-1e-7&&x<=b+1e-7;

// First touch of the circular ball and the real (not merely lower) brick face.
export function firstBrickTouch(x,y,vx,vy,r,g){
  let time=Infinity;
  const l=g.x,t=g.y,h=t+g.h,w=l+g.w;
  const accept=(s,ok)=>{if(s>=0&&s<time&&ok)time=s;};
  if(vx>0){const s=(l-r-x)/vx;accept(s,inside(y+s*vy,t,h));}
  if(vx<0){const s=(w+r-x)/vx;accept(s,inside(y+s*vy,t,h));}
  if(vy>0){const s=(t-r-y)/vy;accept(s,inside(x+s*vx,l,w));}
  if(vy<0){const s=(h+r-y)/vy;accept(s,inside(x+s*vx,l,w));}
  const a=vx*vx+vy*vy;
  for(const [cx,cy,horiz,vert] of [[l,t,-1,-1],[l,h,-1,1],[w,t,1,-1],[w,h,1,1]]){
    const dx=x-cx,dy=y-cy,halfB=dx*vx+dy*vy;
    const det=halfB*halfB-a*(dx*dx+dy*dy-r*r);
    if(det<0||!a)continue;
    const s=(-halfB-Math.sqrt(det))/a;
    accept(s,(dx+s*vx)*horiz>=-1e-7&&(dy+s*vy)*vert>=-1e-7);
  }
  return Number.isFinite(time)?{time,x:x+vx*time,y:y+vy*time}:null;
}

export function directBank(x,y,px,half,r,g){
  const offset=Math.max(-1,Math.min(1,(x-px)/half));
  // Contact exists beyond the board edge because of ball radius, but the
  // guide deliberately stays on the physical surface, not padded edge catches.
  if(Math.abs(x-px)>half-.4||Math.abs(offset)<.001)return null;
  const angle=offset*PAD_LIMIT,side=Math.sign(angle),vx=Math.sin(angle),vy=-Math.cos(angle);
  const left=18+r,right=702-r,top=54+r,wall=side<0?left:right;
  const toWall=(wall-x)/vx, wallY=y+toWall*vy;
  if(!(toWall>0&&wallY>top))return null;
  const before=firstBrickTouch(x,y,vx,vy,r,g);
  if(before&&before.time<=toWall)return null;
  const after=firstBrickTouch(wall,wallY,-vx,vy,r,g);
  // Never suggest a second wall or a ceiling route. Those may still score.
  if(!after||after.time>=(right-left)/Math.abs(vx)||after.y<=top)return null;
  return {side,wall,wallY,end:after};
}

let railKey="",memoRails=[];
function scanRails(x,y,half,r,g,min,max){
  // Cache the coarse range to avoid tracing hundreds of shots on every frame.
  // The illuminated line still uses the current unrounded landing estimate.
  const a=Math.ceil(2*Math.max(min,x-half+.4))/2,b=Math.min(max,x+half-.4);
  const bands=[];let last=null;
  for(let pos=a;pos<=b;pos+=.5){
    const trace=directBank(x,y,pos,half,r,g);
    if(!trace){last=null;continue;}
    if(last?.side===trace.side)last.end=pos;
    else {last={side:trace.side,start:pos,end:pos};bands.push(last);}
  }
  return bands.filter(v=>v.end-v.start>2.1).map(v=>{
    const start=v.start+.75,end=v.end-.75;
    return {...v,start,end,center:(start+end)/2};
  });
}

export function finalLane(s,g){
  if(s.practice||s.step!==5||s.spinEnabled||s.phase!=="playing"||g?.letter!=="G"||g.gone)return null;
  const {ball:b,paddle:p}=s;
  const landingY=p.y-b.r,dy=landingY-b.y;
  if(!(b.vy>0&&dy>0&&dy/b.vy<=1.1&&b.y>g.y+g.h+b.r))return null;
  const lo=18+b.r,hi=702-b.r,w=hi-lo;
  const unwrapped=b.x-lo+b.vx*dy/b.vy;
  const mod=((unwrapped%(2*w))+2*w)%(2*w);
  const x=lo+(mod<=w?mod:2*w-mod);
  const half=p.w/2,min=half+18,max=702-half;
  const centerA=Math.max(min,x-half*.245),centerB=Math.min(max,x+half*.245);
  const centerCatch=centerB-centerA<1.7?null:{
    start:centerA,end:centerB,center:(centerA+centerB)/2,docked:inside(p.x,centerA,centerB)
  };
  const bucket=Math.round(x*4)/4;
  const geometry=`${bucket}|${landingY}|${half}|${b.r}|${g.x}|${g.y}|${g.w}|${g.h}`;
  if(railKey!==geometry){
    railKey=geometry;
    memoRails=scanRails(bucket,landingY-.1,half,b.r,g,min,max);
  }
  const rails=memoRails.map(v=>({...v,docked:inside(p.x,v.start,v.end)}))
    .sort((u,v)=>(v.end-v.start)-(u.end-u.start)||Math.abs(p.x-u.center)-Math.abs(p.x-v.center));
  const bank=rails.find(r=>r.docked)??rails[0]??null;
  if(!bank&&!centerCatch)return null;
  const trace=bank?.docked?directBank(x,landingY-.1,p.x,half,b.r,g):null;
  return {x,y:landingY,bank,centerCatch,trace,centerAward:s.centerBudget>0};
}

export function drawFinalLane(ctx,lane,p){
  if(!lane)return;
  const {x,y,bank,centerCatch,trace}=lane;
  ctx.save();
  ctx.strokeStyle="#e7f6ff";ctx.lineWidth=2;
  ctx.beginPath();ctx.moveTo(x,y+17);ctx.lineTo(x,y+24);ctx.stroke();
  if(trace){
    const {wall,side,wallY,end}=trace;
    ctx.strokeStyle=side>0?"#ffcf81":"#74e4f5";ctx.fillStyle=ctx.strokeStyle;
    ctx.globalAlpha=.64;ctx.lineWidth=2;ctx.setLineDash([6,8]);
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(wall,wallY);ctx.lineTo(end.x,end.y);ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath();ctx.arc(end.x,end.y,3,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;
  }
  function rail(route,color,isBank){
    if(!route)return;
    const {start,end,center,docked}=route,h=isBank?569:520;
    ctx.strokeStyle=color;ctx.fillStyle=color;ctx.lineWidth=2.4;
    ctx.globalAlpha=docked?1:.76;
    ctx.beginPath();ctx.moveTo(start,h-3);ctx.lineTo(start,h);ctx.lineTo(end,h);ctx.lineTo(end,h-3);ctx.stroke();
    ctx.beginPath();
    if(isBank){
      ctx.moveTo(center,h-4);ctx.lineTo(center-5,h+5);ctx.lineTo(center+5,h+5);ctx.closePath();ctx.fill();
    }else{
      ctx.arc(center,h,4.2,0,Math.PI*2);docked?ctx.fill():ctx.stroke();
    }
    if(docked){
      ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(p.x,p.y+2);ctx.lineTo(p.x,p.y+11);ctx.stroke();
    }
    ctx.globalAlpha=1;
  }
  rail(centerCatch,"#a4f5c9",false);
  rail(bank,bank?.side>0?"#ffcf81":"#74e4f5",true);
  ctx.restore();
}
