// Each section is a curved blade with a broad, grooved outer face and a shallow reverse.
// The frame is parallel transported so a bent lock cannot turn inside out at its tip.
function combedLocks(T, specs, hero, head, add) {
  const p=[], c=[], ix=[], attr=[];
  const tints=[0xe9b34e,0,0xe9eaf1,0x242736,0x28262f];
  const count=22, steps=12, vec=xyz=>new T.Vector3(...xyz);
  for(const [a,b,c1,end,width,normal,falloff=1] of specs) {
    const path=new T.CubicBezierCurve3(vec(a),vec(b),vec(c1),vec(end));
    const facing=vec(normal).normalize(),tangent=path.getTangent(0),right=new T.Vector3().crossVectors(facing,tangent).normalize();
    if(right.lengthSq()<.001)right.set(1,0,0);
    const forward=new T.Vector3().crossVectors(tangent,right).normalize(),turn=new T.Quaternion();
    const start=p.length/3;
    for(let j=0;j<=steps;j++){
      const u=j/steps, at=path.getPoint(u),next=path.getTangent(u);
      turn.setFromUnitVectors(tangent,next);right.applyQuaternion(turn);forward.applyQuaternion(turn);tangent.copy(next);
      // A lock leaves the scalp through a buried point. Its cut cross section
      // must never open towards the face, even when seen from the crown.
      const root=T.MathUtils.smoothstep(u,0,.245);
      const spread=width*(.16+.84*root)*(.70+.37*Math.sin(Math.PI*u))*(1-Math.pow(u,1.60))+.00035;
      for(let i=0;i<count;i++){
        const arc=i*2*Math.PI/count,s=Math.sin(arc),f=Math.cos(arc);
        const ridge=f>0?(.32+.11*Math.exp(-((s+.23)**2)/.10)+.06*Math.sin(s*8+.55*u)):.21;
        const x=s*spread+(Math.pow(u,2)-u)*width*.28;
        const height=spread*f*ridge;
        p.push(at.x+right.x*x+forward.x*height,at.y+right.y*x+forward.y*height,at.z+right.z*x+forward.z*height);
        const lit=Math.max(0,f),ridgeLine=Math.exp(-((s+.33+.13*u)**2)/.060);
        const groove=Math.exp(-((s-.27+.11*u)**2)/.04);
        const fiber=.5+.5*Math.cos(16.*s+1.8*u+.65*Math.sin(u*3.6));
        const bend=.53+.47*Math.sin(Math.PI*Math.min(1,u*1.53));
        const value=(.48+.23*lit+.24*ridgeLine*lit*bend-.20*groove*lit+.16*u+.102*fiber*lit)*falloff;
        c.push(value*(hero===0?1.095:.99),value*(hero===0?.92+.12*u:1),value*(hero===0?.72+.18*u:1.045));attr.push(.34+.102*lit*ridgeLine);
        if(j){const prev=start+(j-1)*count+i,sib=start+(j-1)*count+(i+1)%count;
          ix.push(prev,prev+count,sib,sib,prev+count,sib+count);}
      }
    }
    for(let j=1;j<count-1;j++)ix.push(start,start+j,start+j+1);
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setAttribute('fieldGloss',new T.Float32BufferAttribute(attr,1));
  g.setIndex(ix);g.computeVertexNormals();g.userData.figureFinish=3;add(head,g,tints[hero]);
}

// One closed hairline prevents interleaving layers from showing through the headband.
function partedCrown(T,hero,head,add){
  const gold=hero===0,white=hero===2,dark=hero===3;
  const p=[],col=[],ix=[],gloss=[],n=128,rows=16;
  const strandCount=gold?13:white?16:dark?11:12;
  for(let j=0;j<=rows+1;j++)for(let i=0;i<n;i++){
    const u=Math.min(1,j/rows),base=i*Math.PI*2/n,front=(1+Math.cos(base))*.5;
    const wave=base*strandCount+.76*Math.sin(3*base)+.58*Math.sin(u*2.8+base);
    const ridge=(.5+.5*Math.cos(wave))**.62;
    const line=(.5+.5*Math.cos(wave+.62))**3.8;
    const fringe=gold?.184+.168*front**1.45:white?.183+.116*front**1.7:dark?.168+.105*front:.145+.102*front;
    const tips=(gold?.026:white?.033:.058)*ridge*ridge*(.65+.35*front);
    const end=Math.acos(Math.min(.98,Math.max(-.98,(fringe-tips-.254)/.237)));
    const phi=.006+u*end,theta=base+(gold?-.47:white?-.85:dark?.64:.21)*(1-u)**1.7;
    const insert=j>rows?.015:0;
    const shape=Math.sin(phi);
    const emboss=.009*ridge+.005*line;
    const r=(.246+emboss)*shape-insert;
    const d=(.226+emboss)*shape-insert;
    const y=.254+.237*Math.cos(phi)+.005*ridge*Math.sin(Math.PI*u)+insert*.40;
    p.push(r*Math.sin(theta)-(white?.052:dark?.025:.017)*(1-u)**2,y,
      d*Math.cos(theta)-.016-.029*(1-u)**2);
    const shade=.75+.14*ridge+.12*line+.05*u-.13*(1-u)**3-insert*6;
    col.push(shade*(gold?1.06:.98),shade,shade*(gold?.83:white?1.055:1.03));
    gloss.push(.33+.11*line);
    if(j){const k=(j-1)*n+i,b=(j-1)*n+(i+1)%n;ix.push(k,k+n,b,b,k+n,b+n);}
  }
  for(let i=1;i<n-1;i++)ix.push(0,i+1,i);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setAttribute('fieldGloss',new T.Float32BufferAttribute(gloss,1));
  g.setIndex(ix);g.computeVertexNormals();g.userData.figureFinish=3;add(head,g,[0xd69a38,0,0xd8e2ec,0x2b3242,0x292b34][hero]);
}


export function characterHair(T,id,head,add) {
  partedCrown(T,id,head,add);
  const specs=[];
  const strand=(a,b,c,d,w,normal=[0,.16,1],value=1)=>specs.push([a,b,c,d,w,normal,value]);
  if(id===0){
    // Sweep fine intermediate locks out from the whorl. Breaking the outer
    // contour into long and short points also exposes the darker roots.
    for(let k=0;k<8;k++){
      const a=k*Math.PI*.25+.44,s=Math.sin(a),c=Math.cos(a),front=Math.max(0,c);
      const h=[.484,.509,.459,.474,.442,.475,.450,.510,.466,.493][k];
      strand([s*.085,.373,c*.061],[s*.146+.014,.449,c*.110],
        [s*.219+.028,h+.027,c*.169],[s*.276+.035,h-.018*front,c*.216],
        .023+.004*(k%3),[s*.59,.29,.61+c*.25],.86+.035*(k%4));
    }
    strand([-.12,.355,.14],[-.14,.387,.187],[-.16,.31,.211],[-.162,.246,.207],.040);
    strand([.081,.395,.13],[.122,.435,.166],[.168,.374,.168],[.186,.302,.170],.047);
    // Short tousled hair lifts away from the band. Its outline has breaks between layers.
    for(const s of [-1,1]){
      const dx=s<0?.013:-.012;
      strand([.064*s,.435,-.065],[.10*s,.527,-.075],[.176*s,.556+dx,-.124],[.20*s,.574+dx,-.189],.066,[s*.36,.28,.85]);
      strand([.108*s,.396,-.06],[.18*s,.463,-.063],[.266*s,.494+dx,-.105],[.295*s,.492+dx,-.161],.057,[s*.52,.19,.82]);
      strand([.147*s,.363,.029],[.222*s,.400,.028],[.262*s,.428+dx,-.016],[.302*s,.416+dx,-.048],.053,[s*.56,.09,.84]);
      strand([.144*s,.365,.102],[.198*s,.354,.165],[.225*s,.293,.160],[.216*s,.204+dx,.151],.044);
      strand([.169*s,.282,-.112],[.203*s,.259,-.126],[.236*s,.183,-.164],[.223*s,.157,-.202],.049,[s*.8,0,-.5]);
    }
    strand([-.087,.422,.094],[-.077,.472,.137],[-.008,.426,.184],[.016,.358,.205],.063);
    strand([.006,.419,.121],[.044,.455,.148],[.109,.414,.176],[.134,.345,.194],.045);
    strand([-.035,.442,-.014],[-.066,.529,-.021],[-.066,.549,-.054],[-.033,.593,-.114],.058);
  } else if(id===2) {
    // A single wind direction carries the silver hair up and away from the mask.
    // Each plume follows a different arc; narrower flyaways slip between broad locks.
    const back=[0,.08,1];
    strand([-.189,.288,.078],[-.231,.414,.079],[-.236,.486,-.015],[-.167,.564,-.098],.060,back,.90);
    strand([-.185,.346,.042],[-.219,.483,.058],[-.135,.538,.015],[-.114,.610,-.051],.071);
    strand([-.133,.37,.081],[-.185,.477,.139],[-.067,.565,.101],[.014,.618,.011],.077);
    strand([-.094,.396,.104],[-.109,.505,.152],[-.024,.537,.130],[.088,.598,.034],.070);
    strand([-.042,.398,.134],[-.017,.505,.184],[.089,.529,.119],[.170,.574,.027],.075);
    strand([.042,.371,.135],[.081,.460,.188],[.173,.469,.138],[.236,.524,.042],.059);
    strand([.115,.342,.103],[.166,.407,.147],[.212,.410,.108],[.265,.452,.013],.045);
    strand([-.093,.406,-.094],[-.172,.504,-.103],[-.092,.559,-.159],[-.050,.631,-.252],.072,[-.74,.1,-.58]);
    strand([.046,.381,-.115],[.041,.482,-.160],[.102,.519,-.190],[.181,.567,-.268],.080,[.74,.1,-.58]);
    strand([-.021,.419,-.047],[-.067,.529,-.081],[-.034,.616,-.086],[.060,.671,-.095],.047);
    strand([.089,.390,-.093],[.153,.466,-.153],[.202,.525,-.167],[.259,.548,-.215],.051);
    for(const [x,tip] of [[-.153,.247],[-.045,.294],[.083,.275]]){
      strand([x-.061,.397,.087],[x-.042,.367,.156],[x+.029,.322,.207],[x+.028,tip,.217],.032);
    }
  } else if(id===3) {
    // Large scimitar-shaped masses make the asymmetric Dragon Ball silhouette.
    strand([-.095,.334,.020],[-.294,.322,.037],[-.368,.373,.009],[-.573,.454,-.104],.117,[0,0,1]);
    strand([-.030,.399,-.024],[-.172,.463,.030],[-.365,.468,-.060],[-.480,.685,-.122],.145);
    strand([-.032,.382,-.125],[-.067,.527,-.138],[-.214,.598,-.189],[-.217,.747,-.257],.133,[-.56,.17,.75]);
    strand([.060,.378,-.126],[.084,.505,-.119],[.211,.559,-.211],[.271,.666,-.275],.132,[.21,.20,.96]);
    strand([.099,.348,.003],[.224,.402,.024],[.329,.400,-.032],[.444,.48,-.131],.120);
    strand([.147,.304,-.091],[.251,.299,-.096],[.310,.304,-.146],[.386,.350,-.246],.084,[.32,.13,.96]);
    strand([-.164,.290,-.088],[-.251,.284,-.075],[-.307,.276,-.143],[-.370,.277,-.221],.074);
    strand([.067,.406,.092],[.025,.458,.212],[-.095,.401,.249],[-.062,.175,.241],.091);
    strand([.123,.382,.086],[.196,.420,.165],[.216,.319,.216],[.154,.188,.223],.078);
    strand([-.073,.401,.050],[-.151,.453,.102],[-.208,.409,.135],[-.247,.337,.134],.067);
  } else {
    for(let k=0;k<11;k++){
      const a=k*Math.PI*2/11+.10,s=Math.sin(a),c=Math.cos(a),drop=c>.4?.189:.136;
      strand([.164*s,.350,.154*c],[.201*s-.024,.31,.184*c+.016],
        [.233*s+.014,.239,.207*c+.014],[.219*s+.022,drop+.030*Math.cos(k*3),.203*c+.027],.043+.009*(k%3),[s,.08,c]);
    }
  }
  combedLocks(T,specs,id,head,add);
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
    const fabric=id===0?0x283646:0x252337, at=id===0?.284:.213;
    for(const side of [-1,1]){
      const length=side<0?.42:.33;
      ribbon(T,head,add,[[0,at,-.186,.1],[.067*side,at-.009,-.244,side*.20],
        [.132*side,at-.062,-.285,side*.76],[.191*side,at-length*.64,-.298,side*.46],
        [.206*side,at-length,-.347,side*.78]],[.038,.045,.047,.040,.013],fabric);
    }
    oval(head,0,at,-.208,.081,.048,.046,fabric,.20);
    if(id===2){
      for(const s of [-1,1]){
        line(hip,[[.179*s,.722,.164],[.16*s,.803,.143],[.132*s,.837,.125]],.0065,0x8c93a1);
      }
      for(let i=0;i<3;i++)oval(hip,.112-.023*i,.646-i*.12,.192+.008*i,.014,.014,.009,0x9c8c70,.72);
    }else{
      const sleeve=arms[0];
      const patch=oval(sleeve,-.116,-.11,-.006,.029,.082,.068,0xa54839,.14);
      patch.rotation.z=-.15;
      line(sleeve,[[-.144,-.081,.025],[-.151,-.115,.038],[-.15,-.145,.015],[-.151,-.138,-.019],[-.151,-.112,-.036],[-.15,-.093,-.012],[-.151,-.113,.009]],.007,0xd5a780);
    }
  }else if(id===3){
    // The front lapel overlaps; pale piping catches only along its exposed fold.
    // Brush strokes follow the badges on both layers of the gi. The rear mark
    // reads in the ordinary game camera when the fighter advances up the lane.
    const glyph=[
      [[-.81,.39],[-.94,.05]],[[-.53,.72],[-.55,-.76]],[[-.34,.37],[-.22,.13]],
      [[-.13,.63],[.79,.63]],[[.27,.61],[.13,.02]],[[-.08,.33],[.62,.33],[.53,-.03]],
      [[-.18,-.05],[.88,-.05]],[[-.04,-.29],[.70,-.29],[.70,-.73],[-.04,-.73],[-.04,-.29]]];
    for(const back of [false,true]){
      const cx=back?0:.221,cy=back?.483:.554,cz=back?-.266:.229,r=back?.149:.066;
      const badge=oval(hip,cx,cy,cz,r*1.04,r,.014,0x41343a,.16);
      if(!back)badge.rotation.y=.46;
      const face=oval(hip,cx,cy,cz+(back?-.008:.008),r*.96,r*.93,.014,0xf1d9aa,.16);
      if(!back)face.rotation.y=.46;
      for(const path of glyph){
        const pts=path.map(([x,y])=>[cx+(back?-x:x)*r*.78,cy+y*r*.83,cz+(back?-.023:.025)-(!back?x*r*.36:0)]);
        line(hip,pts,back?.0051:.0027,0x373039,.13);
      }
    }
  }else{
    for(let j=0;j<4;j++)oval(hip,.168-.008*j,.19+j*.111,.204+.009*j,.015,.014,.008,0xeac980,.68);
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
  const orange=team?0xb95745:0xc97839;
  tailoredTube(T,parent,add,[[-.487,.091,.091,.011,.025],[-.467,.117,.109,.013,.07],[-.443,.127,.119,.014,.09],
    [-.412,.124,.118,.010,.075],[-.375,.144,.132,.012,.091],[-.321,.139,.131,.009,.065],[-.262,.153,.141,.010,.066],
    [-.169,.146,.144,.006,.049],[-.052,.156,.159,0,.032],[.056,.156,.145,-.001,.028],[.103,.130,.122,-.006,.01]],orange,6,.13);
  tailoredTube(T,parent,add,[[-.612,.091,.096,-.002,.01],[-.579,.099,.10,0,.015],[-.539,.106,.104,.003,.04],
    [-.497,.105,.110,.006,.02],[-.461,.106,.111,.009,.02]],0xa6a195,5,.19);
  for(let i=0;i<3;i++){
    const y=-.571+i*.034;
    tailoredTube(T,parent,add,[[y-.004,.104,.108,.004,0],[y+.004,.106,.11,.004,0]],0x736e67,3,.18);
  }
  tailoredTube(T,parent,add,[[-.780,.100,.173,.067,0],[-.770,.115,.195,.069,0],
    [-.750,.118,.200,.072,0],[-.740,.117,.198,.071,0]],0x252936,5,.24);
  tailoredTube(T,parent,add,[[-.745,.113,.150,.038,.005],[-.723,.116,.147,.041,.016],
    [-.687,.111,.140,.044,.018],[-.651,.103,.117,.021,.012],[-.616,.099,.109,.009,.013],
    [-.585,.095,.099,.005,.010]],0x344052,5,.29);
  for(let toe=0;toe<5;toe++){
    const g=new T.SphereGeometry(1,10,7);g.userData.figureFinish=2;g.userData.fieldGloss=.26;
    const t=add(parent,g,0xd4a27f),x=(toe-2)*.031;
    t.scale.set(.022-.0015*toe,.022-.0017*toe,.050-.004*toe);
    t.position.set(side*x,-.736,.211-.011*Math.abs(toe-1));
  }
  seam(T,parent,add,[[.106*side,-.710,.110],[.062*side,-.692,.161],[0,-.687,.181],[-.055*side,-.698,.162],[-.101*side,-.716,.117]],.009,0x566379);
  if(side===1){
    const band=(y)=>tailoredTube(T,parent,add,[[y-.014,.151,.146,.006,.013],[y+.014,.152,.146,.006,.012]],0xcac2b2,4,.19);
    band(-.151);band(-.215);
    const pouch=seam(T,parent,add,[[.141,-.127,-.040],[.153,-.164,-.043],[.152,-.229,-.042],[.145,-.267,-.039]],.055,0x41424a,.25);
    pouch.scale.z=.74;
    seam(T,parent,add,[[.163,-.144,-.068],[.183,-.163,-.044],[.184,-.160,-.011]],.009,0x858074,.46);
  }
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
