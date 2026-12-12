// Hero-select garments. The fitted world and sleeves use the same sixteen
// joints as the original figure. Each stitch receives the weights of the
// cloth it sits on, so the arms can rise without stretching a strip of shirt.
const tau=2*Math.PI,{sin,cos,exp,sqrt}=Math;
const saturate=v=>Math.max(0,Math.min(1,v));
const smooth=(a,b,x)=>{let k=saturate((x-a)/(b-a));return k*k*(3-2*k)};
const bell=(x,s)=>exp(-x*x/(s*s));
const lerp=(a,b,t)=>a+(b-a)*t,power=(x,p)=>Math.sign(x)*Math.abs(x)**p;

// Monotone cubic slopes keep a highlight continuous without overshooting a
// narrow cuff. Rows are height, horizontal radius, front, back and x offset.
function curve(rows) {
  const last=rows.length-1;
  const slopes=rows.map((r,i)=>r.map((v,k)=>{
    if(k===0)return 1;
    const prev=i?(v-rows[i-1][k])/(r[0]-rows[i-1][0]):0;
    const next=i<last?(rows[i+1][k]-v)/(rows[i+1][0]-r[0]):0;
    if(i===0||i===last)return i?prev:next;
    return prev*next>0?2*prev*next/(prev+next):0;
  }));
  return y=>{
    let i=0;while(i<last-1&&rows[i+1][0]<y)i++;
    const a=rows[i],b=rows[i+1],w=b[0]-a[0],t=saturate((y-a[0])/w),r=1-t;
    return a.map((v,j)=>v+(b[j]-v)*t*t*(3-2*t)+w*t*r*(slopes[i][j]*r-slopes[i+1][j]*t));
  };
}
export const cutLine={0:562,2:514,4:554,5:391};

