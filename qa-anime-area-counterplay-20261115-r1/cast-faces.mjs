import {sections,clamp,mix} from "./cast-mesh.mjs?v=solstice1";
const ink=0x281e25;
const cut={
  0:{skin:0xf5bc90,lip:0xa85b51,hair:0xe8a82c,shine:0xf6c44a,eye:0x427da5},
  2:{skin:0xf0c6b7,lip:0xa57074,hair:0xd4dfed,shine:0xfcfcff,eye:0x4acaf4},
  3:{skin:0xe4a177,lip:0x986053,hair:0x222032,shine:0x3d3d52,eye:0x30252b},
  4:{skin:0xeab491,lip:0x9d5e55,hair:0x27212b,shine:0x49404b,eye:0x332832},
  5:{skin:0xf4c9aa,lip:0xad7269,hair:0x332c38,shine:0x514553,eye:0x456483}
};
const faceSections=[[0,.12,.27,.03],[.045,.37,.52,.03],[.12,.61,.67,.03],[.23,.81,.80,.015],[.38,.96,.91,0],[.54,1,.99,-.02],[.73,1,.99,-.045],[.87,.89,.93,-.07],[.96,.58,.76,-.09],[1,.13,.27,-.09]];
const tau=2*Math.PI;
export function sculptFace(g,id,chin,H,R,D){
  const {vec,grid,point,loft,oval,patch,tube,detail}=g,p=cut[id],child=id===5;
  function relief(x,y){
    const bell=(x,y,rx,ry)=>Math.exp(-x*x/(rx*rx)-y*y/(ry*ry));
    return .19*bell(x,y-.40,.105,.14)+.24*bell(x,y-.31,.135,.065)
      -.045*bell(Math.abs(x)-.43,y-.53,.28,.079)+.035*bell(Math.abs(x)-.55,y-.36,.22,.11)
      +.038*bell(x,y-.158,.27,.055);
  }
  function front(x,y,add=0){
    const [rad,depth,offset]=sections(faceSections,y);
    return D*(offset+depth*Math.sqrt(Math.max(.011,1-(x/rad)**2))+relief(x,y)+add);
  }
  const face=(x,y,add=0)=>vec(x*R,chin+y*H,front(x,y,add));
  grid(detail?48:28,detail?32:18,(u,v)=>{
    const theta=u*tau,[r,d,o]=sections(faceSections,v),x=r*Math.sin(theta),z=Math.cos(theta);
    const value=o+d*z+relief(x,v)*Math.max(0,z)**2;
    point(vec(x*R,chin+H*v,D*value),p.skin,3,1,.99-.032*(1-Math.max(0,z)));
  },false,true);
  const path=(arr,extra=0)=>arr.map(([x,y])=>face(x,y,extra));
  const line=(xy,r,c=ink,extra=.014)=>tube(path(xy,extra),r,c,3,0,detail?7:5);
  for(const side of [-1,1]){
    oval([side*.938*R,chin+.435*H,-.033*D],[.158*R,.113*H,.16*D],p.skin,3,1);
    oval([side*1.006*R,chin+.436*H,.045*D],[.077*R,.064*H,.091*D],0xcc927d,3,1);
    if(detail)tube([[side*1.025*R,chin+.473*H,.09*D],[side*.997*R,chin+.449*H,.114*D],[side*1.008*R,chin+.416*H,.111*D]],.0028,p.skin,3,1,5);
  }
  const eyeY=child?.487:.503,span=child?.341:id===4?.296:id===3?.327:.308;
  function eyeShape(t){
    const s=Math.sin(Math.PI*t),slope=id===3?.066*(t-.34):id===4?.005:.025*(t-.45);
    return [eyeY+slope+(child?.12:id===4?.112:id===3?.045:.069)*s**.68,
      eyeY+slope-(child?.102:id===4?.099:id===3?.040:.055)*s**.76];
  }
  for(const side of [-1,1]){
    const cx=child?.434:.429,eyeX=t=>side*(cx+span*(t*2-1));
    const lidY=x=>{const t=clamp((x/R*side-cx+span)/(2*span));return chin+H*(eyeShape(t)[1]+.009);};
    if(id!==2){
      g.blinkAt(v=>lidY(v.x));
      grid(detail?20:12,detail?7:4,(u,v)=>{
        const x=eyeX(u),[a,b]=eyeShape(u),y=mix(b,a,v);
        point(face(x,y,.022+.038*Math.sin(Math.PI*u)*Math.sin(Math.PI*v)),0xfff5e7,3,3);
      },side<0);
      const irisX=side*(cx-.05),irisY=eyeY+.003;
      const rx=child?.132:id===4?.09:id===3?.088:.112,ry=child?.091:id===4?.074:id===3?.052:.062;
      function disc(size,col,depth,dx=0,dy=0,squash=1){
        grid(detail?22:14,4,(u,v)=>{
          const a=u*tau,x=irisX+dx+v*rx*size*Math.cos(a),raw=irisY+dy+v*ry*size*squash*Math.sin(a);
          const t=clamp((x*side-cx+span)/(2*span)),[hi,lo]=eyeShape(t);
          point(face(x,clamp(raw,lo+.002,hi-.002),depth+.012*(1-v)),col,3,3);
        },true,true);
      }
      disc(1,0x34313d,.077);disc(.81,p.eye,.084);disc(.49,0x23212c,.090);
      disc(.25,0xfff9ec,.110,-.032,.028,.75);
      if(detail&&id!==3)disc(.105,0xd2edf2,.109,.040,-.027);
      const top=[],bottom=[],brow=[];
      for(let k=0;k<=12;k++){
        const t=k/12,x=eyeX(t),[high,low]=eyeShape(t);
        top.push([x,high]);bottom.push([x,low]);
        const position=high+(id===3?.018:.052)+.016*Math.sin(t*Math.PI);
        brow.push([x,position]);
      }
      tube(path(top,.098),top.map((_,i)=>R*(.009+.026*Math.sin(Math.PI*i/12)**.6)),ink,3,0,6);
      tube(path(bottom,.040),bottom.map((_,i)=>R*(.005+.009*Math.sin(Math.PI*i/12))),0x61444a,3,0,5);
      g.blinkAt(null);
      tube(path(brow,.030),brow.map((_,i)=>R*((id===3?.061:.041)*(1-i/16)+.005)),id===0?0x9c6535:p.hair,3,0,7);
      if(id===0)for(let k=0;k<3;k++)line([[side*.51,.333-k*.040],[side*.65,.35-k*.039],[side*.79,.375-k*.039]],.00095,0x996f56,.013);
      if(id===4&&side<0){line([[-.32,.388],[-.54,.366],[-.70,.37]],.0017,0xa27261);for(const x of [-.47,-.60])line([[x,.392],[x-.013,.346]],.0015,0xa27261);}
    }
  }
  for(const side of [-1,1])line([[side*.053,.290],[side*.103,.285],[side*.129,.302]],.00115,0xb78370,.015);
  line([[-.225,.171],[-.132,.157],[-.038,.155],[.051,.158],[.135,.169],[.213,id===4?.193:.178]],
    id===4?.00145:.00123,p.lip,.024);
  if(detail)line([[-.061,.127],[.026,.127],[.098,.134]],.0014,0xf1bd9f,.019);

  // A continuous crown supports layered, curved locks; the side and back carry their own silhouette.
  const capColour=p.hair;
  grid(detail?40:24,detail?14:9,(u,v)=>{
    const a=u*tau,frontal=(1+Math.cos(a))*.5;
    const edge=.265+.415*frontal**2+.018*Math.sin(7*a+.3);
    const y=mix(edge,1.070,v),shape=sections(faceSections,Math.min(.998,y/1.07));
    const skull=sections(faceSections,Math.min(1,y));const r=Math.max(skull[0]+.049,shape[0]*1.050),d=Math.max(skull[1]+.062,shape[1]*1.065);
    point(vec(R*r*Math.sin(a),chin+H*y,D*(Math.min(skull[2],shape[2])+d*Math.cos(a))),capColour,3,2,.97+.030*Math.cos(a*3.));
  },false,true);
  function lock(a,start,end,width,reach,curl,frontLock=false){
    const tangent=vec(Math.cos(a),0,-Math.sin(a)),rad=vec(Math.sin(a),0,Math.cos(a));
    const base=frontLock?.0:(start[0]||.67);
    const from=frontLock?face(start[0],start[1],.065):vec(rad.x*R*base,chin+H*start[1],rad.z*D*base);
    const to=frontLock?vec(end[0]*R,chin+H*end[1],front(clamp(end[0],-.87,.87),end[1],.094)+reach*D)
      :vec(rad.x*R*end[0]+tangent.x*R*curl,chin+H*end[1],rad.z*D*end[0]+tangent.z*D*curl);
    const rows=detail?8:5;
    grid(8,rows,(u,v)=>{
      const a2=u*tau,progress=v,centre=from.clone().lerp(to,progress);
      centre.addScaledVector(rad,Math.sin(Math.PI*v)*(frontLock?.13:.20)*D);
      centre.addScaledVector(tangent,Math.sin(Math.PI*v)*curl*.21*R);
      const envelope=(1.03+.06*Math.sin(Math.PI*v))*Math.max(.005,(1-v)**.78);
      centre.addScaledVector(tangent,Math.cos(a2)*width*R*envelope);
      centre.addScaledVector(rad,Math.sin(a2)*(.065+width*.27)*D*envelope);
      const shine=Math.cos(a2-1.9)>.81;
      point(centre,shine?p.shine:p.hair,3,2,shine?.94:1);
    },end[1]<start[1],true);
  }
  if(id===4||id===5){
    for(let j=0;j<16;j++){
      const a=tau*j/16,faceSide=Math.cos(a);
      if(faceSide>.70)continue;
      lock(a,[0,.86],[1.03+.13*Math.sin(j*1.87),.29+.12*Math.sin(j*2.41)+.13*Math.max(0,faceSide)],.25,0,.17);
    }
  }else if(id===3){
    // Five broad, asymmetrically swept locks make a readable silhouette at lane scale.
    for(const [a,base,y,rad,tip,w,sweep] of [
      [-1.48,.58,.79,2.13,1.12,.72,-.36],[-1.14,.57,.87,1.89,1.34,.66,-.38],
      [-.69,.53,.93,1.20,1.54,.60,-.38],[.16,.56,.94,.82,1.51,.56,-.30],
      [.87,.64,.85,1.27,1.30,.57,.33],[1.41,.62,.74,1.79,.99,.63,.46],
      [2.14,.68,.73,1.49,.92,.57,.45],[2.81,.56,.81,1.56,1.17,.61,.29],
      [-2.62,.60,.78,1.52,1.07,.57,-.38],[-1.89,.57,.72,1.74,.93,.58,-.30]]){
      lock(a,[base,y],[rad,tip],w,0,sweep);
    }
  }else{
    const n=id===2?15:14;
    for(let j=0;j<n;j++){
      const a=tau*j/n+.10,side=Math.sin(a),wave=.5+.5*Math.cos(j*2.42),back=(1-Math.cos(a))*.5;
      const length=id===2?1.08+wave*.24:1.13+wave*.29;
      lock(a,[.70,.79],[length,.83+.37*wave+.09*(1-Math.abs(side))-.23*back],id===2?.39:.40,0,(id===2?.35:.29)*side);
    }
    for(let j=0;j<6;j++){
      const a=tau*j/6+.23;lock(a,[.51,.87],[.57+.31*(j%2),1.12+.17*(.5+.5*Math.sin(2.3*j))],.38,0,.26);
    }
  }
  if(id===0||id===2||id===3){
    const root=id===3?.73:.74;
    for(let j=0;j<12;j++){
      const a=.96+(tau-1.92)*j/11,back=(1-Math.cos(a))*.5,alternate=Math.sin(j*2.6);
      // Overlapping nape locks cover the lower rear rim of the crown and move with the neck.
      lock(a,[.87,root+.045*alternate],[1.01+.10*back+.08*alternate,.365+.17*(1-back)+.075*alternate],id===3?.34:.27,0,.15*Math.sin(a));
    }
  }
  const fringes=id===3?[[-.82,-.90,.52,.30],[-.51,-.27,.42,.35],[-.16,.14,.66,.35],[.18,.53,.57,.35],[.66,.87,.48,.30]]:
    id===5?[[-.81,-.86,.49,.29],[-.54,-.26,.61,.37],[-.20,.25,.51,.38],[.10,.62,.60,.33],[.51,.90,.48,.25]]:
    [[-.83,-.91,.49,.20],[-.62,-.53,.63,.25],[-.26,-.36,.65,.25],[.05,.20,.62,.25],[.34,.45,.66,.24],[.72,.86,.50,.23]];
  for(const [x,tip,y,width] of fringes)lock(Math.asin(x*.83),[x,id===0?.89:.94],
    [tip,id===0?Math.max(.76,y+.12):y],width*1.12,.044,.22,true);
  if(id===5){
    lock(-1.18,[.80,.91],[1.47,1.080],.25,0,-.32);
    for(const [x,e,y] of [[-.64,-.94,.65],[-.43,-.76,.73],[-.19,-.58,.79],[.18,-.24,.83],[.50,.24,.83]]){
      lock(Math.asin(x*.84),[x,.974],[e,y],.24,.045,-.31,true);
    }
  }

  function band(from,to,c,mat=0,extra=.04){
    grid(detail?40:22,5,(u,v)=>{
      const a=u*tau,front=Math.cos(a),y=mix(from,to,v)+(1-front)*.026;
      const [r,d,o]=sections(faceSections,clamp(y));
      point(vec((r+extra)*R*Math.sin(a),chin+H*y,D*(o+(d+extra)*front)),c,3,mat);
    },false,true);
  }
  if(id===0){
    band(.64,.84,0x293445,0,.095);
    // Curved metal plate, rivets and the engraved leaf.
    const panel=[];
    for(const y of [.668,.680,.790,.801]){
      const row=[];for(let j=0;j<=12;j++)row.push(face((j/12-.5)*1.28,y,.16));panel.push(row);
    }
    patch(panel,0xaab8bc,3,4);
    for(const side of [-1,1])for(const y of [.693,.772]){const a=face(side*.53,y,.18);oval(a.toArray(),[.0035,.0035,.0025],0x66717b,3,4,8,5);}
    line([[-.30,.686],[-.10,.69],[.11,.701],[.18,.731],[.16,.757],[.09,.768],[.005,.76],[-.046,.733],[.02,.718],[.09,.735]],.0023,0x3a4a50,.184);
    line([[.09,.767],[.20,.785],[.27,.779]],.0021,0x3a4a50,.184);
    for(const side of [-1,1]){
      const x=side*.55*R,y=chin+.73*H,z=-.90*D;
      patch([[vec(x-.008,y,z),vec(x+.009,y+.007,z)],[vec(x+side*.026,y-.068,z-.055),vec(x+side*.044,y-.065,z-.055)],[vec(x+side*.040,y-.121,z-.080),vec(x+side*.045,y-.131,z-.080)]],0x293445,3);
    }
  }
  if(id===2){
    band(.435,.635,0x24232f,0,.13);
    for(let j=0;j<3;j++)line([[-.86,.465+.036*j],[-.53,.478+.035*j],[-.16,.482+.033*j],[.31,.472+.034*j],[.80,.475+.034*j]],.00145,0x474354,.161);
  }
  if(id===5){
    for(const side of [-1,1]){
      const rim=[];for(let j=0;j<=36;j++){const a=tau*j/36;rim.push(face(side*.437+.401*Math.cos(a),eyeY+.155*Math.sin(a),.142));}
      tube(rim,.00255,0x475564,3,4,7);
      line([[side*.865,eyeY+.016],[side*.975,.51],[side*1.015,.51]],.0030,0x4d5359,.083);
    }
    line([[-.071,.518],[-.041,.535],[.041,.535],[.071,.518]],.0031,0x485262,.163);
  }
  if(id===4){
    loft([[chin+H*.76,R*1.23,D*1.18,0,-D*.05],[chin+H*.766,R*1.68,D*1.55,0,-D*.07],[chin+H*.798,R*1.72,D*1.59,0,-D*.09],[chin+H*.824,R*1.36,D*1.30,0,-D*.08],[chin+H*.84,R*1.12,D*1.08,0,-D*.05],[chin+H*1.08,R*.95,D*.95,0,-D*.08],[chin+H*1.19,R*.59,D*.63,0,-D*.08],[chin+H*1.23,.002,.002]],0xd4a458,3,0,detail?52:32,(p,a,v)=>.95+.05*Math.sin(22*a+v*2));
    loft([[chin+H*.836,R*1.125,D*1.09,0,-D*.05],[chin+H*.908,R*1.097,D*1.068,0,-D*.052]],0xa43f3d,3,0,34);
    if(detail)for(const f of [.91,.96,1.01,1.06]){
      const r=mix(1.094,.96,(f-.91)/.17),pts=[];
      for(let k=0;k<=48;k++){const a=k*tau/48;pts.push(vec(R*r*Math.sin(a),chin+H*f,D*(-.065+r*.975*Math.cos(a))));}tube(pts,.0013,0xb58847,3,0,4);
    }
  }
}
