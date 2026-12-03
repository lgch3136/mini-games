// A lock is a closed, swept lens. Its broad face, thin edge and line of reflected
// light follow the direction it grows. All locks bake into the actor's one skin.
function sweptHair(T, specs, tint, head, add) {
  const positions=[], colours=[], indices=[];
  const up=new T.Vector3(), along=new T.Vector3(), side=new T.Vector3(), face=new T.Vector3();
  const center=new T.Vector3(), sample=new T.Vector3(), rings=7, sides=9;
  for(const [origin,bend,end,width,depth,gleam] of specs) {
    const a=new T.Vector3(...origin), b=new T.Vector3(...bend), c=new T.Vector3(...end);
    up.set(a.x,.15,a.z+.07).normalize();
    const first=positions.length/3;
    for(let j=0;j<=rings;j++){
      const t=j/rings,u=1-t;
      center.copy(a).multiplyScalar(u*u).addScaledVector(b,2*t*u).addScaledVector(c,t*t);
      along.copy(b).sub(a).multiplyScalar(u).addScaledVector(sample.copy(c).sub(b),t).normalize();
      side.crossVectors(up,along);
      if(side.lengthSq()<.002)side.set(1,0,0);else side.normalize();
      face.crossVectors(along,side).normalize();
      const section=(j===rings?.012:(.94+.23*Math.sin(t*Math.PI))*(1-t**1.14))*width;
      for(let i=0;i<sides;i++) {
        const angle=i/sides*Math.PI*2, cs=Math.cos(angle),sn=Math.sin(angle);
        const keel=Math.pow(Math.abs(cs),.72)*Math.sign(cs);
        sample.copy(center).addScaledVector(side,section*sn).addScaledVector(face,section*depth*keel);
        positions.push(sample.x,sample.y,sample.z);
        const ribbon=Math.exp(-((sn-.24)**2)/.065)*Math.max(cs,0)*Math.sin(Math.PI*t);
        const lum=.55+.28*(cs*.5+.5)+.12*t+gleam*ribbon;
        colours.push(lum*.99,lum,lum*(1+.035*(1-cs)));
        if(j){const lo=first+(j-1)*sides+i, next=first+(j-1)*sides+(i+1)%sides;
          indices.push(lo,lo+sides,next,next,lo+sides,next+sides);}
      }
    }
  }
  const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(positions,3));
  g.setAttribute("color",new T.Float32BufferAttribute(colours,3));g.setIndex(indices);
  g.computeVertexNormals();g.userData.fieldGloss=.39;add(head,g,tint);
}

