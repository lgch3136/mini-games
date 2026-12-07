import {harbourPainter} from "./harbour-dusk.mjs?v=tidefall1";
// The skyline is rasterised once per layout. Only the small transparent sky canvas repaints.
export function observatorySky(menu,stage){
  const view=stage.querySelector(".observatory"),land=view.querySelector(".sky-terrain"),sky=view.querySelector(".sky-stars");
  const brush=land.getContext("2d"),pen=sky.getContext("2d"),motion=document.getElementById("draft-motion"),plan=document.getElementById("draft-plan");
  const gentle=matchMedia("(prefers-reduced-motion: reduce)");
  const dyes=["#e1a58a","#a5d5df","#b9a4df","#e2a770","#e6b389","#9ebfdc","#a3c6e9"];
  const points=[[.42,.29],[.47,.21],[.51,.24],[.56,.12],[.622,.17],[.655,.12]];
  const tau=Math.PI*2;
  let w=0,h=0,phase=1.4,last=0,frame=0,timer=0,hero=0,visible=false,inPage=true;
  const rand=n=>{const v=Math.sin(n*125.731+6.1)*43158.127;return v-Math.floor(v);};
  const harbour=harbourPainter(land);
  function paintLand(){
    const cw=stage.clientWidth,ch=stage.clientHeight;if(cw<2||ch<2)return;
    const scale=Math.min(devicePixelRatio||1,2,Math.sqrt(2050000/(cw*ch)));
    const lw=Math.round(cw*scale),lh=Math.round(ch*scale);
    if(land.width===lw&&land.height===lh&&w)return;
    land.width=lw;land.height=lh;w=lw;h=lh;
    sky.width=Math.min(1050,lw);sky.height=Math.round(lh*sky.width/lw);
    harbour.paint(w,h);
  }
  function draw(){
    const x=sky.width,y=sky.height;if(!x||!y)return;pen.clearRect(0,0,x,y);const t=phase,k=gentle.matches?.62:1;
    for(let i=0;i<75;i++){
      const px=rand(i+493)*x,py=(.038+rand(i+42)*.48)*y,a=.27+.44*(.5+.5*Math.sin(t*(.35+rand(i+94))*.9+k*i));
      pen.fillStyle="rgba(238,227,214,"+a+")";const r=.48+rand(i+543)**3*1.15;pen.beginPath();pen.arc(px,py,r,0,tau);pen.fill();
      if(r>1.40){pen.fillRect(px-2.8,py-.36,5.6,.72);pen.fillRect(px-.36,py-2.8,.72,5.6);}
    }
    const extent=(t*.34)%7;pen.lineWidth=.72;
    for(let i=1;i<points.length;i++){
      const [a,b]=points[i-1],[d,e]=points[i],glow=.17+.23*Math.exp(-Math.abs(extent-i)*1.35);
      pen.strokeStyle="rgba(229,212,185,"+glow+")";pen.beginPath();pen.moveTo(a*x,b*y);pen.lineTo(d*x,e*y);pen.stroke();
      pen.fillStyle="#e8cfad";pen.beginPath();pen.arc(d*x,e*y,1.35,0,tau);pen.fill();
    }
    const flight=(t*.112+.11)%1;
    if(flight<.34){
      const f=flight/.34,sx=(.83-.43*f)*x,sy=(.08+.21*f)*y;
      const g=pen.createLinearGradient(sx,sy,sx+x*.070,sy-y*.034);
      g.addColorStop(0,"rgba(255,224,186,"+(.72*Math.sin(f*Math.PI))+")");g.addColorStop(1,"rgba(241,207,191,0)");pen.strokeStyle=g;pen.lineWidth=1.28;pen.beginPath();pen.moveTo(sx,sy);pen.lineTo(sx+x*.070,sy-y*.034);pen.stroke();
    }
    // Low flying birds and reflected moving highlights make the distance legible.
    for(let i=0;i<5;i++){
      const px=((.34+i*.013+t*.0065*k)%1.13-.07)*x,py=(.53+.012*Math.sin(t*.5+i)+i*.006)*y,wing=1.35*Math.sin(t*2.8+i*.8);
      pen.strokeStyle="rgba(49,54,76,.64)";pen.lineWidth=.85;pen.beginPath();pen.moveTo(px-3.4,py-1.1-wing);pen.quadraticCurveTo(px-1.2,py-.9,px,py+.8);pen.quadraticCurveTo(px+1.5,py-.9,px+3.2,py-1.1-wing);pen.stroke();
    }
    for(let i=0;i<16;i++){const px=(.72+rand(i+76)*.19+.008*Math.sin(t*.72+i))*x,py=(.744+.086*rand(i+19))*y;pen.fillStyle="rgba(255,213,176,"+(.09+.18*(.5+.5*Math.sin(t*.92+i*2.7)))+")";pen.fillRect(px,py,x*(.005+.017*rand(i+64)),1);}
  }
  function step(t){
    frame=0;if(!visible)return;
    if(last)phase+=Math.min(.18,(t-last)/1000);last=t;draw();
    timer=setTimeout(()=>{timer=0;if(visible)frame=requestAnimationFrame(step);},gentle.matches?88:43);
  }
  function sync(){
    const on=inPage&&!document.hidden&&!menu.classList.contains("hidden")&&!plan?.open&&motion?.getAttribute("aria-pressed")!=="false";
    if(on===visible)return;visible=on;view.dataset.running=String(on);cancelAnimationFrame(frame);clearTimeout(timer);timer=frame=0;last=0;if(on){paintLand();draw();frame=requestAnimationFrame(step);}
  }
  new ResizeObserver(()=>{paintLand();draw();}).observe(stage);
  new MutationObserver(sync).observe(menu,{attributes:true,attributeFilter:["class"]});
  new MutationObserver(sync).observe(motion,{attributes:true,attributeFilter:["aria-pressed"]});
  document.addEventListener("draft-plan-change",sync);document.addEventListener("visibilitychange",sync);
  window.addEventListener("pagehide",()=>{inPage=false;harbour.stop();sync();});window.addEventListener("pageshow",()=>{inPage=true;sync();});
  sync();return {select(id){hero=id;view.style.setProperty("--sky-horizon",dyes[hero]);}};
}
