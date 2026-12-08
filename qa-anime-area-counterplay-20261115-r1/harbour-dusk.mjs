// Paint the architecture once into the displayed canvas whenever its physical size changes.
export function paintHall(canvas,pivot){
  const g=canvas.getContext("2d"),w=canvas.width,h=canvas.height;
  const tau=2*Math.PI,portrait=pivot===.5,cx=w*(pivot??.38),cy=h*(portrait?.41:.43);
  const r=Math.min(h*.505,w*(portrait?.53:.37)),floor=h*.775;
  let seed=67129;
  function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
  function gradient(x,y,X,Y,stops){const a=g.createLinearGradient(x,y,X,Y);stops.forEach(([p,c])=>a.addColorStop(p,c));return a;}
  function halo(x,y,rad,stops){const a=g.createRadialGradient(x,y,0,x,y,rad);stops.forEach(([p,c])=>a.addColorStop(p,c));g.fillStyle=a;g.fillRect(x-rad,y-rad,2*rad,2*rad);}
  function line(x,y,X,Y,ink,weight){g.strokeStyle=ink;g.lineWidth=weight;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke();}
  function arc(rad,start,end,ink,weight){g.beginPath();g.arc(cx,cy,rad,start,end);g.strokeStyle=ink;g.lineWidth=weight;g.stroke();}
  function poly(points,fill){g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=fill;g.fill();}
  const bg=gradient(0,0,0,h,[[0,"#080f21"],[.40,"#172a40"],[.72,"#34515c"],[1,"#101f31"]]);
  g.fillStyle=bg;g.fillRect(0,0,w,h);
  halo(cx,cy,r*1.65,[[0,"#67929a"],[.45,"#315268"],[.83,"#18293d88"],[1,"#16253700"]]);
  // A night sky seen through a deep brass instrument. All blue light originates inside the aperture.
  g.save();g.beginPath();g.arc(cx,cy,r*.927,0,tau);g.clip();
  const sky=gradient(0,cy-r,0,cy+r,[[0,"#11233c"],[.48,"#345871"],[.78,"#71868a"],[1,"#afb2a1"]]);
  g.fillStyle=sky;g.fillRect(cx-r,cy-r,2*r,2*r);
  halo(cx+r*.34,cy-r*.35,r*.88,[[0,"#e2dbb4a1"],[.14,"#97c2c29c"],[.48,"#73a1ac44"],[1,"#83baba00"]]);
  for(let i=0;i<8;i++){
    const x=cx+(random()-.5)*r*2,y=cy-r*.55+random()*r*.82;
    g.save();g.translate(x,y);g.scale(1,.13+random()*.1);g.rotate(-.09);
    halo(0,0,r*(.4+random()*.65),[[0,"#ced6bd21"],[.48,"#b0cad414"],[1,"#a8c1c800"]]);g.restore();
  }
  for(let i=0;i<320;i++){const x=cx+(random()*2-1)*r,y=cy+(random()*1.56-.99)*r,a=random();
    g.fillStyle="rgba(239,230,199,"+(.14+a*.58)+")";const k=(.001+.0023*a*a)*r;g.fillRect(x,y,k,k);
    if(a>.977){line(x-2.8*k,y,x+2.8*k,y,"#f7ddab9c",k*.5);line(x,y-2.8*k,x,y+2.8*k,"#f7ddab9c",k*.5);}
  }
  // Fine astronomical engraving appears behind the distant skyline.
  g.save();g.translate(cx,cy);g.rotate(-.32);
  for(let i=0;i<3;i++){g.beginPath();g.ellipse(0,0,r*(.60+i*.16),r*(.23+i*.16),0,Math.PI*.81,tau*1.17);g.strokeStyle=i===1?"#e3ce9b6a":"#d9ccaa32";g.lineWidth=Math.max(.7,r*.002);g.stroke();}
  g.restore();
  const mx=cx+r*.40,my=cy-r*.39,mr=r*.084;
  halo(mx,my,mr*2.8,[[0,"#f8e6bd7f"],[.44,"#e8d6a44a"],[1,"#ecdfab00"]]);
  g.save();g.beginPath();g.arc(mx,my,mr,0,tau);g.clip();g.fillStyle="#e4dbbc";g.fillRect(mx-mr,my-mr,mr*2,mr*2);
  for(let i=0;i<50;i++){g.beginPath();g.arc(mx+(random()*2-1)*mr,my+(random()*2-1)*mr,mr*random()*.18,0,tau);g.fillStyle="#88989824";g.fill();}
  g.beginPath();g.arc(mx+mr*.44,my-mr*.21,mr*.98,0,tau);g.fillStyle="#7495a0";g.fill();g.restore();
  const mountainInk=["#80959e","#637d8b","#466273"];
  for(let layer=0;layer<3;layer++){
    const ridge=[];let fine=0;
    for(let i=0;i<=170;i++){
      const f=i/170,fold=Math.sin(f*17.2+layer*2.4)+.37*Math.sin(f*41.9+layer);
      fine=fine*.67+(random()-.5)*.014;
      ridge.push([cx-r+2*r*f,cy+r*(.38+layer*.147+.070*fold+.021*Math.sin(f*73+layer)+fine)]);
    }
    poly([[cx-r,cy+r],...ridge,[cx+r,cy+r]],mountainInk[layer]);
    for(let i=2;i<ridge.length-2;i++){
      const [x,y]=ridge[i],[xx,yy]=ridge[i+1];
      if(yy>y)poly([[x,y],[xx,yy],[x-r*(.024+.012*random()),y+r*(.09+.06*random())]],"#c5d4d21b");
    }
  }
  g.fillStyle=gradient(0,cy+r*.47,0,cy+r*.76,[[0,"#b5c5bd00"],[1,"#a5b7bd25"]]);
  g.fillRect(cx-r,cy+r*.47,2*r,r*.41);
  g.restore();
  const bronze=gradient(cx-r,cy-r,cx+r,cy+r,[[0,"#27323d"],[.16,"#a68a62"],[.27,"#f2d69a"],[.40,"#786650"],[.61,"#424544"],[.77,"#c0a274"],[1,"#3a4751"]]);
  arc(r*.968,0,tau,"#111e2c",r*.083);arc(r*.974,0,tau,bronze,r*.066);
  arc(r*.944,0,tau,"#e2c894",r*.006);arc(r*.986,0,tau,"#283441",r*.011);
  arc(r*1.022,0,tau,"#857c65",r*.008);
  for(let i=0;i<120;i++){
    const a=i*tau/120,major=i%10===0,minor=i%5===0;
    const inner=r*(major?.947:minor?.954:.966),outer=r*.980;
    line(cx+Math.cos(a)*inner,cy+Math.sin(a)*inner,cx+Math.cos(a)*outer,cy+Math.sin(a)*outer,major?"#342d28":"#363637ab",r*(major?.006:.0024));
    if(major){g.save();g.translate(cx+Math.cos(a)*r*1.024,cy+Math.sin(a)*r*1.024);g.rotate(a);
      poly([[-.018*r,0],[0,-.008*r],[.018*r,0],[0,.008*r]],"#e5c58e");g.restore();}
  }
  // Curved ribs, their bevels, and fluted piers belong to the same perspective.
  for(const side of [-1,1]){
    const x=cx+side*r*1.17,k=r*.064;
    g.fillStyle=gradient(x-k,0,x+k,0,[[0,"#111d2b"],[.22,"#46515a"],[.31,"#8e8977"],[.36,"#34414e"],[.77,"#253244"],[1,"#111d2d"]]);
    g.fillRect(x-k,0,2*k,floor);
    for(const f of [-.48,-.11,.4])line(x+k*f,h*.06,x+k*f,floor,"#a3a28939",r*.004);
    for(const t of [.11,.67,.736]){const y=h*t;poly([[x-k*1.4,y],[x+k*1.4,y],[x+k*1.18,y+k*.25],[x-k*1.18,y+k*.25]],bronze);}
    g.save();g.beginPath();g.moveTo(x,floor*.75);g.bezierCurveTo(x,floor*.37,cx+side*r*1.12,cy-r*.67,cx+side*r*.72,cy-r*1.12);g.lineWidth=r*.049;g.strokeStyle="#273543";g.stroke();g.lineWidth=r*.007;g.strokeStyle="#a297785e";g.stroke();g.restore();
  }
  const stone=gradient(0,floor,0,h,[[0,"#233a4c"],[.14,"#3d5261"],[.47,"#293c4d"],[1,"#121f30"]]);g.fillStyle=stone;g.fillRect(0,floor,w,h-floor);
  g.save();g.beginPath();g.rect(0,floor,w,h-floor);g.clip();
  g.save();g.translate(cx,floor);g.scale(1,.18);halo(0,r*.34,r*1.30,[[0,"#d4c7a66e"],[.44,"#9eaea833"],[1,"#a2adad00"]]);g.restore();
  const vanY=floor-h*.085;
  for(let j=-12;j<=12;j++){const x=cx+j*r*.35;line(cx,vanY,x,h,"#15263586",Math.max(.7,r*.003));}
  for(let i=0;i<7;i++){const y=floor+(h-floor)*(i/6)**2;line(0,y,w,y,"#84969a36",Math.max(.7,r*.002));}
  g.restore();
  for(const t of [.003,.014])line(0,floor+h*t,w,floor+h*t,t<.01?"#c1b08a9a":"#142333aa",h*.002);
  g.fillStyle=gradient(0,0,w,0,[[0,"#101c2e35"],[.26,"#101c2e00"],[.50,"#101c2e00"],[.72,"#12223765"],[1,"#081425cb"]]);g.fillRect(0,0,w,h);
}