export function characterHair(T,hero,head,add){
  hairCap(T,hero,head,add);
  const locks=[];
  const lock=(a,b,c,w,d=.49,k=.24)=>locks.push([a,b,c,w,d,k]);
  if(hero===0){
    // The crown sweeps backwards; the nape grows down and the fringe frames the plate.
    for(const s of [-1,1]){
      lock([s*.12,.363,-.06],[s*.255,.451,-.113],[s*.353,.530,-.182],.094,.31);
      lock([s*.13,.352,.043],[s*.272,.397,.022],[s*.371,.420,.015],.096,.31);
      lock([s*.157,.312,-.095],[s*.259,.325,-.179],[s*.331,.322,-.244],.084,.32);
      lock([s*.141,.271,-.122],[s*.200,.231,-.192],[s*.275,.154,-.241],.073,.32);
      lock([s*.055,.423,-.084],[s*.127,.551,-.154],[s*.169,.639,-.228],.105,.34);
      lock([s*.104,.407,.065],[s*.167,.479,.133],[s*.241,.538,.174],.081,.30);
    }
    lock([-.023,.435,.02],[.003,.527,.02],[.050,.589,.005],.079,.32);
    for(const s of [-1,1]){
      lock([.171*s,.382,.117],[.219*s,.315,.161],[.219*s,.194,.154],.059);
      lock([.105*s,.420,.145],[.135*s,.377,.199],[.168*s,.323,.209],.058);
    }
    lock([-.042,.435,.151],[-.005,.407,.220],[.042,.340,.225],.069);
  }else if(hero===4){
    for(let i=0;i<15;i++){
      const a=i*Math.PI*2/15,s=Math.sin(a),c=Math.cos(a),length=c>.38?.085:.147;
      lock([.204*s,.351,.185*c],[.234*s+.009,.277,.202*c+.008],
           [.239*s+.018,.253-length+.035*Math.cos(i*2),.208*c+.015],.066+(i%3)*.01,.43);
    }
  }else if(hero===2){
    // One sweep starts above the left temple and breaks into differently sized tips.
    for(const [a,b,c,w] of [
      [[-.18,.32,.06],[-.27,.41,.035],[-.31,.50,-.035],.081],
      [[-.16,.36,-.03],[-.27,.51,-.15],[-.27,.58,-.25],.086],
      [[-.11,.39,-.09],[-.126,.56,-.20],[-.052,.63,-.30],.095],
      [[-.075,.425,-.06],[-.06,.57,-.13],[.07,.65,-.22],.113],
      [[-.09,.423,.05],[-.027,.575,.075],[.142,.642,-.014],.096],
      [[-.02,.42,.10],[.05,.515,.142],[.246,.575,.058],.102],
      [[.073,.40,.12],[.181,.463,.146],[.311,.483,.025],.085],
      [[.102,.385,-.03],[.21,.46,-.154],[.328,.482,-.254],.096],
      [[.138,.351,-.08],[.245,.368,-.174],[.315,.372,-.275],.079],
      [[.082,.365,-.144],[.104,.443,-.242],[.19,.466,-.328],.085]
    ])lock(a,b,c,w,.32,.38);
    for(let i=0;i<7;i++){
      const x=-.21+i*.063,tip=.223-.024*Math.cos(i*1.8);
      lock([x*.72,.417,.092],[x+.043,.367,.199],[x+.031,.253+.052*Math.sin(i*1.3),tip],.044,.32,.37);
    }
  }else{
    // Goku's side fans and two forward forelocks stay legible from overhead.
    for(const s of [-1,1]){
      lock([s*.111,.36,-.010],[s*.335,.414,-.047],[s*(s<0?.545:.465),.45,-.115],.133,.55);
      lock([s*.122,.396,-.077],[s*.315,.535,-.133],[s*.468,.645,-.193],.144,.58);
      lock([s*.070,.421,-.122],[s*.173,.625,-.205],[s*.242,.782,-.278],.131,.56);
      lock([s*.190,.268,-.094],[s*.304,.258,-.176],[s*.365,.281,-.263],.097,.51);
    }
    lock([-.070,.402,.104],[-.154,.365,.248],[-.124,.202,.251],.097,.62);
    lock([.096,.413,.081],[.208,.320,.168],[.183,.241,.207],.086,.54);
    lock([-.066,.47,.005],[.016,.605,.072],[.097,.682,.018],.093);
  }
  sweptHair(T,locks,[0xf3bf45,0,0xe9eff5,0x263045,0x272a36][hero],head,add);
}