export function patternTools(T,sew,near){
  const v=(...p)=>new T.Vector3(...p),segments=near?40:18;
  const bead=(p,size,color,gloss,bone)=>sew(new T.SphereGeometry(1,near?14:8,near?9:5),v(...p),v(...size),color,gloss,bone);
  function cord(path,width,col,gloss=.25,bone=2,loop=false){
    const arc=new T.CatmullRomCurve3(path.map(pt=>v(...pt)),loop);
    const seg=loop?segments:Math.max(3,(path.length-1)*(near?4:2));
    sew(new T.TubeGeometry(arc,seg,width,near?7:4,loop),v(),v(1,1,1),col,gloss,bone);
  }
  return {bead,cord};
}
export function cutCostume(T,id,anchors,height,{sew,v,cord,bead}){
  const stretch=1000/height;
  const poly=(p,ix,color,rough,bone,loopSize=0,tints=null)=>{
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
    geo.setIndex(ix);geo.computeVertexNormals();
    if(tints)geo.setAttribute('tint',new T.Float32BufferAttribute(tints,1));
    if(loopSize){
      const normal=geo.attributes.normal,tmp=v(),tmp2=v();
      for(let i=0;i<normal.count;i+=loopSize+1){
        tmp.fromBufferAttribute(normal,i).add(tmp2.fromBufferAttribute(normal,i+loopSize)).normalize();
        for(const j of [i,i+loopSize])normal.setXYZ(j,tmp.x,tmp.y,tmp.z);
      }
    }
    sew(geo,v(),v(1,1,1),color,rough,bone);
  };
  function patch(rows,cols,fn,color,bone=2,gloss=.14,tube=false,reverse=false){
    const p=[],ix=[];let tints;
    for(let j=0;j<=rows;j++){
      for(let k=0;k<=cols;k++){
        const vertex=fn(j/rows,k/cols);
        p.push(vertex[0],vertex[1],vertex[2]);
        if(!k&&!j&&vertex.length>3)tints=[];
        if(tints)tints.push(vertex[3]??1);
        if(j&&k){
          const d=j*(cols+1)+k,a=d-2-cols,b=d-1,c=a+1;
          if(reverse)ix.push(a,b,c,b,d,c);else ix.push(a,c,b,c,d,b);
        }
      }
    }
    poly(p,ix,color,gloss,bone,tube?cols:0,tints);
  }
  function sample(n,fn){return Array.from({length:n},(_,i)=>fn(i/n));}
  function roll(fn,w,color,gloss=.18,bind=2,n=26){cord(sample(n,fn),w,color,gloss,bind,true);}
  function trace(fn,w,color,gloss=.18,bind=2,n=12){cord(sample(n+1,x=>fn(x*(n+1)/n)),w,color,gloss,bind);}
  function fit(rows,y,a,dr=0){
    const [,rx,f,b,cx=0]=rows(y);return [cx+(rx+dr)*sin(a),y,(b+f)/2+((f-b)/2+dr)*cos(a)];
  }
  lowerKit(id,anchors,stretch,{patch,roll,trace,cord,bead});
  if(id===3)return; // The wrap and its crest use the fixed-UV gi shell.
  // A few long tension folds and smaller gathering around the belt.
  const waist=[565,0,542,0,573,416][id];
  const shoulder=[780,0,801,0,765,636][id];
  const torso=(x,y,z)=>[1,2,1-smooth(waist-21,shoulder-67,y)];
  const fabric=(y,a,m=1)=>{
    const side=sin(a),depth=cos(a),t=(y-waist)/(shoulder-waist);
    const pinch=bell(t-.14,.23),blade=bell(t-.71,.21);
    const diagonal=y+side*34-7*cos(4*a+1.2*t);
    return m*(.56*sin(a*11+3*t)+.36*sin(a*15-1.5*t)
      +pinch*(1.91*sin(.18*diagonal+.5*sin(6*a))+.72*sin(.33*diagonal))
      +blade*(side**2)*2.48*sin(.11*diagonal+6*a)
      -2.1*bell(t-.57,.32)*bell(Math.abs(side)-.76,.081)
      +1.12*bell(t-.77,.27)*Math.abs(depth)*sin(5*a+4*t));
  };
  function front(rows,x,y,offset=0,back=false,fold=1){
    const [,r]=rows(y),sn=Math.max(-.995,Math.min(.995,x/r)),a=back?Math.PI-Math.asin(sn):Math.asin(sn);
    const z=fit(rows,y,a,fold*fabric(y,a))[2];
    return [x,y,z+offset*(back?-1:1)];
  }
  function shell(rows,lo,hi,color,bind=torso,fold=1){
    const assign=(y,a,offset=0)=>fit(rows,y,a,offset+fabric(y,a,fold));
    patch(65,84,(t,u)=>assign(lo+(hi-lo)*t,tau*(u-.5)),color,bind,.125,true);
    return assign;
  }
  function stamp(fn,rx,ry,col,r=1,bind=torso,gloss=.2){
    patch(3,46,(v,u)=>fn(rx*cos(tau*u)*v,ry*sin(tau*u)*v,r),col,bind,gloss,true,true);
  }
  function button(p,r,bind=torso){
    const [x,y,z]=p;
    bead([x,y,z],[r+.95,r+.95,r*.46],0x472538,.17,bind);
    bead([x,y,z+.76],[r,r,r*.68],0xc48839,.83,bind);
    bead([x,y+.2,z+1.3],[r*.78,r*.78,r*.66],0xf6ca6e,.93,bind);
  }
  function seamedPanel(A,B,color,bind=torso,depth=0,gloss=.12){
    const l=new T.CatmullRomCurve3(A.map(p=>v(...p))),r=new T.CatmullRomCurve3(B.map(p=>v(...p)));
    const line=(t,u)=>{let pt=l.getPoint(t).lerp(r.getPoint(t),u);pt.z+=depth*sin(u*Math.PI)*sin(t*Math.PI);return pt.toArray();};
    patch(20,8,line,color,bind,gloss);
    return line;
  }
  if(id===0){
    const coat=curve([[535,80,62,-65],[550,86,70,-69],[564,91,72,-72],[588,88,70,-71],
      [626,86,64,-68],[667,89,60,-68],[696,94,59,-69],[729,97,54,-70],[765,98,47,-65],
      [785,95,43,-62],[798,78,37,-53],[808,52,30,-43],[813,32,24,-35]]);
    const charcoal=0x2c2a34;
    const facing=(y,a,k=0)=>fit(coat,y,a,k+fabric(y,a));
    const edge=a=>726-4*cos(2*a)-2.5*cos(4*a);
    const body=(t,u,part)=>{
      const a=tau*(u-.5),cut=edge(a),y=part?cut+(813-cut)*t:535+(cut-535)*t;
      return facing(y,a);
    };
    patch(58,96,(t,u)=>body(t,u,0),0xed7030,torso,.125,true);
    patch(32,96,(t,u)=>body(t,u,1),charcoal,torso,.135,true);
    roll(u=>facing(edge(tau*u),tau*u,.75),1.3,0x3a2f33,.14,torso,48);
    roll(u=>facing(edge(tau*u)+2.1,tau*u,.52),.42,0x585054,.16,torso,48);
    const hem=curve([[531,89,70,-69],[535,92,71,-73],[548,93,74,-74],[555,94,76,-76],[558,94,77,-76]]);
    const cuff=shell(hem,531,558,0x252432,torso,.46);
    for(const y of [534,553,557])roll(u=>cuff(y,tau*u,.73),.95,y===553?0x494452:0x181622,.16,torso);
    // Standing rib-knit collar with a soft staggered opening and inside facing.
    const up=(t,u)=>{
      const a=(u-.5)*tau,fold=1.24*cos(23*a+.14*t),side=sin(a);
      const r=52-12*t+fold*.72+1.8*cos(a*3+1)*sin(t*Math.PI);
      return [side*r,788+49*t-6*cos(a)-3*bell(a,.39),-7+(r-1)*cos(a)+2*t];
    };
    patch(16,138,up,0x262230,2,.14,true);
    const inner=(t,u)=>{const [x,y,z]=up(.51+.49*t,u);return [.88*x,y-.52,.88*z];};
    patch(10,78,inner,0x151520,2,.1,true,true);
    patch(5,138,(t,u)=>{const p=up(1,u);return [p[0]*(1-t*.12),p[1]+sin(t*Math.PI)*1.2,p[2]*(1-t*.12)];},0x3e3948,2,.16,true);
    roll(u=>up(0,u),1.3,0x17141e,.14,2,48);
    // Fastener is cut along the exact folded surface, never a flat billboard.
    const zip=(x,y)=>{
      if(y>=804)return [x,y,42-.25*(y-804)-.011*x*x];
      const p=front(coat,x,y,1.64);if(y>770)p[2]=Math.max(p[2],42.1);
      if(y<574)p[2]=Math.max(p[2],74+4.85*bell(y-555,16));
      return p;
    };
    patch(98,10,(t,u)=>zip(20*(u-.5),534+291*t),0x25232b,torso);
    for(const s of [-1,1]){
      trace(t=>zip(s*9,538+t*276),.86,0x4c4142,.18,torso,30);
      trace(t=>zip(s*2.15,538+t*280),.96,0x746661,.55,torso,32);
      const welt=t=>front(coat,s*(65-10*t),573+43*t,1.46);
      trace(welt,4.18,0x272532,.14);
      trace(t=>{const [x,y,z]=welt(t);return [x+3*s,y,z-.66];},.54,0x533023,.13);
    }
    patch(80,5,(t,u)=>{
      let [x,y,z]=zip((u-.5)*4.9,539+277*t);
      return [x,y,z+1.15+.43*cos(75*Math.PI*t)];
    },0xbcb2a3,torso,.72);
    bead(zip(0,818),[4.8,6.3,3.6],0xb9b3ae,.89,2);
    cord([[-2.1,817,43],[-2.95,804,48],[2.95,804,48],[2.1,817,43]],1.15,0xd9c7af,.89,2);
    // Embroidered back disc with an inset spiral and a raised binding.
    const crest=(x,y,d)=>front(coat,x,729+y,d,true);
    stamp(crest,34.6,34.6,0x81212a,1.68);
    stamp(crest,32.5,32.5,0xc73130,2.63);
    trace(t=>{const a=t*9+.4,r=1+23*t;return crest(r*cos(a),r*sin(a),4);},2.08,0x651828,.15,torso,26);
  }else if(id===2){
    const coat=curve([[487,98,65,-72],[490,100,66,-73],[540,93,64,-67],[609,78,57,-65],
      [651,74,58,-64],[683,80,58,-66],[721,88,59,-69],[768,93,53,-68],[798,95,43,-62],
      [810,88,42,-59],[828,57,38,-50],[837,31,22,-32]]);
    const fabricTop=0x25243d;
    const jacket=shell(coat,487,837,fabricTop);
    roll(u=>jacket(493,tau*u,1),.88,0x3d3c51,.15,torso);
    const collar=(t,u)=>{
      const a=(u-.5)*tau,s=sin(a),c=cos(a);
      const r=56.8+1.74*cos(3*a+.97)-6.1*sin(Math.PI*t)+3.9*t;
      const gathered=3.53*bell(t-.27-.21*s,.11)-2.26*bell(t-.37-.21*s,.12);
      const y=798+73*t-13*c-1.8*sin(2*a-1)-4.0*c*t+.84*s;
      return [s*(r+gathered),y,-6+(r-5+gathered+.93*sin(4*a+.92))*c];
    };
    patch(32,80,collar,0x27243b,2,.14,true);
    const turn=(t,u)=>{const [x,y,z]=collar(t,u);return [x*.90,y-.35,z*.90];};
    patch(15,80,turn,0x171425,2,.13,true,true);
    // The inside facing continues under the neck. A shorter knit roll
    // keeps this seam visible from above without intersecting the jaw.
    const knit=curve([[820,38,31,-42],[835,34,28,-36],[843,29,25,-34],[845,27,24,-32]]);
    const knitShell=shell(knit,820,845,0x1a1929,2,.12);
    roll(u=>knitShell(844,tau*u,.31),.95,0x363446,.11,2,44);
    patch(7,80,(t,u)=>{const p=collar(1,u);return [p[0]*(1-t*.10),p[1]+sin(t*Math.PI)*1.21,p[2]*(1-t*.10)];},0x37354c,2,.16,true);
    roll(u=>collar(.96,u),.68,0x514e68,.15,2,40);
    for(const s of [-1,1]){
      trace(t=>front(coat,s*(64-22*t),535+51*t,1.65),2.72,0x161827,.13,torso);
      trace(t=>front(coat,s*(67-22*t),535+51*t,1.65),.61,0x45455c,.16,torso);
      trace(t=>front(coat,s*3.6,495+291*t,1.20),.89,s===1?0x141125:0x33324c,.2,torso,35);
      trace(t=>{const a=.5+s*.009;const p=collar(t,a);p[2]+=1.;return p;},.83,s===1?0x141524:0x44425c,.18,2,18);
    }
  }else if(id===5){
    const coat=curve([[357,101,80,-86],[364,111,81,-87],[413,106,79,-88],[475,97,73,-81],
      [509,89,68,-77],[536,89,68,-77],[574,95,62,-79],[605,99,56,-77],[635,101,47,-75],
      [648,95,45,-70],[664,69,35,-61],[675,41,32,-45]]);
    const navy=0x303f74;
    const jacket=shell(coat,357,675,navy,torso,.66);
    const lapel=(x,y,z)=>front(coat,x,y,z,false,.66);
    for(const s of [-1,1]){
      const line=seamedPanel([lapel(0,525,2.6),lapel(0,617,3.8),lapel(0,668,3.9)],[lapel(0,525,2.6),lapel(s*26,617,3.5),lapel(s*46,668,3.2)],0xf2edeb,2,1);
      const peak=seamedPanel([lapel(0,520,3.4),lapel(19*s,598,5.4),lapel(43*s,662,5.3)],
       [lapel(0,520,3.7),lapel(43*s,579,5.7),lapel(61*s,612,4.8),lapel(s*45,619,4.7)],0x374b84,2,2.1);
      trace(t=>peak(t,.99),1.18,0x172741,.12);
      trace(t=>peak(t,.904),.46,0x627198,.13);
      const facing=seamedPanel([lapel(21*s,603,6.4),lapel(38*s,662,5.7)],[lapel(62*s,622,5.6),lapel(49*s,659,4.9)],0x34487c,2,2);
      trace(t=>facing(t,1),.77,0x14213c);
      const flap=(t,u)=>lapel(s*(47+42*u),428+18*t-3*u,2.3+t);
      patch(5,14,flap,0x344778,torso);
      trace(t=>flap(.033,t),1.12,0x1e2b49,.18,torso);
    }
    const shirt=curve([[642,52,50,-49],[664,46,45,-49],[682,40,41,-42]]);
    const stand=shell(shirt,642,682,0xe9edf8,2,.24);
    roll(u=>stand(680.7,tau*u,.3),1.53,0xfcfcfc,.18,2,36);
    // Tuck both collar leaves into the lapels. The shirt returns to the neck.
    patch(6,46,(t,u)=>stand(682-.73*t,u*tau,-15*t),0xe0dce3,2,.14,true);
    for(const s of [-1,1]){
      const leaf=seamedPanel([[s*1,650,54],[s*18,662,45],[s*29,679,32]],
        [[s*26,631,56],[s*39,659,41],[s*29,679,32]],0xfffaf4,2,1.1);
      trace(t=>leaf(t,.98),.67,0xe1e3eb,.12,2);
    }
    for(let y of [504,449])button(lapel(1,y,3.95),6.58);
    for(const s of [-1,1]){
      patch(18,40,(t,u)=>{
        const a=u*tau,k=.175+.825*t;
        const r=7+15*t-2*bell(t-.87,.32)-6*t**12;
        const pinch=2.25*sin(3*a+.3)*bell(t-.21,.46);
        return [s*(4+32*t),646+sin(a)*(r+pinch),58.8+(r*.44+pinch)*cos(a)-3*k];
      },0xa51f29,2,.31,true,s>0);
      trace(t=>[s*(4+29*t),648+4*t,66.9-2.7*t],.82,0xdb3846);
    }
    bead([0,647,62],[10.1,11.4,8.2],0xba2428,.34,2);
  }
  if(id===4){
    // A cropped open coat over the sculpted ribcage. The inside return at
    // the cut should be visible when seen past the brim from either side.
    const chest=curve([[558,63,53,-54],[602,64,53,-56],[644,67,55,-59],
      [691,78,57,-62],[718,80,55,-63],[754,77,44,-60],[774,66,38,-53],[786,56,32,-44],[794,38,25,-38],[801,23,17,-33]]);
    const body=(y,a)=>{
      const p=fit(chest,y,a);
      const x=Math.abs(p[0]);
      let muscle=4.13*bell(y-713,23)*bell(x-28,21)-2.31*bell(x,2.8)*bell(y-675,75);
      for(let h of [620,649,676])muscle+=3.5*bell(x-15,13)*bell(y-h,11);
      muscle-=2.7*bell(x-18,8)*bell(y-754+.42*x,4.6);
      p[2]+=muscle*Math.max(0,cos(a));
      return p;
    };
    patch(58,84,(t,u)=>body(558+t*243,(u-.5)*tau),0xe7aa7d,torso,.2,true);
    const chestPoint=(x,y,dz)=>{
      const a=Math.asin(x/chest(y)[1]);
      return [x,y,body(y,a)[2]+dz];
    };
    for(const s of [-1,1]){
      patch(62,9,(t,u)=>{
        const x=s*(t-.5)*74,zz=1.1+.63*sin(u*Math.PI);
        const k=sin(t*19)*sin(t*61)+.73*cos(t*129);
        const y=695+t*69-28+(u-.5)*(9.1+2*k)*sin(t*Math.PI)**.51;
        return chestPoint(x+.63*sin(31*t),y,zz);
      },0xb86256,torso,.17);
      for(let j=0;j<5;j++){
        const t=.18+.14*j;
        trace(v=>chestPoint(s*(t-.5)*74+(v-.5)*7,667+t*69-s*10*(v-.5),2.29),.48,0x97463d,.17,torso,4);
      }
    }
    const coat=curve([[502,119,89,-99],[507,120,89,-103],[554,104,78,-90],[591,88,69,-79],
      [635,78,66,-72],[663,84,65,-72],[706,90,65,-74],[734,92,60,-77],[763,91,51,-71],
      [778,83,44,-63],[790,64,40,-55],[798,46,34,-48],[803,30,24,-37]]);
    const opening=y=>.488+.34*bell(y-505,60)-.134*bell(y-735,55)+.12*bell(y-791,20);
    const edge=(y,a,d=0)=>{
      const p=fit(coat,y,a,d+fabric(y,a,1.28));
      p[1]+=smooth(582,531,y)*(7*sin(6*a)+4*cos(4*a)+13*cos(a));
      return p;
    };
    patch(88,94,(t,u)=>{
      const y=502+301*t,o=opening(y);
      return edge(y,o+u*(tau-2*o));
    },0xbd252d,torso,.125);
    for(const s of [-1,1]){
      const line=(t,offset=0,dr=0)=>{let y=502+t*301;return edge(y,s*(opening(y)+offset),dr);};
      patch(64,8,(t,u)=>line(t,.06*u,-4.2*u),0x661320,torso,.16);
      trace(t=>line(t,.008,.81),1.69,0x851c22,.18,torso,42);
      trace(t=>line(t,.085,.73),.73,0xee6a58,.16,torso,48);
      if(s<0)for(const y of [768,738,707,672,636,603,566,536])button(line((y-502)/301,.15,2.82),5.77);
    }
    const neckline=(a,d=0)=>edge(803,opening(803)+(tau-2*opening(803))*a,d);
    patch(7,56,(t,u)=>{
      const [x,y,z]=neckline(u,-6.6*t);return [x,y+.9*sin(Math.PI*t)-3.4*t,z];
    },0x8a1e26,2,.13);
    trace(t=>neckline(t,.4),1.66,0x831c22,.16,2,44);
    const gold=curve([[547,79,64,-73],[551,82,64,-73],[579,78,64,-70],[595,77,60,-64],[603,72,58,-65]]);
    const sash=(t,u)=>{
      const a=(u-.5)*tau;const y=547+56*t;
      let p=fit(gold,y,a,1.79*sin(t*21+sin(a*4)));
      p[1]+=4.4*sin(a*2)+6.8*sin(a);
      return p;
    };
    patch(35,60,sash,0xefa72f,1,.19,true);
    for(let t of [.17,.45,.82])roll(u=>sash(t,u),1.76,0xffc752,.18,1,38);
    bead([52,577,55],[19,21,13],0xf2ae31,.21,1);
    // Follow the moving thigh at the end of the sash.
    for(let side of [-1,1])patch(21,13,(t,u)=>{
      const wave=sin(t*6.4+side),w=side===1?21:16;
      return [54+(u-.5)*w+t*(38+26*side)+10*wave,
        577-t*(163-26*side)+5.6*sin(tau*u)*t,60+t*22+5.2*sin(tau*u+.41)+3.4*wave];
    },side>0?0xf8b82b:0xe49b25,(x,y)=>[1,13,1-.82*smooth(540,380,y)],.17);
  }

  for(const s of [-1,1]){
    const top=s<0?4:7,fore=top+1;
    const [root,elbow,wrist]=anchors.slice(top,top+3).map(p=>p.clone().multiplyScalar(stretch));
    const py=root.y,ey=elbow.y,wy=wrist.y;
    const x=Math.abs(root.x),b=Math.abs(elbow.x),w=Math.abs(wrist.x);
    const kid=id===5,rolled=id===4;
    const m=kid?1.125:rolled?.993:1;
    const low=wy+(kid?28:rolled?53:id===0?18:12);
    const coatInk=kid?0x303f74:id===2?0x25243d:id===0?0x302c37:0xbf2830;
    const nearInk=kid?0x3a4b80:id===2?0x35324b:id===0?0x413a46:0xd23c37;
    const seamInk=kid?0x1b2a4d:id===2?0x161528:id===0?0x1f1d25:0x841825;
    function limb(x,y,z){
      if(y>py-38)return [top,2,1-.985*smooth(py-38,py+21,y)*(1-.55*smooth(62,120,Math.abs(x)))];
      return [top,fore,smooth(ey-26,ey+22,y)];
    }
    const rolls=rolled?12:0;
    const arm=curve([
      [low,31*m+rolls,43*m,-21*m,w-(low-wy)*.33],
      [low+5,33*m+rolls,44*m+rolls*.5,-25*m-rolls*.5,w-(low+5-wy)*.36],
      [low+18,33*m+rolls*.42,44*m+rolls*.36,-26*m-rolls*.47,w-(low+18-wy)*.36],
      [ey-26,32*m+rolls*.3,43*m,-31*m,b+10],
      [ey-5,29.3*m,40*m,-34*m,b+1.6],
      [ey+8,31*m,39*m,-38*m,b-2.4],
      [ey+42,29.6*m,36*m,-41*m,b-10],
      [py-36,31.1*m,35*m,-49*m,x+12],
      [py-7,33.3*m,34*m,-49*m,x+2.7],
      [py+9,31.6*m,31*m,-46*m,x-1.88],
      [py+20,26.6*m,26*m,-41*m,x-8.48],
      [py+27,20.1*m,19*m,-35*m,x-18.48],
      [py+32,7*m,-1,-18,x-39]
    ]);
    const sleeve=(y,a,extra=0)=>{
      const l=sin(a),c=cos(a);
      const crease=1.86*sin(.238*(y-ey)+2.41*c+.79*sin(3*a))+.93*cos(.44*(y-ey)-3*l);
      const wrinkle=bell(y-ey,29)*crease+.71*bell(y-low-21,21)*sin((y-low)*.23+l*2);
      const cap=bell(y-py+29,40);
      const r=(.79*cos(5*a+.009*y)+.48*sin(9*a-.014*y))*(1-.91*smooth(py-16,py+32,y))+wrinkle
        +cap*(.91*cos(.08*y+5*a)-1.12*bell(s*l-.66,.25));
      const p=fit(arm,y,a,r+extra);
      p[1]-=3.2*c*(1-smooth(low,low+20,y));
      // Drop the deltoid outboard and roll the inner sleeve under the yoke.
      // Do the same for its stitch to avoid a floating highlight when raised.
      p[1]-=smooth(py-15,py+27,y)*((id===2?2.9:kid?4.9:7.18)+3.88*l);
      return p;
    };
    patch(62,44,(t,u)=>{
      const p=sleeve(low+t*(py+32-low),tau*u);
      p[0]*=s;return p;
    },coatInk,limb,.13,true,s<0);
    const get=(y,a,d=0)=>{const p=sleeve(y,a,d);p[0]*=s;return p;};
    roll(u=>get(py-3+10*sin(tau*u),u*tau,.61),.78,nearInk,.17,limb,36);
    roll(u=>get(low+1,u*tau,.68),1.63,seamInk,.17,limb);
    roll(u=>get(low+4.5,u*tau,.64),.56,nearInk,.17,limb);
    // Inner side and rolled cuff form a lined, closed hem even looking up a sleeve.
    patch(5,44,(t,u)=>get(low+3*t,u*tau,-8.4*t),seamInk,fore,.15,true,s>0);
    patch(12,44,(t,u)=>get(low+3+19*t,u*tau,-8.4-7.4*t),seamInk,fore,.15,true,s>0);
    if(rolled){
      for(let j=0;j<2;j++)roll(u=>get(low+4+j*7+1.72*sin(tau*u+j),u*tau,.3),4.32-j*.74,j===0?0xac242d:0xcf3336,.15,limb);
    }
    const handTone=id===4?0xe4a879:id===2?0xeabd9f:id===5?0xf0b992:0xecaf82;
    const width=kid?19.6:id===2?15.8:15;
    const wristTop=low+(rolled?24:18);
    patch(19,30,(t,u)=>{
      const y=wy-7+(wristTop-wy+7)*t;
      const n=(y-wy)/(ey-wy),r=width+4.3*n+2.1*t;
      return [s*(w+(b-w)*n)+r*sin(tau*u),y,10-10*n+1.16*r*cos(tau*u)];
    },handTone,(x,y)=>[fore,fore+1,smooth(wy-7,wy+(rolled?18:12),y)],.22,true);
    if(kid){
      for(let j=0;j<2;j++)button(get(low+10+11*j,1.57,.87),3.4,fore);
      patch(6,29,(t,u)=>[s*(w-4-7*t)+26*sin(u*tau),wy+4+28*t,8+27*cos(u*tau)],0xe8e8ef,fore,.14,true);
    }
    if(id===0&&s===1){
      const disc=(x,y,dz)=>{
        const h=py-49+y;
        return get(h,Math.PI*.5-Math.asin(x/41.),dz);
      };
      stamp(disc,21,21,0x63291c,1.95,top);
      stamp(disc,19,19,0xdc642b,3.41,top);
      trace(t=>{const r=2+12*t;return disc(r*cos(8*t),r*sin(8*t),4.76);},1.8,0x572b24,.19,top,23);
    }
  }
}


