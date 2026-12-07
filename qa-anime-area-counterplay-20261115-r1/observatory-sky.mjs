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
  function silhouette(c,n,y0,relief,ink,near){
    const ridge=[];c.fillStyle=ink;c.beginPath();c.moveTo(0,h);
    for(let i=0;i<=180;i++){
      const x=i/180;let y=y0;
      for(let k=0;k<4;k++)y+=relief*Math.sin(x*(n+k*9.3)+k*3+n)*(.56/(1+k));
      y+=relief*.38*Math.abs(Math.sin(x*(n*2.7)+n*.48));
      y+=relief*(.037*Math.sin(87*x+n)+.018*Math.sin(151*x+n));ridge.push(y*h);c.lineTo(x*w,y*h);
    }
    c.lineTo(w,h);c.closePath();c.fill();
    // Rock planes follow each local summit; the atmosphere progressively softens distant ridges.
    c.save();c.clip();
    for(let i=2;i<ridge.length-2;i++){
      if(ridge[i]>ridge[i-1]||ridge[i]>ridge[i+1])continue;
      const spread=w*(.028+.055*rand(i+n)),fall=h*relief*(.55+rand(i+n+12));
      const rx=i/180*w,ry=ridge[i],shade=c.createLinearGradient(rx,ry,rx+spread,ry+fall);
      shade.addColorStop(0,near?"rgba(138,146,158,.18)":"rgba(245,206,185,.23)");shade.addColorStop(1,"rgba(215,194,189,0)");
      c.fillStyle=shade;c.beginPath();c.moveTo(rx,ry);c.lineTo(rx+spread*.24,ry+fall*.44);c.lineTo(rx+spread*.33,ry+fall*.45);
      c.lineTo(rx+spread,ry+fall);c.lineTo(rx+spread*.56,ry+fall*.19);c.lineTo(rx+spread*.40,ry+fall*.08);c.closePath();c.fill();
    }
    c.restore();
    if(near){
      c.fillStyle="rgba(26,32,56,.39)";
      for(let i=0;i<70;i++){
        const x=rand(i+981)*w,base=h*(y0+.05+rand(i+139)*.03),sz=h*(.012+.024*rand(i+273));
        c.beginPath();c.moveTo(x,base-sz);c.lineTo(x+sz*.20,base);c.lineTo(x-sz*.19,base);c.fill();
      }
    }
  }
  function paintLand(){
    const cw=stage.clientWidth,ch=stage.clientHeight;if(cw<2||ch<2)return;
    const lw=Math.round(Math.min(cw*1.1,1450)),lh=Math.round(ch*lw/cw);
    if(land.width===lw&&land.height===lh&&w)return;
    land.width=lw;land.height=lh;w=lw;h=lh;
    sky.width=Math.min(850,lw);sky.height=Math.round(lh*sky.width/lw);const c=brush;
    c.clearRect(0,0,w,h);
    const moonX=w*.839,moonY=h*.226,r=Math.min(w,h)*.054;
    let g=c.createRadialGradient(moonX,moonY,r*.2,moonX,moonY,r*2.9);
    g.addColorStop(0,"#f8dbc83c");g.addColorStop(.40,"#f0cdba19");g.addColorStop(1,"#f0cdba00");c.fillStyle=g;c.fillRect(moonX-r*3,moonY-r*3,r*6,r*6);
    const grain=document.createElement("canvas");grain.width=420;grain.height=Math.max(60,Math.min(360,Math.round(420*h/w)));const gc=grain.getContext("2d");
    const cloud=gc.createImageData(grain.width,grain.height);
    const cells=Array.from({length:4096},(_,i)=>rand(i+489));
    const noise=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),ax=x-i,ay=y-j,u=ax*ax*(3-2*ax),v=ay*ay*(3-2*ay),at=(i,j)=>cells[((j&63)*64+(i&63))];
      return (at(i,j)*(1-u)+at(i+1,j)*u)*(1-v)+(at(i,j+1)*(1-u)+at(i+1,j+1)*u)*v;};
    for(let iy=0;iy<grain.height;iy++)for(let ix=0;ix<grain.width;ix++){
      const x=ix/grain.width,y=iy/grain.height,curve=y+.05*Math.sin(x*5.4)-.045*x;
      const cloudBand=Math.exp(-((curve-.44)**2)/.009)+.44*Math.exp(-((curve-.26)**2)/.0035);
      const n=noise(x*4.6+11,curve*19)*.54+noise(x*12-4,curve*52)*.28+noise(x*30,curve*109)*.13+noise(x*64,curve*240)*.05;
      const val=Math.max(0,(n-.41)*2)*cloudBand,i=(iy*grain.width+ix)*4;
      cloud.data[i]=207+32*y;cloud.data[i+1]=193+14*y;cloud.data[i+2]=209-9*y;cloud.data[i+3]=Math.min(104,150*val);
    }
    gc.putImageData(cloud,0,0);c.drawImage(grain,0,0,w,h);
    c.save();c.translate(moonX,moonY);c.rotate(-.32);c.fillStyle="#ffe3c5";
    c.beginPath();c.moveTo(-r*.19,-r*.982);c.bezierCurveTo(r*1.18,-r*.91,r*1.31,r*.76,r*.14,r*.99);
    c.bezierCurveTo(r*.75,r*.58,r*.82,-r*.51,-r*.19,-r*.982);c.closePath();c.fill();c.restore();
    silhouette(c,11,.588,.092,"#887e95",false);silhouette(c,16,.64,.063,"#716f89",false);
    silhouette(c,14,.705,.054,"#595d79",false);
    const water=c.createLinearGradient(0,h*.69,0,h*.99);water.addColorStop(0,"#8b8193");water.addColorStop(.28,"#6c7189");water.addColorStop(1,"#3f516d");c.fillStyle=water;c.beginPath();c.moveTo(0,h);
    for(let i=0;i<=120;i++){const x=i/120;c.lineTo(x*w,h*(.741+.007*Math.sin(x*16)+.009*Math.sin(x*2.4)+.003*Math.sin(x*51)));}
    c.lineTo(w,h);c.closePath();c.fill();
    // Lanterns, open arcades and the copper dome share one horizon in any aspect ratio.
    const scale=Math.min(h*1.07,w*.92);c.save();c.translate(w*.892,h*.717);c.scale(scale,scale);
    c.fillStyle="#4d536b";c.beginPath();c.moveTo(-.163,.016);c.quadraticCurveTo(-.081,-.011,-.043,-.03);c.lineTo(.023,-.031);c.lineTo(.038,-.046);c.lineTo(.089,-.033);c.lineTo(.17,-.009);c.lineTo(.25,.018);c.fill();
    function tower(x,base,size){
      c.save();c.translate(x,base);c.scale(size,size);c.fillStyle="#444b65";
      c.fillRect(-.024,-.094,.049,.096);c.fillStyle="#565773";c.fillRect(-.027,-.095,.055,.008);
      c.fillStyle="#414b65";c.beginPath();c.moveTo(-.030,-.095);c.bezierCurveTo(-.031,-.118,-.012,-.116,0,-.137);c.bezierCurveTo(.012,-.118,.030,-.115,.030,-.095);c.fill();
      c.strokeStyle="#b0958d";c.lineWidth=.0018;c.beginPath();c.moveTo(0,-.147);c.lineTo(0,-.129);c.moveTo(-.028,-.095);c.lineTo(.029,-.095);c.stroke();
      for(let j=0;j<3;j++){c.fillStyle=j===1?"#e1b798":"#aa9997";c.beginPath();const u=-.014+j*.014;c.moveTo(u-.0022,-.061);c.lineTo(u-.0022,-.073);c.quadraticCurveTo(u,-.078,u+.0022,-.073);c.lineTo(u+.0022,-.061);c.fill();}
      c.restore();
    }
    tower(.005,-.022,1.03);tower(.068,-.021,.63);tower(-.060,-.011,.47);
    const bridge=new Path2D();bridge.rect(-.32,-.014,.286,.050);
    for(let j=0;j<9;j++){const u=-.312+j*.031;bridge.moveTo(u,.037);bridge.lineTo(u,-.004);bridge.quadraticCurveTo(u+.010,-.021,u+.020,-.004);bridge.lineTo(u+.020,.037);bridge.closePath();}
    c.fillStyle="#545b74";c.fill(bridge,"evenodd");c.fillStyle="#a097a1";c.fillRect(-.321,-.017,.29,.0022);
    c.restore();
    for(let i=0;i<210;i++){
      const x=rand(i+110)*w,y=h*(.742+.195*rand(i+374)),v=rand(i+66);
      c.fillStyle="rgba(229,195,180,"+(.04+.16*v*Math.exp(-Math.abs(x/w-.83)*7))+")";c.fillRect(x,y,w*(.002+.022*v),Math.max(.6,h*.0013));
    }
    silhouette(c,17,.885,.048,"#38485f",true);silhouette(c,9,.968,.068,"#28394e",true);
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
  window.addEventListener("pagehide",()=>{inPage=false;sync();});window.addEventListener("pageshow",()=>{inPage=true;sync();});
  sync();return {select(id){hero=id;view.style.setProperty("--sky-horizon",dyes[hero]);}};
}