function seam(T,parent,add,points,radius,tint,gloss=.18) {
  if(radius<.0035&&points.length>30){
    const p=[],ix=[];
    for(let i=0;i<points.length;i++){
      const [x,y,z]=points[i],r=Math.hypot(x,z)||1;
      for(const sign of [-1,1])p.push(x+sign*radius*x/r,y,z+sign*radius*z/r);
      if(i){const k=i*2-2;ix.push(k,k+2,k+1,k+1,k+2,k+3);}
    }
    const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(p,3));g.setIndex(ix);
    g.computeVertexNormals();g.userData.fieldGloss=gloss;return add(parent,g,tint);
  }
  const c=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
  const g=new T.TubeGeometry(c,Math.max(6,points.length*2),radius,5,false);
  g.userData.fieldGloss=gloss;return add(parent,g,tint);
}
function ribbon(T,parent,add,centres,widths,tint) {
  const p=[],ix=[],colour=[];
  centres.forEach(([x,y,z,twist],i)=>{
    const w=widths[i];
    for(const [edge,shade] of [[-1,.61],[0,1.08],[1,.80]]){
      p.push(x+edge*w*Math.cos(twist),y+(1-Math.abs(edge))*.009,z+edge*w*Math.sin(twist));
      colour.push(shade,shade,shade);
    }
    if(i)for(let k=0;k<2;k++){const a=(i-1)*3+k;ix.push(a,a+3,a+1,a+1,a+3,a+4);}
  });
  const faces=p.length/3;const reverse=ix.slice().reverse().map(i=>i+faces);
  p.push(...p);colour.push(...colour.map(v=>v*.75));ix.push(...reverse);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colour,3));g.setIndex(ix);g.computeVertexNormals();g.userData.fieldGloss=.12;
  add(parent,g,tint);
}
export function signatureCostume(T,id,head,hip,arms,add) {
  const line=(where,points,r,tint,g)=>seam(T,where,add,points,r,tint,g);
  const oval=(where,x,y,z,sx,sy,sz,tint,gloss)=>{
    const g=new T.SphereGeometry(1,12,8);g.userData.fieldGloss=gloss;
    const o=add(where,g,tint);o.position.set(x,y,z);o.scale.set(sx,sy,sz);return o;
  };
  if(id===0||id===2){
    const fabric=id===0?0x283646:0x252337, seamColour=id===0?0x596372:0x626478, at=id===0?.284:.213;
    for(const side of [-1,1]){
      const length=side<0?.42:.33;
      ribbon(T,head,add,[[0,at,-.186,.1],[.067*side,at-.009,-.244,side*.20],
        [.132*side,at-.062,-.285,side*.76],[.191*side,at-length*.64,-.298,side*.46],
        [.206*side,at-length,-.347,side*.78]],[.038,.045,.047,.040,.013],fabric);
    }
    oval(head,0,at,-.208,.081,.048,.046,fabric,.20);
    if(id===2){
      for(const s of [-1,1]){
        line(head,[[.024*s,.235,.248],[.106*s,.226,.223],[.188*s,.238,.172],[.237*s,.250,.085]],.0058,seamColour,.29);
        line(hip,[[.179*s,.722,.164],[.16*s,.803,.143],[.132*s,.837,.125]],.0065,0x8c93a1);
      }
      for(let i=0;i<3;i++)oval(hip,.112-.023*i,.646-i*.12,.192+.008*i,.014,.014,.009,0x9c8c70,.72);
    }else{
      for(let i=0;i<7;i++)oval(hip,.011,.25+.065*i,.254-.014*Math.abs(3-i),.011,.009,.008,0xaca390,.65);
      const sleeve=arms[0];
      const patch=oval(sleeve,-.116,-.11,-.006,.029,.082,.068,0xa54839,.14);
      patch.rotation.z=-.15;
      line(sleeve,[[-.144,-.081,.025],[-.151,-.115,.038],[-.15,-.145,.015],[-.151,-.138,-.019],[-.151,-.112,-.036],[-.15,-.093,-.012],[-.151,-.113,.009]],.007,0xd5a780);
    }
  }else if(id===3){
    // The front lapel overlaps; pale piping catches only along its exposed fold.
    const emblem=oval(hip,.247,.551,.243,.063,.069,.012,0xe5c89e,.16);
    emblem.rotation.y=.52;
    line(hip,[[.210,.561,.264],[.247,.575,.268],[.273,.558,.252]],.006,0x594438);
    line(hip,[[.237,.59,.266],[.242,.524,.269],[.256,.538,.267]],.006,0x594438);
  }else{
    for(let j=0;j<4;j++)oval(hip,.168-.008*j,.19+j*.111,.204+.009*j,.015,.014,.008,0xeac980,.68);
    for(let j=0;j<7;j++){
      const r=.312+j*.021,pts=[];
      for(let i=0;i<=44;i++){
        const a=i/44*Math.PI*2,s=Math.sin(a),c=Math.cos(a),front=Math.max(0,c);
        pts.push([r*s,.352+(r-.25)*(.139*Math.cos(2*a-.6)+.06*s+.27*front)+.0015*Math.sin(22*a+j),
          r*(.89-.15*front)*c]);
      }
      line(head,pts,.0026,j%2?0xc39858:0xe1ba79,.22);
    }
    ribbon(T,hip,add,[[-.195,.101,.162,1.01],[-.284,.088,.140,.7],[-.327,.008,.15,.44],[-.344,-.112,.144,.6],[-.373,-.236,.182,.8]],
      [.031,.061,.063,.044,.030],0xd3b04f);
    line(hip,[[-.268,.724,.12],[-.222,.627,.196],[-.184,.482,.239],[-.16,.31,.226],[-.145,.15,.210]],.009,0xcf6750);
  }
}

