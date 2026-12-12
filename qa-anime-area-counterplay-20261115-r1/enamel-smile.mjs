// Curved cheeks, a recessed smile, tongue and tangent-set eyes. Centre the
// longitude seam behind a cheek, away from the moving glints and whiskers.
const {sin,cos,exp,abs,sqrt,PI}=Math;
const tau=2*PI;
const fade=(a,b,t)=>{t=Math.min(1,Math.max(0,(t-a)/(b-a)));return t*t*(3-2*t)};
export function enamelSmile(T,head,near,{add,ball,group},r){
  const [rx,ry,rz]=r,ink=0x302737,side=.717;
  const count=near?100:34,outer=near?46:14,rows=near?54:16;
  const colour=new T.Color();
  function patch(n,m,draw,ink,kind=5,front=false,wrap=false){
    const p=[],uv=[],ix=[],c=[];
    for(let row=0;row<=m;row++){
      for(let j=0;j<=n;j++){
        const [x,y,z,r=1,g=1,b=1,u=0,v=0]=draw(j/n,row/m,j,row);
        p.push(x,y,z);c.push(r,g,b);if(front)uv.push(u,v);
        if(j&&row){
          const k=row*(n+1)+j;
          ix.push(k-n-2,k-n-1,k-1,k-1,k-n-1,k);
        }
      }
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(c,3));
    if(front)geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    geo.setIndex(ix);geo.computeVertexNormals();
    geo.userData.figureFinish=kind;geo.userData.robotFaceUV=front;
    if(wrap){
      const normals=geo.attributes.normal;
      for(let j=0;j<=m;j++){
        const a=j*(n+1),b=a+n,t=new T.Vector3().fromBufferAttribute(normals,a);
        t.add(new T.Vector3().fromBufferAttribute(normals,b)).normalize();
        normals.setXYZ(a,t.x,t.y,t.z);normals.setXYZ(b,t.x,t.y,t.z);
      }
    }
    return add(head,geo,ink);
  }
  // Latitude runs all the way from the chin to the crown. Re-sample it
  // about both lip curves to keep a closed, smooth surface in profile.
  const mouth=a=>{
    const f=Math.min(1,abs(a/side)),open=1-f*f;
    const top=-.227+.105*f**3;
    return [top-open*(.486-.021*f*f),top,open];
  };
  function pole(a,b,d=0){
    const w=cos(b),f=cos(a),cheek=exp(-(((abs(a)-.69)/.29)**2)-((b+.056)/.213)**2);
    const swell=f>0?.009*cheek:.0;
    return [sin(a)*w*(rx+swell+d),sin(b)*(ry+d),f*w*(rz+swell+d)];
  }
  const cut=outer*4+count;
  for(const high of [false,true]){
    patch(cut,rows,(u,t,j)=>{
      let a;
      if(j<outer)a=-PI/2+(PI/2-side)*(j/outer);
      else if(j>outer+count)a=side+(1.5*PI-side)*(j-outer-count)/(outer*3);
      else a=side*(2*(j-outer)/count-1);
      const [bottom,top,open]=mouth(a);
      const v=high?t:1-t,b0=high?top:bottom;
      const b=b0+((high?1:-1)*PI/2-b0)*Math.pow(v,1.33);
      const d=abs(b-b0),roll=open**.42;
      const relief=roll*(.0030*exp(-(((d-.028)/.029)**2))-.0022*exp(-((d/.012)**2)));
      const hue=1-roll*(.24*exp(-((d/.018)**2))+.052*exp(-((d/.071)**2)));
      return [...pole(a,b,relief),hue,hue,hue,.25+a/tau,.5+b/PI];
    },0xffffff,5,true,true);
  }
  patch(count,near?38:15,(u,v)=>{
    const a=(2*u-1)*side,[bottom,top,q]=mouth(a),b=bottom+v*(top-bottom);
    const round=q**.42,s=sin(v*PI),lip=.0030*exp(-((.028/.029)**2))-.0022;
    const tongue=-.500-.775*(a-.025)**2+.024*abs(a-.016);
    const tongueMask=fade(.019,-.015,b-tongue)*fade(-.02,.038,v);
    const pit=.067*s**.64*q-.031*tongueMask*s*q;
    const shade=(.52+.48*(1-v)**1.3)*(.44+.56*fade(0,.11,v)*fade(1,.77,v));
    const centre=fade(.024,.002,abs(a-.011-.08*(b+.49)))*fade(-.576,-.506,b);
    colour.setHex(0x943343).multiplyScalar(shade);
    const cm=.81+.33*fade(.0,.33,v)-.29*centre;
    return [...pole(a,b,round*lip-pit),colour.r*(1-tongueMask)+.887*tongueMask*cm,
      colour.g*(1-tongueMask)+.217*tongueMask*cm,colour.b*(1-tongueMask)+.178*tongueMask*cm];
  },0xffffff,6);
  // Trim the ends of the enamel lines. The lower pair stays clear of the
  // opening. Width is defined on the shell rather than in view pixels.
  for(const side of [-1,1])for(const [inB,outB,curve] of [[.112,.233,.015],[.038,.056,.014],[-.035,-.165,.033]]){
    patch(near?43:14,near?6:3,(u,v)=>{
      const f=side<0?1-u:u,a=side*(.316+.861*f);
      const b=(1-f)*inB+f*outB+curve*sin(PI*f);
      const w=.0086*(.70+.30*sin(PI*f))*Math.min(1,Math.sqrt(Math.max(0,sin(PI*f)))*4.1);
      return pole(a,b+(v*2-1)*w,.0029+.0019*sin(PI*v));
    },ink,6);
  }
  patch(4,near?20:7,(u,v)=>pole((u-.5)*.024,-.236+.341*v,.0062),ink,6);
  const eyes=[],gaze=[],closed=[];
  for(const side of [-1,1]){
    const eye=group(head,side*.113,.258,.578);
    const crease=group(head,0,0,0);closed.push(crease);
    crease.add(patch(near?24:10,4,(u,v)=>{
      const x=side*.183+(u-.5)*.308;
      return pole(x,.35+.062*sin(u*PI)+(v-.5)*.033*(.38+.62*sin(u*PI)),.004);
    },ink,6));
    eye.rotation.order='YXZ';eye.rotation.y=side*.145;eye.rotation.x=-.387;eye.rotateZ(-side*.04);
    eyes.push(eye);
    const rim=ball(eye,0,0,.006,.120,.194,.047,0x353c47,near?44:24);
    rim.geometry.userData.figureFinish=6;
    const white=ball(eye,0,.0,.015,.114,.190,.049,0xfffef7,near?42:20);
    white.geometry.userData.fieldGloss=.30;
    const iris=group(eye,-side*.021,-.023,.061);gaze.push(iris);
    const pupil=ball(iris,0,0,0,.035,.056,.009,0x142037,near?24:15);
    pupil.geometry.userData.figureFinish=6;
    ball(iris,-.009,.018,.009,.0108,.013,.003,0xfffdfa,12);
    ball(iris,.010,-.017,.0087,.0045,.005,.0025,0x94dafc,10);
  }
  ball(head,0,.078,.666,.102,.101,.089,0xe52638,near?50:24);
  ball(head,-.031,.122,.742,.023,.015,.004,0xffdfd2,near?18:10);
  // Short, curved blinks. Both eyes act on the same progress value and
  // remain seated along the tangent of the face.
  function blink(b){
    const t=fade(.04,1,b);
    for(const eye of eyes){
      const fold=fade(.76,.982,t);
      eye.scale.set(1-.16*t,1-.957*t,1-.82*t);
      eye.position.y=.258-.023*t;
      eye.position.z=.578+.030*t-.052*fold;
    }
    for(const lid of closed)lid.position.z=-.129*(1-fade(.62,.941,t));
  }
  return {eyes:eyes.concat(closed),gaze,blink};
}