// The two outseams and the saddle share a loop. Below the crotch it is an
// individual thigh; above it each leg fans out into half a waistband. Both
// boundary curves use pelvis weights so they still meet during a high kick.
function lowerKit(id,anchors,mm,{patch,roll,trace,cord,bead}){
  const orange=id===0,coat=id===2,denim=id===4,kid=id===5,gi=id===3;
  const opts={
    0:{top:548,rise:469,hem:120,hip:[81,60,-63],base:0xe67332,light:0xff9e49,deep:0x9b4226},
    2:{top:523,rise:461,hem:70,hip:[84,58,-64],base:0x292740,light:0x44415a,deep:0x171628},
    3:{top:610,rise:467,hem:174,hip:[63,55,-45],base:0xed681f,light:0xff9b48,deep:0x9b3218},
    4:{top:565,rise:461,hem:292,hip:[75,53,-57],base:0x355283,light:0x6681ae,deep:0x223863},
    5:{top:397,rise:324,hem:297,hip:[95,61,-75],base:0x4d4954,light:0x716b70,deep:0x2e2a3b}
  }[id];
  const {top,rise,hem,base,light,deep}=opts;
  for(const s of [-1,1]){
    const thigh=s<0?10:13,shin=thigh+1,shoe=thigh+2;
    const [hip,knee,ankle]=anchors.slice(thigh,thigh+3).map(v=>v.clone().multiplyScalar(mm));
    const x0=s*ankle.x,x1=s*knee.x,x2=s*hip.x;
    const centre=y=>y<knee.y?lerp(x0,x1,(y-ankle.y)/(knee.y-ankle.y)):lerp(x1,x2,(y-knee.y)/(hip.y-knee.y));
    const atKnee=(x,y)=>[thigh,shin,smooth(knee.y-39,knee.y+38,y)];
    const atAnkle=(x,y)=>[shin,shoe,smooth(ankle.y-22,ankle.y+24,y)];
    const bind=(x,y,z)=>{
      if(y<knee.y-49)return atAnkle(x,y);
      if(y<knee.y+50)return atKnee(x,y);
      const bridge=Math.max(smooth(rise-38,top-12,y),smooth(rise-35,rise,y)*(1-smooth(.3,29,Math.abs(x))));
      return [thigh,1,1-bridge];
    };
    const foldProfile=gi?
      [[hem,30,33,-34],[186,37,41,-44],[195,47,53,-56],[204,44,49,-55],[223,50,56,-61],[264,52,64,-60],[280,48,63,-58],[317,46,56,-63],[365,48,55,-62],[405,49,62,-63],[443,50,62,-64],[rise,50,63,-65]]:
      orange?
      [[hem,19,21,-22],[129,21,24,-24],[138,30,35,-34],[145,28,33,-34],[155,33,39,-38],[187,35,41,-42],[223,34,42,-45],[245,37,43,-38],[268,37,46,-33],[291,34,40,-37],[320,36,40,-43],[388,39,48,-47],[435,44,55,-53],[rise,46,56,-56]]:
      coat?[[hem,17,21,-21],[79,19,24,-25],[89,27,33,-35],[120,31,39,-43],[183,33,46,-48],[216,34,42,-43],[237,35,43,-39],[258,36,48,-37],[294,39,46,-43],[373,45,51,-47],[421,48,59,-55],[rise,47,57,-57]]:
      denim?[[hem,54,61,-61],[316,57,64,-63],[365,55,57,-60],[420,50,59,-58],[rise,48,56,-55]]:
      [[hem,48,57,-61],[308,49,60,-63],[rise,50,61,-63]];
    const cut=curve(foldProfile),[width,front,back]=opts.hip;
    const band=curve([[rise,...foldProfile.at(-1).slice(1)],[.57*top+.43*rise,width*.993,front+3,back-4],[top,width,front,back]]);
    const [,,riseF,riseB]=cut(rise);
    const riseRadius=cut(rise)[1],riseZ=(riseF+riseB)/2;
    function thread(y,a,dy=0){
      const l=sin(a),u=-cos(a),x=centre(y),p=y+11*l+13*u*s;
      // Directional folds bunch above the ankle and the back of the knee,
      // while the front of the kneecap stretches almost flat.
      const fabric=1.62*sin(6*a+.037*y)+.72*cos(11*a-.04*y);
      const folds=gi?bell(y-282,103)*(.84+.51*l)*(
        4.51*sin((y+20*u*s+.35*l*31+14*l*l)*.141+.68*s)+2.14*sin((y+31*l)*.211+2*u)):0;
      const stack=bell(y-hem-37,40)*(3.93*sin(p*.181+s)+1.47*cos(.34*p+3.21*a));
      const pinch=bell(y-knee.y+4,46)*(.48-.55*l)*3.81*sin(.158*p-a*2);
      const draw=bell(y-rise+31,48)*(2.13*cos(.128*y+u*4+s)+1.22*sin(.21*y+4*a));
      const kick=(kid||denim?1.94:1.41)*u*smooth(hem+65,hem,y);
      const shade=(.998-.126*bell(y-hem-8,4)-.11*bell(y-rise+22,51)+.051*sin(.152*p-a*2));
      if(y<=rise){
        const [,r,f,b]=cut(y);
        const blend=smooth(rise-70,rise,y),cx=lerp(x,riseRadius,blend);
        const taper=(kid||denim)?1:smooth(hem+9,hem+29,y);
        const ripple=taper*(fabric+(kid||denim?.34:1)*stack+pinch+draw+folds)*(1-smooth(rise-21,rise,y))+dy;
        // Inseam meets at a single point, without a pinhole when the pelvis turns.
        const spread=ripple*(1-blend*bell(1+u,.55));
        return [s*(cx+(r+spread)*u),y+kick,(f+b)/2+((f-b)/2+ripple)*l,
          shade+(gi?.041:.024)*ripple-.205*(1-smooth(.0,23,cx+r*u))];
      }
      const w=smooth(rise,top,y),k=(y-rise)/(top-rise);
      const F=lerp(w,k,.65),d=band(y),outer=sin(.5*a),cross=cos(.5*a);
      const span=lerp(2*riseRadius,width,w)+(gi?7.34:4.63)*sin(Math.PI*k);
      const gather=gi?smooth(502,539,y)*(1.-smooth(578,602,y)):0;
      const flare=F*(1-w)*(draw+fabric)*.51+gather*(2.16*sin(10*a-4*k)+.91*sin(17*a+2*k));
      const xx=lerp(riseRadius*(1+u),outer*span,F)+outer*(flare+dy);
      const zz=lerp(riseZ+l*(riseF-riseB)*.5,(d[2]+d[3])*.5+cross*((d[2]-d[3])*.5+dy),Math.pow(F,.68))+outer*l*flare;
      return [s*xx,y+kick,zz,lerp(shade-.205*(1-smooth(0,23,xx)),.709,w)+.029*flare];
    }
    // Keep every row indexed to its real height. Preserve edge normals
    // around each leg but split the two halves of the fly above the rise.
    patch(kid?9:denim?41:76,52,(t,u)=>thread(lerp(hem,rise,t),tau*u),base,bind,.14,true,s<0);
    patch(27,52,(t,u)=>thread(lerp(rise,top,t),tau*u),base,bind,.14,false,s<0);
    const seamPoint=(y,a,d=0)=>thread(y,a,d).slice(0,3);
    trace(t=>seamPoint(hem+3+t*(top-hem-8),Math.PI+.048*sin(8*t),.36),.94,deep,.14,bind,41);
    trace(t=>seamPoint(hem+5+t*(top-hem-11),Math.PI-.041+.048*sin(8*t),.48),.43,light,.15,bind,41);
    if(s===1){
      trace(t=>seamPoint(rise+(top-rise-4)*t,.001,.33),1.14,deep,.12,bind,23);
      trace(t=>seamPoint(rise+11+(top-rise-15)*t,.16*smooth(0,.17,t),.89),.44,light,.14,bind,19);
    }
    // Turn the hem inside, so a camera below a raised knee sees the lining.
    patch(6,52,(t,u)=>{
      const a=u*tau,[x,y,z]=seamPoint(hem,a),tilt=.5-.5*cos(Math.PI*t);
      return [lerp(x,s*centre(hem),tilt*.438),y+10*tilt-1.8*sin(Math.PI*t),z*(1-.43*tilt),1-.52*t];
    },deep,bind,.12,true,s>0);
    if(!denim){
      roll(u=>seamPoint(hem+2,tau*u,.42),1.63,deep,.12,bind,43);
      roll(u=>seamPoint(hem+6,tau*u,.61),.61,light,.16,bind,45);
    }
    if(orange&&s<0){
      // Two cloth windings and pouch. Re-use the thigh section to keep
      // the long straps stuck down when the leg bends.
      for(const [y,h,col] of [[410,27,0xe2d7c4],[446,19,0xe9dfca],[437,14,0x353140]]){
        const wrap=(t,a)=>seamPoint(y+t*h-10*sin(a+.63),a,2.46+.55*cos(6.28*t));
        patch(9,58,(t,u)=>wrap(t,tau*u),col,bind,.17,true,s<0);
        roll(u=>wrap(.017,tau*u),.87,col===0x353140?0x262234:0xa6938c,.15,bind,43);
      }
      const pouch=curve([[376,3,14,-12],[381,14,33,-33],[393,16,34,-35],[449,16,34,-34],[457,11,31,-30],[460,5,16,-16]]);
      const leather=(y,a,r=0)=>{
        const [,w,f,b]=pouch(y);
        return [s*(centre(y)+44+(w+r)*power(sin(a),.64)),y-2*cos(a),.5*(f+b)+(.5*(f-b)+r)*power(cos(a),.68)];
      };
      patch(22,32,(t,u)=>leather(376+84*t,tau*u),0x37364a,bind,.26,true,true);
      patch(13,19,(t,u)=>leather(423+33*t+8*(2*u-1)**2,lerp(.31,2.76,u),2.19),0x464458,bind,.28,false,true);
      trace(t=>leather(423+8*(2*t-1)**2,lerp(.31,2.76,t),2.32),.98,0x242538,.19,bind,19);
      bead(leather(432,Math.PI*.5,2.91),[2.07,3.65,3.65],0x888796,.62,bind);
    }
    if(denim){
      // Soft fleece turns in one roll. Close flecks follow the circumference.
      const trim=(a,t)=>{
        const p=seamPoint(hem+10,a);
        const rad=9.28+1.09*cos(a*23+.4*sin(5*t))+1.3*sin(a*8+2*t)+.72*cos(a*47-2*t);
        const rz=rad*cos(t)+.3;
        return [p[0]-s*cos(a)*rz,hem+11+16*sin(t)+4.76*cos(a)+2.34*sin(2*a),p[2]+sin(a)*rz,
          .88+.061*sin(t+a*53)+.083*cos(12*t+a*23)-.16*bell(sin(t)+1,.21)];
      };
      patch(24,124,(t,u)=>trim(tau*u,tau*t),0xffefe2,bind,.22,true,s<0);
      roll(u=>seamPoint(hem+29,tau*u,1.5),1.55,0x243559,.14,bind,42);
    }
    // Lower leg and footwear use a local frame about the ankle, independent
    // of the shin. Paired toes and laces follow the planted sole.
    if(gi){
      martialBoot({s,shoe,x0,centre,bind,patch,bead,trace,roll});
      continue;
    }
    makeShoe({id,s,knee,shoe,x0,centre,bind,atAnkle,patch,bead,cord,trace,roll,hem});
  }
}