// Radial garment sections keep the knee and seat continuous through a stride.
function tailoredTube(T,parent,add,rows,dye,folds,finish) {
  const p=[],colors=[],indices=[],n=28,colour=new T.Color();
  for(let j=0;j<rows.length;j++)for(let i=0;i<n;i++){
    const [y,rx,rz,z,crease]=rows[j],a=i*2*Math.PI/n,s=Math.sin(a),c=Math.cos(a);
    const wave=.63*Math.sin(folds*a+y*8)+.37*Math.cos(3*a-y*13),r=1+crease*wave;
    p.push(rx*s*r,y,rz*c*r+z);
    const value=.88+.072*wave*crease*9+.044*Math.cos(a-.7);
    colour.setHex(typeof dye==="function"?dye(y,a):dye);
    colors.push(colour.r*value,colour.g*value,colour.b*value);
    if(j){const lo=(j-1)*n+i,next=(j-1)*n+(i+1)%n;indices.push(lo,next,lo+n,next,next+n,lo+n);}
  }
  const g=new T.BufferGeometry();g.setIndex(indices);g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();g.userData.fieldGloss=finish;
  add(parent,g,0xffffff);
}
export function shinobiLeg(T,parent,add,team,side) {
  const orange=team?0xbd5947:0xe78b39;
  tailoredTube(T,parent,add,[[-.487,.091,.091,.011,.025],[-.467,.117,.109,.013,.07],[-.443,.127,.119,.014,.09],
    [-.412,.124,.118,.010,.075],[-.375,.144,.132,.012,.091],[-.321,.139,.131,.009,.065],[-.262,.153,.141,.010,.066],
    [-.169,.146,.144,.006,.049],[-.052,.156,.159,0,.032],[.056,.156,.145,-.001,.028],[.103,.130,.122,-.006,.01]],orange,6,.13);
  tailoredTube(T,parent,add,[[-.612,.091,.096,-.002,.01],[-.579,.099,.10,0,.015],[-.539,.106,.104,.003,.04],
    [-.497,.105,.110,.006,.02],[-.461,.106,.111,.009,.02]],0xa6a195,5,.19);
  for(let i=0;i<3;i++){
    const y=-.571+i*.034;
    tailoredTube(T,parent,add,[[y-.004,.104,.108,.004,0],[y+.004,.106,.11,.004,0]],0x736e67,3,.18);
  }
  tailoredTube(T,parent,add,[[-.777,.100,.172,.069,0],[-.758,.118,.200,.071,.005],
    [-.728,.120,.207,.075,.015],[-.706,.118,.205,.075,.012],[-.671,.107,.154,.048,.017],
    [-.631,.098,.113,.014,.019],[-.581,.093,.096,.004,.012]],0x293c4f,5,.26);
  seam(T,parent,add,[[.098*side,-.696,.092],[.060*side,-.673,.138],[-.037*side,-.686,.163],[-.084*side,-.707,.140]],.011,0x465664);
}
export function shinobiJacket(T,parent,add,team){
  const rows=[[-.052,.255,.214,-.005,.02],[-.022,.283,.229,-.003,.045],[.011,.282,.230,0,.035],
    [.052,.267,.212,.005,.045],[.128,.261,.209,.006,.063],[.232,.289,.227,.009,.054],
    [.330,.322,.243,.009,.05],[.435,.344,.257,.006,.035],[.525,.357,.249,.003,.033],
    [.61,.361,.235,-.001,.02],[.686,.338,.202,-.006,.018],[.726,.292,.185,-.009,.01],[.777,.182,.143,0,0]];
  tailoredTube(T,parent,add,rows,(y,a)=>{
    const front=Math.cos(a);
    if(y>.63||y>.435&&Math.abs(Math.sin(a))>.64||front<-.78&&y>.23)return team?0x4b4147:0x33454c;
    if(y<.035)return 0x3a4846;
    return team?0xbf6351:0xdf8538;
  },7,.15);
  seam(T,parent,add,[[0,-.031,.227],[.002,.082,.225],[.01,.242,.241],[.008,.425,.269],[-.004,.591,.245],[-.014,.714,.193]],.011,0x373f46);
  seam(T,parent,add,[[-.011,-.012,.233],[-.013,.147,.222],[-.001,.316,.257],[-.005,.478,.262],[-.016,.649,.222]],.004,0xcfb687,.48);
  for(const side of [-1,1]){
    seam(T,parent,add,[[.182*side,.717,.153],[.236*side,.657,.17],[.288*side,.599,.148],[.319*side,.545,.103]],.010,0x586067);
    seam(T,parent,add,[[.236*side,.321,.174],[.196*side,.264,.198],[.153*side,.210,.208]],.012,0x3e4347);
    seam(T,parent,add,[[.240*side,.321,.179],[.205*side,.277,.202],[.158*side,.219,.216]],.0039,0xcfaa70,.50);
  }
  const pouch=new T.SphereGeometry(1,16,9);pouch.userData.fieldGloss=.12;
  const bag=add(parent,pouch,0x56564a);bag.scale.set(.114,.111,.088);bag.position.set(.246,-.008,-.107);
  seam(T,parent,add,[[.313,.045,-.067],[.341,.016,-.111],[.304,-.004,-.169]],.012,0x878371);
}


