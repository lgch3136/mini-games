// Curved suit and mask panels for the existing exhibition rig. The suit's
// coloured bands share boundary vertices in model space. Draw calls are
// merged by articulate(), just like the main shell and the lenses.
const {sin,cos,abs,exp,sqrt,PI}=Math,turn=2*PI;
const mix=(a,b,t)=>a+(b-a)*t;
const ease=(a,b,t)=>{t=Math.min(1,Math.max(0,(t-a)/(b-a)));return t*t*(3-2*t);};
const fade=(v,w)=>exp(-v*v/(w*w));
function sample(curve,p){
  let j=0;while(j<curve.length-2&&curve[j+1][0]<p)j++;
  const a=curve[Math.max(0,j-1)],b=curve[j],c=curve[j+1],d=curve[Math.min(curve.length-1,j+2)];
  const h=c[0]-b[0],t=Math.min(1,Math.max(0,(p-b[0])/h));
  return b.map((v,k)=>mix(v,c[k],t*t*(3-2*t))+h*t*(1-t)*((1-t)*(c[k]-a[k])/(c[0]-a[0])-t*(d[k]-v)/(d[0]-b[0])));
}
export function silverPanels({T,showroom,part,pipe,oval,profile,head,hip,red,silver,shadowSilver}){
  function grid(parent,n,m,at,colour,kind=4,polish=.58,flip=false,closed=true){
    const g=new T.BufferGeometry(),points=[],ix=[],tint=[],bind=[],cols=n+Number(!closed);
    for(let j=0;j<=m;j++)for(let i=0;i<cols;i++){
      const [x,y,z,f=1,w]=at(i/n,j/m);
      points.push(x,y,z);tint.push(f,f,f);if(w!==undefined)bind.push(w);
      if(j&&(closed||i<n)){
        const a=j*cols+i,b=j*cols+(i+1)%cols;
        ix.push(a-cols,b-cols,a,b-cols,b,a);
      }
    }
    g.setAttribute("position",new T.Float32BufferAttribute(points,3));
    g.setAttribute("color",new T.Float32BufferAttribute(tint,3));
    if(bind.length)g.setAttribute("chestWeight",new T.Float32BufferAttribute(bind,1));
    g.setIndex(flip?ix.reverse():ix);g.computeVertexNormals();
    return part(parent,g,colour,kind,polish);
  }

  // Draw the red-to-silver boundary as a curve on the limb, independent
  // of tessellation. Only the top of the sleeve belongs to the clavicle.
  function sleeve(arm,s){
    const rows=[
      [0,-.569,.060,.068,.033,0,0,0],
      [.036,-.543,.066,.074,.030,0,0,0],
      [.08,-.507,.070,.077,.028,0,0,0],
      [.200,-.425,.087,.091,.010,0,0,0],
      [.265,-.38,.089,.092,-.002,0,0,0],
      [.327,-.337,.079,.083,-.011,0,0,0],
      [.37,-.308,.080,.087,-.009,0,0,0],
      [.495,-.228,.089,.108,.004,0,0,0],
      [.621,-.145,.102,.123,.006,-.003,.006,.055],
      [.694,-.105,.111,.130,.004,-.007,.026,.181],
      [.765,-.073,.112,.135,0,-.011,.055,.35],
      [.837,-.054,.096,.138,-.006,-.029,.103,.61],
      [.911,-.042,.066,.137,-.008,-.063,.127,.852],
      [.964,-.046,.039,.129,-.003,-.095,.145,.985],
      [1,-.037,.007,.109,0,-.154,.153,1]
    ];
    const fore=a=>.195+.104*s*sin(a)-.025*cos(a);
    const shoulder=a=>.755+.115*s*sin(a)+.027*cos(2*a);
    function at(a,t,offset=0){
      const [,y,rx,rz,z,c,tilt,w]=sample(rows,t),sa=sin(a),ca=cos(a);
      const tendon=fade(t-.158,.135)*cos(6*a+1.2*t);
      const gather=fade(t-.331,.068)*(1+ca)*sin(t*105+2*sa);
      const rise=offset+.0021*tendon+.0025*gather;
      const light=.942+.052*cos(a*2.0)-.169*fade(t-.32,.048)*ca+.034*gather+.02*tendon;
      return [s*c+(rx+rise)*sa,y+tilt*s*sa,z+(rz+rise)*ca,light,w];
    }
    for(const [lo,hi,ink,div] of [[()=>0,fore,silver,9],[fore,shoulder,red,26],[shoulder,()=>1,silver,14]]){
      grid(arm,showroom?64:24,showroom?div:Math.ceil(div*.34),(u,t)=>{
        const a=u*turn;return at(a,mix(lo(a),hi(a),t));
      },ink,ink===red?1:4,ink===red?.21:.45);
    }
    if(showroom)for(const start of [.039,.064]){
      grid(arm,56,5,(u,t)=>at(u*turn,start+.012*t,.0014+.00165*sin(PI*t)),start<.04?shadowSilver:silver,4,.53);
    }
    // Glove palm, metacarpals and fingertips share the wrist pivot.
    const articulated=m=>{m.geometry.userData.handJoint=true;return m;};
    articulated(profile(arm,[[-.681,.042,.030,.058],[-.655,.060,.035,.052],[-.60,.067,.043,.043],[-.563,.059,.055,.036],[-.538,.052,.049,.032]],silver,4,null,.53));
    for(let k=0;k<4;k++){
      const x=s*(k-1.5)*.029,drop=[.081,.092,.084,.068][k];
      const arc=showroom?18:10;
      const finger=grid(arm,arc,showroom?12:6,(u,v)=>{
        const a=u*turn,t=1-v,h=.0155*(1-.14*t)*sqrt(Math.max(.001,1-ease(.81,1,t)));
        return [x*(1+.105*t)+sin(a)*h,-.646-drop*t+.009*(k===3?1:0),.049+.045*t*t+h*1.29*cos(a),
          .833+.122*t-.144*fade(t-.416,.042)];
      },silver,4,.48);
      articulated(finger);
    }
    const m=articulated(oval(arm,[-s*.058,-.619,.084],[.023,.057,.025],silver,4,.56));
    m.rotation.set(-.36,.04*s,-.37*s);
  }

  function boot(leg,s){
    const rows=[[-.735,.060,.126,.060],[-.674,.076,.098,.025],[-.608,.073,.084,.012],
      [-.553,.082,.089,-.003],[-.49,.096,.103,-.016],[-.42,.096,.098,-.012],
      [-.376,.088,.096,.009],[-.345,.092,.100,.018],[-.304,.106,.119,.012],[-.24,.136,.138,.007]];
    for(const isRed of [false,true])grid(leg,showroom?56:24,showroom?20:7,(u,t)=>{
      const a=u*turn,sa=sin(a),ca=cos(a);
      const trim=Math.min(-.241,-.315+.13*s*sa-.059*ca);
      const y=isRed?mix(trim,-.24,t):mix(-.735,trim,t);
      const [,rx,rz,z]=sample(rows,y),knee=fade(y+.36,.042)*Math.max(0,ca);
      const crease=fade(y+.633,.035)*sin(195*y+3.7*sa)*.003;
      return [(rx+crease)*sa,y,z+(rz+crease)*ca+.009*knee,.942+.074*knee+crease*21];
    },isRed?red:silver,isRed?1:4,isRed?.18:.42);
    const sole=(height,rise,depth,ink,sheen)=>grid(leg,showroom?54:22,showroom?16:7,(u,v)=>{
      const a=u*turn,b=v*PI,sa=sin(a),ca=cos(a),p=Math.max(.0001,sin(b))**.56;
      const z=.082+depth*Math.sign(ca)*abs(ca)**.76*p;
      const x=(.092+.012*ca)*Math.sign(sa)*abs(sa)**.75*p;
      return [x,height-rise*cos(b)+.012*fade(z-.28,.05),z,.77+.23*v];
    },ink,4,sheen);
    sole(-.729,.060,.194,silver,.49);sole(-.775,.017,.196,shadowSilver,.31);
  }


  // The chin, mouth surround and cheek bevels share one continuous depth
  // function. The paired eyes are mounted in a shallow recess in the mask.
  function shell(){
    const rings=[[-.103,.0001,.0001,.071],[-.098,.053,.062,.076],[-.084,.090,.106,.060],
      [-.044,.137,.142,.047],[.018,.172,.167,.034],[.089,.203,.19,.016],
      [.133,.217,.202,.009],[.185,.226,.203,.006],[.242,.228,.204,-.003],
      [.305,.219,.201,-.009],[.372,.200,.188,-.018],[.432,.163,.164,-.024],
      [.475,.113,.127,-.026],[.501,.065,.073,-.028],[.51,.001,.001,-.028]];
    function surface(x,y,back=false){
      const [,w,d,z]=sample(rings,y),a=abs(x),c=sqrt(Math.max(0,1-(x/w)**2));
      if(back)return z-d*c;
      const cheek=fade(y-.07-.34*(a-.1),.023)*fade(a-.155,.068);
      const brow=fade(y-.256+.09*a,.021)*fade(a-.095,.086);
      const recess=fade(y-.173-.245*(a-.105),.073)*fade(a-.112,.086);
      const jaw=fade(y+.005,.064)*fade(x,.120);
      const bridge=fade(y-.151,.105)*fade(x,.027);
      return z+d*c+(.017*cheek+.015*brow-.011*recess+.023*jaw+.011*bridge)*ease(0,.71,c);
    }
    grid(head,showroom?120:48,showroom?93:32,(u,v)=>{
      const y=.2035-.3065*cos(PI*v),a=turn*u,[,w]=sample(rings,y),x=w*sin(a);
      const socket=fade(y-.169,.073)*fade(abs(x)-.11,.093)*Math.max(0,cos(a));
      return [x,y,surface(x,y,cos(a)<0),.971-.26*socket-.215*fade(y+.095,.045)];
    },silver,4,.64);
    // Tapered, rolled crown with both feet buried in the cap. Curves are
    // sampled in meridian order so the ridge closes at the forehead.
    const sagittal=[
      [0,.025,-.116,.002,.000],[.118,.164,-.185,.025,.022],[.25,.302,-.195,.035,.040],
      [.388,.414,-.154,.044,.051],[.513,.482,-.073,.043,.084],
      [.601,.494,-.011,.040,.090],[.703,.471,.060,.034,.064],
      [.791,.396,.127,.026,.055],[.91,.283,.185,.018,.043],[1,.194,.196,.002,.020]
    ];
    grid(head,showroom?24:10,showroom?78:24,(u,v)=>{
      const [,y,z,w,h]=sample(sagittal,v);
      const a=u*turn,up=.5+.5*cos(a),s=sin(a),rise=h*(up**1.62);
      const bend=sin((v-.57)*3.29);
      return [s*w*(1.01-.49*up),y+cos((v-.57)*3.29)*rise,z+bend*rise,
        .64+.35*up+.111*fade(up-.22,.115)];
    },0xb2bdc6,4,.73,true);
    // Sculpt the nose into the central ridge and round off its underside.
    profile(head,[[.063,.002,.005,.205],[.068,.017,.015,.214],[.078,.031,.023,.216],
      [.097,.032,.026,.218],[.134,.023,.027,.21],[.190,.017,.025,.204],[.230,.011,.013,.2],
      [.248,.002,.005,.191]],0xb9c3cb,4,null,.56);
    function lip(u,v,band){
      const t=u*2-1,x=.092*t,arch=1-t*t;
      const y0=.022+.016*t*t-.0014*fade(x,.019);
      const y=y0+arch**.67*(band===0?mix(-.016,.003,v):band===1?.003+v*.013:-.016-(1-v)*.023);
      const depth=band===0?.003:mix(.0017,.0135,arch**.6)*(band===1?1-v:v)+.0007+sin(v*PI)*.001;
      return [x,y,surface(x,y)+depth,.72+.24*Math.max(0,v)];
    }
    for(let i=0;i<3;i++){
      grid(head,showroom?58:20,showroom?9:4,(u,v)=>lip(u,v,i),[0x42495c,0xbac9d2,0xd8e1e3][i],i?4:6,i?.52:.076,false,false);
    }
    for(const side of [-1,1]){
      // Chevron flutes travel along the cheek rather than crossing it as
      // detached wires. The edge of the ear cup returns inside the shell.
      grid(head,showroom?34:13,6,(u,v)=>{
        const x=side*(.067+u*.119),rim=sin(PI*u);
        const y=.096-.021*rim+.012*u+(v-.5)*.023*rim;
        return [x,y,surface(x,y)+.0011+.004*rim*sin(PI*v),.64+.31*v];
      },0xa4b3be,4,.54,side<0,false);
      const edge=oval(head,[side*.212,.127,-.008],[.044,.074,.063],shadowSilver,4,.64);
      edge.rotation.x=-.16;
      const disc=oval(head,[side*.241,.126,-.007],[.020,.058,.049],0xaab7c2,4,.61);
      disc.rotation.x=-.13;
      for(let j=-1;j<=1;j++){
        const points=[];
        for(let i=0;i<=10;i++){
          const v=i*.2-1,t=v*(j?.028:.034),p=.019*j+t*.103;
          points.push([side*(.242+.020*sqrt(1-(t/.049)**2-(p/.058)**2)),.127+p,-.007+t]);
        }
        pipe(head,points,.0037,0x46556b,6,.13);
      }
    }
  }
  return {sleeve,boot,shell};
}

