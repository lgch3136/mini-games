import {paintHall} from "./harbour-dusk.mjs?v=orrery1";
// The skyline is rasterised once per layout. Only the small transparent sky canvas repaints.
export function observatorySky(menu,stage){
  const view=stage.querySelector(".observatory"),land=view.querySelector(".sky-terrain"),sky=view.querySelector(".sky-stars");
  const pen=sky.getContext("2d"),motion=document.getElementById("draft-motion"),plan=document.getElementById("draft-plan");
  const gentle=matchMedia("(prefers-reduced-motion: reduce)");
  const dyes=["#e1a58a","#a5d5df","#b9a4df","#e2a770","#e6b389","#9ebfdc","#a3c6e9"];
  const tau=Math.PI*2;
  let w=0,h=0,phase=1.4,last=0,frame=0,timer=0,hero=0,visible=false,inPage=true;
  const rand=n=>{const v=Math.sin(n*125.731+6.1)*43158.127;return v-Math.floor(v);};
  function paintLand(){
    const cw=stage.clientWidth,ch=stage.clientHeight;if(cw<2||ch<2)return;
    const scale=Math.min(devicePixelRatio||1,2,Math.sqrt(1650000/(cw*ch)));
    const lw=Math.round(cw*scale),lh=Math.round(ch*scale);
    if(land.width===lw&&land.height===lh&&w)return;
    land.width=lw;land.height=lh;w=lw;h=lh;
    sky.width=Math.min(1050,lw);sky.height=Math.round(lh*sky.width/lw);
    paintHall(land);
  }
  function draw(){
    const x=sky.width,y=sky.height;if(!x||!y)return;
    pen.clearRect(0,0,x,y);
    const cx=x*(x/y<1.05?.5:.666),cy=y*(x/y<1.05?.41:.43),r=Math.min(y*.505,x*(x/y<1.05?.53:.37));
    for(let i=0;i<29;i++){
      const a=i*2.39996+phase*(i%2?.026:-.013),orbit=r*(.46+.51*rand(i+4));
      const px=cx+orbit*Math.cos(a),py=cy+.88*orbit*Math.sin(a);
      const intensity=(.5+.5*Math.sin(phase*(.64+rand(i+31))+i))**2;
      pen.fillStyle="rgba(246,222,173,"+(.10+.50*intensity)+")";
      pen.beginPath();pen.arc(px,py,.55+rand(i+92)*1.05,0,tau);pen.fill();
      if(i%7===0){pen.fillRect(px-2.7,py-.35,5.4,.7);pen.fillRect(px-.35,py-2.7,.7,5.4);}
    }
  }
  function step(t){
    frame=0;if(!visible)return;
    if(last)phase+=Math.min(.18,(t-last)/1000);last=t;draw();
    timer=setTimeout(()=>{timer=0;if(visible)frame=requestAnimationFrame(step);},gentle.matches?140:55);
  }
  function sync(){
    const on=inPage&&!document.hidden&&!menu.classList.contains("hidden")&&!plan?.open&&motion?.getAttribute("aria-pressed")!=="false";
    if(on===visible)return;visible=on;view.dataset.running=String(on);cancelAnimationFrame(frame);clearTimeout(timer);timer=frame=0;last=0;if(on){paintLand();draw();frame=requestAnimationFrame(step);}
  }
  new ResizeObserver(()=>{paintLand();draw();}).observe(stage);
  new MutationObserver(sync).observe(menu,{attributes:true,attributeFilter:["class"]});
  new MutationObserver(sync).observe(motion,{attributes:true,attributeFilter:["aria-pressed"]});
  document.addEventListener("draft-plan-change",sync);document.addEventListener("visibilitychange",sync);
  window.addEventListener("pagehide",()=>{inPage=false;sync();});window.addEventListener("pageshow",()=>{inPage=true;sync();});
  sync();return {select(id){hero=id;view.style.setProperty("--sky-horizon",dyes[hero]);}};
}