function makeShoe({id,s,knee,shoe,x0,centre,bind,atAnkle,patch,bead,cord,trace,roll,hem}){
  const runner=id===0,lace=id===5,deck=id===4,boot=id===2;
  const sandal=runner||deck;
  const bone=(x,y,z)=>y<knee.y-53?atAnkle(x,y,z):bind(x,y,z);
  const skin=deck?0xeaa26a:lace?0xf0b98a:0xe7a66e;
  const ink=runner?0x302f43:deck?0x5b3425:lace?0xad2636:0x2e202a;
  const trim=runner?0x515063:deck?0xb47735:lace?0xe84641:0x4a3532;
  const butter=0xf7e9d5,meshWhite=0xf1f1ef;
  const ly=lace?1.273:1,px=lace?1.36:deck?1.1:1;
  const sweep=lace?.131:deck?.103:runner?.091:.056;
  const local=(x,y,z,dy=0)=>[s*(x0+x*px+sweep*z+dy),y*ly,2+z*px-sweep*x];
  const footPatch=(rows,cols,fn,ink,shine=.21,reverse=false)=>patch(rows,cols,fn,ink,shoe,shine,true,(s<0)!==reverse);
  const pipe=(list,r,ink,shine=.22)=>cord(list,r,ink,shine,bone);
  // The plantar arch narrows on the inside before the toe box flares out.
  // All edges use the same last, including the footbed and the rubber tread.
  const length=lace?110:runner?107:deck?113:111;
  function last(a,y,k=1,dl=0){
    const f=cos(a),x=sin(a);
    const z=(length+39.5)*.5*power(f,.88)+(length-39.5)*.5;
    const arch=bell(z-19,24);
    const half=(30.5+6.34*bell(z-77,44)-(.5-.5*x)*arch*6-.91*f);
    const toe=2.25*Math.max(0,f)**8,cant=2*Math.max(0,-f)**16;
    return local(k*(power(x,.693)*half+arch*2.91-3.65*f),y+toe+cant+2.82*arch*(1-x)*.52,z*k+dl);
  }
  const soleHi=deck?11:runner?12:boot?17:22.5;
  const black=lace?0xa8a5a0:deck?0x503123:0x191825;
  const tread=(y,a,k=1)=>last(a,y,k);
  footPatch(5,64,(t,u)=>tread(1+4*t,tau*u,.961+.042*sin(1.93*t)),black,.16);
  footPatch(4,64,(t,u)=>last(u*tau,1-t*.81,1-.9999*t),black,.14,true);
  footPatch(9,64,(t,u)=>{
    const fade=.802+.19*sin(Math.PI*t);
    return [...tread(4.87+t*(soleHi-4.47),tau*u,.996+.018*sin(4.41*t)),fade];
  },lace?0xfff6ec:deck?0xc58b4a:boot?0x352633:0x3d3c54,.235);
  footPatch(5,64,(t,u)=>last(u*tau,soleHi,1-.9999*t),sandal?trim:ink,.17);
  roll(u=>tread(soleHi-1,tau*u,.998),1.27,lace?0xd0ccc8:deck?0x875025:0x18182a,.27,shoe,57);
  if(!sandal){
    roll(u=>tread(soleHi-6.2,tau*u,1.019),.67,lace?trim:0x84624a,.23,shoe,55);
    for(let j=0;j<18;j++){
      const a=2*Math.PI*j/18;
      pipe([tread(1.97,a,.994),tread(4.27,a,1.013)],.59,lace?0x77767d:0x141118,.13);
    }
  }
  const cut=curve(lace?[[18,31,108,-37],[22,32,109,-38],[28,32,108,-38],[32,31,105,-36],[36,30,94,-35],[42,29,70,-34],[54,28,48,-31],[65,26,28,-30],[69,23,22,-28]]:
    boot?[[13,31,110,-38],[18,32,109,-38],[23,32,105,-38],[29,31,96,-37],[32,30,79,-36],[42,26,48,-33],[55,24,31,-30],[74,24,28,-29],[91,25,31,-31]]:
    runner?[[10,29,83,-38],[16,31,88,-39],[25,32,88,-36],[32,32,84,-36],[40,29,73,-34],[51,27,53,-32],[64,24,33,-31],[86,24,26,-29],[105,24,26,-26],[122,26,29,-29],[144,25,28,-28]]:
    [[10,27,85,-34],[14,29,86,-36],[21,30,82,-36],[29,27,69,-34],[38,25,48,-31],[48,22,40,-29],[61,22,23,-27],[72,19,22,-24]]);
  const upHeight=lace?69:boot?79:runner?129:72,base=lace?18:boot?13:10;
    const rows=deck?[[40,19,22,-22],[62,19,24,-22],[104,16,20,-20],[167,23,22,-40],[203,29,20,-47],[228,28,21,-43],[257,24,25,-32],[289,27,36,-26],[330,29,35,-36]]:
    [[79,26,31,-32],[122,24,29,-31],[166,26,29,-37],[195,25,30,-32],[219,27,35,-30],[251,31,32,-34],[290,33,35,-39],[326,33,34,-39]];
    const leg=curve(rows);
    const calf=(y,a,k=0)=>{
      const [,rx,f,b]=leg(y),h=knee.y,p=sin(a),q=cos(a);
      const bump=3.14*bell(y-h,13)*bell(p,.7)*Math.max(0,q);
      const turn=2.01*bell(y-h+61,33)*sin(a*3-.51);
      return [s*(centre(y)+p*(rx+k+turn)),y,(f+b)/2+q*((f-b)/2+k+turn)+bump];
    };
  const upper=(y,a,d=0)=>{
    const [,half,front,back]=cut(y),f=cos(a),x=sin(a);
    const k=smooth(44,21,y);
    const z=(front+back)*.5+((front-back)*.5+d)*power(f,1-.125*k);
    const arch=bell(z-22,21)*(.5-x*.5)*k;
    const roll=runner?1.45*bell(y-93,16)*sin(.409*y+3*a):0;
    const side=power(x,.952-.232*k)*(half+d+roll+2.2*bell(z-66,28)*k);
    const pt=local(side+arch*4.26-k*3.2*f,y+.56*roll,z,f<0?0:-.89*f);
    if(deck&&y>43){
      const top=calf(y,a,d),blend=smooth(43,upHeight-6,y);
      pt[0]=lerp(pt[0],top[0],blend);pt[2]=lerp(pt[2],top[2],blend);
    }
    if((runner||boot)&&y>hem-21){
      const band=smooth(hem-21,hem-1,y);
      pt[0]=lerp(pt[0],s*(centre(y)+sin(a)*(d+(runner?26:24))),band);
      pt[2]=lerp(pt[2],cos(a)*(d+(runner?31:30)),band);
    }
    return pt;
  };
  const upperInk=sandal?(deck?skin:ink):lace?0xb21e2a:0x392730;
  // A curved toe box and a reinforced heel counter. At the ankle, blend
  // from the rigid shoe into the shin, retaining the planted outsole.
  patch(45,52,(t,u)=>{
    const a=u*tau,y=base+(upHeight-base)*t;
    return [...upper(y,a),.824+.185*sin(t*2.74)-.118*bell(t-.05,.03)];
  },upperInk,bone,.237,true,s<0);
  if(!deck){
    // Fold the boot top in against the gathered cloth, covering the join.
    patch(5,52,(t,u)=>{
      const a=tau*u,y=upHeight-3.8*t,pt=upper(y,a,.33-8.2*t);
      return [...pt,1-.52*t];
    },ink,bone,.16,true,s<0);
    for(const [h,w,col] of [[upHeight,1.58,trim],[upHeight-3.7,.72,ink]])roll(u=>upper(h,u*tau,.65),w,col,.24,bone,40);
    if(!runner){
      const edge=t=>-1.63+t*3.26;
      const tongue=(u,y,d=0)=>upper(y,(.82-.0034*y)*(u-.5),d+3.1+2.5*bell(y-58,8));
      patch(21,16,(t,u)=>tongue(u,40+25*t),lace?0xdb3f42:0x211b28,bone,.167);
      patch(17,42,(t,u)=>{
        const a=edge(u);
        const y=base+1.3+t*((lace?16:13)+11*(1-cos(a)));
        return upper(y,a,.86);
      },lace?meshWhite:0x37252d,bone,.30);
      trace(u=>{
        const a=edge(u);
        return upper(base+1.3+(lace?16:13)+11*(1-cos(a)),a,1.27);
      },.86,lace?0xd9d6d3:0x5d4142,.25,bone,27);
      for(const side of [-1,1]){
        for(let j=0;j<5;j++){
          const y=40+4.5*j,a=side*(.485+.028*j),z=upper(y,a,2.32);
          bead(z,[1.93,1.92,1.48],lace?0xdcd8cf:0x936846,.62,bone);
          pipe([z,upper(y+2,side*.31,5.85),upper(y+3,0,6.12+(side<0?1.73:0)),upper(y+4,-side*.28,5.68),upper(y+4.5,-a,2.54)],lace?1.86:.96,lace?meshWhite:0x1b1522);
        }
        patch(9,14,(t,u)=>{
          const a=side*(1.06+u+(.33-.28*u)*t);
          return upper(base+5+t*(24+12*u),a,1.21);
        },trim,bone,.25,false,(side<0)!==(s<0));
        trace(t=>upper(base+6+34*t,side*(1.36+.83*t),1.77),lace?1.34:.94,lace?butter:0x754e42,.24,bone,17);
        if(lace){
          for(const dy of [0,5.1])trace(t=>upper(26+20*t+dy,side*(.79+t*.93),2.11),1.46,meshWhite,.25,bone);
          pipe([upper(61,0,7),upper(66,.37*side,11),upper(63,.68*side,9),upper(61,.47*side,8),upper(61,0,7)],1.52,meshWhite);
        }
      }
    }
  }
  if(sandal){
    // Individual toes are laid on the insole, with the longest on the
    // medial edge. The strap bends over the forefoot, rather than through it.
    const flesh=deck?0xf2ae7d:0xe6a474;
    // A continuous metatarsal pad beneath the exposed toes.
    bead(local(-1,18.2,69),[28.2*px,8.37,21.3*px],flesh,.16,shoe);
    const end=[101.6,102.1,99,95.8,89.5];
    const wid=[7.86,5.83,5.13,4.81,4.39],left=[-22.6,-8.73,2.7,12.74,21.84];
    for(let j=0;j<5;j++){
      const x=left[j],y=20.1-(j===0?0:1+j*.22),z=end[j]+(deck?3.81:.61),r=wid[j];
      bead(local(x,y,z-13.52),[r*px,.78*r+1.11,14.17*px],flesh,.16,shoe);
      bead(local(x,y+r*.56+.82,z-6.44),[.63*r,.87,r*.92],0xffc9a1,.19,shoe);
    }
    if(deck){
      const thong=local(-14,21,94);
      pipe([local(-14,12,94),thong,local(-13,28,92)],3.12,ink);
      for(const side of [-1,1]){
        const path=[local(-13,27,92),local(-6+side*12,33,74),local(side*21,36,50),local(side*27,29,23),local(side*28,11,1)];
        pipe(path,4.87,ink,.22);
        pipe(path.map(([x,y,z])=>[x,y+3.82,z]),.97,0x9b6643);
      }
    }else{
      for(const y of [27,30])trace(t=>upper(y+3*cos(3*t),(-1.14+2.28*t),1.18),1.38,y===27?0x252435:0x686479,.17,shoe,21);
      patch(10,30,(t,u)=>upper(53+15*t+7*sin(tau*u),tau*u,2.13),0x212032,bone,.16,true,s<0);
    }
  }
  if(deck||lace){
    const lo=deck?upHeight-.01:rows[0][0],hi=rows.at(-1)[0];
    patch(49,34,(t,u)=>{
      const y=lerp(lo,hi,t);
      return [...calf(y,tau*u),.89+.075*sin(Math.PI*t)-.35*smooth(hem-17,hem+8,y)];
    },skin,bone,.12,true,s<0);
    if(lace){
      const sock=(y,a,d=0)=>calf(y,a,d+smooth(85,102,y)*(4.41+2.81*sin(.24*y+1.17*cos(a))*(1-smooth(125,146,y))+.31*sin(28*a)));
      patch(24,66,(t,u)=>sock(79+t*71,u*tau),0xf9f5f3,bone,.128,true,s<0);
      for(const y of [143,147,150])roll(u=>sock(y,u*tau,.63),1.67,y===143?0xd3d2dd:0xfffdfa,.119,bone,40);
    }
  }
}

