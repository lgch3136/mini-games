// All the pocket openings, the zip and the yoke are fitted to this jacket's
// actual front. Their vertices inherit the torso's ordinary skeletal weights.
export function fieldJacket(T,torso,add,away){
  const rows=[[-.060,.241,.177],[-.042,.270,.198],[-.008,.272,.204],[.032,.263,.202],
    [.078,.249,.196],[.14,.247,.193],[.21,.254,.199],[.28,.274,.213],[.36,.297,.224],
    [.44,.316,.229],[.52,.333,.225],[.59,.346,.216],[.645,.343,.197],
    [.695,.317,.181],[.742,.258,.152],[.781,.167,.123]];
  const shell=new T.Color(away?0xb65945:0xc76a32),yoke=new T.Color(away?0x3d3548:0x283449);
  const welt=new T.Color(away?0x66505b:0x515561),ink=new T.Color(),n=48;
  function section(y){
    let i=1;while(i<rows.length-1&&y>rows[i][0])i++;
    const a=rows[i-1],b=rows[i],t=Math.max(0,Math.min(1,(y-a[0])/(b[0]-a[0])));
    return [a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
  }
  function panel(a,y){
    const s=Math.sin(a),c=Math.cos(a),side=Math.abs(s),[rx,rz]=section(y);
    const hollow=(line,width)=>Math.exp(-(((y-line)/width)**2));
    // Tension runs from the pocket towards the ribs, gathering into the hem.
    const fold=(.016*hollow(.14+.16*side,.029)-.010*hollow(.17+.16*side,.027)
      +.012*hollow(.53-.16*side,.033)-.008*hollow(.56-.16*side,.024))*side;
    const ease=.007*Math.cos(6*a+y*15)*Math.exp(-(((y-.085)/.14)**2));
    const chest=c>0?.014*Math.exp(-(((y-.53)/.12)**2))*(.55+.45*side):0;
    return [(rx+fold+ease)*s,y,(rz+fold+ease+chest)*c+.005];
  }
  const front=(x,y,offset=0)=>{
    const [rx]=section(y),a=Math.asin(Math.max(-.985,Math.min(.985,x/rx))),p=panel(a,y);
    return [x,y,p[2]+offset];
  };
  function surface(vertices,colors,indices,tint,gloss,kind){
    const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(vertices,3));
    if(colors)g.setAttribute("color",new T.Float32BufferAttribute(colors,3));
    g.setIndex(indices);g.computeVertexNormals();g.userData.fieldGloss=gloss;g.userData.figureFinish=kind;
    return add(torso,g,tint);
  }
  const pos=[],col=[],ix=[];
  for(let j=0;j<=44;j++)for(let i=0;i<n;i++){
    const y=-.060+.841*j/44,a=i*2*Math.PI/n,c=Math.cos(a),s=Math.sin(a);
    pos.push(...panel(a,y));
    const yokeEdge=.50-.24*Math.abs(s)**1.7-.18*Math.max(0,-c),border=y-yokeEdge;
    const dark=T.MathUtils.smoothstep(border,-.009,.011);
    ink.copy(shell).lerp(yoke,dark);
    const stitch=1-T.MathUtils.smoothstep(Math.abs(border+.012),.003,.015);
    ink.lerp(welt,stitch*.58);
    if(y<.014)ink.lerp(yoke,.91);
    const shade=.87+.10*Math.max(0,c)+.035*s+.026*Math.cos(y*32+3*a);
    col.push(ink.r*shade,ink.g*shade,ink.b*shade);
    if(j){const k=(j-1)*n+i,l=(j-1)*n+(i+1)%n;ix.push(k,l,k+n,l,l+n,k+n);}
  }
  surface(pos,col,ix,0xffffff,.145,1);
  // The Uzumaki crest follows the back panel even around the shoulder blades.
  const crest=[],crestIx=[];
  for(let i=0;i<=60;i++){
    const t=i/60,a=-1.3+t*2*Math.PI*1.70,r=.011+.116*t;
    const x=Math.cos(a)*r,y=.522+Math.sin(a)*r;
    const dx=.116*Math.cos(a)-r*10.68*Math.sin(a),dy=.116*Math.sin(a)+r*10.68*Math.cos(a),length=Math.hypot(dx,dy);
    for(const side of [-1,1]){
      const px=x-side*dy/length*.011,py=y+side*dx/length*.011;
      const back=panel(Math.PI-Math.asin(px/section(py)[0]),py);
      crest.push(px,py,back[2]-.006);
    }
    if(i){const k=i*2-2;crestIx.push(k,k+1,k+2,k+1,k+3,k+2);}
  }
  surface(crest,null,crestIx,0xb34d45,.21,1);
  function band(points,width,tint,depth,gloss,kind=1){
    const p=[],indices=[];
    for(let j=0;j<points.length;j++){
      const [x,y]=points[j],a=points[Math.max(0,j-1)],b=points[Math.min(points.length-1,j+1)];
      const dx=b[0]-a[0],dy=b[1]-a[1],mag=Math.hypot(dx,dy)||1;
      for(const u of [-1,0,1])p.push(...front(x-u*width*dy/mag,y+u*width*dx/mag,depth+(1-Math.abs(u))*.002));
      if(j)for(let k=0;k<2;k++){const v=(j-1)*3+k;indices.push(v,v+3,v+1,v+1,v+3,v+4);}
    }
    return surface(p,null,indices,tint,gloss,kind);
  }
  function path(x1,y1,x2,y2,steps,bend=0){
    return Array.from({length:steps},(_,i)=>{const t=i/(steps-1);return [x1+(x2-x1)*t+bend*Math.sin(Math.PI*t),y1+(y2-y1)*t];});
  }
  const zip=path(0,-.039,-.005,.754,37,.003);
  band(zip,.014,0x202836,.008,.21);band(zip,.0032,0xb9a986,.011,.69,4);
  for(const side of [-1,1]){
    const pocket=path(side*.106,.137,side*.220,.268,16,side*.007);
    band(pocket,.015,0x7a4736,.008,.19);
    band(pocket,.005,0x373747,.012,.23);
    const lip=pocket.map(([x,y])=>[x+side*.010,y-.010]);band(lip,.004,0xea9a62,.009,.15);
  }
  // The split at the throat exposes the lining and breaks the cylindrical silhouette.
  const collar=[],tints=[],tri=[],count=40;
  for(let j=0;j<4;j++)for(let i=0;i<=count;i++){
    const a=.30+(2*Math.PI-.60)*i/count,s=Math.sin(a),c=Math.cos(a),height=[.720,.758,.825,.843][j];
    const y=height-(j>1?.055:0)*Math.max(0,c)**5;
    const rx=[.230,.203,.173,.168][j],rz=[.174,.161,.142,.139][j];
    collar.push(s*rx,y,rz*c+.004);const tone=[.59,.79,.99,.91][j];
    ink.setHex(j===3?0x687483:0x344051);tints.push(ink.r*tone,ink.g*tone,ink.b*tone);
    if(i&&j){const k=(j-1)*(count+1)+i-1;tri.push(k,k+1,k+count+1,k+1,k+count+2,k+count+1);}
  }
  surface(collar,tints,tri,0xffffff,.17,1);
}
