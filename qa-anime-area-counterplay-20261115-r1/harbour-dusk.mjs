// Reconstruct limestone, water and the harbour from one continuous skyline.
// Image synthesis happens once per layout, off the animation thread.
function paintHarbour(canvas){
  const w=canvas.width,h=canvas.height,c=canvas.getContext("2d",{alpha:false});
  const palette=[[24,35,58],[55,73,99],[122,134,154],[235,187,150]];
  const mix=(a,b,t)=>a.map((v,j)=>Math.round(v+(b[j]-v)*t));
  const ink=a=>"rgb("+a.join(",")+")";
  function sky(y){
    const at=Math.min(2.999,Math.max(0,y/.74*3)),i=Math.floor(at);
    return mix(palette[i],palette[i+1],at-i);
  }
  const grad=c.createLinearGradient(0,0,0,h*.74);
  palette.forEach((p,i)=>grad.addColorStop(i/3,ink(p)));c.fillStyle=grad;c.fillRect(0,0,w,h);
  let state=49663;
  const rnd=()=>{state=(Math.imul(1664525,state)+1013904223)>>>0;return state/4294967296;};
  const table=Float32Array.from({length:16384},rnd);
  function noise(x,y){
    const i=Math.floor(x),j=Math.floor(y),dx=x-i,dy=y-j,u=dx*dx*(3-2*dx),v=dy*dy*(3-2*dy);
    const k=(j&127)*128,l=((j+1)&127)*128,a=i&127,b=(i+1)&127;
    return (table[k+a]*(1-u)+table[k+b]*u)*(1-v)+(table[l+a]*(1-u)+table[l+b]*u)*v;
  }
  const moon=[.83*w,.21*h],r=Math.min(w,h)*.040;
  const glow=c.createRadialGradient(...moon,r*.2,...moon,r*3.5);
  glow.addColorStop(0,"#ffe8ca53");glow.addColorStop(.45,"#ffdfb716");glow.addColorStop(1,"#ffe7c900");
  c.fillStyle=glow;c.fillRect(moon[0]-r*4,moon[1]-r*4,r*8,r*8);
  c.save();c.translate(...moon);c.rotate(-.45);c.fillStyle="#ffe8c4";c.beginPath();
  c.arc(0,0,r,-Math.PI*.55,Math.PI*.55);c.bezierCurveTo(r*.70,r*.49,r*.61,-r*.58,-r*.156,-r*.988);c.fill();c.restore();
  // Haze lives behind the peaks. Fine cloud filaments retain a warm underside.
  for(let i=0;i<85;i++){
    const x=rnd()*w,y=h*(.28+rnd()*.35),length=h*(.022+rnd()*.19),thick=h*(.001+rnd()*.007);
    c.save();c.translate(x,y);c.rotate(-.054);c.scale(length,thick);
    const g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,i%4?"#f7dac71b":"#c0cae219");g.addColorStop(1,"#ead9d300");c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
  }
  const shore=.735,shoreY=Math.round(h*shore);
  const rw=Math.min(w,Math.round(1070*Math.sqrt(w/h))),rh=Math.max(72,Math.round((shore-.39)*h*rw/w));
  const scratch=typeof OffscreenCanvas==="undefined"?document.createElement("canvas"):new OffscreenCanvas(rw,rh);
  scratch.width=rw;scratch.height=rh;const brush=scratch.getContext("2d");
  const raster=brush.createImageData(rw,rh),pixels=raster.data;
  // Each ridge has a basin, side ridges and eroded gullies. The normal is
  // evaluated on the same slope used for the colour, so rock ledges follow the face.
  const layers=[
    [.571,.169,8,[139,144,163],[184,165,167]],[.624,.157,19,[108,125,146],[169,158,160]],
    [.672,.132,37,[83,105,127],[145,144,151]],[.735,.119,51,[62,86,105],[121,124,133]]
  ];
  for(let ix=0;ix<rw;ix++){
    const x=ix/rw*w/h,profiles=layers.map(([base,rel,seed])=>{
      const rid=(v)=>base+.012*Math.cos(v*3+seed)-rel*(.22+noise(v*2.2,seed)*.57+noise(v*6.2,seed+9)*.29+noise(v*19,seed+1)*.14+noise(v*49,seed+5)*.051);
      return [rid(x),Math.max(-1,Math.min(1,(rid(x+.002)-rid(x-.002))*128))];
    });
    for(let iy=0;iy<rh;iy++){
      const y=.39+(iy+.5)/rh*(shore-.39);let k=3;while(k>=0&&y<profiles[k][0])k--;
      if(k<0)continue;
      const [ry,slope]=profiles[k],d=(y-ry)*12,seed=layers[k][2];
      const bend=x*25+d*.81+noise(x*7,d*1.8+seed)*2.9;
      const fold=noise(bend,d*1.75+seed),strata=noise(bend*3.8,d*7.1+seed);
      let light=Math.max(.02,Math.min(.98,.46-slope*.32+.49*(fold-.5)+.16*(strata-.5)+.16*Math.exp(-d*5)));
      const a=layers[k][3],b=layers[k][4],p=(iy*rw+ix)*4;
      for(let j=0;j<3;j++)pixels[p+j]=a[j]+(b[j]-a[j])*light;
      pixels[p+3]=Math.min(255,Math.max(0,(y-ry)*rh/(shore-.39)*255+100));
    }
  }
  brush.putImageData(raster,0,0);c.drawImage(scratch,0,.39*h,w,(shore-.39)*h);
  const water=c.createLinearGradient(0,shoreY,0,h);water.addColorStop(0,"#b3acaf");water.addColorStop(.34,"#8297a6");water.addColorStop(1,"#314f67");
  c.fillStyle=water;c.fillRect(0,shoreY,w,h-shoreY);
  // Reflect the shoreline actually above this part of the lake, then break its
  // reflection at progressively longer wavelengths towards the foreground.
  c.save();c.globalAlpha=.39;
  for(let yy=shoreY;yy<h;yy+=2){
    const u=(yy-shoreY)/h,dy=Math.min(shoreY-1,Math.round(u*h*.64)),shift=h*u*.031*(noise(u*197,4)-.5);
    c.drawImage(canvas,0,shoreY-1-dy,w,1,shift-1,yy,w+2,2);
  }c.restore();
  // Distant coves descend irregularly into the lake. Mirror the headlands
  // vertically around their own waterline to connect land and water.
  for(let k=0;k<3;k++){
    const left=k%2===0,edge=left?0:w,reach=w*(k===0?.59:k===1?.43:.25),sgn=left?1:-1;
    const path=new Path2D(),line=h*(shore+.006+k*.018),shade=["#697f8c","#5c7483","#516d78"][k];
    path.moveTo(edge,line);
    for(let i=0;i<=110;i++){const t=i/110,u=edge+sgn*reach*t,fall=(1-t)**1.18;
      const top=line-h*fall*(.027+(k+1)*.008+.051*noise(t*8,81+k)+.012*noise(t*36,30+k));
      path.lineTo(u,top);
    }
    path.bezierCurveTo(edge+sgn*reach*.81,line+.001*h,edge+sgn*reach*.29,line+.014*h,edge,line+.009*h);path.closePath();
    c.save();c.translate(0,line*1.63);c.scale(1,-.63);c.globalAlpha=.29;c.fillStyle=shade;c.fill(path);c.restore();
    const bank=c.createLinearGradient(0,line-h*.15,0,line+h*.016);bank.addColorStop(0,shade);bank.addColorStop(.81,shade);bank.addColorStop(1,"#83959e");c.fillStyle=bank;c.fill(path);
    c.save();c.clip(path);for(let j=0;j<100;j++){
      const u=rnd(),x=edge+sgn*reach*u,y=line-h*rnd()*.068*(1-u),span=h*(.002+.012*rnd());c.strokeStyle=j%3?"#d9c5aa36":"#314d6226";c.lineWidth=.6+h*.0003;
      c.beginPath();c.moveTo(x,y);c.lineTo(x+sgn*span,y+span*.12);c.stroke();
    }c.restore();
  }
  c.save();c.translate(w*.91,h*.729);c.scale(h,h);
  // A Romanesque sea gate, with real openings, stone voussoirs and a shaded return.
  const stone="#607286",trim="#b9a8a1",shade="#4d6075";
  function archway(x,y,span,height){
    const pi=Math.PI,step=span/7,r=step*.40,cy=y+height*.62;
    c.beginPath();c.rect(x,y,span,height);
    for(let i=0;i<7;i++){const mx=x+step*(i+.5);c.moveTo(mx-r,y+height+.001);c.lineTo(mx-r,cy);c.arc(mx,cy,r,pi,pi*2);c.lineTo(mx+r,y+height+.001);c.closePath();}
    c.fillStyle=stone;c.fill("evenodd");
    for(let i=0;i<7;i++){
      const mx=x+step*(i+.5);c.strokeStyle="#a8a09e";c.lineWidth=.0018;c.beginPath();c.arc(mx,cy,r+.002,pi,pi*2);c.stroke();
      for(let k=1;k<=7;k++){let a=pi+k*pi/8;c.strokeStyle=shade;c.lineWidth=.0006;c.beginPath();c.moveTo(mx+Math.cos(a)*r,cy+Math.sin(a)*r);c.lineTo(mx+Math.cos(a)*(r+.004),cy+Math.sin(a)*(r+.004));c.stroke();}
      c.fillStyle=shade;c.fillRect(mx+r,cy,.003,height*.36);
    }
    c.fillStyle=trim;c.fillRect(x,y-.002,span,.002);c.fillStyle=shade;c.fillRect(x,y+.002,span,.002);
  }
  archway(-.36,-.025,.30,.043);
  function watch(x,base,hg){
    c.save();c.translate(x,base);c.scale(hg,hg);
    const wall=c.createLinearGradient(-.026,0,.026,0);wall.addColorStop(0,"#536779");wall.addColorStop(.38,"#87909a");wall.addColorStop(.66,"#a09997");wall.addColorStop(1,"#5e6f82");
    c.fillStyle=wall;c.fillRect(-.023,-.083,.047,.084);
    for(let j=1;j<8;j++){c.strokeStyle="#44576f52";c.lineWidth=.0006;c.beginPath();c.moveTo(-.023,-.01*j);c.lineTo(.024,-.01*j);c.stroke();}
    c.fillStyle=shade;c.fillRect(-.028,-.086,.055,.005);c.fillStyle=trim;c.fillRect(-.028,-.087,.055,.0016);
    c.beginPath();c.moveTo(-.033,-.088);c.quadraticCurveTo(-.012,-.107,0,-.139);c.lineTo(.033,-.088);c.fillStyle="#4d5d76";c.fill();
    c.beginPath();c.moveTo(0,-.138);c.lineTo(.012,-.090);c.lineTo(.032,-.088);c.fillStyle="#7e8290";c.fill();
    for(let j=0;j<3;j++){const t=(j-1)*.011;c.fillStyle=j===1?"#f3c990":"#455b70";c.beginPath();c.moveTo(t-.0027,-.049);c.lineTo(t-.0027,-.065);c.quadraticCurveTo(t,-.071,t+.0027,-.065);c.lineTo(t+.0027,-.049);c.fill();}
    c.restore();
  }watch(-.065,.012,.60);watch(-.018,.008,.77);watch(.052,.010,.46);
  c.restore();
  for(let i=0;i<640;i++){
    const x=rnd(),dy=rnd()**1.5,y=shore+dy*.255,glint=Math.exp(-Math.abs(x-.83)*10);
    c.strokeStyle=i%5?"rgba(228,208,192,"+(.033+.20*glint*rnd())+")":"rgba(36,71,89,.15)";
    c.lineWidth=.35+h*.0010*dy;c.beginPath();c.moveTo(x*w,y*h);c.lineTo(x*w+h*(.002+.035*dy*rnd()),y*h);c.stroke();
  }
  // Trees and broken stone at the corners establish the scale of the open water.
  function coastLine(x){return h*(.964-.086*Math.pow(Math.abs(2*x-1),2)+.024*noise(x*17,91)-.036*noise(x*7,73));}
  c.beginPath();c.moveTo(0,h);for(let x=0;x<=w+2;x+=2)c.lineTo(x,coastLine(x/w));c.lineTo(w,h);c.fillStyle="#334b5c";c.fill();
  for(let i=0;i<Math.min(520,w*.37);i++){
    const x=rnd(),edge=Math.abs(2*x-1);if(edge<.41)continue;
    const base=coastLine(x),size=h*(.009+.036*rnd()*edge**2);
    c.fillStyle=i%3?"#384c58":"#41545c";c.beginPath();c.moveTo(x*w,base-size);
    for(let k=0;k<8;k++)c.lineTo(x*w+size*.19*(k+1)/8*(.8+.2*rnd()),base-size+size*(k+1)/8);
    c.lineTo(x*w,base+2);for(let k=7;k>=0;k--)c.lineTo(x*w-size*.18*k/8,base-size+size*k/8);c.fill();
  }
}
export function harbourPainter(canvas){
  let worker=null,last=0;
  const ctx=canvas.getContext("2d");
  function stop(){if(worker){worker.terminate();worker=null;}last++;}
  function paint(width,height){
    stop();const ticket=last;
    if(typeof Worker==="undefined"||typeof OffscreenCanvas==="undefined"){paintHarbour(canvas);return;}
    const body="self.onmessage=e=>{const c=new OffscreenCanvas(e.data[0],e.data[1]);("+paintHarbour.toString()+")(c);const b=c.transferToImageBitmap();self.postMessage(b,[b]);};";
    const url=URL.createObjectURL(new Blob([body],{type:"text/javascript"}));
    try{
      worker=new Worker(url);worker.onmessage=e=>{if(ticket===last)ctx.drawImage(e.data,0,0);e.data.close();if(ticket===last)stop();};
      worker.onerror=()=>{if(ticket===last){stop();paintHarbour(canvas);}};
      worker.postMessage([width,height]);
    }catch{stop();paintHarbour(canvas);}finally{URL.revokeObjectURL(url);}
  }
  return {paint,stop};
}
