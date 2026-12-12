import {articulate} from "./river-figure.mjs?v=sculpt2";
import {shuttleGeometry} from "./shuttle.mjs?v=sculpt2";

const pi=Math.PI,tau=2*pi,sin=Math.sin,cos=Math.cos;
const clamp=t=>Math.max(0,Math.min(1,t));
const fade=t=>(t=clamp(t),t*t*(3-2*t));
const ease=(x,a,b)=>fade((x-a)/(b-a));
const bump=(x,r)=>Math.exp(-x*x/(r*r));
const mix=(a,b,t)=>a+(b-a)*t;
const faceRows=[
 [-.078,.002,.005,.071],[-.073,.054,.061,.058],[-.060,.095,.093,.048],
 [-.037,.129,.125,.032],[.004,.165,.156,.017],[.052,.188,.178,.010],
 [.092,.192,.184,.004],[.142,.188,.187,-.002],[.183,.188,.192,-.006],
 [.224,.185,.190,-.011],[.263,.175,.179,-.013],[.302,.151,.154,-.014],
 [.341,.096,.103,-.014],[.357,.05,.058,-.014],[.360,.001,.001,-.014]
];
// Smooth cross-sections through the cheeks, jaw and brow. Project the facial
// features back onto the very same surface for a consistent side silhouette.
function section(rows,y){
  let i=0;while(i<rows.length-2&&rows[i+1][0]<y)i++;
  const a=rows[Math.max(i-1,0)],b=rows[i],c=rows[i+1],d=rows[Math.min(rows.length-1,i+2)];
  const t=clamp((y-b[0])/(c[0]-b[0]));
  // Knot spacing is uneven at the jaw. Match dy on both sides of each
  // cross-section to avoid a lighting band along the chin.
  if(rows===faceRows){
    const h=c[0]-b[0];
    return b.map((v,k)=>{
      const d0=h*(c[k]-a[k])/(c[0]-a[0]);
      const d1=h*(d[k]-v)/(d[0]-b[0]);
      return mix(v,c[k],t*t*(3-2*t))+t*(1-t)*((1-t)*d0-t*d1);
    });
  }
  return b.map((v,k)=>v+.5*t*((c[k]-a[k])+t*(2*a[k]-5*v+4*c[k]-d[k]+t*(3*(v-c[k])+d[k]-a[k]))));
}
function mould(x,y){
  const ax=Math.abs(x);
  return .008*bump(x,.026)*bump(y-.110,.043)+.021*bump(x,.028)*bump(y-.083,.02)
    +.005*bump(ax-.021,.014)*bump(y-.079,.014)-.006*bump(ax-.079,.050)*bump(y-.146,.023)
    +.009*bump(ax-.099,.043)*bump(y-.091,.046)+.007*bump(x,.077)*bump(y-.025,.043)
    +.0015*bump(x,.055)*bump(y+.042,.020);
}
function front(x,y){
  const [,w,d,z]=section(faceRows,y),c=Math.sqrt(Math.max(0,1-(x/w)**2));
  return z+c*(d+mould(x,y));
}