export function pirateShorts(T,parent,add,team){
  tailoredTube(T,parent,add,[[-.357,.126,.117,.005,.01],[-.337,.143,.131,.009,.035],
    [-.307,.139,.129,.010,.068],[-.276,.141,.133,.012,.059],[-.206,.158,.151,.006,.067],
    [-.106,.158,.158,.001,.042],[-.027,.152,.148,-.006,.037],[.058,.137,.140,-.006,.019]],
    y=>y<-.298?0xe5ceaa:team?0x54486e:0x466486,6,.16);
}
export function martialGi(T,parent,add,team){
  const orange=team?0xc6633b:0xe88739,night=team?0x51415c:0x283e5f;
  const rows=[[.055,.265,.215,.002,.05],[.085,.294,.240,.001,.075],[.138,.302,.238,.003,.08],
    [.24,.320,.247,.007,.06],[.34,.345,.258,.010,.045],[.44,.372,.268,.008,.067],
    [.54,.402,.272,0,.055],[.623,.422,.243,-.002,.037],[.68,.402,.220,-.006,.016],
    [.728,.322,.185,-.007,.017],[.763,.23,.155,-.004,.022],[.787,.165,.138,0,.01]];
  tailoredTube(T,parent,add,rows,orange,6,.147);
  // Cut separate overlapping cloth panels down the V. The lower jacket is gathered by the belt.
  function front(x,y){
    let r=1;while(r<rows.length-1&&rows[r][0]<y)r++;
    const l=rows[r-1],h=rows[r],t=Math.max(0,Math.min(1,(y-l[0])/(h[0]-l[0])));
    const rx=l[1]+(h[1]-l[1])*t,rz=l[2]+(h[2]-l[2])*t;
    return l[3]+(h[3]-l[3])*t+rz*Math.sqrt(Math.max(.02,1-(x/rx)**2));
  }
  const sections=[[.411,-.006,.015],[.462,-.042,.063],[.530,-.105,.119],[.607,-.163,.172],
    [.675,-.203,.206],[.724,-.213,.202],[.758,-.166,.161],[.785,-.127,.128]];
  const p=[],ix=[],col=[];
  sections.forEach(([y,left,right],j)=>{
    for(let i=0;i<=10;i++){
      const t=i/10,x=left+(right-left)*t;
      p.push(x,y,front(x,y)+.021+.006*Math.sin(t*Math.PI));const q=.77+.18*t+.09*Math.sin(t*4.+y*8.);
      col.push(q,q,q);if(i&&j){const k=(j-1)*11+i-1;ix.push(k,k+1,k+11,k+1,k+12,k+11);}
    }
  });
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(ix);g.computeVertexNormals();g.userData.fieldGloss=.155;add(parent,g,night);
  for(const side of [1,2]){
    const points=sections.map(row=>[row[side],row[0],front(row[side],row[0])+.031]);
    seam(T,parent,add,points,side===1?.012:.015,side===1?0xef9f51:0xc4733e);
  }
  for(const s of [-1,1]){
    const creases=[[.253*s,.234],[.213*s,.202],[.166*s,.177],[.096*s,.153]];
    seam(T,parent,add,creases.map(([x,y])=>[x,y,front(x,y)+.010]),.0065,team?0xb06743:0xcd783d);
  }
}