// A fitted martial boot. The red welt is cut on the same last as the
// instep, including the turn over the toe. The binding actually loops
// twice around the ankle before coming forward through the knot.
function martialBoot({s,shoe,x0,centre,bind,patch,bead,trace,roll}){
  const fabric=0x323957,shadow=0x1e203e,red=0xce4735,light=0xf06f41;
  const foot=(x,y,z)=>[s*(x0+x+z*.113),y,z-.113*x+1.5];
  const tread=(y,a,scale=1)=>{
    const w=sin(a),h=cos(a),z=30+76*power(h,.94);
    const arch=bell(z-18,22),bias=2.89*arch-3.04*h;
    const x=(33.7+2.9*bell(z-76,28)-(4.91-2.51*w)*arch-.72*h)*power(w,.77)+bias;
    return foot(x*scale,y+3*arch*(1-w)*.47+3.5*Math.max(0,h)**7+1.72*Math.max(0,-h)**11,z*scale);
  };
  const around=(rows,cols,fn,col,bone=bind,shine=.18,reverse=false)=>
    patch(rows,cols,(t,u)=>fn(t,u*tau),col,bone,shine,true,(s<0)!==reverse);
  around(7,66,(t,a)=>{
    const t0=cos(t*Math.PI*.5),[x,y,z]=tread(.57*t+.08,a,.988*t+.0001);
    return [x,y+t0*2.19,z];
  },0x181831,shoe,.145);
  around(10,66,(t,a)=>{
    const k=.989+.043*sin(t*2.69);
    return [...tread(.35+11.5*t,a,k),.78+.24*sin(t*Math.PI)];
  },0x7e2820,shoe,.215);
  around(3,66,(t,a)=>tread(11.17,a,1.01-.96*t),shadow,shoe,.17);
  for(const [y,r,col] of [[2.1,.92,shadow],[6.54,1.36,red],[9.8,.68,light]])roll(u=>tread(y,tau*u,1.03),r,col,.23,shoe,66);
  const leg=curve([[9,30.5,103,-42],[14,31.3,103,-42],[25,32,99,-41],[32,32.8,88,-41],
    [38,31,72,-39],[51,28,43,-34],[65,27,33,-31],[77,26,31,-31],[84,26,30,-31],
    [99,28,31,-33],[133,34,35,-41],[168,36,37,-41],[182,35.1,37,-38]]);
  function upper(y,a,k=0){
    const [,w,f,b]=leg(y),p=sin(a),q=cos(a);
    const arch=smooth(58,22,y),z=(f+b)*.5+((f-b)*.5+k)*power(q,1-.07*arch);
    const pressed=bell(y-80,4.54)+.93*bell(y-87.3,3.1);
    const fold=1.67*bell(y-68,29)*sin(.332*y+3*a-1.6*q)*(.8-.49*q)
      +1.72*bell(y-163,21)*sin(.275*y-4*a)+.88*bell(y-41,17)*sin(.509*y-4*a)*q*q;
    const side=power(p,1-.216*arch)*(w+k+fold-1.31*pressed+2.7*bell(z-76,29)*arch-3.29*bell(z-18,22)*arch*(1-p)*.82);
    const at=foot(side+arch*(2.86*bell(z-19,22)-3.32*q),y+3.63*arch*Math.max(0,q)**7,z+q*(fold-1.2*pressed));
    const roll=smooth(58,144,y);
    return [lerp(at[0],s*(centre(y)+side),roll),y,lerp(at[2],z+q*fold,roll),1-.18*pressed-.21*smooth(166,182,y)+.045*fold];
  }
  around(77,72,(t,a)=>upper(8+t*173,a),fabric,bind,.213);
  const at=(y,a,d=0)=>upper(y,a,d).slice(0,3);
  around(7,64,(t,a)=>at(176+6*t,a,1.5-.46*cos(2*tau*t)),red);
  for(const [y,w,col] of [[177,.77,light],[181,1.4,red]])roll(u=>at(y,tau*u,2.22),w,col,.21,bind,50);
  for(const angle of [0,Math.PI]){
    const seam=(y,u,k=0)=>at(y,angle+(.117+.013*bell(y-55,32))*u,1.19+k);
    patch(77,6,(t,u)=>seam(8+169*t,2*u-1,.61*sin(Math.PI*u)),angle===0?red:shadow,bind,.27,false,s<0);
    for(const j of [-1,1])trace(t=>seam(8+169*t,j,.15),.52,j<0&&angle===0?light:0x1d1f39,.23,bind,54);
  }
  const gold=0xe3a347,honey=0xffcf73;
  for(const [base,ch] of [[79,1],[85.6,-1]]){
    const tie=(a,delta)=>at(base+ch*1.56*sin(a-.73)+delta,a,3.42);
    roll(u=>tie(u*tau,0),3.52,gold,.25,bind,64);
    roll(u=>at(base+ch*1.56*sin(tau*u-.73)+1.21,tau*u,6.43),.79,honey,.28,bind,72);
  }
  const anchor=at(82,.25,6.67);
  const knot=(dx,dy,dz)=>[anchor[0]+dx*s,anchor[1]+dy,anchor[2]+dz];
  bead(knot(0,.6,1),[6.1,5.7,4.91],gold,.25,bind);
  for(const j of [-1,1]){
    const loop=t=>knot(j*20.6*sin(t*Math.PI)-2*cos(t*Math.PI),6.18*sin(2*Math.PI*t)+8.86*sin(Math.PI*t),4+2*cos(Math.PI*t)-(j>0?11:4)*sin(t*Math.PI));
    trace(loop,2.46,gold,.24,bind,17);
    const tail=t=>knot(j*(16.27*t+2*sin(Math.PI*t)),-20*t+j*1.5,3.76+4.86*sin(Math.PI*t)-3.41*t*j);
    trace(tail,2.26,honey,.24,bind,7);
    bead(tail(1),[2.81,3.54,2.47],0xa3602c,.42,bind);
  }
}