export function paulFigure(T,team,ground,show=false){
  const V=(...p)=>new T.Vector3(...p),node=(parent,x=0,y=0,z=0)=>{
    const a=new T.Group();a.position.set(x,y,z);parent?.add(a);return a;};
  const root=node(),body=node(root),hip=node(body,0,.80),head=node(hip,0,.837,.039);
  head.scale.set(1.32,1.26,1.27);
  body.scale.setScalar(.887);
  const arms=[],legs=[],mats=new Map(),color=new T.Color();
  const skin=0xffbd98,cream=0xfff4df,red=0xe71e3a,gold=0xffbc52,dark=0x151d2c,edge=0x293142;
  function part(parent,g,ink,kind=1,gloss=.18){
    if(!mats.has(ink))mats.set(ink,new T.MeshStandardMaterial({color:ink}));
    g.userData.figureFinish=kind;g.userData.fieldGloss=gloss;
    const mesh=new T.Mesh(g,mats.get(ink));parent.add(mesh);return mesh;
  }
  function oval(parent,p,d,ink,kind=1,gloss=.16){
    const g=new T.SphereGeometry(1,show?22:10,show?14:7);
    const m=part(parent,g,ink,kind,gloss);m.position.set(...p);m.scale.set(...d);return m;
  }
  function pipe(parent,p,r,ink,kind=1,gloss=.17,closed=false){
    const curve=new T.CatmullRomCurve3(p.map(a=>V(...a)),closed);
    const g=new T.TubeGeometry(curve,Math.max(3,p.length*(show?3:1)),r,show?7:4,closed);
    return part(parent,g,ink,kind,gloss);
  }
  function grid(parent,n,m,draw,ink=0xffffff,kind=1,gloss=.16,reverse=false,wrap=false){
    const p=[],c=[],uv=[],ix=[],cols=n+Number(!wrap);
    for(let j=0;j<=m;j++)for(let i=0;i<cols;i++){
      const [x,y,z,r=1,g=1,b=1,du=i/n,dv=j/m]=draw(i/n,j/m);
      if(kind===8||kind===9||kind===10)uv.push(du,dv);
      p.push(x,y,z);c.push(r,g,b);
      if(j&&(wrap||i<n)){
        const k=j*cols+i,q=j*cols+(i+1)%cols;
        ix.push(k-cols,q-cols,k,k,q-cols,q);
      }
    }
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(c,3));geo.setIndex(reverse?ix.reverse():ix);
    if(uv.length)geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    geo.computeVertexNormals();return part(parent,geo,ink,kind,gloss);
  }
  function loft(parent,rows,ink,kind=1,dye=null,segments=show?42:18){
    const m=(rows.length-1)*(show?3:1);
    return grid(parent,segments,m,(u,v)=>{
      const q=v*(rows.length-1),a=Math.min(rows.length-2,Math.floor(q)),t=q-a,y=mix(rows[a][0],rows[a+1][0],t);
      const [,rx,rz,z=0,x=0]=section(rows,y),s=sin(tau*u),c=cos(tau*u);
      const paint=dye?.(y,s,c)??[1,1,1];
      return [x+s*rx,y,z+c*rz,...paint,s,y];
    },ink,kind,.18,false,true);
  }
  function band(parent,y,rx,rz,z,r,ink,kind=1){
    return pipe(parent,Array.from({length:show?24:14},(_,i)=>{const a=tau*i/(show?24:14);return [rx*sin(a),y,z+rz*cos(a)];}),r,ink,kind,.23,true);
  }
  function lit(ink,f){color.setHex(ink);return [color.r*f,color.g*f,color.b*f];}

  // Soft cheek pads, a short nose bridge and a rounded jaw. This is a sculpt:
  // all eye and lip surfaces are derived from the face profile in object space.
  const faceMesh=grid(head,show?144:64,show?104:41,(u,v)=>{
    const y=mix(-.078,.36,v),[,w,d,z]=section(faceRows,y),x=w*sin(u*tau),c=cos(u*tau),ax=Math.abs(x);
    const cheek=bump(ax-.122,.046)*bump(y-.073,.032)*ease(c,.18,.65);
    const nose=bump(x,.027)*bump(y-.08,.018)*Math.max(0,c);
    const shadow=.13*bump(y-.172,.038)*bump(ax-.08,.055)+.32*ease(y,.194,.283)+.17*(1-ease(y,-.07,-.003));
    const lip=bump(x,.054)*bump(y-.022,.014)*Math.max(0,c);
    return [x,y,z+d*c+Math.max(0,c)*mould(x,y),1-.34*shadow,.99-shadow-.35*cheek-.14*nose-.13*lip,.99-.96*shadow-.17*cheek-.10*nose-.09*lip];
  },skin,2,.2,false,true);
  faceMesh.geometry.userData.expressionSurface=true;
  const surface=(x,y,h=.003)=>[x,y,front(x,y)+h];
  const blinking=mesh=>{mesh.geometry.userData.lidSide=1;return mesh;};
  for(const s of [-1,1]){
    oval(head,[s*.193,.094,-.017],[.038,.055,.039],skin,2);
    oval(head,[s*.206,.096,.010],[.018,.031,.015],0xee977a,2);
    pipe(head,[[s*.194,.072,.028],[s*.198,.11,.026],[s*.212,.118,.022],[s*.219,.097,.005]],.0055,skin,2);
    const eye=(u,t,add=0)=>{
      const x=s*(.036+.104*u),h=Math.pow(Math.max(0,sin(pi*u)),.62),y=.132+.003*u+h*(.066*t-.025)+.0038*h**3*(1-t);
      return [x,y,front(x,y)+.004+h*(.003+.007*sin(t*pi))+add];
    };
    // A single continuous almond shell. Both eyes share a gaze target;
    // the shader clips the irises against the curved lids even in profile.
    blinking(grid(head,show?54:20,show?26:9,(u,t)=>{
      const [x,y,z]=eye(u,t),shade=1-.31*t**4-.08*(1-sin(u*pi));
      return [x,y,z,...lit(0xfff7e9,shade),(x-s*.085)/.0340,(y-.142)/.0355];
    },0xffffff,8,.09,s<0));
    blinking(grid(head,38,3,(u,v)=>{
      const p=eye(u,1,.0019);
      p[1]+=(v-.4)*(.001+.007*sin(u*pi*.91)**.76);return p;
    },0x34202a,6,.03,s<0));
    blinking(grid(head,28,2,(u,v)=>{
      const p=eye(u,0,.0011);p[1]+=(v-.5)*.0019*sin(u*pi);return p;
    },0xa66653,6,.04,s<0));
    grid(head,32,4,(u,t)=>{
      const x=s*(.039+.10*u),y=.201+.0125*sin(u*pi)-.005*u+.002*s+.013*(t-.5)*(.24+.98*sin(pi*u**.76))*(1-.48*u);
      return surface(x,y,.0026);
    },0x38242b,6,.11,s<0);
    if(show){
      for(let j=0;j<3;j++){
        const x=s*(.106+.012*j),y=.077+.005*(j%2);
        oval(head,surface(x,y,.001),[.0021,.00135,.0017],0xffd9b4,6);
      }
    }
  }
  // Smile with rounded corners, a sliver of upper teeth, and a lower lip.
  const smileStart=head.children.length;
  const smile=(u,t)=>{
    const x=(u-.5)*.106,k=Math.max(0,sin(pi*u))**.81;
    const y=.035+.009*(2*u-1)**2+.003*u+.032*(t-.76)*k;
    return surface(x,y,.0026);
  };
  grid(head,show?58:32,show?30:12,(u,t)=>{
    const shade=.73+.27*sin(pi*u);
    const ink=t>.632&&u>.072&&u<.928?0xfff9f0:t<.38*sin(pi*u)?0xff9181:0x722437;
    return [...smile(u,t),...lit(ink,shade)];
  },0xffffff,6,.12);
  const lips=Array.from({length:19},(_,j)=>smile(j/18,1));
  pipe(head,lips,.0012,0x903338,6);
  for(const j of [0,1])oval(head,smile(j,1),[.0028,.003,.0022],0xb05f4b,6);
  
  for(const shape of head.children.slice(smileStart)){
    // Bake transforms so all expression weights use head-space coordinates.
    shape.updateMatrix();shape.geometry.applyMatrix4(shape.matrix);
    shape.position.set(0,0,0);shape.scale.setScalar(1);
    shape.geometry.userData.expressionSurface=true;
  }
  // Close-cut nape, higher temples and asymmetric, windswept locks.
  grid(head,show?90:40,show?36:17,(u,t)=>{
    const a=tau*u,s=sin(a),c=cos(a);
    const rear=ease(-c,.08,.89);
    const stop=.151+.088*c+.062*ease(c,.22,.88)-.061*bump(c-.28,.124)+.012*bump(c+.1,.17)
      -rear*(.080+.012*sin(13*a)+.007*cos(23*a));
    // Interpolate height first. The nape extends below the crown ellipsoid,
    // where the shape follows the skull instead of an extrapolated angle.
    const y=stop+(.391-stop)*sin(t*pi*.5);
    const polar=Math.acos(Math.max(-1,Math.min(1,(y-.179)/.212)));
    const g=.73+.28*t+.035*sin(a*69+2*t);
    const [,w,d,z]=section(faceRows,y);
    const f=(1-ease(t,.0,.28))*ease(.27-c,0,.5);
    const ty=.004+.009*ease(t,.0,.14);
    return [mix(.202*sin(polar),w+ty,f)*s,y,mix(-.015+.216*sin(polar)*c,z+(d+ty)*c,f),g,g,g];
  },0x181b29,3,.18,false,true);
  // Each clump is a tapered, curved volume with a broad, convex upper plane.
  const lock=(a,b,c,r,d,ink=0x202332,top=false)=>{
    const path=new T.QuadraticBezierCurve3(V(...a),V(...b),V(...c));
    const guide=top?V(0,1,-.12):V(0,.27,1),side=V(),up=V();
    let last=-1,pt,dir;
    grid(head,show?14:8,show?19:8,(u,t)=>{
      if(t!==last){
        pt=path.getPoint(t);dir=path.getTangent(t);
        if(last<0)side.crossVectors(guide,dir).normalize();
        else side.addScaledVector(dir,-side.dot(dir)).normalize();
        up.crossVectors(dir,side).normalize();last=t;
      }
      const a=u*tau,sw=Math.pow(1-t,.87)*(.64+.78*sin(pi*t**.69)),x=cos(a),y=sin(a);
      const v=pt.clone().addScaledVector(side,r*x*sw).addScaledVector(up,d*y*sw*(1+.08*cos(a*4)));
      const f=.80+.075*cos(a*8)+.22*y+.39*bump(t-.55,.11)*Math.max(0,y);
      return [v.x,v.y,v.z,f,f,f*1.045,x,t];
    },ink,9,.23,false,true);
  };
  // Blend the crown into the outer profile before placing the foreground bangs.
  for(let i=0;i<15;i++){
    const a=.96+i*(tau-1.92)/14,s=sin(a),c=cos(a),sweep=a+.17+.12*cos(i*.93);
    lock([.09*s,.327,.075*c-.014],[.223*s,.345+.018*sin(i),.224*c-.02],[.198*sin(sweep),.164+.053*c+.024*sin(2*i),.206*cos(sweep)-.018],.058+.012*sin(i),.039,0x191c29,true);
  }
  if(show)for(let j=-5;j<=5;j++){
    const a=pi+j*.22+.08*sin(j*14),s=sin(a),c=cos(a);
    const b=a+.20+.1*sin(j),t=.080+.040*cos(j*1.4)+.074*Math.abs(s);
    lock([.117*s,.284,.126*c-.009],[.258*s,.254,.259*c-.011],
      [.198*sin(b),t,.202*cos(b)-.004],.038+.009*sin(j),.021,0x171b2b,true);
  }
  lock([.007,.317,-.032],[-.055,.441,-.074],[-.15,.366,-.064],.079,.057,0x242632,true);
  lock([-.047,.30,.011],[.034,.428,.009],[.181,.349,-.02],.094,.058,0x222534,true);
  lock([-.046,.31,.015],[-.077,.434,-.032],[-.032,.446,-.095],.036,.024,0x191e2c,true);
  lock([-.055,.317,.032],[-.181,.39,.02],[-.207,.253,.021],.066,.036,0x242533,true);
  lock([-.086,.300,.082],[.06,.396,.167],[.216,.231,.069],.075,.061,0x1f2330);
  lock([-.054,.322,.074],[.127,.348,.209],[.161,.208,.132],.075,.047,0x1b1f2e);
  lock([-.090,.333,.092],[.064,.366,.201],[.114,.234,.193],.073,.044,0x252736);
  lock([-.096,.34,.061],[.034,.391,.156],[.177,.304,.17],.066,.039,0x222534);
  lock([-.089,.322,.097],[-.043,.297,.228],[.043,.226,.207],.064,.039,0x1f2330);
  lock([-.08,.310,.115],[-.109,.277,.206],[-.097,.23,.19],.028,.023);
  lock([-.10,.322,.048],[-.163,.277,.177],[-.153,.201,.117],.053,.042);
  lock([-.066,.330,.045],[-.184,.359,.128],[-.223,.241,.049],.068,.032);
  lock([-.092,.305,.076],[-.191,.279,.156],[-.19,.194,.049],.05,.042);
  lock([-.079,.319,.056],[-.151,.355,.189],[-.148,.271,.184],.04,.033,0x252636);
  for(const s of [-1,1]){
    lock([.133*s,.291,.063],[.213*s,.263,.044],[.179*s,.111,.061],.040,.028,0x202231);
    lock([.138*s,.286,.07],[.205*s,.261,.084],[.167*s,.151,.094],.033,.025,0x181e2c);
  }
  // V collar, contrast inserts, directional weave and the team feather emblem.
  loft(hip,[[.615,.098,.092,.01],[.716,.086,.084,.012],[.837,.088,.086,.019]],skin,2);
  const shirt=[[-.023,.244,.158,0],[-.005,.253,.165,0],[.052,.247,.164,0],[.132,.218,.146,.002],[.245,.202,.139,.005],[.405,.215,.151,.006],[.515,.236,.155,.01],[.625,.254,.141,0],[.675,.244,.127,-.006],[.716,.156,.107,-.004],[.732,.097,.097,0]];
  const jersey=loft(hip,shirt,0xffffff,10,(y,s,c)=>{
    const stripe=Math.abs(s)>.915-.028*sin(y*8);
    const redTone=0xe91939;
    const shade=.36*bump(y-.62,.096)*bump(s,.44)*Math.max(0,c)+.23*bump(y-.487,.067)*bump(Math.abs(s)-.93,.18);
    const shadow=.94+.06*sin(y*56+s*4)+.036*cos(y*33-s*6)-.17*(1-ease(y,.01,.19))-shade;
    return lit(stripe?0x94192c:redTone,shadow);
  },show?72:28);
  // Open the neckline in geometry to keep the fabric from crossing the neck.
  const points=jersey.geometry.attributes.position;
  for(let i=0;i<points.count;i++){
    const x=points.getX(i),y=points.getY(i),z=points.getZ(i);
    if(z>.002&&y>.56){
      const lip=.585+1.53*Math.abs(x);
      points.setY(i,y-ease(y,.564,.733)*Math.max(0,.747-lip)*ease(z,.002,.07));
    }
  }
  jersey.geometry.computeVertexNormals();
  const cloth=(x,y,extra=.004)=>{
    const [,w,d,z]=section(shirt,y);return [x,y,z+extra+d*Math.sqrt(Math.max(0,1-(x/w)**2))];
  };
  for(const s of [-1,1]){
    const v=[cloth(0,.585),cloth(s*.057,.637),cloth(s*.092,.692),[s*.095,.732,.037],[s*.075,.742,-.065],[0,.743,-.10]];
    pipe(hip,v,.013,0x78152b);
    pipe(hip,v.map(a=>[a[0],a[1]+.006,a[2]+.010]),.0029,cream);
    pipe(hip,[[s*.10,.725,-.007],[s*.166,.706,.00],[s*.224,.678,.027],[s*.244,.664,.034]],.0075,cream);
    pipe(hip,[cloth(s*.102,.702),cloth(s*.143,.668),cloth(s*.19,.57),cloth(s*.202,.501)],.0038,0xffb456);
    pipe(hip,[cloth(s*.212,.60),cloth(s*.201,.43),cloth(s*.184,.26),cloth(s*.209,.03)],.0034,0xff7552);
  }
  grid(hip,20,12,(u,t)=>{const x=(u-.5)*.188*t;const p=cloth(x,.581+.155*t,.011);p[2]-=.013*ease(t,.73,1);return p;},skin,2);
  band(hip,.014,.254,.166,.001,.004,0x9e1728);
  // Curved seams follow the front panels, including the two gold wing tips.
  for(const side of [-1,1]){
    for(let j=0;j<3;j++)grid(hip,24,3,(u,v)=>{
      const y=.095+.035*j+.128*u**1.55+v*(.013-.011*u);
      const x=side*(.19-.13*u-.012*j);
      return cloth(x,y,.007);
    },j===2?0xffac42:0xf34339,1,.16,side>0);
  }
  if(show){
    grid(hip,10,4,(u,t)=>cloth(.095+.067*u,.042+t*.032,.006),0x24223a);
    for(let j=0;j<3;j++)grid(hip,4,2,(u,t)=>cloth(.11+.012*j+.009*u+.006*t,.05+.015*t,.008),j?cream:gold);
  }
  for(let k=0;k<3;k++){
    grid(hip,12,4,(u,v)=>cloth(-.105+.097*u+.024*k,.473+.064*u+.014*v-.021*k,.008),k===2?gold:cream);
  }
  oval(hip,cloth(-.102,.463,.01),[.018,.018,.008],cream);
  // Curved shirt-back number in a pale gold ink.
  for(const x0 of [0])for(const y0 of [.445,.37]){
    pipe(hip,Array.from({length:19},(_,i)=>{const a=tau*i/19,x=x0+.037*cos(a),y=y0+.039*sin(a),[,w,d,z]=section(shirt,y);return [x,y,z-.006-d*Math.sqrt(1-(x/w)**2)];}),.008,cream,1,.1,true);
  }
  loft(hip,[[-.123,.121,.113,0],[-.079,.203,.142,-.006],[.039,.21,.141,0],[.077,.19,.135,0]],dark);
  for(const s of [-1,1]){
    const arm=node(hip,s*.246,.62),leg=node(hip,s*.112,.004);arms.push(arm);legs.push(leg);
    loft(arm,[[-.583,.037,.039,.019],[-.54,.039,.042,.018],[-.435,.056,.057,.009],[-.368,.061,.062,0],
      [-.33,.055,.057,0],[-.305,.056,.056,0],[-.229,.068,.069,0],[-.14,.073,.078,0],[-.08,.071,.075,0]],skin,2);
    loft(arm,[[-.195,.082,.088,0],[-.176,.089,.097,0],[-.065,.098,.114,-.002],[.005,.093,.102,0],[.048,.077,.077,0],[.073,.03,.038,0],[.075,.002,.003,0]],red);
    band(arm,-.181,.088,.096,0,.005,0x811930);
    band(arm,-.162,.091,.1,0,.0032,cream);
    for(let k=0;k<2;k++)pipe(arm,[[0,.074,-.025*k],[s*.066,.05,-.025*k],[s*.092,-.007,-.025*k],[s*.099,-.093,-.025*k]],.005,k?gold:cream);
    if(s===-1){
      loft(arm,[[-.54,.045,.047,.016],[-.488,.051,.052,.014]],cream);
      band(arm,-.505,.05,.053,.015,.005,red);
    }
    const hand=(...args)=>{const m=oval(arm,...args);m.geometry.userData.handJoint=true;};
    if(s===1){
      loft(arm,[[-.534,.045,.049,.015],[-.481,.05,.054,.012]],0xb61f38);
      band(arm,-.515,.047,.051,.014,.0027,gold);
      oval(arm,[.040,-.503,.033],[.011,.029,.028],dark,4);
    }
    // The heel of the palm belongs to the wrist. The four right fingers
    // close on the actual grip, even when the string bed turns face up.
    hand([0,-.59,.036],[.048,.063,.048],skin,2);
    if(s>0){
      for(let j=0;j<4;j++){
        const z=.014+.023*j,y=-.642+.009*Math.abs(j-1.6);
        hand([-.007,y,z],[.024,.044,.015],skin,2);
        hand([-.036,y-.019,z+.004],[.021,.023,.014],skin,2);
      }
      hand([-.036,-.604,.075],[.029,.044,.023],skin,2);
    }
    loft(leg,[[-.699,.052,.057,0],[-.598,.059,.063,-.006],[-.499,.069,.074,-.012],[-.439,.076,.080,-.008],
      [-.389,.071,.074,.002],[-.355,.078,.076,.008],[-.303,.086,.083,0],[-.197,.103,.1,-.004],[-.06,.111,.12,0]],0x1e2537);
    loft(leg,[[-.283,.114,.12,.008],[-.268,.122,.128,.007],[-.222,.119,.127,.004],[-.157,.126,.136,0],[-.059,.115,.13,0],[.026,.086,.093,0],[.055,.056,.083,0]],dark);
    band(leg,-.258,.123,.129,.006,.006,cream);
    pipe(leg,[[s*.116,.002,.022],[s*.122,-.09,.023],[s*.12,-.208,.017],[s*.119,-.258,.025]],.006,cream);
    loft(leg,[[-.7,.064,.068,.006],[-.644,.062,.068,0],[-.557,.066,.071,0],[-.532,.067,.072,0]],0xfaf5e8);
    for(const y of [-.538,-.549])band(leg,y,.067,.072,0,.003,edge);
    // Narrow heel counter, toe box, outsole, instep and crossed laces.
    loft(leg,[[-.778,.002,.002,.065],[-.771,.076,.158,.064],[-.752,.086,.172,.07],[-.714,.084,.165,.064],
      [-.687,.079,.139,.046],[-.653,.074,.094,.004],[-.632,.069,.076,-.005],[-.628,.055,.061,0]],0xdce5e9);
    loft(leg,[[-.786,.009,.017,.063],[-.781,.078,.169,.069],[-.771,.087,.179,.073],[-.753,.089,.181,.074],[-.738,.087,.173,.073]],0xfdf9f0);
    band(leg,-.777,.088,.18,.073,.006,edge);
    band(leg,-.741,.087,.175,.073,.0048,0xbccddd);
    if(show){
      loft(leg,[[-.70,.036,.024,.159],[-.663,.043,.033,.107],[-.631,.042,.025,.067],[-.618,.032,.018,.058]],0xb9c7da);
      pipe(leg,[[-.026,-.635,.088],[0,-.632,.090],[.025,-.635,.088]],.0065,red);
      for(const side of [-1,1]){
        pipe(leg,[[side*.077,-.732,.146],[side*.054,-.698,.157],[side*.042,-.652,.090]],.006,0x687d9d);
        pipe(leg,[[side*.072,-.707,-.029],[side*.079,-.707,.024],[side*.079,-.675,.066]],.006,0xf5b640);
      }
      for(let j=0;j<4;j++)for(const side of [-1,1]){
        const y=-.652-.014*j,z=.115+.020*j;
        pipe(leg,[[side*.046,y-.012,z-.02],[0,y,z+.01],[-side*.047,y-.025,z]],.0047,cream);
      }
    }
    pipe(leg,[[s*.068,-.700,-.049],[s*.085,-.73,.058],[s*.072,-.719,.152]],.008,red);

  }

  // The racket is a rigid bone in the same draw as the player. All shots
  // originate at the sweet spot instead of the torso or a screen-space offset.
  const racket=node(arms[0],0,-.609,.044);racket.name="保罗 · 球拍";
  const handle=(r,h,y,ink,gloss=.43)=>{const m=part(racket,new T.CylinderGeometry(r,r,h,show?16:9),ink,4,gloss);m.position.y=y;};
  handle(.021,.225,.012,0xed4751,.14);handle(.024,.014,-.099,dark);
  if(show)for(let j=0;j<10;j++)band(racket,-.085+.021*j,.021,.021,0,.0015,0xb62031);
  handle(.019,.031,.119,dark);handle(.0105,.355,.304,edge);handle(.012,.126,.233,red);
  handle(.013,.016,.175,cream);handle(.018,.032,.465,gold);
  for(let j=0;j<4;j++){
    const y=.045-j*.0267,w=.033-.001*j;
    const phalanges=[[-w,y-.01,-.021],[-w-.002,y,.013],[-.014,y,.033],[.013,y-.004,.032],[.026,y-.011,.012]];
    pipe(racket,phalanges,.0148-.00055*j,skin,2);
    oval(racket,phalanges[4],[.013,.014,.015],skin,2);
  }
  pipe(racket,[[.014,-.007,-.023],[.033,.022,-.002],[.031,.028,.025],[.012,.012,.039]],.018,skin,2);
  oval(racket,[.011,.011,.039],[.018,.017,.016],skin,2);
  const rim=.659,rx=.147,ry=.197;
  const edgeAt=a=>[rx*sin(a)*(1+.095*cos(a)),rim+ry*cos(a),0];
  const edgePath=(a,b,k)=>Array.from({length:k},(_,j)=>edgeAt(a+(b-a)*j/(k-1)));
  pipe(racket,edgePath(0,tau,show?54:26),show?.012:.016,0x202635,4,.65);
  for(const s of [-1,1]){
    pipe(racket,edgePath(s*.13,s*1.23,16),.0126,red,4,.39);
    pipe(racket,edgePath(s*1.24,s*1.37,4),.013,cream);
    pipe(racket,edgePath(s*2.10,s*2.41,6),.0124,0xffb54b,4);
  }
  const n=show?10:5;
  for(let j=-n;j<=n;j++){
    const t=j/(n+1),w=Math.sqrt(1-t*t),h=ry*w;
    const line=(x1,y1,x2,y2,z=0)=>pipe(racket,[[x1,rim+y1,z],[x2,rim+y2,z]],show?.00123:.0024,0xd3e0dc,1,.04);
    line(-rx*w*(1+.095*t),t*ry,rx*w*(1+.095*t),t*ry);
    line(rx*t*(1-.095*w),-h,rx*t*(1+.095*w),h,.0005);
  }
  const sweet=node(racket,0,rim,0);
  const expression={smile:0,lid:{value:1}},gaze=new T.Vector2();
  const rig=articulate(T,{root,body,hip,head,arms,legs,blinks:true,expression,detailUV:true},2,new Set(),[racket],null);
  rig.skin.material.defines={...rig.skin.material.defines,COURT_JUNIOR:1};
  rig.skin.material.userData.courtGaze={value:gaze};
  rig.skin.material.userData.courtLid=expression.lid;
  rig.wrists[0].attach(racket);
  for(const mat of mats.values())mat.dispose();
  const ring=new T.Mesh(new T.RingGeometry(.53,.58,48),new T.MeshBasicMaterial({color:0xffd790,transparent:true,opacity:.58,depthWrite:false}));
  ring.rotation.x=-pi/2;ring.position.y=.026;root.add(ring);
  const cork=show?new T.Mesh(shuttleGeometry(T,.285),new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.62})):null;
  if(cork){hip.add(cork);cork.name="发球练习";cork.rotation.x=pi/2;}
  const fingertip=V(-.03,-.098,.072);
  const down=V(0,-1,0),forward=V(),pole=V(),local=V(),joint=V(),q=new T.Quaternion(),inv=new T.Quaternion(),rot=new T.Euler();
  const anchors=arms.map(a=>a.position.clone()),hips=legs.map(l=>l.position.clone());
  function reach(j,x,y,z,ex,ey,ez){
    const arm=arms[j],elbow=rig.joints[j],a=-elbow.position.y,b=.60-a;
    local.set(x,y,z).sub(arm.position);const length=Math.min(a+b-.002,Math.max(.05,local.length()));
    forward.copy(local).normalize();pole.set(ex,ey,ez);pole.addScaledVector(forward,-pole.dot(forward)).normalize();
    const d=(a*a-b*b+length*length)/(2*length);
    joint.copy(forward).multiplyScalar(d).addScaledVector(pole,Math.sqrt(Math.max(0,a*a-d*d)));
    arm.quaternion.setFromUnitVectors(down,local.copy(joint).normalize());
    local.copy(forward).multiplyScalar(length).sub(joint).normalize().applyQuaternion(q.copy(arm.quaternion).invert());
    elbow.quaternion.setFromUnitVectors(down,local);
  }
  function alignRacket(roll,pitch,twist){
    rig.wrists[0].getWorldQuaternion(inv).invert();
    body.getWorldQuaternion(q);
    racket.quaternion.copy(inv).multiply(q).multiply(q.setFromEuler(rot.set(pitch,twist,roll,"ZXY")));
  }
  function animate(time,moving,attack,face,action,phase=0,w=0,actor={},clock=time,exhibit=false){
    body.rotation.y=face||0;body.position.y=0;
    const slot=action?.kind==="skill"?action.skillIndex:-1,smash=slot===2,lunge=slot===1;
    const wind=action?.windup||1,rec=action?.recover||1,t=action?.elapsed||0,p=t/wind;
    const recover=1-ease(t,wind+.07*rec,wind+rec);
    const backswing=ease(p,0,.62)*recover,swing=ease(p,.56,1.035)*recover,follow=ease(t,wind,wind+.34*rec)*recover;
    const load=ease(p,0,.37)*(1-ease(p,.37,.78)),jump=smash?ease(p,.36,.99)*(1-ease(t,wind,wind+.78*rec)):0;
    const step=lunge?ease(p,0,1)*recover:0;
    const run=clamp(w)*(1-backswing),cycle=cos(phase+.15),breath=sin(time*2.12),shift=sin(time*1.17);
    const drill=exhibit?((time+.05)%6.2):0,showTap=ease(drill,.42,1.40)*(1-ease(drill,2.2,3.47));
    const beat=drill<1.4?0:drill<2.2?(drill-1.4)/.8:1;
    const arc=4*beat*(1-beat),tap=showTap*(.12-.24*arc);
    hip.position.set(-.029*sin(phase)*run+.021*shift*(1-run)-.07*step,.787+.007*breath-.039*run-.019*run*cos(phase*2-1.57)-.11*load*(smash?1:.26)-.103*step,0);
    hip.rotation.set(.071+.15*run-.20*jump+.25*step+.09*swing,-.12-.105*cycle*run-.39*backswing+.71*swing+.14*follow+.078*shift,-.026*shift-.067*backswing+.11*swing-.09*step);
    head.rotation.set(-hip.rotation.x*.79-.095*jump-.072*arc+.162*showTap,.049*sin(time*.88)-hip.rotation.y*.73-.30*showTap,-.045*breath+.065*showTap-.084*(exhibit?1:0));
    for(let j=0;j<2;j++){arms[j].position.copy(anchors[j]);arms[j].rotation.set(-.31,0,j?.20:-.23);legs[j].position.copy(hips[j]);legs[j].rotation.set(0,0,0);}
    expression.smile=.24+.13*breath+.38*showTap-.32*backswing+.31*follow;
    gaze.set(.048*shift-.29*showTap+.105*swing,.008-.16*showTap+.29*arc+.15*jump);
    rig.pose(phase,run,null,time);
    // Right handed, with an open elbow and the free arm counterbalancing the shoulder.
    let x=-.375-.026*shift-.06*run,y=.393+.032*breath+.058*cycle*run,z=.315+.16*cycle*run;
    let roll=.332+.065*shift+.48*run,pitch=.27+.29*run,twist=-.13+.18*breath;
    if(exhibit){
      const ready=1-showTap;
      x+=.181*showTap-.018*ready;y+=.166*showTap+tap;z+=.117*showTap-.075*ready;
      pitch-=.252*ready;
      roll=mix(roll,1.52+.14*arc,showTap);pitch=mix(pitch,.054,showTap);twist=mix(twist,1.55,showTap);
    }
    if(smash){
      x+=-.14*backswing+.19*swing+.50*follow;
      y+=.55*backswing+.026*swing-.53*follow;
      z+=-.50*backswing+.60*swing-.034*follow;
      roll+=.78*backswing-1.16*swing-.99*follow;
      pitch+=-.46*backswing+.98*swing+1.03*follow;twist+=.76*backswing-.77*swing;
    }else if(lunge){
      x+=.085*step;y-=.055*step;z+=.21*step;roll+=1.22*step;pitch+=1.30*step;twist+=1.36*step;
    }else{
      const amp=slot===0?1:.76;
      x+=(-.29*backswing+.53*swing+.27*follow)*amp;
      y+=.13*backswing+.02*swing-.12*follow;
      z+=(-.29*backswing+.535*swing-.19*follow)*amp;
      // Present the strings to the incoming shuttle. The wrist pronates only
      // after contact, then the racket crosses the body on the follow-through.
      roll+=.79*backswing+.07*swing-1.75*follow;
      pitch+=-.32*backswing+.62*swing+.96*follow;
      twist+=1.04*backswing-1.13*swing+.88*follow;
    }
    reach(0,x,y,z,-1,-.82,-.07);
    reach(1,.274+.058*shift+.14*backswing-.175*showTap,.304+.059*breath+.227*showTap+.42*jump-.07*step,.368+.087*showTap-.188*run*cycle-.36*swing-.56*step,1,-.89,-.23);
    alignRacket(roll,pitch,twist);
    rig.plant(phase,run,action,ground,exhibit);
    if(smash||lunge){
      const lift=smash?jump:step;
      body.position.y=.30*jump+.133*step;
      for(let j=0;j<2;j++){
        const side=j?1:-1,leg=legs[j],knee=rig.joints[j+2];
        leg.quaternion.slerp(q.setFromEuler(rot.set(lunge?side*1.16:(j?.53:-.74),0,side*.14,"XYZ")),lift);
        knee.rotation.x=mix(knee.rotation.x,lunge?(j?.30:.21):(j?1.09:.56),lift);
        rig.feet[j].ankle.rotation.x=mix(rig.feet[j].ankle.rotation.x,j?.46:-.23,lift);
      }
    }
    if(cork){
      cork.visible=exhibit;
      if(exhibit){
        rig.wrists[1].localToWorld(local.copy(fingertip));hip.worldToLocal(local);
        sweet.getWorldPosition(joint);hip.worldToLocal(joint);
        // Throw from the fingertips, rebound once at the centre of the strings, catch.
        const flightTime=ease(drill,.81,1.40)*(1-ease(drill,2.20,2.84));
        joint.y+=.031;
        cork.position.copy(local).lerp(joint,flightTime);
        cork.position.y+=.61*arc+1.49*(1-flightTime)*flightTime;
        cork.rotation.set(pi/2-.28*arc,time*2,.16+.42*arc,"YXZ");
      }
    }
  }
  const rallyIdle=(t)=>animate(t,false,0,0,null,0,0,{},t,true);
  return {g:root,body,hip,head,arms,legs,soles:rig.feet.map(f=>f.ankle),plantsFeet:true,teamRing:ring,
    castPalm:sweet,effectPalm:sweet,spellMount:sweet,animate,rallyIdle,exhibit:rallyIdle,setBlink:rig.setBlink,disposeSkin:rig.dispose};
}
