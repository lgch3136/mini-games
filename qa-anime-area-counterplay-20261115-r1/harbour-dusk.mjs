import {dialGeometry} from "./armillary-dial.mjs?v=courtface1";
// One deterministic panorama per resize. The clockwork, particles, performer
// and sky current have independent motion. No downloaded background or atlas.
export function paintHall(canvas,pivot){
  const g=canvas.getContext("2d",{willReadFrequently:true}),w=canvas.width,h=canvas.height;
  const {x:cx,y:cy,r}=dialGeometry(w,h,pivot),tau=Math.PI*2;
  let seed=44041;
  const dice=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function stops(t,col){for(const [a,c] of col)t.addColorStop(a,c);return t;}
  function wash(y,z,col){return stops(g.createLinearGradient(0,y,0,z),col);}
  function path(pts,fill,stroke,size){
    g.beginPath();g.moveTo(...pts[0]);for(let i=1;i<pts.length;i++)g.lineTo(...pts[i]);
    if(fill){g.closePath();g.fillStyle=fill;g.fill();}
    if(stroke){g.strokeStyle=stroke;g.lineWidth=size;g.stroke();}
  }
  function mist(x,y,a,b,ink){
    g.save();g.translate(x,y);g.scale(a,b);
    g.fillStyle=stops(g.createRadialGradient(0,0,0,0,0,1),[[0,ink],[1,ink.slice(0,7)+"00"]]);
    g.fillRect(-1,-1,2,2);g.restore();
  }
  g.fillStyle=wash(0,h,[[0,"#060f26"],[.29,"#123358"],[.49,"#46779a"],[.644,"#a7969b"],[.70,"#ffbf91"],[1,"#14223c"]]);g.fillRect(0,0,w,h);
  mist(cx,cy-.16*r,1.2*r,1.25*r,"#458db1a1");
  mist(cx-.48*r,cy+.33*r,1.22*r,.84*r,"#ffc08d7b");
  // Stars accumulate in two irregular, oblique dust bands.
  for(let i=0;i<1360;i++){
    const x=cx+(dice()-.5)*r*4.4,t=(x-cx)/r;
    const y=i%3?h*dice()*.64:h*(.32-.13*t+.11*(dice()+dice()+dice()-1.5)+.05*Math.sin(3*t));
    const size=(.16+dice()**8*1.6)*h/630;
    g.fillStyle=i%3?"#c2eeff90":"#ffe3aebb";g.fillRect(x,y,size,size);
    if(size>h*.0023)mist(x,y,size*5,size*5,"#d4ecff50");
  }
  for(let i=0;i<83;i++){
    const x=cx+(dice()-.5)*r*4,a=(x-cx)/r;
    const y=h*(.41-.125*a+.19*dice()+.034*Math.sin(a*5));
    mist(x,y,r*(.09+dice()*.47),r*(.024+dice()*.075),i%3?"#83c5dc1d":"#ffd2a92c");
  }
  g.save();g.globalCompositeOperation="screen";
  for(let i=0;i<36;i++){
    const x=cx+r*(.60+dice()*.89),start=-.18*h,dx=.03*r+dice()**4*r*.31;
    path([[x,start],[x+dx,start],[x-.54*h+dx*1.44,h*.87],[x-.54*h,h*.87]],
      wash(0,h*.86,[[0,"#d7eafa00"],[.36,i%3?"#b7d7ff05":"#ffe0c410"],[1,"#ffc69a00"]]));
  }
  g.restore();
  // Split every mountain interval recursively. Each cliff receives a lit
  // crest, a darker downward plane and ravines of decreasing width.
  function ridge(row,base,amplitude,top,low,glint){
    const peaks=[];
    function cliff(x,y,X,Y,n,noise){
      if(!n){peaks.push([x,y]);return;}
      const a=.37+dice()*.26;
      const mid=y+(Y-y)*a+noise*(dice()-.52);
      cliff(x,y,x+(X-x)*a,mid,n-1,noise*.57);cliff(x+(X-x)*a,mid,X,Y,n-1,noise*.57);
    }
    const width=h*.22;
    function summit(x){return h*(base-amplitude*(.34+.43*Math.cos(x/h*8+row)+.38*dice()));}
    let last=summit(0);
    for(let x=-width;x<=w;x+=width){
      const end=summit(x+width);
      cliff(x,last,x+width,end,6,amplitude*h*.48);last=end;
    }
    path([...peaks,[w,h],[0,h]],wash(h*(base-amplitude),h,[[0,top],[1,low]]));
    for(let i=0;i+5<peaks.length;i+=3){
      const [x,y]=peaks[i],p=peaks[i+3],depth=h*(.016+dice()*.11);
      if(p[1]>y)path([[x,y],peaks[i+1],peaks[i+2],p,[x+depth*(dice()-.8),y+depth]],glint);
    }
    return peaks;
  }
  ridge(1,.668,.112,"#776e88","#dfb29d","#ffd6b055");
  mist(cx, .664*h,1.65*r,.18*h,"#ffd2afab");
  const middle=ridge(4,.764,.16,"#394566","#658497","#e5c2b63c");
  function keep(x,y,s){
    g.save();g.translate(x,y);g.scale(s,s);
    const wall="#263450",edge="#7f7180";
    for(let k=0;k<3;k++){
      const b=-.26*k,rx=.25-.039*k;
      g.fillStyle=wall;g.fillRect(-rx,b-.32,rx*2,.38);
      g.fillStyle=edge;g.fillRect(rx*.56,b-.31,rx*.44,.34);
      for(let j=-2;j<=2;j++){
        g.fillStyle=j%2?"#ffcc88":"#f9ac63";
        g.fillRect(j*rx*.34-.018,b-.22,.034,.102);
      }
      const roof=[[-rx*1.68,b-.36],[-rx*1.33,b-.33],[-rx*.32,b-.47],[0,b-.58],[rx*.32,b-.47],[rx*1.33,b-.33],[rx*1.68,b-.36],[rx*1.33,b-.274],[-rx*1.33,b-.274]];
      path(roof,"#243049");path(roof.slice(0,7),null,"#ffce91",.013);
    }
    path([[0,-.84],[-.017,-1.18],[0,-1.46],[.019,-1.18]],wall);
    g.restore();mist(x,y-s*.43,s*.56,s*.41,"#ffb77034");
  }
  for(const [offset,scale] of [[-1.22,.116],[-1.43,.067],[.85,.076],[1.088,.148],[1.34,.053],[-.96,.052]]){
    const x=cx+offset*r,peak=middle.reduce((p,q)=>Math.abs(q[0]-x)<Math.abs(p[0]-x)?q:p);
    keep(x,peak[1]+h*.019,scale*h);
  }
  for(let i=0;i<36;i++){
    const x=cx+(dice()-.5)*r*3.6,y=(.667+.116*dice())*h;
    mist(x,y,h*(.16+.42*dice()),h*(.005+.03*dice()),i%3?"#d9c3b84a":"#ffe0ae66");
  }
  const far=ridge(5,.875,.204,"#1b2a45","#273952","#e8d2bd26");
  for(let i=0;i<far.length-1;i+=2){
    const [x,y]=far[i],d=(.004+.048*dice()**3)*h;
    path([[x-d*.18,y+.003*h],[x,y-d],[x+d*.22,y+.003*h]],"#1b2b42d9");
  }
  for(let i=0;i<55;i++)mist(cx+(dice()-.5)*r*3.5,h*(.799+.09*dice()),r*dice(),r*.084*dice(),"#89b3cd32");
  // Thin light catcher beneath the moving brass bezel.
  for(const [rad,width,ink] of [[1.033,.0023,"#efd8a76c"],[1.048,.001,"#ffe1b56a"],[.92,.002,"#faddad99"],[.90,.001,"#ffefde48"]]){
    g.strokeStyle=ink;g.lineWidth=r*width;g.beginPath();g.arc(cx,cy,r*rad,0,tau);g.stroke();
  }
  g.fillStyle=wash(h*.66,h,[[0,"#10253a00"],[.73,"#101b2b9f"],[1,"#060e1b"]]);g.fillRect(0,h*.66,w,h*.34);
  const shade=stops(g.createLinearGradient(0,0,w,0),[[0,"#06111ef2"],[.18,"#0a1a3272"],[pivot,"#09183100"],[.58,"#101e312a"],[1,"#061222e8"]].sort((a,b)=>a[0]-b[0]));
  g.fillStyle=shade;g.fillRect(0,0,w,h);
}
