// Cross sections are wider on the lit face and pinch along an offset ridge.
// The same closed geometry reads as a pointed drawing at the front and a
// connected volume in profile. All locks are merged before skinning.
function inkLocks(T, strands, hero, head, add, closeup) {
  const position=[],colour=[],index=[];
  const pigment=[0xf5c343,0,0xeff0ff,0x222231,0x282732][hero];
  const drawn=hero===0||hero===2;
  const sections=closeup?[-3.14159,-2.62,-2.08,-1.57,-1.20,-.91,-.76,-.70,-.64,-.57,-.46,-.26,.03,.32,.61,.89,1.22,1.57,2.08,2.62]:
    Array.from({length:closeup?12:10},(_,i)=>i*2*Math.PI/(closeup?12:10));
  const sides=sections.length,rings=closeup?15:7,v=p=>new T.Vector3(...p);
  const tangent=new T.Vector3(),across=new T.Vector3(),out=new T.Vector3(),turn=new T.Quaternion();
  for(const [root,lower,upper,tip,width,face,tilt] of strands){
    const path=new T.CubicBezierCurve3(v(root),v(lower),v(upper),v(tip));
    path.getTangent(0,tangent);across.crossVectors(v(face),tangent).normalize();
    if(across.lengthSq()<.01)across.set(1,0,0);
    out.crossVectors(tangent,across).normalize();
    const base=position.length/3,prev=tangent.clone();
    for(let j=0;j<=rings;j++){
      const u=j/rings,at=path.getPoint(u);path.getTangent(u,tangent);
      turn.setFromUnitVectors(prev,tangent);across.applyQuaternion(turn);out.applyQuaternion(turn);prev.copy(tangent);
      const rootFill=drawn?.32+.68*T.MathUtils.smoothstep(u,0,.28):.74;
      const envelope=width*(rootFill+.30*Math.sin(Math.PI*u))*(1-u**1.32)+.0004;
      for(let i=0;i<sides;i++){
        const a=sections[i],side=Math.sin(a),front=Math.cos(a);
        const keel=tilt*(1-u)+.16*u;
        const roof=front>=0?(.15+.42*Math.max(0,1-Math.abs(side-keel)))*front:.29*front;
        const x=side*envelope,y=(roof+.045*Math.sin(3.5*(side+.22*u))*Math.max(0,front)*Math.sin(Math.PI*u))*envelope;
        position.push(at.x+across.x*x+out.x*y,at.y+across.y*x+out.y*y,at.z+across.z*x+out.z*y);
        const plane=front<0?.55:side<keel?.80:1.09;
        const glancing=side-keel-.15*Math.sin(3.2*u+face[0]);
        const stripe=front>0?.19*Math.exp(-glancing*glancing/.055)*Math.sin(Math.PI*u)**.85:0;
        const pen=drawn?Math.exp(-(((a+.67)/.059)**2))*T.MathUtils.smoothstep(u,.07,.30)*(1-T.MathUtils.smoothstep(u,.74,.98)):0;
        const channel=front>0?Math.exp(-((side+.44-.15*Math.sin(3.6*u))**2)/.020)*Math.sin(Math.PI*u)**.9:0;
        const light=(plane+stripe-.15*channel+.045*u)*(drawn?.81+.19*T.MathUtils.smoothstep(u,0,.62):1.)*(1.-.56*pen);
        colour.push(light,light*(hero===0?.92+.078*u:1.),light*(hero===0?.67+.18*u:1.02));
        if(j){const k=base+(j-1)*sides+i,next=base+(j-1)*sides+(i+1)%sides;
          index.push(k,k+sides,next,next,k+sides,next+sides);}
      }
    }
    for(let i=1;i<sides-1;i++)index.push(base,base+i,base+i+1);
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(position,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colour,3));g.setIndex(index);g.computeVertexNormals();
  g.userData.fieldGloss=.26;g.userData.figureFinish=3;add(head,g,pigment);
}

// One closed hairline prevents interleaving layers from showing through the headband.
function partedCrown(T,hero,head,add){
  const gold=hero===0,white=hero===2,dark=hero===3;
  const p=[],col=[],ix=[],gloss=[],n=80,rows=13;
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
  g.setIndex(ix);g.computeVertexNormals();g.userData.figureFinish=3;add(head,g,[0xe6ac35,0,0xd6d8e8,0x252433,0x272431][hero]);
}