// A continuous hairline joins the locks. Spiral ridges change the actual surface
// normal, so the crown has flowing strands even between the large silhouette spikes.
function hairCap(T,hero,head,add){
  const p=[],col=[],ix=[],n=96,m=11;
  const palettes=[0xf0b440,0,0xd7dfe9,0x283448,0x292c37];
  for(let j=0;j<=m;j++)for(let i=0;i<n;i++){
    const v=j/m,station=i/n*Math.PI*2,front=Math.cos(station);
    const winding=station+(hero===2?.74:hero===3?-.48:.49)*(1-v)**1.55+.13*Math.sin(station*2-.3)*(1-v);
    const wave=station*(hero===0?14:hero===2?16:13)+.77*Math.sin(station*3+.3)+.54*v;
    const valley=.5+.5*Math.cos(wave),crest=valley**.48;
    const edge=(hero===4?.224:hero===3?.243:hero===0?.271:.235)+.068*front
      -.064*(valley**3)*(.42+.58*Math.abs(front));
    const phi=(.033+v*(1.63+.52*(1-front)*.5+(hero===4?.15:0)));
    const section=Math.sin(phi),rx=(hero===3?.258:.250)*section,rz=(hero===4?.228:.232)*section;
    const grain=.010*(crest-.5)*Math.sin(Math.PI*v*.88)+.006*crest*v;
    const x=(rx+grain)*Math.sin(winding)-.037*(1-v)**2;
    const z=(rz+grain)*Math.cos(winding)-.014-.055*(1-v)**1.3;
    const y=(hero===4?.463:.512)+(edge-(hero===4?.463:.512))*(1-Math.cos(v*Math.PI/2))
      +.009*crest*Math.sin(Math.PI*v);
    p.push(x,y,z);
    const rootShadow=.06*(1-v),channel=.24*(1-crest)**1.3,light=.08*Math.sin(wave+.58)*Math.sin(Math.PI*v);
    const shade=.90-rootShadow-channel+light;
    col.push(shade*(hero===0?1.06:.99),shade,shade*(hero===2?1.04:hero===0?.83:1.03));
    if(j){const k=(j-1)*n+i,b=(j-1)*n+(i+1)%n;ix.push(k,k+n,b,b,k+n,b+n);}
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(ix);g.computeVertexNormals();
  g.userData.fieldGloss=.38;add(head,g,palettes[hero]);
}

