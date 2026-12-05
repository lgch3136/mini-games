// Face features are laid out on the same head surface that the jaw uses.
// The eye opening, eyelid, iris and expression share coordinates even in profile.
export function sculptPortrait(T,id,head,add){
  const human=[
    {jaw:.991,wide:1.025,skin:0xffc396,ink:0x503538,hair:0x88602c},
    null,{jaw:.94,wide:.975,skin:0xffcfc0,ink:0x47313c,hair:0x756b77},
    {jaw:1.13,wide:1.14,skin:0xf8b27c,ink:0x272235,hair:0x262131},
    {jaw:1.035,wide:1.045,skin:0xf7be91,ink:0x483039,hair:0x362a31}
  ][id];
  const jaw=human.jaw,wide=human.wide, fighter=id===3,adult=id===2;
  // The cheek turns into a definite mandibular angle, then a chin. In profile
  // the nose projects past the lips and the chin sits forward of the neck.
  const bands=[[-.112,(adult?.024:.030)*jaw,.049,.097],[-.080,(fighter?.102:adult?.077:.094)*jaw,.093,.084],[-.052,(fighter?.149:adult?.122:.140)*jaw,.120,.078],
    [-.012,(fighter?.193:.170)*jaw,.144,.061],[.035,.207*wide,.171,.040],[.086,.225*wide,.183,.032],
    [.137,.235*wide,.195,.018],[.190,.238*wide,.201,.009],[.251,.231*wide,.199,.003],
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
      (fighter?.033:.026)*g(.144,.084,.074,.064)-.011*g(.103,.160,.070,.032)
      +.016*g(.045,.210,.064,.035)-.008*g(.126,.019,.065,.027)
      +(id===4?.017:fighter?.032:.028)*g(0,.135,.033,.099)
      +(adult?.047:fighter?.046:id===4?.023:.030)*g(.002,.081,.027,.032)
      +.006*g(.026,.070,.021,.014)+.013*g(.024,-.005,.073,.042)
      +.008*g(.020,-.053,.054,.025)+.009*g(.129,.213,.078,.038));

  }
  function faceZ(x,y){const [rx,rz,z]=section(y),c=Math.sqrt(Math.max(.009,1-(x/rx)**2));return z+rz*c+relief(Math.abs(x),y,c);}
  let lidSide=0;
  function skinMesh(points,indices,tint,gloss,colors){
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points,3));
    if(colors)g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    g.setIndex(indices);g.computeVertexNormals();g.userData.fieldGloss=gloss;g.userData.figureFinish=6;
    if(lidSide)g.userData.lidSide=lidSide;return add(head,g,tint);
  }
  const p=[],c=[],ix=[],steps=43,segments=62;
  for(let k=0;k<=steps;k++){
    const y=-.112+.546*k/steps,[rx,rz,z]=section(y);
    for(let i=0;i<segments;i++){
      const bearing=i/segments*Math.PI*2,theta=bearing-.50*Math.sin(bearing),s=Math.sin(theta),f=Math.cos(theta),x=rx*s;
      p.push(x,y,z+rz*f+relief(Math.abs(x),y,f));
      const cheek=Math.exp(-(((Math.abs(x)-.148)/.062)**2+((y-.095)/.048)**2))*Math.max(0,f);
      const warmth=Math.exp(-(((Math.abs(x)-.127)/.060)**2+((y-.076)/.045)**2))*Math.max(0,f);
      const eyeShadow=Math.exp(-(((Math.abs(x)-.101)/.070)**2+((y-.191)/.030)**2))*Math.max(0,f);
      const lidShade=Math.exp(-(((Math.abs(x)-.110)/.083)**2+((y-.188)/.023)**2))*Math.max(0,f);
      const cheekTurn=.043*Math.max(0,1-f)*Math.exp(-(((y-.080)/.15)**2));
      const jawShadow=(1-Math.max(0,Math.min(1,(y+.105)/.132)))*.090;
      c.push(1.-jawShadow-.030*eyeShadow-.07*lidShade-cheekTurn,.987-cheek*.11-.080*warmth-jawShadow-.07*eyeShadow-.10*lidShade-cheekTurn,.960-cheek*.14-.085*warmth-jawShadow*.76-.06*eyeShadow-.11*lidShade);
      if(k){const lo=(k-1)*segments+i,n=(k-1)*segments+(i+1)%segments;ix.push(lo,n,lo+segments,n,n+segments,lo+segments);}
    }
  }
  const face=skinMesh(p,ix,human.skin,.265,c);face.geometry.userData.figureFinish=2;face.geometry.userData.expressionSurface=true;
  // Model each pinna as a recessed bowl with a continuous rolled rim. Its
  // attachment dips inside the temporal plane, including in a profile view.
  for(const side of [-1,1]){
    const ear=[],tints=[],faces=[],cnt=20;
    const rings=[[.003,.005,.023,.62],[.014,.028,.032,.75],[.023,.043,.039,.87],
      [.029,.055,.047,.98],[.036,.059,.035,.94],[.038,.058,.018,.84],[.031,.049,-.008,.78]];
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
    skinMesh(ps,inds,tint,gloss).geometry.userData.expressionSurface=true;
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
    skinMesh(ps,inds,tint,.17).geometry.userData.expressionSurface=true;
  }
  // Keep the gaze common to both eyes. A raised iris is partly covered by the upper lid.
  // The sclera is warm in its corners; the lower contour comes from skin and reflected light.
  function eye(side){
    const pirate=id===4,martial=id===3;
    const x0=pirate?.031:martial?.020:.028,x1=pirate?.183:martial?.209:.184;
    const center=pirate?.150:martial?.148:.152;
    const bell=t=>Math.sin(Math.PI*Math.max(0,Math.min(1,t)));
    const almond=t=>Math.max(0,bell(t))**(pirate?.53:martial?.62:.70);
    const axis=t=>center+(martial?.062:pirate?.008:.030)*(t-.5);
    const upper=t=>axis(t)+(pirate?.049:martial?.038:.040)*almond(t)*(martial?.70+.47*t:1.05-.16*t);
    const lower=t=>axis(t)-(pirate?.052:martial?.024:.031)*almond(t)*(martial?1.42-.70*t:.91+.16*t);
    lidSide=side;
    // The dark cut-out surrounds the eye white. Its taper and the upper lash
    // meet exactly even when the lid closes around the iris.
    patch(side,x0,x1,t=>lower(t)-.0035*almond(t),t=>upper(t)+.005*almond(t),human.ink,.0068);
    patch(side,x0+.0016,x1-.0022,t=>lower(.012+.975*t),t=>upper(.012+.975*t),0xfff5e8,.009,.0023,.17);
    const cx=(x0+x1)*.50+side*.001,rx=id===0?.032:pirate?.021:martial?.028:.027;
    const cy=axis(.5)+.004;
    function iris(x,r,y,rise,tint,depth) {
      const extent=t=>Math.sqrt(Math.max(0,1-(2*t-1)**2));
      const at=t=>(x+(2*t-1)*r-x0)/(x1-x0);
      const low=t=>Math.max(lower(at(t)),y-rise*extent(t));
      const high=t=>Math.max(low(t),Math.min(upper(at(t)),y+rise*extent(t)));
      patch(side,x-r,x+r,low,high,tint,depth,.0004,.16);
    }
    iris(cx,rx,cy,rx*(pirate?1.29:1.04),id===0?0x253b53:0x22202b,.014);
    if(id===0){
      iris(cx,rx*.84,cy-.002,rx*.94,0x315d88,.0154);
      iris(cx,rx*.69,cy-.010,rx*.60,0x4f98bb,.0162);
      iris(cx,.013,cy+.003,.019,0x203449,.0173);
      iris(cx-side*.009,.0062,cy+.012,.0068,0xfff6e8,.0191);
      iris(cx+side*.012,.0039,cy-.013,.0037,0xaddad9,.0186);
    }else{
      iris(cx,rx*.78,cy-.006,rx*(pirate?.94:.60),martial?0x34303b:0x514343,.0158);
      iris(cx,rx*.57,cy+.003,rx*.79,0x20212b,.0166);
      iris(cx-side*.008,martial?.0037:.0047,cy+.012,.0054,0xfff8e9,.0186);
    }
    // Upper lid shadows the white and iris together; the lash tapers toward the tear duct.
    patch(side,x0+.006,x1-.004,t=>upper(.04+.92*t)-.0054*almond(t),t=>upper(.04+.92*t),martial?0xc29f86:0xd4bca6,.0181);
    const lash=t=>(martial?.009:pirate?.0032:.0060)*almond(t);
    patch(side,x0,x1,upper,t=>upper(t)+lash(t),human.ink,.0185);
    lidSide=0;
    if(!pirate){
      const fold=t=>upper(t)+(.010+.003*t)*almond(t);
      patch(side,x0+.009,x1-.007,t=>fold(.07+.87*t),t=>fold(.07+.87*t)+.0022*almond(t),martial?0xb77759:0xb38166,.008);
    }
    const brow=t=>center+(martial?.020:pirate?.070:.048)+(martial?.073:pirate?-.006:.026)*(t-.5)+.006*bell(t);
    patch(side,x0+.001,x1+.009,brow,t=>brow(t)+(martial?.034:id===0?.019:.0065)*almond(t)*(1.45-.90*t),human.hair,.0114);
    if(martial){
      const s=side;
      stroke([[s*.154,.100],[s*.177,.107],[s*.185,.114]],.0026,0xa6694e,.007);
      stroke([[s*.026,.159],[s*.030,.172],[s*.035,.179]],.0020,0xad7155,.0072);
    }
    if(id===0)for(let i=0;i<3;i++){
      stroke([[side*(.095+.005*i),.091-.024*i],[.150*side,.102-.027*i],[side*(.213-.003*i),.122-.031*i]],.0034,0x57413c,.006);
    }
    if(pirate&&side===1){
      stroke([[.105,.082],[.151,.067],[.190,.084]],.0045,0x774538,.0058);
      for(const x of [.133,.160])stroke([[x-.003,.080],[x+.004,.062]],.0031,0x774538,.0059);
    }
  }
  if(id!==2){eye(-1);eye(1);}
  // Sample both lips as one relief. The contact line is vertex colour on the same
  // continuous surface, so a distant camera or a cast shadow cannot split it into teeth.
  const smile = id===4,half = smile?.145:id===3?.082:id===2?.094:.094;
  const arc = t=>{
    const k=2*t-1;
    return (smile?.004:-.008)+(smile?.038:id===2?.014:id===0?.012:.005)*k*k+(id===2?.004:.002)*k;
  };
  const opening=t=>Math.max(0,Math.sin(Math.PI*t))**.68;
  if(smile){
    patch(1,-half,half,t=>arc(t)-.043*opening(t),t=>arc(t)+.008*opening(t),0x603b40,.0085);
    patch(1,-half+.003,half-.003,t=>arc(t)-.027*opening(t),t=>arc(t)+.004*opening(t),0xffedd9,.0119);
    stroke([[-.126,.016],[-.133,.025],[-.142,.033]],.0024,0x975f46,.0095);
  }else{
    patch(1,-half,half,t=>arc(t)-.0043*opening(t),t=>arc(t)+.0014*opening(t),id===3?0x674139:0x774b45,.0094);
    stroke([[-.025,-.032],[-.005,-.035],[.025,-.032]],.0023,0xd49377,.0073);
  }
  if(adult||id===0){
    const rim=t=>arc(t)-.007*opening(t);
    patch(1,-half*.62,half*.62,t=>rim(.19+t*.62)-.005*opening(t),t=>rim(.19+t*.62),adult?0xe9afa2:0xe3aa87,.0062);
  }
  // Only the downturned edge is inked; the lit bridge is a plane of skin.
  stroke([[.009,.117],[.018,.094],[.028,.080],[.010,.070]],id===2||fighter?.0036:.0027,id===2?0xa06b65:0xa5664c,.0077);
  stroke([[-.023,.071],[-.019,.069],[-.014,.070]],.0016,0xb37b60,.0075);
  head.scale.set(id===0?.954:id===4?1.052:id===3?1.05:.970,id===0?1.00:id===3?1.035:id===2?1.135:1.055,id===0?.952:1.035);
}