// The scalp is continuous beneath the locks. A carved meridian begins at the
// uneven hairline, then follows the whorl back from the forehead.
function sweptScalp(T,id,head,add,closeup){
  const ninja=id===0,n=closeup?96:54,levels=closeup?19:12,positions=[],colours=[],indices=[];
  for(let j=0;j<=levels;j++)for(let i=0;i<n;i++){
    const u=j/levels,theta=2*Math.PI*i/n,s=Math.sin(theta),c=Math.cos(theta),front=Math.max(0,c);
    const seam=(ninja?11:15)*theta+1.0*Math.sin(2.*theta)+(ninja?-.9:1.5)*(1-u);
    const strand=.5+.5*Math.cos(seam),bay=.5+.5*Math.cos(seam+.52);
    const lip=(ninja?.206+.112*front:.196+.063*front)-.019*strand**3;
    const phi=.004+u*Math.acos((lip-.261)/.210),round=Math.sin(phi),top=Math.cos(phi);
    const rib=(.006+.004*front)*strand,hem=j===levels?.009:0;
    positions.push((.243+rib)*s*round-s*hem,.261+.210*top+.004*strand,
      -.010+(.234+rib)*c*round-c*hem);
    const v=(.78+.20*strand-.12*bay**8)*(.92+.08*top);
    colours.push(v,v*(ninja?.90:1),v*(ninja?.68:1.08));
    if(j){const k=(j-1)*n+i,b=(j-1)*n+(i+1)%n;indices.push(k,k+n,b,b,k+n,b+n);}
  }
  for(let i=1;i<n-1;i++)indices.push(0,i+1,i);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colours,3));g.setIndex(indices);g.computeVertexNormals();
  g.userData.figureFinish=3;g.userData.fieldGloss=.26;add(head,g,ninja?0xe1a435:0xcad0e5);
}

