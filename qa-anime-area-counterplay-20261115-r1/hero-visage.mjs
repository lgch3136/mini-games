// Face features are laid out on the same head surface that the jaw uses.
// The eye opening, eyelid, iris and expression share coordinates even in profile.
export function sculptPortrait(T,id,head,add){
  const human=[
    {jaw:.83,wide:1.02,skin:0xf1c4a7,ink:0x685144,hair:0x997653,iris:0x47849a},
    null,{jaw:.71,wide:.958,skin:0xf1cbbc,ink:0x563a40,hair:0x736a70},
    {jaw:.93,wide:1.08,skin:0xe8b997,ink:0x55453e,hair:0x51433e,iris:0x302f35},
    {jaw:.81,wide:1.02,skin:0xedc0a0,ink:0x665047,hair:0x5c4a41,iris:0x332f30}
  ][id];
  const jaw=human.jaw,wide=human.wide;
  const bands=[[-.112,.053*jaw,.068,.066],[-.080,.102*jaw,.109,.064],[-.052,.155*jaw,.138,.054],
    [-.012,.190*jaw,.16,.043],[.035,.209*wide,.178,.033],[.086,.228*wide,.196,.024],
    [.137,.237*wide,.207,.015],[.190,.238*wide,.211,.008],[.251,.231*wide,.206,.004],
    [.310,.216,.192,-.003],[.360,.183,.169,-.012],[.410,.108,.107,-.021],[.434,.025,.027,-.030]];
  // Match the slope between jaw, cheek and temple. Profile rows must not become horizontal lighting bands.
  const slopes=bands.map((row,i)=>[1,2,3].map(k=>{
    const previous=bands[Math.max(0,i-1)],next=bands[Math.min(bands.length-1,i+1)];
    if(!i||i===bands.length-1)return (next[k]-previous[k])/(next[0]-previous[0]);
    const a=(row[k]-previous[k])/(row[0]-previous[0]),b=(next[k]-row[k])/(next[0]-row[0]);
    return a*b>0?2*a*b/(a+b):0;
  }));
  function section(y){
    let j=1;while(j<bands.length-1&&y>bands[j][0])j++;
    const l=bands[j-1],h=bands[j],dy=h[0]-l[0],u=Math.max(0,Math.min(1,(y-l[0])/dy)),v=1-u;
    return [1,2,3].map(k=>v*v*(1+2*u)*l[k]+u*u*(3-2*u)*h[k]+dy*u*v*(v*slopes[j-1][k-1]-u*slopes[j][k-1]));
  }
  function relief(x,y,front){
    const g=(cx,cy,wx,wy)=>Math.exp(-(((x-cx)/wx)**2+((y-cy)/wy)**2));
    return Math.pow(Math.max(0,front),1.35)*(
      .022*g(.128,.090,.082,.075)-.006*g(.093,.157,.064,.045)+(id===4?.017:id===3?.031:.025)*g(0,.131,.041,.097)
      +(id===4?.020:id===2?.036:.030)*g(.002,.087,.040,.040)+.006*g(.027,.073,.022,.022)+.014*g(.024,-.005,.073,.046)
      +.007*g(.02,-.036,.054,.025)+.009*g(.113,.214,.070,.039));
  }
  function faceZ(x,y){const [rx,rz,z]=section(y),c=Math.sqrt(Math.max(.009,1-(x/rx)**2));return z+rz*c+relief(Math.abs(x),y,c);}
  let lidSide=0;
  function skinMesh(points,indices,tint,gloss,colors){
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points,3));
    if(colors)g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    g.setIndex(indices);g.computeVertexNormals();g.userData.fieldGloss=gloss;
    if(lidSide)g.userData.lidSide=lidSide;return add(head,g,tint);
  }
  const p=[],c=[],ix=[],steps=35,segments=54;
  for(let k=0;k<=steps;k++){
    const y=-.112+.546*k/steps,[rx,rz,z]=section(y);
    for(let i=0;i<segments;i++){
      const bearing=i/segments*Math.PI*2,theta=bearing-.50*Math.sin(bearing),s=Math.sin(theta),f=Math.cos(theta),x=rx*s;
      p.push(x,y,z+rz*f+relief(Math.abs(x),y,f));
      const cheek=Math.exp(-(((Math.abs(x)-.148)/.062)**2+((y-.095)/.048)**2))*Math.max(0,f);
      const warmth=Math.exp(-(((Math.abs(x)-.127)/.060)**2+((y-.076)/.045)**2))*Math.max(0,f);
      const eyeShadow=Math.exp(-(((Math.abs(x)-.101)/.070)**2+((y-.191)/.030)**2))*Math.max(0,f);
      const jawShadow=(1-Math.max(0,Math.min(1,(y+.105)/.132)))*.090;
      c.push(1.-jawShadow-.024*eyeShadow,.996-cheek*.10-.075*warmth-jawShadow-.045*eyeShadow,.974-cheek*.12-.073*warmth-jawShadow*.76-.040*eyeShadow);
      if(k){const lo=(k-1)*segments+i,n=(k-1)*segments+(i+1)%segments;ix.push(lo,n,lo+segments,n,n+segments,lo+segments);}
    }
  }
  skinMesh(p,ix,human.skin,.265,c).geometry.userData.figureFinish=2;
  // Model each pinna as a recessed bowl with a continuous rolled rim. Its
  // attachment dips inside the temporal plane, including in a profile view.
  for(const side of [-1,1]){
    const ear=[],tints=[],faces=[],cnt=20;
    const rings=[[.003,.005,.023,.62],[.014,.028,.032,.75],[.023,.043,.039,.87],
      [.029,.055,.047,.98],[.036,.061,.036,.94],[.041,.063,.006,.77]];
    for(let j=0;j<rings.length;j++)for(let i=0;i<cnt;i++){
      const a=i*2*Math.PI/cnt,co=Math.cos(a),si=Math.sin(a),[w,h,out,light]=rings[j];
      ear.push(side*(.213*wide+out+.008*co),.126+h*si,-.004+w*co+.011*si);
      tints.push(light,light*(j<3?.80:.95),light*(j<3?.77:.91));
      if(j){const k=(j-1)*cnt+i,l=(j-1)*cnt+(i+1)%cnt;
        if(side>0)faces.push(k,l,k+cnt,l,l+cnt,k+cnt);else faces.push(k,k+cnt,l,l+cnt,l,k+cnt);}
    }
    const e=skinMesh(ear,faces,human.skin,.26,tints);e.geometry.userData.figureFinish=2;
  }
  // A strip bounded by two curves, resting just off the real cheek. Winding follows its side.
  function patch(side,x0,x1,lo,hi,tint,depth,bulge=0,gloss=.18){
    const ps=[],inds=[],nx=x1-x0<.04?8:15,ny=bulge>.002?4:2;
    for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
      const u=i/nx,v=j/ny,x=side*(x0+(x1-x0)*u),y=lo(u)+(hi(u)-lo(u))*v;
      ps.push(x,y,faceZ(x,y)+depth+bulge*Math.sin(Math.PI*u)*Math.sin(Math.PI*v));
      if(i&&j){const a=(j-1)*(nx+1)+i-1,b=a+1,d=a+nx+1;
        if(side>0)inds.push(a,b,d,b,d+1,d);else inds.push(a,d,b,b,d,d+1);}
    }
    skinMesh(ps,inds,tint,gloss);
  }
  function stroke(points,width,tint,depth){
    const ps=[],inds=[];
    const curve=new T.CatmullRomCurve3(points.map(([x,y])=>new T.Vector3(x,y,0)));
    const samples=curve.getPoints(Math.max(8,points.length*3));
    for(let i=0;i<samples.length;i++){
      const t=i/(samples.length-1),a=samples[i],tangent=curve.getTangent(t),w=width*(.22+.78*Math.sin(Math.PI*t)**.62);
      for(const side of [-1,1]){
        const x=a.x-side*tangent.y*w,y=a.y+side*tangent.x*w;ps.push(x,y,faceZ(x,y)+depth);
      }
      if(i){const k=i*2-2;inds.push(k,k+2,k+1,k+1,k+2,k+3);}
    }
    skinMesh(ps,inds,tint,.17);
  }
  // Keep the gaze common to both eyes. A raised iris is partly covered by the upper lid.
  // The sclera is warm in its corners; the lower contour comes from skin and reflected light.
  function eye(side){
    const pirate=id===4,martial=id===3;
    const x0=id===0?.034:pirate?.042:.033,x1=id===0?.169:pirate?.157:.178;
    const center=pirate?.148:martial?.150:.151;
    const almond=t=>Math.sin(Math.PI*Math.max(0,Math.min(1,t)))**(pirate?.56:martial?.72:.78);
    const axis=t=>center+(martial?.035:pirate?.002:.017)*(t-.5)+.0015*Math.sin(Math.PI*t);
    const upper=t=>axis(t)+(id===0?.032:pirate?.045:martial?.028:.023)*almond(t)*(1.08-.16*t);
    const lower=t=>axis(t)-(id===0?.026:pirate?.042:martial?.022:.017)*almond(t)*(.90+.18*t);
    lidSide=side;
    patch(side,x0,x1,lower,upper,0xf9ede1,.007,.0028,.28);
    const cx=(x0+x1)*.5+side*(pirate?.003:.002),rx=id===0?.030:pirate?.014:martial?.019:.027;
    const cy=axis(.5)+.004;
    function iris(x,r,y,rise,tint,depth) {
      const extent=t=>Math.sqrt(Math.max(0,1-(2*t-1)**2));
      const at=t=>(x+(2*t-1)*r-x0)/(x1-x0);
      const low=t=>Math.max(lower(at(t)),y-rise*extent(t));
      const high=t=>Math.max(low(t),Math.min(upper(at(t)),y+rise*extent(t)));
      patch(side,x-r,x+r,low,high,tint,depth,.0005,.37);
    }
    iris(cx,rx,cy,rx*1.09,id===0?0x263f69:0x27242a,.013);
    iris(cx,rx*.83,cy-.002,rx*.88,id===0?0x568cbb:0x393136,.0148);
    iris(cx,pirate?.0095:.0125,cy+.003,pirate?.011:.019,id===0?0x26384c:0x342c2d,.0168);
    iris(cx-side*.008,.0048,cy+.008,.0054,0xfff3df,.0182);
    patch(side,x0,x1,t=>upper(t)-.0002,t=>upper(t)+(martial?.007:id===0?.0055:.0031)*almond(t),human.ink,.0163);
    patch(side,x0,x1,upper,t=>upper(t)+.0065*almond(t),id===0?0xc5977b:martial?0xb38b74:0xc19378,.0099,.001,.22);
    patch(side,x0+.005,x1-.003,t=>lower(.04+.935*t)-.0038*almond(t),t=>lower(.04+.935*t),
      0xe0af93,.008);
    lidSide=0;
    const fold=t=>upper(t)+(.007+.002*t)*almond(t)+.0015;
    patch(side,x0+.014,x1-.009,t=>fold(.115+.81*t),t=>fold(.115+.81*t)+.0018*almond(t),0xbe947f,.0065);
    const brow=t=>center+(martial?.026:pirate?.062:.046)+.008*Math.sin(t*Math.PI)+(martial?.046:pirate?-.004:.018)*(t-.5);
    patch(side,x0+.002,x1+.006,brow,t=>brow(t)+(martial?.024:id===0?.014:.008)*almond(t)*(1.18-.46*t),human.hair,.0084);
    if(id===0)for(let i=0;i<3;i++){
      stroke([[.120*side,.088-.023*i],[.153*side,.090-.022*i],[.199*side,.107-.016*i]],.0041,0x745e56,.006);
    }
    if(pirate&&side===1){
      stroke([[.104,.092],[.143,.080],[.179,.089]],.0034,0x926252,.0058);
      for(const x of [.130,.153])stroke([[x-.002,.091],[x+.003,.074]],.0024,0x946251,.0059);
    }
  }
  if(id!==2){eye(-1);eye(1);}
  // Sample both lips as one relief. The contact line is vertex colour on the same
  // continuous surface, so a distant camera or a cast shadow cannot split it into teeth.
  const half=[.063,0,.058,.071,.094][id],smile=[.010,0,.0045,.004,.024][id];
  const asymmetry=[.0018,0,.0016,-.0003,.0021][id];
  const upperTone=[0xcc9a8a,0,0xc99a94,0xc18f7f,0xc99380][id];
  const lowerTone=[0xe2b09c,0,0xdfb3a7,0xd1a08a,0xe2aa94][id];
  const skinColour=new T.Color(human.skin),upperColour=new T.Color(upperTone),lowerColour=new T.Color(lowerTone);
  const contactColour=new T.Color(id===3?0x735449:0x815d54),colour=new T.Color();
  const lipPoints=[],lipColors=[],lipIndices=[],columns=26;
  const levels=[[-1.,0.0,0.0],[-.73,.34,.56],[-.39,.76,1.0],[-.18,.84,.36],[-.085,.99,.22],[0.,1.,.18],[.13,.96,.33],[.27,.83,.55],[.54,.63,.85],[1.,0.,0.]];
  for(let j=0;j<levels.length;j++)for(let i=0;i<=columns;i++){
    const t=i/columns,s=2*t-1,shape=Math.sin(Math.PI*t)**.80;
    const line=-.010+smile*s*s+asymmetry*s+.0010*Math.cos(t*4.*Math.PI)*shape;
    const [v,pigment,ridge]=levels[j];
    const tall=v>0?.010+.003*Math.sin(t*Math.PI*3)**2:id===4?.014:.012;
    const x=half*s,y=line+v*tall*shape;
    lipPoints.push(x,y,faceZ(x,y)+.0066+.0020*shape*ridge);
    const tone=v>=-.085&&v<=.13?contactColour:v<0?lowerColour:upperColour;
    colour.copy(skinColour).lerp(tone,pigment*(.32+.68*shape));
    lipColors.push(colour.r,colour.g,colour.b);
    if(i&&j){const a=(j-1)*(columns+1)+i-1,b=a+columns+1;lipIndices.push(a,a+1,b,a+1,b+1,b);}
  }
  const lips=skinMesh(lipPoints,lipIndices,0xffffff,.25,lipColors);
  lips.geometry.userData.figureFinish=2;
  const lipNormals=lips.geometry.attributes.normal,normal=new T.Vector3(),ridgeNormal=new T.Vector3();
  for(let i=0;i<lipNormals.count;i++){
    const x=lipPoints[3*i],y=lipPoints[3*i+1],h=.001;
    normal.set(-(faceZ(x+h,y)-faceZ(x-h,y))/(2*h),-(faceZ(x,y+h)-faceZ(x,y-h))/(2*h),1).normalize();
    normal.lerp(ridgeNormal.fromBufferAttribute(lipNormals,i),.18).normalize();
    lipNormals.setXYZ(i,normal.x,normal.y,normal.z);
  }
  for(const side of [-1,1]){
    stroke([[.012*side,.071],[.020*side,.0695],[.027*side,.073]],.00175,0xc89880,.0055);
  }


  // In the original drawings the nose reads from the turn of the plane and a
  // short asymmetric crease. It should stay legible under the blindfold, too.
  const tilt=id===2?.003:0;
  stroke([[.014,.113+tilt],[.023,.088],[.030,.077],[.019,.069]],id===2?.0028:.0021,id===2?0xa47e76:0xaf816c,.0066);
  if(id===4){
    const arc=t=>-.012+.026*(2*t-1)**2,open=t=>Math.sin(Math.PI*t)**.70;
    patch(1,-.091,.092,t=>arc(t)-.014*open(t),t=>arc(t)+.007*open(t),0x80534c,.0112);
    patch(1,-.087,.088,t=>arc(t)-.004*open(t),t=>arc(t)+.004*open(t),0xf0dbbd,.0121);
  }else{
    stroke([[-half*.92,-.009+smile],[0,-.010],[half*.64,-.008+.34*smile],[half*.97,-.010+smile]],id===2?.0026:.0018,id===3?0x906c5c:0xa6786a,.0097);
  }
  head.scale.set(id===0?.918:id===4?1.04:id===3?1.035:.984,id===0?1.00:id===3?1.035:id===2?1.104:1.055,id===0?.952:1.035);
}