export function foreheadWrap(T,head,add){
  // An open cloth wrap has two narrow rolled hems. A capped cylinder would
  // put a solid black disc through the hair at the temples.
  const y=[.229,.232,.238,.257,.278,.303,.324,.330,.331];
  const radii=[.244,.250,.254,.256,.257,.255,.251,.246,.235];
  const p=[],c=[],ix=[],n=64;
  for(let j=0;j<y.length;j++)for(let i=0;i<n;i++){
    const a=2*Math.PI*i/n,s=Math.sin(a),v=Math.cos(a),r=radii[j];
    const t=j/(y.length-1),dip=.006*s-.006*(1-v)*.5;
    p.push(r*s,y[j]+dip,r*.929*v+.004);
    const shade=.83+.14*Math.sin(Math.PI*t)+.06*v;
    c.push(shade,shade,shade*1.04);
    if(j){const k=(j-1)*n+i,b=(j-1)*n+(i+1)%n;ix.push(k,b,k+n,b,b+n,k+n);}
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();
  g.userData.fieldGloss=.14;add(head,g,0x253347);
}

export function characterHair(T,id,head,add,closeup=false){
  if(id===0||id===2)sweptScalp(T,id,head,add,closeup);else partedCrown(T,id,head,add);
  const strokes=[];
  // Offsetting the mid-arc independently gives one edge a concave sweep and
  // the other a convex sweep. The roots overlap, including behind the ears.
  function lock(root,tip,width,bend=[0,0,0],face=[0,.12,1],tilt=-.24){
    const control=(t,k)=>root.map((n,i)=>n+(tip[i]-n)*t+k*bend[i]);
    strokes.push([root,control(.27,.77),control(.68,1),tip,width,face,tilt]);
  }
  if(id===0){
    // Two staggered rows sweep away from the protector. Profile points sit
    // lower at the temples and lift toward the off-centre whorl.
    for(const [i,[x,y,z,tx,ty,tz,w]] of [
      [-.09,.363,-.07,-.257,.523,-.145,.070],[-.05,.391,-.09,-.117,.588,-.135,.071],
      [.022,.401,-.065,.056,.594,-.140,.067],[.09,.375,-.08,.226,.561,-.157,.073],
      [.134,.342,-.08,.310,.457,-.148,.068],[-.135,.340,-.07,-.325,.430,-.140,.070],
      [-.15,.316,-.11,-.289,.364,-.215,.057],[.13,.304,-.13,.271,.345,-.230,.066],
      [0,.363,-.13,-.007,.448,-.327,.096]].entries()){
      lock([x,y,z],[tx,ty,tz],w,[x<0?-.015:.016,.016,-.002],[x*.95,.41,.89],i%2?.18:-.22);
    }
    const crest=[
      [-.139,.319,.032,-.320,.402,-.021,.084],[-.106,.342,.067,-.263,.488,-.026,.077],
      [-.068,.347,.078,-.180,.544,-.032,.077],[-.025,.358,.108,-.041,.582,-.024,.080],
      [.037,.355,.096,.086,.518,.033,.059],[.088,.340,.083,.215,.569,-.035,.073],
      [.136,.321,.033,.321,.434,-.036,.082]];
    for(const [i,[x,y,z,tx,ty,tz,w]] of crest.entries())
      lock([x,y,z],[tx,ty,tz],w,[.014,.019,.073],[x*2,.18,1],i%2?.23:-.26);
    // A few short forelocks overlap the top seam. Only the temple points
    // reach down to the sides of the fabric.
    lock([-.105,.396,.102],[-.171,.254,.228],.043,[-.010,.000,.032]);
    lock([-.033,.413,.098],[.029,.308,.237],.053,[.021,.000,.026]);
    lock([.072,.396,.092],[.181,.255,.220],.050,[.014,.005,.023]);
    for(const s of [-1,1]){
      lock([s*.172,.358,.035],[s*.230,.215,.142],.049,[s*.030,-.004,.025],[s*.68,.09,.83]);
      lock([s*.168,.284,-.105],[s*.257,.106,-.175],.046,[s*.013,-.002,.005],[s,.09,-.37]);
    }
  }else if(id===2){
    // Locks grow away from the lower edge of the blindfold, in a fan with
    // alternating bends. Strong outer clumps carry the silhouette in profile.
    for(let i=0;i<12;i++){
      const a=1.22+.343*i,s=Math.sin(a),c=Math.cos(a);
      lock([.151*s,.312,.124*c],[.292*s+.018,.455+.119*(1-Math.abs(s))+.028*Math.cos(3*a),.272*c-.044],
        .056+.012*(i%3),[.011,.043,-.010],[s,.31,c],i%2?.12:-.27);
    }
    // Big locks pivot away from a left-of-centre part. Smaller flyaways
    // occupy the gaps; unequal tip heights break the comb-like upper edge.
    const fan=[[-.185,-.306,.384,.017,.063],[-.144,-.329,.508,-.023,.086],
      [-.101,-.222,.477,-.016,.052],[-.072,-.254,.564,-.094,.090],
      [-.038,-.129,.626,-.085,.091],[.005,-.036,.539,-.046,.052],
      [.027,.085,.668,-.096,.090],[.067,.160,.559,-.014,.080],
      [.105,.231,.611,-.115,.074],[.147,.250,.502,-.052,.085],
      [.184,.336,.448,-.072,.073]];
    for(const [i,[x,tx,ty,tz,width]] of fan.entries()){
      const side=x<0?-1:1,front=Math.sqrt(Math.max(.08,1-(x/.21)**2));
      lock([x,.253+.034*front,.178*front],[tx,ty,tz],width,
        [-.042*side+.022*Math.sin(i*1.73),.048,.083*front],[side*.33,.16,1],i%2?.39:-.36);
    }
    lock([-.108,.290,.066],[-.279,.331,.015],.061,[-.027,.033,.040],[-.7,.2,.68]);
    lock([.157,.270,.030],[.267,.316,-.035],.057,[.018,.024,.029],[.8,.2,.60]);
    lock([-.049,.342,.089],[.032,.608,.046],.043,[.078,.029,.066]);
  }else if(id===3){
    // Dragon Ball's main silhouette is asymmetric: a tall bank to one side
    // and flatter swept points on the other. The fringe is drawn in front.
    lock([-.071,.367,-.064],[-.184,.796,-.126],.125,[.050,.013,.007]);
    lock([-.093,.355,-.003],[-.486,.666,-.079],.140,[.012,.107,.036]);
    lock([-.098,.335,-.005],[-.553,.512,-.043],.130,[-.003,.065,.038]);
    lock([-.134,.306,-.043],[-.455,.366,-.148],.095,[-.027,.043,.047]);
    lock([-.162,.258,-.091],[-.353,.252,-.205],.060,[.006,.008,.024]);
    lock([.042,.388,-.112],[.097,.661,-.187],.091,[.053,.049,.041],[.1,.16,.98]);
    lock([.082,.358,-.053],[.397,.493,-.131],.109,[-.020,.062,.036]);
    lock([.124,.331,-.018],[.478,.390,-.100],.104,[-.015,.056,.045]);
    lock([.156,.298,-.075],[.397,.274,-.212],.071,[.026,.027,.037]);
    lock([.115,.353,.124],[-.043,.153,.247],.087,[-.067,.063,.093]);
    lock([-.002,.357,.112],[-.187,.180,.209],.085,[-.078,.014,.074]);
    lock([.124,.362,.072],[.172,.212,.205],.064,[.061,.035,.077]);
    lock([-.153,.359,.044],[-.270,.293,.142],.056,[-.040,.022,.067]);
    for(const s of [-1,1])lock([.095*s,.365,-.106],[.27*s,.398,-.310],.115,[s*.04,.059,-.018],[s,.15,-.9]);
  }else{
    // Short, uneven locks escape below the brim; leave the scar and eyes clear.
    for(let i=0;i<15;i++){
      const a=i*2*Math.PI/15+.10,s=Math.sin(a),c=Math.cos(a),front=Math.max(0,c);
      lock([.165*s,.310,.148*c],[.234*s+.020,.14+.076*front+.024*Math.cos(2.73*i),.198*c+.025],
        .051+.014*(i%3),[-.019,-.007,.020],[s,.05,c],i%3?.18:-.22);
    }
    lock([-.086,.324,.114],[-.040,.199,.226],.059,[.013,-.005,.044]);
    lock([.034,.325,.102],[.122,.184,.206],.063,[.037,-.010,.058]);
  }
  inkLocks(T,strokes,id,head,add,closeup);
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
  const orange=team?0xc45b37:0xf17b2e,night=team?0x504064:0x263858;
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
  // A second, shallower opening is the neckline of the blue undershirt:
  // the clavicles and sternal notch show between this and the overlapping gi.
  const chestRows=[[.645,.014],[.662,.064],[.687,.112],[.721,.144],[.753,.143],[.784,.120]];
  const chest=[],colour=[],triangles=[];
  for(let j=0;j<chestRows.length;j++)for(let k=0;k<=12;k++){
    const [y,w]=chestRows[j],x=(k/6-1)*w,pec=Math.sin(Math.PI*k/12);
    chest.push(x,y,front(x,y)+.042+.009*pec);
    const v=.92+.06*pec;colour.push(v,v*.975,v*.94);
    if(j&&k){const n=(j-1)*13+k-1;triangles.push(n,n+1,n+13,n+1,n+14,n+13);}
  }
  const skin=new T.BufferGeometry();skin.setAttribute('position',new T.Float32BufferAttribute(chest,3));
  skin.setAttribute('color',new T.Float32BufferAttribute(colour,3));skin.setIndex(triangles);skin.computeVertexNormals();
  skin.userData.figureFinish=2;skin.userData.fieldGloss=.22;add(parent,skin,0xf8b27c);
  for(const side of [-1,1]){
    const pts=[[.018,.679],[.047,.692],[.102,.704]].map(([a,y])=>[side*a,y,front(side*a,y)+.055]);
    seam(T,parent,add,pts,.0033,0xa86c51,.20);
  }
  for(const side of [1,2]){
    const points=sections.map(row=>[row[side],row[0],front(row[side],row[0])+.031]);
    seam(T,parent,add,points,side===1?.012:.015,side===1?0xef9f51:0xc4733e);
  }
  for(const s of [-1,1]){
    const creases=[[.253*s,.234],[.213*s,.202],[.166*s,.177],[.096*s,.153]];
    seam(T,parent,add,creases.map(([x,y])=>[x,y,front(x,y)+.010]),.0065,team?0xb06743:0xcd783d);
  }
}
