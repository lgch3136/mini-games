import {makePosePages,validPages,bindPosePages} from "./court-poses.mjs?v=courttoon3";
import {gripSurface} from "./court-grip.mjs?v=courtface1";
import {shuttleHand,makeGrip,courtElbows} from "./court-hand.mjs?v=courtface1";
import {finishPaul} from "./court-bounce.mjs?v=ink67b320cbdbc4";
import {sculptPaul,faceUnit,irisRadius} from "./paul-portrait.mjs?v=ink67b320cbdbc4";
import {articulate,patchNormals} from "./river-figure.mjs?v=ink67b320cbdbc4";
import {shuttleGeometry} from "./shuttle.mjs?v=sculpt2";

// Hold only the immutable CPU-side bind mesh while the selector is open.
// No materials, rigs or clocks are shared between displays or with the field.
// A single ESM URL serves the preview and a short-lived modelling worker.
// The offline build uses this same module on a local Blob URL. The artist
// creates neither a canvas nor a WebGL context. Only bind streams cross back.
import * as courtKit from "./vendor/three.module.min.js";
export {courtKit};
const courtGeometry=new WeakMap(),courtJobs=new WeakMap();
const taskName="court-sculpt";
export function releasePaul(T){
  courtJobs.get(T)?.cancel();
  courtGeometry.delete(T);
}
function sendPortrait(T,paged){
  const figure=paulFigure(T,0,()=>0,true,true,paged);
  const g=figure.g.getObjectByName("骨架角色").geometry;
  const transfer=[];
  const emit=a=>{transfer.push(a.array.buffer);return [a.array,a.itemSize,a.normalized];};
  const pages=g.userData.posePages;
  if(pages)transfer.push(pages.pixels.buffer,pages.spans.buffer);
  const data={
    pages,
    streams:Object.entries(g.attributes).map(([key,a])=>[key,emit(a)]),
    relative:g.morphTargetsRelative,
    expressions:g.morphAttributes.position?.map(emit),index:emit(g.index),
    sphere:[...g.boundingSphere.center.toArray(),g.boundingSphere.radius],
    paint:g.userData.paintCount,rays:g.userData.shadowCount
  };
  self.postMessage(data,transfer);
}
if(typeof document==="undefined"&&typeof self!=="undefined"&&
   typeof self.postMessage==="function"&&(!self.name||self.name===taskName)){
  // Some mobile webviews omit DedicatedWorkerGlobalScope.name. Dispatch
  // only the dedicated modelling message and leave unrelated handlers alone.
  self.addEventListener("message",ev=>{
    if(ev.data===taskName||ev.data===taskName+"-pages")sendPortrait(courtKit,ev.data!==taskName);
  });
}
function receivePortrait(T,data){
  const g=new T.BufferGeometry();
  const attrib=stream=>new T.BufferAttribute(...stream);
  for(const [key,values] of data.streams)g.setAttribute(key,attrib(values));
  g.setIndex(attrib(data.index));
  g.morphTargetsRelative=data.relative;
  if(data.pages)g.userData.posePages=data.pages;
  else g.morphAttributes.position=data.expressions.map(attrib);
  g.boundingSphere=new T.Sphere(new T.Vector3().fromArray(data.sphere),data.sphere[3]);
  g.userData.paintCount=data.paint;
  g.userData.shadowCount=data.rays;
  if(!data.paint||!data.rays||!Number.isFinite(g.boundingSphere.radius)||
     !g.boundingSphere.center.toArray().every(Number.isFinite)||g.boundingSphere.radius<=0||
     !g.morphTargetsRelative||!(g.index.array instanceof Uint32Array)||g.index.count%3||
     !["position","normal","uv","skinIndex","skinWeight","color","figureFinish","fieldGloss"].every(k=>g.attributes[k])||
     !g.attributes.smileNormal?.normalized||(data.pages?!validPages(data.pages,g.attributes.position.count):g.morphAttributes.position.length!==3)||
     Object.values(g.attributes).concat(g.morphAttributes.position||[]).some(a=>a.count!==g.attributes.position.count))
    throw new Error("选人网格不完整");
  return g;
}
export function primePaul(T,paged=false){
  if(courtGeometry.has(T)||typeof Worker!=="function")return;
  if(courtJobs.has(T))return courtJobs.get(T).ready;
  let worker;
  try{worker=new Worker(import.meta.url,{type:"module",name:taskName});}
  catch{return;} // Direct file preview or a browser without module workers.
  let settle,guard;
  const ready=new Promise(resolve=>{settle=resolve;});
  const finish=()=>{
    if(!settle)return;
    clearTimeout(guard);
    courtJobs.delete(T);worker.terminate();
    settle();settle=null;
  };
  courtJobs.set(T,{ready,cancel:finish});
  worker.onmessage=event=>{
    if(!settle)return;
    try{courtGeometry.set(T,receivePortrait(T,event.data));}
    catch{/* A malformed transfer is rebuilt by the synchronous authoring path. */}
    finish();
  };
  worker.onerror=event=>{event.preventDefault();finish();};
  worker.onmessageerror=finish;
  // Only a watchdog. Success, cancellation and error always settle immediately.
  guard=setTimeout(finish,25000);
  try{worker.postMessage(paged?taskName+'-pages':taskName);}catch{finish();}
  return ready;
}

const pi=Math.PI,tau=2*pi,sin=Math.sin,cos=Math.cos;
const clamp=t=>Math.max(0,Math.min(1,t));
const fade=t=>(t=clamp(t),t*t*(3-2*t));
const ease=(x,a,b)=>fade((x-a)/(b-a));
const bump=(x,r)=>Math.exp(-x*x/(r*r));
const mix=(a,b,t)=>a+(b-a)*t;
function section(rows,y){
  let i=0;while(i<rows.length-2&&rows[i+1][0]<y)i++;
  const a=rows[Math.max(i-1,0)],b=rows[i],c=rows[i+1],d=rows[Math.min(rows.length-1,i+2)];
  const t=clamp((y-b[0])/(c[0]-b[0]));
  return b.map((v,k)=>v+.5*t*((c[k]-a[k])+t*(2*a[k]-5*v+4*c[k]-d[k]+t*(3*(v-c[k])+d[k]-a[k]))));
}
export function paulFigure(T,team,ground,show=false,paint=true,paged=false){
  const V=(...p)=>new T.Vector3(...p),node=(parent,x=0,y=0,z=0)=>{
    const a=new T.Group();a.position.set(x,y,z);parent?.add(a);return a;};
  // Model the court portrait at five heads tall. In lane the head is a
  // little larger to keep the haircut and smile readable in the overhead view.
  const legGain=show?.264:.115,armGain=show?.117:.064;
  const root=node(),body=node(root),hip=node(body,0,.80+legGain),head=node(hip,0,.844,.035);
  head.scale.setScalar(show?0.8161:.931);
  body.scale.setScalar(show?.887:.909);
  const arms=[],legs=[],mats=new Map(),color=new T.Color();
  const skin=0xe3976a,cream=0xfff4df,red=0xe71e3a,gold=0xffbc52,dark=0x151d2c,edge=0x293142;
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
  function grid(parent,n,m,draw,ink=0xffffff,kind=1,gloss=.16,reverse=false,wrap=false,withUV=kind>=8){
    const cols=n+Number(!wrap),count=cols*(m+1),geo=new T.BufferGeometry();
    const attr=(name,size)=>{
      const data=new T.BufferAttribute(new Float32Array(size*count),size);
      geo.setAttribute(name,data);
      return data;
    };
    const p=attr("position",3),c=attr("color",3),uv=withUV?attr("uv",2):null;
    const ix=count>=65536?new Uint32Array(n*m*6):new Uint16Array(n*m*6);
    let at=0;
    for(let j=0;j<=m;j++)for(let i=0;i<cols;i++){
      const sample=draw(i/n,j/m),k=j*cols+i,l=k*3;
      if(uv){uv.array[k*2]=sample[6]??i/n;uv.array[k*2+1]=sample[7]??j/m;}
      p.array[l]=sample[0];p.array[l+1]=sample[1];p.array[l+2]=sample[2];
      c.array[l]=sample[3]??1;c.array[l+1]=sample[4]??1;c.array[l+2]=sample[5]??1;
      if(j&&(wrap||i<n)){
        const q=j*cols+(i+1)%cols;
        ix[at++]=k-cols;ix[at++]=q-cols;ix[at++]=k;
        ix[at++]=k;ix[at++]=q-cols;ix[at++]=q;
      }
    }
    geo.setIndex(new T.BufferAttribute(reverse?ix.reverse():ix,1));
    patchNormals(T,geo);return part(parent,geo,ink,kind,gloss);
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

  const reusableSkin=show&&paint&&courtGeometry.get(T);
  function limbPair(s){
    const arm=node(hip,s*.226,.594),leg=node(hip,s*.112,.004);
    arms.push(arm);legs.push(leg);
    return {arm,leg};
  }
  if(reusableSkin){limbPair(-1);limbPair(1);}
  else {
    dressPlayer();
    // Add the extra length in the long bones only. The rolled hems, shoe
    // uppers, watch, fingers, grip and shoulder sockets keep their dimensions.
    for(const group of [...arms,...legs]){
      const lower=legs.includes(group),gain=lower?legGain:armGain;
      const from=lower?.083:.178,to=lower?.591:.478;
      for(const piece of group.children){
        if(!piece.isMesh)continue;
        const geo=piece.geometry,y=piece.position.y,k=piece.scale.y;
        const attr=geo.attributes.position;let reshaped=false;
        for(let j=0;j<attr.count;j++){
          const py=attr.getY(j);
          const along=clamp((-py*k-y-from)/(to-from));
          if(along){
            attr.setY(j,py-gain*along/k);
            if(along<1)reshaped=true;
          }
        }
        if(reshaped)geo.computeVertexNormals();
      }
    }
  }
  // Two halves share a waist covering the hip articulation. Each half
  // blossoms into an independent closed leg below the saddle. The hems and
  // braid sample the same section and the same hip weights as the cloth.
  function courtKit(leg,side){
    const power=(x,p)=>Math.sign(x)*Math.abs(x)**p;
    function ring(fn,r,ink,gloss=.168,n=32){
      return pipe(leg,Array.from({length:n},(_,j)=>fn(tau*j/n)),r,ink,1,gloss,true);
    }
    const neutral=0x222c40,velvet=0x181e30,pearl=0xf3f4f2;
    // Close the gap between the two thigh joints, but leave room for the
    // split step. The player's outside seam drifts over the leading knee.
    const toHip=mesh=>{
      const g=mesh.geometry,p=g.attributes.position;
      const w=new T.BufferAttribute(new Uint8Array(p.count),1,true);
      for(let j=0;j<p.count;j++){
        const x=Math.abs(p.getX(j)+leg.position.x),y=p.getY(j);
        w.setX(j,Math.max(ease(y,-.151,.001),ease(y,-.152,-.095)*ease(x,.089,.023)));
      }
      g.setAttribute('hipBlend',w);
    };
    const hem=-.269,rise=-.089,top=.036;
    const drape=[
      [hem,.112,.124,.006,.114],[-.253,.116,.126,.006,.115],[-.207,.115,.127,.006,.115],
      [-.16,.111,.131,.002,.113],[-.125,.111,.134,-.001,.112],[rise,.112,.134,-.004,.112]
    ];
    const short=(a,y,d=0)=>{
      const l=sin(a),out=-cos(a),[_,w,rz,z,c]=section(drape,y),k=ease(y,rise,top);
      const join=ease(y,rise-.034,rise);
      const saddle=clamp((y-rise)/(top-rise));
      const t=saddle*.67+k*.33,f=Math.pow(t,.68),outer=sin(a*.5);
      const pull=.145*sin(8*a+41*y)+.41*cos(5*a-22*y)+.33*sin(15*a+49*y)+.112*cos(24*a-17*y);
      const wave=bump(y+.178+.059*out+.017*l,.056)*sin(49*y-7*out+1.8*l+side*.52);
      const fold=(.0053*pull+.0047*wave+.0028*bump(y+.257,.022)*sin(23*a+29*y))*(1-.86*k);
      const wide=out*(w+fold*(1-join)+d);
      const off=mix(c+wide,outer*(.224-.019*t+.007*sin(pi*t)+d),t)+outer*fold*join*.66;
      const sheet=mix((rz+fold*(1-join)+d)*l,cos(.5*a)*(.134+.011*k+d),f);
      const zed=z+sheet+l*join*fold*outer;
      const curve=.0074*out*ease(y,-.158,hem)+.0042*l;
      const tone=.906+.087*pull+.068*wave-.24*ease(off,.061,0)-.28*k-.21*bump(y+.263,.0038);
      return [side*(off-.112),y+curve,zed,tone,tone,tone];
    };
    const dye=0x191f30;
    toHip(grid(leg,60,36,(u,v)=>short(u*tau,mix(hem,rise,v)),dye,1,.123,side<0,true));
    toHip(grid(leg,60,19,(u,v)=>short(u*tau,mix(rise,top,v)),dye,1,.123,side<0));
    toHip(grid(leg,60,5,(u,t)=>{
      const [x,y,z]=short(tau*u,hem);
      return [x*(1-.38*t),y-.0027*sin(t*pi)+.006*t*t,z*(1-.38*t)];
    },velvet,1,.13,side>0,true));
    ring(a=>short(a,hem+.002,0).slice(0,3),.00215,0x343b50);
    grid(leg,60,4,(u,t)=>short(u*tau,hem+.009+t*.0086,.0023).slice(0,3),pearl,1,.15,side<0,true);
    ring(a=>short(a,hem+.019,.0014).slice(0,3),.00077,0x99adc1);
    const outside=(y)=>pi-.148-.102*ease(y,-.247,-.055);
    const braid=(u,t,o=0)=>{
      const y=mix(hem+.014,top,t);
      return short(outside(y)+.109*(u-.5)+o,y,.0019).slice(0,3);
    };
    toHip(grid(leg,5,48,(u,t)=>braid(u,t),pearl,1,.144,side<0));
    toHip(grid(leg,2,42,(u,t)=>braid(u*.18,t,-.044),0x647997,1,.134,side<0));
    for(let j=0;j<3;j++){
      toHip(grid(leg,8,2,(u,v)=>short(2.17+.51*u,-.213+.066*u+.0047*v+.011*j,.0023).slice(0,3),
        j===2?0xeda846:0xaf2031,1,.213,side<0));
    }
    // A knitted compression layer follows the calf bellies and the flat
    // tibial plane. Extra fabric bunches only on the inside of a flexed knee.
    const fit=[
      [-.619,.052,.056,-.003],[-.543,.055,.059,-.004],[-.51,.061,.066,-.006],
      [-.463,.071,.076,-.014],[-.435,.073,.078,-.012],[-.408,.069,.073,-.006],
      [-.386,.068,.069,.000],[-.365,.071,.070,.007],[-.344,.073,.073,.008],
      [-.314,.078,.08,.005],[-.262,.087,.092,.002],[-.215,.091,.097,.0]
    ];
    const calf=(a,y,d=0)=>{
      const [,r,depth,z]=section(fit,y),x=sin(a),f=cos(a);
      const tendon=.0038*bump(y+.442-.018*x,.035)*sin(3*a-2.7);
      const back=Math.max(0,-f);
      const fold=bump(y+.381,.022)*(.00169+.0031*back)*sin(248*y+4.3*x+.9*f)+
         .00195*bump(y+.517,.018)*sin(218*y+1.71*x+3*f);
      const flex=.0069*bump(y+.361,.021)*bump(x,.59)*Math.max(0,f);
      const joint=fold+tendon+d,foldLight=.973+.041*sin(6*a)+fold*45-.45*ease(y,-.311,-.263);
      return [side*(x*(r+joint)+.0055*bump(y+.43,.068)),y,z+(depth+joint)*f+flex,
        foldLight,foldLight,foldLight];
    };
    grid(leg,36,56,(u,v)=>calf(tau*u,mix(-.604,-.209,v)),neutral,1,.117,side<0,true);
    for(const s of [-1,1]){
      grid(leg,4,43,(u,t)=>calf(s*(1.937-.066*sin(9*t))+.051*u,mix(-.568,-.255,t),.0008),0x343d51,1,.146,side<0);
    }
    const sock=(a,y,d=0)=>{
      const f=cos(a),x=sin(a),k=clamp((y+.691)/.158),rib=.00074*cos(32*a);
      const tuck=.00297*bump(y+.62,.019)*sin(182*y+1.511*x-.53*f);
      const r=.057+.0041*k+.0024*bump(y+.546,.012)+tuck+rib+d,s=.91+rib*66+.032*tuck/.00297;
      return [side*x*r,y+(k>.6?.0013*cos(2*a):0),f*(r+.004)+.001,s,s,s];
    };
    grid(leg,96,23,(u,t)=>sock(tau*u,-.685+.15*t),pearl,1,.12,side<0,true);
    for(const [y,r,c] of [[-.535,.0023,cream],[-.542,.00222,edge],[-.549,.00141,edge],[-.554,.00108,0xb7bfd2]]){
      ring(a=>sock(a,y,.0016).slice(0,3),r,c,.139,52);
    }

    // Low indoor court shoe. The rubber rises at the toe and instep, with a
    // wider lateral stabiliser. The ripstop quarters, the tongue and every
    // eyelet are evaluated on the last, then skinned with the foot.
    const gum=0x925338,linen=0xf3f5f2,piping=0xa8b7c8;
    function last(a,y,w=1){
      const x=sin(a),f=cos(a),z=.161*power(f,.884)+.067,inside=(1-x)*.5;
      const arch=inside*bump(z-.017,.058),front=bump(z-.149,.071);
      const half=.064+.0134*front-.014*arch+.00462*f+.00421*bump(z+.070,.049);
      const toe=.0103*ease(f,.43,.952),heel=.0042*ease(-f,.74,.995);
      return [side*w*(power(x,.79)*half-.0068*f+.00476*arch),y+.011*arch+toe+heel,w*z];
    }
    grid(leg,64,6,(u,v)=>last(tau*u,-.784+.0105*v,.97+.036*sin(2.37*v)),gum,1,.164,side<0,true);
    grid(leg,64,6,(u,v)=>last(tau*u,-.784-.00154*v,.97*(1-.99999*v)),0x6a4138,1,.14,side>0,true);
    grid(leg,64,16,(u,t)=>{
      const a=tau*u,p=last(a,-.774+.0333*t+.0085*t*bump(cos(a)+.7,.41),.996+.029*sin(3.81*t));
      const sole=.925+.075*sin(pi*t)-.105*bump(t-.238,.041)-.09*bump(t-.83,.043);
      return [...p,sole,sole,sole];
    },0xf5f3eb,1,.18,side<0,true);
    grid(leg,64,6,(u,t)=>last(tau*u,-.7402+.0085*bump(cos(tau*u)+.7,.41),.982*(1-.9999*t)),linen,1,.171,side<0,true);
    ring(a=>last(a,-.775,1.007),.00171,0xce8b51,.18,52);
    for(let j=0;j<38;j++){
      const a=tau*j/38;
      pipe(leg,[last(a,-.7823,.994),last(a+.012,-.7786,1.013),last(a+.019,-.7754,1)],.00113,0x603a30);
    }
    const shape=[
      [-.751,.0651,.216,-.088],[-.738,.0669,.217,-.090],[-.724,.067,.216,-.09],[-.708,.0651,.207,-.089],
      [-.697,.064,.189,-.089],[-.686,.064,.163,-.088],[-.671,.063,.134,-.086],
      [-.654,.064,.112,-.084],[-.639,.065,.093,-.081],[-.626,.064,.077,-.077],[-.621,.061,.072,-.074]
    ];
    const upper=(a,y,d=0)=>{
      const [,w,front,back]=section(shape,y),x=sin(a),f=cos(a),k=ease(y,-.668,-.74);
      const z=.5*(front+back)+(.5*(front-back)+d)*power(f,1-.121*k);
      const arch=(.5-x*.5)*bump(z-.026,.048)*k;
      const r=w+.0092*bump(z-.144,.058)-.0097*arch+d;
      const notch=.013*ease(y,-.664,-.621)*bump(f+.061,.601);
      return [side*(r*power(x,.957-.172*k)+.0047*arch-.0072*k*f),y-notch,z];
    };
    grid(leg,72,37,(u,v)=>{
      const mesh=.843+.093*sin(52*tau*u+.83)*cos(v*36*pi)-.093*ease(v,.86,1);
      return [...upper(u*tau,mix(-.749,-.621,v)),mesh,mesh,mesh];
    },0xe6edf3,1,.174,side<0,true);
    grid(leg,58,7,(u,v)=>upper(tau*u,-.621-.011*ease(v,.15,1)+.004*sin(v*pi),-.016*v),0xd5dce8,1,.167,side<0,true);
    ring(a=>upper(a,-.622,.0019),.0032,0xfffdf9,.15,48);
    const topEdge=(a)=>-.699-.0026*cos(3*a)+.026*ease(Math.abs(a),.54,1.753);
    grid(leg,34,12,(u,v)=>{
      const a=(u-.5)*3.53;
      return upper(a,mix(-.745,topEdge(a),v),.0022);
    },linen,1,.249,side<0);
    const trace=(fn,r,c,n=18)=>pipe(leg,Array.from({length:n+1},(_,i)=>fn(i/n)),r,c);
    trace(t=>{const a=(t-.5)*3.53;return upper(a,topEdge(a)-.0021,.0028);},.00112,piping,28);
    grid(leg,23,18,(u,v)=>{
      const a=pi+2.5*(u-.5),top=-.664+.021*sin(u*pi);
      return upper(a,mix(-.742,top,v),.00248);
    },0xc3cfdd,1,.251,side<0);
    trace(t=>upper(pi+.23*(t-.5),-.675+.043*t,.0039),.0051,red,9);
    for(const h of [-1,1]){
      const flap=(u,t,off)=>upper(h*(.46+.295*t+u*.347),-.705+.063*t+.0065*u,.0033+off);
      grid(leg,6,22,(u,t)=>flap(u,t,0),linen,1,.21,(h<0)!==(side<0));
      trace(t=>flap(.91,t,.00088),.00104,piping);
      // Court-red reinforcement and two narrow gold wing marks follow
      // the seam, without touching the mesh of the instep.
      const wing=(u,v,r=0)=>upper(h*(1.09+1.71*u),-.726+.064*u*u+.009*sin(u*pi)+v*(.004+.011*sin(u*pi)),.0042+r);
      grid(leg,24,4,(u,v)=>wing(u,v),0xc82e3d,1,.26,(h<0)!==(side<0));
      for(let k=0;k<2;k++)grid(leg,12,3,(u,v)=>wing(.129+u*.375+.097*k,1.29+.42*v+.629*u,.0003),k?0xffba46:0xa66b38,1,.27,(h<0)!==(side<0));
      trace(u=>wing(u,0,.00091),.00084,0x8e2835);
    }
    const tongue=(x,t,p=0)=>upper(x*.521,-.703+.082*t,p+.0052+.003*sin(t*pi));
    grid(leg,16,32,(u,t)=>tongue(u*2-1,t),0xd5dfeb,1,.137,side<0);
    grid(leg,12,4,(u,t)=>tongue(u-.5,.875+t*.076,.00188),red,1,.237,side<0);
    for(let j=0;j<6;j++){
      const t=.02+j*.143;
      for(const h of [-1,1]){
        const hole=(height)=>upper(h*(.518+.327*height),-.702+.067*height,.0055);
        const eye=hole(t);
        oval(leg,eye,[.0038,.0036,.0035],piping,1,.315);
        if(j===5)continue;
        const opposite=upper(-h*(.518+.327*(t+.143)),-.702+.067*(t+.143),.0055);
        const list=Array.from({length:10},(_,i)=>{
          const u=i/9,a=h*(.518*(1-2*u)+.327*(t*(1-2*u)-.143*u));
          return upper(a,-.702+.067*(t+.143*u),.0055+.0089*Math.sin(u*pi)+(h<0?.0032:0)*Math.sin(u*pi));
        });
        list[0]=eye;list[list.length-1]=opposite;
        pipe(leg,list,.00236,0xfffaf1);
      }
    }
  }

  function dressPlayer(){
    sculptPaul({T,head,show,grid,oval,pipe,skin,lit});
    // The collar and the shirt run through the same neckline equation.
    // Its front is scooped down and forward; the sides follow the trapezius.
    function neckPin(a){
      const c=cos(a),front=Math.max(0,c);
      return [.094*sin(a),.726-.061*front*front-.007*c,.008+c*(.091+.013*front)];
    }
    grid(hip,show?76:25,show?18:6,(u,v)=>{
      const a=tau*u,c=cos(a),s=sin(a),[x,y,z]=neckPin(a);
      const w=v*v*(3-2*v),height=mix(y-.028,.884,v);
      const occlusion=ease(height,.654+.022*s,.771+.012*s)*(.519+.093*c);
      const muscle=bump(Math.abs(s)-.517-.31*v,.12)*bump(height-.7,.14);
      const tone=(.921+.097*muscle+.062*sin(v*pi)-.079*v*v)*(1-occlusion);
      const fold=ease(v,.202,.695);
      const back=ease(-c,.13,.936);
      const chin=ease(c,.28,.927);
      const taper=(show?1.:.73)*(0.764)*fold;
      if(show){
        const bound=1.022-.223*v;
        const dye=.412-.15*v;
        return [x*bound,y-.020*v+.0006,z*bound,dye,dye*.82,dye*.68];
      }
      return [mix(x*.989,(show?.069:.076)*s,w)-.008*s*sin(pi*v)+.013*s*taper,height,
        mix(z,.023+(show?.079:.081)*c,w)-.019*Math.max(0,c)*sin(pi*v)+taper*(.02491*chin-.0126*(1.0)*back),
        tone*1.04,tone*(.842-.146*occlusion),tone*(.633-.114*occlusion)];
    },skin,2,.12,false,true);
    const shirt=[[-.023,.238,.158,0],[-.005,.249,.165,0],[.052,.242,.164,0],[.132,.218,.146,.002],[.245,.202,.139,.005],[.405,.215,.151,.006],[.515,.236,.155,.01],[.611,.251,.142,0],[.667,.254,.127,-.006],[.702,.199,.114,-.011],[.736,.086,.089,0]];
    // Both meshes meet on the same raglan curve. The two halves of each
    // sleeve ring map exactly to the 24 rows of the front and back panels.
    const underarm=.4324,seamRows=show?24:8;
    const seam=(cut,front)=>{
      const a=sin(pi*cut),weight=ease(cut,0,1);
      return [.206-.112*(.48*cut+.52*weight),mix(underarm,.726,cut),
        mix(.006,.008,weight)+(front?.122:-.127)*Math.max(0,a)**.785];
    };
    function shirtPoint(a,t,front=cos(a)>=0){
      const c=cos(a),s=sin(a),y=mix(-.023,.736,t),[,rx,rz,d]=section(shirt,y);
      const side=Math.abs(s),facing=Math.max(0,c);
      const seamU=clamp((t-.6)/.4),blend=ease(t,.5,.6),edge=neckPin(a);
      const pocket=bump(y-.19,.211);
      const flutter=sin(18*a+36*y+.43*sin(41*y))*bump(side-.83,.311)*pocket;
      const shoulder=sin(27*a-19*y)*bump(y-.571,.088)*bump(side-.68,.213);
      const compression=bump(y-.049-.044*s,.052)*sin(60*y+s*3+1.13*sin(a*7));
      const grain=.42*sin(13*a+40*y)*bump(y-.619,.075)+.58*flutter+.69*shoulder+.89*compression;
      const pleat=.0049*sin(32*y+sin(7*a))*pocket+.0049*grain;
      const light=.859+.029*sin(y*42+s*4)+.123*grain-.128*(1-ease(y,0,.144));
      const shade=.264*bump(y-.637,.058)*bump(s,.47)*facing+.282*bump(y-underarm,.082)*bump(side-1,.182);
      const [xR,yR,zR]=seam(seamU,front);
      const width=mix(rx*(1-.056*ease(y,.16,.55)),xR,blend);
      const shoulderWidth=mix(s,Math.asin(s)/(pi*.5),.406*sin(pi*seamU));
      const relax=ease(t,.762,1),band=1-blend*side**5;
      const zCore=mix(d+(front?1:-1)*rz,.008+(front?.104:-.091),relax);
      const z=mix(d+c*rz,mix(zR,zCore,Math.abs(c)**(1+.614*sin(pi*seamU))),blend);
      const height=t<.60?y:yR+(.726-edge[1])*(-relax);
      const ink=side>.932-.052*sin(y*8)&&t<.61?0x991f33:0xf22139;
      return [shoulderWidth*width+s*pleat*band,height,z+c*pleat*band*(1-relax),
        ...lit(ink,light-shade),s,y];
    }
    // Front and back share each point below the arm, but have different z
    // at the two open armholes. A wrapped ring would sew those gaps shut.
    for(const half of [0,1])grid(hip,show?56:16,5*seamRows/2,(u,v)=>
      shirtPoint(pi*(u+half-.5),v,!half),0xffffff,10,.16);
    // Topstitching follows the true armhole, front and back. These raised
    // welds fold into the underarm and disappear under the ribbed collar.
    if(show)for(const sign of [-1,1])for(const back of [false,true]){
      const face=back?-1:1;
      grid(hip,6,96,(u,v)=>{
        const t=.061+.896*v,angle=sign*(pi/2-face*(.002+.137*u));
        const [x,y,z]=shirtPoint(angle,.6+.4*t,!back);
        const edge=sin(pi*u),fade=ease(t,.061,.31)*ease(t,.958,.833);
        const braid=.61+.16*edge+.21*edge*sin(v*42*pi+.56*u);
        return [x-sign*.00035,y,z+face*(.001+.00162*edge)*fade,
          ...lit(0xf34139,braid*fade+.382*(1-fade))];
      },0xffffff,1,.15,sign===1);
    }
    const cloth=(x,y,extra=.004)=>{
      const t=(y+.023)/.759,[,rx]=section(shirt,y);
      const w=mix(rx*(1-.056*ease(y,.16,.55)),seam(clamp((t-.6)/.4),true)[0],ease(t,.5,.6));
      const a=Math.asin(Math.max(-.993,Math.min(.993,x/w)));
      const p=shirtPoint(a,t);
      return [p[0]+.31*extra*sin(a),p[1],p[2]+extra*(.41+.59*cos(a))];
    };

    const neckEdge=(a,t)=>{
      const [x,y,z]=neckPin(a),s=sin(a),c=cos(a);
      const rise=.005+.0054*sin(pi*t)+.0059*t;
      return [x+s*rise,y+.002-.032*t,z+c*rise];
    };
    grid(hip,show?104:28,10,(u,v)=>{
      const t=1-v,a=tau*u;
      const wool=.84+.088*cos(a*36)+.077*sin(pi*t);
      return [...neckEdge(a,t),...lit(t<.21?0xffda8e:0xb51c30,wool)];
    },0xffffff,1,.18,false,true);
    const ringline=Array.from({length:show?48:24},(_,i)=>neckEdge(tau*i/(show?48:24),.04));
    pipe(hip,ringline,.0043,0xffda96,1,.18,true);
    for(const side of [-1,1]){
      pipe(hip,Array.from({length:show?23:9},(_,i)=>{
        const t=i/(show?22:8),y=.006+.436*t;
        const a=side*(1.112-.079*sin(y*8));
        const p=shirtPoint(a,(y+.023)/.759);
        return [p[0]+.0027*sin(a),p[1],p[2]+.0027*cos(a)];
      }),.0028,0xff6546);
    }
    for(const height of (show?[-.013,.002]:[0])){
      const n=show?112:32;
      pipe(hip,Array.from({length:n},(_,i)=>{
        const a=tau*i/n,p=shirtPoint(a,(height+.023)/.759);
        return [p[0]+.0015*sin(a),p[1],p[2]+.0015*cos(a)];
      }),height<0?.0029:.0017,height<0?0x9f182c:0xea2938,1,.145,true);
    }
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
      grid(hip,12,4,(u,v)=>cloth(-.105+.097*u+.024*k,.473+.064*u+.014*v-.021*k,.0035),k===2?gold:cream);
    }
    oval(hip,cloth(-.102,.463,.0025),[.018,.018,.006],cream);
    // Jersey 6&7. Cut varsity digits into horizontal runs, bend each one onto
    // the actual cloth and use the same bone weights as the underlying jersey.
    // Right is negative x when viewing the back of the player.
    function shirtBack(x,y,lift){
      const t=(y+.023)/.759;
      const [,rx]=section(shirt,y);
      const w=mix(rx*(1-.056*ease(y,.16,.55)),seam(clamp((t-.6)/.4),false)[0],ease(t,.5,.6));
      // Follow the shaped surface while keeping the lettering on its own
      // grid. Invert the back panel in x so numbers stay square near the seam.
      let s=x/w,p;
      for(let j=0;j<3;j++){
        p=shirtPoint(pi+Math.asin(Math.max(-.995,Math.min(.995,s))),t,false);
        s+=(p[0]+x)/w;
      }
      return [-x,p[1],p[2]-lift];
    }
    function varsity(rows,left,level){
      const depth=level===0?.0027:level===1?.00405:.0052;
      const paint=level===0?0x921b2c:level===1?0xffad45:cream;
      const r=level===0?3.6:level===1?2.15:0;
      for(let j=1;j<rows.length;j++){
        const [y0,a0,b0]=rows[j-1],[y1,a1,b1]=rows[j];
        const n=show?Math.max(2,Math.ceil((y1-y0)/6)):2;
        grid(hip,show?8:4,n,(u,v)=>{
          const t=mix(y0-(j===1?r:0),y1+(j===rows.length-1?r:0),1-v);
          const x=mix(mix(a0,a1,1-v)-r,mix(b0,b1,1-v)+r,u);
          const light=.91+.09*v;
          return [...shirtBack(.00116*(left+x+.047*(66-t)),.516-.00136*t,depth),light,light,light];
        },paint);
      }
    }
    // The ampersand is a ribbon through five smoothly joined cubic
    // curves. Its two counters stay open even when the back bends.
    function ampersand(level){
      const path=[
        [30,105, 14,88, -6,66, -15,52],
        [-15,52, -28,32, -9,19, 6,28],
        [6,28, 21,37, 15,52, -4,62],
        [-4,62, -21,71, -28,76, -28,87],
        [-28,87, -28,116, 18,112, 26,65]
      ];
      const half=[10.8,9.4,7][level],depth=[.0027,.00405,.0052][level];
      grid(hip,show?3:1,show?95:30,(u,v)=>{
        const f=(1-v)*5,j=Math.min(4,f|0),t=f-j,s=1-t;
        const [x0,y0,x1,y1,x2,y2,x3,y3]=path[j];
        const dx=s*s*(x1-x0)+2*s*t*(x2-x1)+t*t*(x3-x2);
        const dy=s*s*(y1-y0)+2*s*t*(y2-y1)+t*t*(y3-y2);
        const w=(2*u-1)*half/Math.hypot(dx,dy);
        const px=s*s*s*x0+3*s*s*t*x1+3*s*t*t*x2+t*t*t*x3+w*dy;
        const py=s*s*s*y0+3*s*s*t*y1+3*s*t*t*y2+t*t*t*y3-w*dx;
        return shirtBack(.00116*(px+.047*(66-py)),.516-.00136*py,depth+.0002*v);
      },[0x921b2c,0xffad45,cream][level]);
    }
    for(let i=show?0:2;i<=2;i++){
      ampersand(i);
      varsity([[0,14,64],[14,0,78],[22,0,78]],-126,i);
      varsity([[22,0,23],[51,0,23]],-126,i);
      varsity([[22,55,78],[32,55,78]],-126,i);
      varsity([[51,0,64],[65,0,78],[73,0,78]],-126,i);
      varsity([[73,0,23],[110,0,23]],-126,i);
      varsity([[73,55,78],[110,55,78]],-126,i);
      varsity([[110,0,78],[118,0,78],[132,14,64]],-126,i);
      varsity([[0,0,76],[22,0,76]],49,i);
      varsity([[22,51,76],[92,16,42],[132,16,42]],49,i);
      varsity([[22,0,20],[34,0,20]],49,i);
    }
    if(show){
      // Three tapered feathers on the yoke above the number.
      for(let j=-1;j<=1;j++)grid(hip,5,5,(u,v)=>{
        const x=j*(.010+.025*v)+(.012-.006*v)*(u-.5);
        return shirtBack(x,.565+v*(.039-.012*Math.abs(j))+.008*(.5-Math.abs(u-.5)),.0033);
      },j?gold:cream);
    }
    if(!show)loft(hip,[[-.123,.121,.113,0],[-.079,.203,.142,-.006],[.039,.21,.141,0],[.077,.19,.135,0]],dark);
    for(const s of [-1,1]){
      const {arm,leg}=limbPair(s);
      if(show){
        // One tapered radius/ulna volume. Bring the tendons together at
        // the watch and model the flatter outer plane below the elbow.
        const form=[[-.598,.028,.035,.024],[-.571,.037,.037,.022],[-.538,.0408,.0419,.018],
          [-.497,.0463,.0479,.014],[-.446,.0551,.0547,.007],[-.417,.0587,.0564,.003],
          [-.381,.0605,.0593,.0003],[-.349,.0578,.0571,0],[-.332,.0562,.0559,-.0006],
          [-.311,.0563,.0568,0],[-.267,.0619,.0624,.001],[-.228,.068,.069,.003],
          [-.186,.0706,.0738,.001],[-.132,.073,.0775,0],[-.08,.0708,.075,0]];
        const armSkin=grid(arm,44,73,(u,v)=>{
          const a=tau*u,c=cos(a),x=sin(a),y=mix(s>0?-.516:-.598,-.08,v);
          const [,w,d,z]=section(form,y),bend=bump(y+.332,.044);
          const ridge=.00231*bump(y+.404,.064)*bump(x+.53*s,.36)*Math.max(0,c);
          const tendon=.00126*bump(y+.513,.043)*cos(4*a+.93)*Math.max(0,-c);
          const wrist=1-.31*bump(y+.522,.028)-.37*ease(y,-.227,-.166);
          const tone=wrist*(.942+.042*sin(a*2+.58)-.083*bend);
          return [x*(w+tendon),y,z+d*c+ridge-.00161*bend, tone*(1+.087*bend),tone,tone*(1-.027*bend),a,s*(2+y+.33)];
        },skin,2,.127,false,true,true);
        armSkin.geometry.userData.courtArm=true;
      }else loft(arm,[[-.596,.028,.032,.024],[-.567,.037,.037,.022],[-.54,.041,.043,.018],[-.505,.046,.049,.015],[-.435,.056,.057,.009],[-.368,.061,.062,0],
        [-.33,.055,.057,0],[-.305,.056,.056,0],[-.229,.068,.069,0],[-.14,.073,.078,0],[-.08,.071,.075,0]],skin,2);
      // The jersey is cut from the cuff towards a tilted armhole. Interpolate
      // the ring's centre and both axes together; the seam travels with the
      // chest rather than breaking into two floating strands when the arm lifts.
      const cap=[
        [0,.000,-.196,.084,0,.091,0,0],
        [.055,.000,-.183,.090,.000,.099,-.001,0],
        [.10,.000,-.172,.090,.000,.098,-.001,0],
        [.20,-.001,-.149,.089,.002,.099,-.001,.018],
        [.31,-.002,-.114,.093,.014,.105,0,.058],
        [.43,-.004,-.079,.096,.034,.112,0,.22],
        [.55,-.011,-.053,.087,.067,.119,.002,.41],
        [.69,-.033,-.031,.067,.098,.123,.003,.65],
        [.80,-.064,-.027,.044,.113,.126,.001,.866],
        [.905,-.091,-.021,.016,.126,.121,.000,.978],
        [1,-.147,-.014,.007,.134,.104,.001,1]
      ];
      function panel(a,t,raise=0){
        const [,ox,oy,rx,ry,rz,oz,w]=section(cap,t);
        const b=sin(a),c=cos(a),f=s*b;
        const fold=bump(t-.49,.25)*(.00325*cos(a*8+5*t)+.0017*sin(a*13-16*t))*(1-.75*Math.max(0,f));
        const p=raise+fold;
        const k=.5+Math.asin(Math.max(-1,Math.min(1,f)))/pi;
        const [edgeX,edgeY,edgeZ]=seam(k,c>=0);
        const meet=ease(t,.48,1);
        const x=mix(.948*(s*ox+b*(rx+p*(1-w))),s*(edgeX-.226),meet);
        const y=mix(oy+f*(ry+p*w),edgeY-.594+raise*Math.max(f,0),meet);
        const z=mix(oz+c*(rz+p),edgeZ+c*raise,meet);
        return [x,y,z,clamp(w),fold,f];
      }
      function clothPatch(n,m,sample,ink,wrap=false){
        const chest=[];
        const piece=grid(arm,n,m,(u,v)=>{
          const [x,y,z,w,k=1]=sample(u,v);chest.push(w);
          // Project both halves to the same underarm/shoulder coordinate. A
          // discontinuous u would leave a streak on the front of each sleeve.
          return [x,y,z,k,k,k,s*(2.5+.5*sin(tau*u)),v];
        },ink,10,.13,false,wrap);
        piece.geometry.setAttribute('chestWeight',new T.Float32BufferAttribute(chest,1));
      }
      clothPatch(2*seamRows,show?36:14,(u,t)=>{
        const [x,y,z,w,fold,f]=panel(u*tau,t);
        const value=.894-.077*bump(t-.131,.054)-.414*bump(t-.5,.32)*bump(f+1,.685)+.046*cos(t*18+f*4)+fold*15-.23*ease(t,.89,.995);
        return [x,y,z,w,value];
      },0xf42239,true);
      for(const [edge,thick,ink] of [[.034,.040,0xa61b30],[.108,.026,cream]]){
        clothPatch(2*seamRows,3,(u,v)=>panel(u*tau,edge+thick*v,.0018+.0007*sin(v*pi)).slice(0,4),ink,true);
      }
      clothPatch(show?4:2,show?40:14,(u,v)=>{
        const a=s*(1.22+.14*v)+(u-.5)*.088;
        return panel(a,mix(.134,.987,v),.0021+.00068*sin(u*pi)).slice(0,4);
      },0xffcf71);
      if(show){
        // Return the rolled cuff under itself and continue to the
        // underarm. Looking up a lifted sleeve never reveals the sky.
        grid(arm,2*seamRows,8,(u,t)=>{
          const a=tau*u;
          const [x,y,z]=panel(a,0);
          const r=1-.24*ease(t,0,1);
          const falloff=.636-.49*t+.098*sin(2*pi*t);
          return [x*r,y-.0037*sin(t*pi)+.016*t*t,z*r,falloff,falloff,falloff];
        },0xb61b33,1,.11,false,true);
      }
      if(s===-1){
        loft(arm,[[-.544,.039,.043,.018],[-.541,.045,.047,.016],[-.488,.051,.052,.014],[-.484,.046,.049,.013]],cream);
        band(arm,-.505,.05,.053,.015,.005,red);
      }
      const hand=(...args)=>{const m=oval(arm,...args);m.geometry.userData.handJoint=true;};
      if(s===1){
        loft(arm,[[-.538,.038,.039,.018],[-.534,.045,.049,.015],[-.481,.05,.054,.012],[-.479,.046,.046,.012]],0xb61f38);
        band(arm,-.515,.047,.051,.014,.0027,gold);
        const bezel=oval(arm,[.041,-.504,.034],[.010,.031,.029],gold,4,.5);
        bezel.rotation.y=-.36;
        const dial=oval(arm,[.045,-.504,.035],[.009,.029,.027],dark,4,.27);
        dial.rotation.y=-.36;
        if(show){
          const rim=[.054,-.504,.038];
          for(let k=0;k<12;k++){
            const a=k*tau/12,dy=.023*cos(a),dz=.021*sin(a);
            oval(arm,[rim[0]-.353*dz-.003,rim[1]+dy,rim[2]+dz],[.00136,.0016,.0016],k%3?0xd2d7de:gold,4,.33);
          }
          pipe(arm,[[.049,-.493,.048],rim,[.059,-.488,.025]],.00142,cream,1);
          oval(arm,rim,[.002,.002,.002],red,1);
        }
      }
      // The heel of the palm belongs to the wrist. The four right fingers
      // close on the actual grip, even when the string bed turns face up.
      if(!show)hand([0,-.59,.036],[.048,.063,.048],skin,2);
      if(s>0&&!show){
        for(let j=0;j<4;j++){
          const z=.014+.023*j,y=-.642+.009*Math.abs(j-1.6);
          hand([-.007,y,z],[.024,.044,.015],skin,2);
          hand([-.036,y-.019,z+.004],[.021,.023,.014],skin,2);
        }
        hand([-.036,-.604,.075],[.029,.044,.023],skin,2);
      }
      if(show){courtKit(leg,s);continue;}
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
      pipe(leg,[[s*.068,-.700,-.049],[s*.085,-.73,.058],[s*.072,-.719,.152]],.008,red);

    }
  }

  // The racket is a rigid bone in the same draw as the player. All shots
  // originate at the sweet spot instead of the torso or a screen-space offset.
  const racket=node(arms[0],0,-.609-armGain,.044);racket.name="保罗 · 球拍";
  const handle=(r,h,y,ink,gloss=.43)=>{const m=part(racket,new T.CylinderGeometry(r,r,h,show?16:9),ink,4,gloss);m.position.y=y;};
  if(show){
    // A continuous spiral of overlapping grip tape. Phase follows the
    // circumference, so the join has no stacked rings or floating bands.
    grid(racket,28,202,(u,v)=>{
      const a=u*tau,turn=v*10.47-u,t=turn-Math.floor(turn);
      const lip=bump(t-.154,.155),notch=bump(t-.819,.162);
      const r=.02161+.00068*lip-.00051*notch+.0024*(1-ease(v,.022,.096));
      const tint=.873+.074*lip-.367*notch+.019*sin(37*a+v*771);
      return [sin(a)*r,mix(-.1,.123,v),cos(a)*r,tint,tint*.897,tint*.838];
    },0xf7434f,1,.11,false,true);
    handle(.025,.004,-.094,red,.32);
    handle(.0192,.006,-.106,gold,.34);
    handle(.0153,.006,-.107,edge,.37);
    handle(.0081,.007,-.107,cream,.29);
    handle(.02288,.004,.105,cream,.28);
    handle(.02277,.003,.113,gold,.36);
  }else handle(.021,.225,.012,0xed4751,.14);
  handle(.024,.014,-.099,dark);
  handle(.019,.031,.119,dark);handle(.0105,.321,.287,edge);handle(.012,.126,.233,red);
  handle(.013,.016,.175,cream);handle(.0165,.027,.444,gold);
  if(show){
    for(const y of [.195,.203,.211,.338,.396,.413])handle(.01257,.0024,y,y<.25?gold:cream,.33);
    grid(racket,10,18,(u,v)=>{
      const a=2.31*v+u*.88+.49;
      return [sin(a)*.0123,.27+.108*v,cos(a)*.0123];
    },gold,4,.44);
  }
  const grip=node(racket);grip.name="保罗 · 握拍";
  if(!reusableSkin){
    if(show)part(grip,gripSurface(T),skin,2,.13);
    else makeGrip({T,grip,skin,grid,oval});
  }
  const rim=.651,rx=.136,ry=.186;
  // One continuous graphite hoop. Adjacent paint runs share section
  // coordinates; no coincident coloured tubes to flicker while it turns.
  const stops=[0,.093,1.184,1.264,1.392,2.152,2.406,3.015,pi];
  const inks=[dark,red,cream,red,edge,gold,edge,dark];
  for(let k=0;k<inks.length;k++)for(const side of [-1,1]){
    const a0=side<0?-stops[k+1]:stops[k],a1=side<0?-stops[k]:stops[k+1];
    const rows=Math.max(2,Math.ceil((a1-a0)*(show?23:8)));
    grid(racket,show?10:6,rows,(u,v)=>{
      const a=mix(a0,a1,v),s=sin(a),c=cos(a),w=cos(tau*u);
      const tx=rx*(c+.095*(c*c-s*s)),ty=-ry*s;
      const radius=show?.012:.016,k=w*radius/Math.hypot(tx,ty);
      const highlight=.82+.12*w+.137*sin(tau*u);
      return [rx*s*(1+.095*c)-ty*k,rim+ry*c+tx*k,.887*radius*sin(tau*u),highlight,highlight,highlight];
    },inks[k],4,.47,false,true);
  }
  if(show){
    for(let j=0;j<60;j++){
      const a=(j+.5)*tau/60,c=cos(a),s=sin(a);
      const eyelet=part(racket,new T.SphereGeometry(1,8,5),0x1a2130,4,.22);
      eyelet.position.set(rx*s*(1+.095*c)+.0115*s,rim+ry*c+.0115*c,0);
      eyelet.scale.set(.0021,.0033,.0048);
      eyelet.rotation.z=-a;
    }
    oval(racket,[0,rim-ry,.000],[.025,.019,.014],dark,4,.42);
    for(const s of [-1,1])oval(racket,[0,rim-ry,s*.013],[.013,.008,.0022],gold,4,.34);
  }
  const n=show?10:5,stringRadius=show?.00123:.0024;
  for(let j=-n;j<=n;j++){
    const t=j/(n+1),w=Math.sqrt(1-t*t),h=ry*w;
    const line=(x1,y1,x2,y2,z=0)=>pipe(racket,[[x1,rim+y1,z],[x2,rim+y2,z]],stringRadius,0xd3e0dc,1,.04);
    line(-rx*w*(1+.095*t),t*ry,rx*w*(1+.095*t),t*ry);
    line(rx*t*(1-.095*w),-h,rx*t*(1+.095*w),h,.0005);
  }
  const sweet=node(racket,0,rim,0);
  const smileLevel={value:.67};
  const expression={smile:0,portrait:show,pages:show&&paged?makePosePages:null,lid:{value:1}},gaze=new T.Vector2();
  const freeHand=show?shuttleHand({T,skin,part,reusableSkin}):null;
  const flex=show?courtElbows(T):null;
  const rig=articulate(T,{root,body,hip,head,arms,legs,freeHand,flex,blinks:true,expression,detailUV:true,reusableSkin,armGain,legGain},2,new Set(),[racket,grip],null);
  if(show&&paint&&!reusableSkin&&finishPaul(rig.skin.geometry))courtGeometry.set(T,rig.skin.geometry);
  if(show)rig.skin.material.side=T.DoubleSide;
  rig.skin.material.defines={...rig.skin.material.defines,COURT_JUNIOR:1};
  rig.skin.material.userData.courtGaze={value:gaze};
  if(flex){
    // Three's automatic morph flag belongs to the vertex stage. Both
    // stages need the crease mask on this specific articulated mesh.
    rig.skin.material.defines.COURT_FLEX=1;
    rig.skin.material.userData.courtPlanes={value:flex.planes};
  }
  rig.skin.material.userData.courtLid=expression.lid;
  rig.skin.material.userData.courtSmile=smileLevel;
  rig.skin.material.userData.courtProfile={value:new T.Vector2(
    1/(head.scale.y*body.scale.y*faceUnit),(.80+legGain+.844+.143*head.scale.y)*body.scale.y)};
  rig.skin.material.userData.courtIrisScale=1/(head.scale.y*body.scale.y*faceUnit*irisRadius);
  const disposePages=rig.skin.geometry.userData.posePages?bindPosePages(T,rig.skin):null;
  rig.wrists[0].attach(racket);
  for(const mat of mats.values())mat.dispose();
  const ring=new T.Mesh(new T.RingGeometry(.53,.58,48),new T.MeshBasicMaterial({color:0xffd790,transparent:true,opacity:.58,depthWrite:false}));
  ring.rotation.x=-pi/2;ring.position.y=.026;root.add(ring);
  const birdSize=.285,contactDepth=.089*birdSize+stringRadius;
  const cork=show?new T.Mesh(shuttleGeometry(T,birdSize),new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.62})):null;
  if(cork){hip.add(cork);cork.name="发球练习";cork.rotation.x=pi/2;}
  const fingertip=V(-.041,-.097,.060);
  const down=V(0,-1,0),courtAxis=V(0,0,1),forward=V(),pole=V(),local=V(),joint=V(),q=new T.Quaternion(),inv=new T.Quaternion(),rot=new T.Euler();
  const anchors=arms.map(a=>a.position.clone()),hips=legs.map(l=>l.position.clone());
  function reach(j,x,y,z,ex,ey,ez){
    const arm=arms[j],elbow=rig.joints[j],a=-elbow.position.y,b=.60+armGain-a;
    local.set(x,y,z).sub(arm.position);
    // Ease the final centimetres of extension. A hard reach limit makes the
    // elbow flick on the way into a flat drive, even at a fixed frame rate.
    const d0=a+b-.078,d1=.076;
    let requested=Math.max(.066,local.length());
    if(flex){
      // At the other end of the reach keep the crook open, including
      // previews scrubbed between two strokes (124.5 degree flexion).
      const near=Math.sqrt(a*a+b*b+2*a*b*Math.cos(2.173))+.012;
      if(requested<near)requested=near+.012*Math.tanh((requested-near)/.012);
    }
    const length=requested<=d0?requested:d0+d1*Math.tanh((requested-d0)/d1);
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
    local.copy(racket.position).applyQuaternion(q.copy(racket.quaternion).invert());
    grip.rotation.y=Math.atan2(local.x,local.z);
  }
  // Contact sockets at release, two clean taps and catch. Solve in body
  // space so rotating the preview cannot steer an airborne shuttle. Sampling
  // once per cycle keeps the toss invariant to refresh rate and time scrubs.
  const toss=[.905,1.416,2.04,2.643],period=6.2;
  const volley=toss.map(()=>V()),courtMotion={focus:0,beat:0,blink:0,lift:0,taps:0};
  // Integral of a smoothstep velocity envelope. Both acceleration and
  // speed vanish at either end and speed stays below one shape per second.
  const lipRamp=(time,from,to,ramp)=>{
    const span=to-from,x=Math.max(0,Math.min(time-from,span));
    const y=Math.min(x,span-x),u=y/ramp;
    const half=(u<1?ramp*u*u*u*(1-.5*u):y-.5*ramp)/(span-ramp);
    return x<span*.5?half:1-half;
  };
  // The eyes lead the chin, then the chest follows. Keep this pose when cutting to a cast.
  const faceKey=()=>({smile:0,gaze:new T.Vector2(),focus:0,lid:0});
  const savedFaces={from:faceKey(),rest:faceKey()};
  function storeExpression(key){
    const st=savedFaces[key];
    st.gaze.copy(gaze);st.smile=expression.smile;
    st.focus=courtMotion.focus;st.lid=courtMotion.blink;
  }
  function blendExpression(key,weight){
    const st=savedFaces[key];
    gaze.lerp(st.gaze,weight);
    expression.smile=smileLevel.value=mix(expression.smile,st.smile,weight);
    courtMotion.focus=mix(courtMotion.focus,st.focus,weight);
    courtMotion.blink=mix(courtMotion.blink,st.lid,weight);
  }
  let sampled=-1,drillOrigin=0;
  // Restart a one-shot exhibition without resetting the breathing or the shift of weight.
  function cueRally(t){drillOrigin=t;sampled=-1;}
  function sampleContacts(cycle){
    sampled=cycle;
    for(let i=0;i<toss.length;i++){
      const t=drillOrigin+period*cycle+toss[i]-.05;
      animate(t,false,0,0,null,0,0,{},t,true,true);
      const p=volley[i];
      if(i===0||i===3)rig.wrists[1].localToWorld(p.copy(fingertip));
      else sweet.localToWorld(p.set(0,0,contactDepth));
      body.worldToLocal(p);
    }
  }
  function animate(time,moving,attack,face,action,phase=0,w=0,actor={},clock=time,exhibit=false,sampling=false,portrait=false,concentration=0){
    // The field passes a Q aim vector in argument ten. Only the studio
    // passes the boolean true, never let aim coordinates drive pose weights.
    exhibit=show&&exhibit===true;
    const exhibitionTime=(time-drillOrigin+.05)%period,cycleId=Math.floor((time-drillOrigin+.05)/period);
    const drill=exhibit&&!portrait?exhibitionTime:0;
    if(cork&&!sampling&&drill>=toss[0]&&drill<=toss[3]&&cycleId!==sampled)sampleContacts(cycleId);
    body.rotation.y=face||0;body.position.y=0;
    const slot=action?.kind==="skill"?action.skillIndex:-1,smash=slot===2,lunge=slot===1;
    const wind=action?.windup||1,rec=action?.recover||1,t=action?.elapsed||0,p=t/wind;
    const recover=1-ease(t,wind+.07*rec,wind+rec);
    const backswing=ease(p,0,.748)*recover,swing=ease(p,.396,1.032)*recover,follow=ease(t,wind-.061*rec,wind+(smash?.534:.464)*rec)*recover;
    const load=ease(p,0,.37)*(1-ease(p,.37,.78)),jump=smash?ease(p,.36,.99)*(1-ease(t,wind,wind+.78*rec)):0;
    // Anticipate the high return with both eyes. The non-playing hand
    // locates it first, then draws into the ribs while the elbow leads.
    const strength=smash?(action.stroke===2?.78:action.stroke===3?1.11:1):0;
    const high=smash?ease(p,0,.52)*(1-ease(t,.77*wind,wind+.39*rec)):0;
    const guide=smash?ease(p,.023,.548)*(1-ease(p,.548,1.063)):0;
    const cock=smash?strength*ease(p,.113,.51)*(1-ease(p,.51,1.038)):0;
    const sink=smash?strength*ease(t,wind+.42*rec,wind+.72*rec)*(1-ease(t,wind+.74*rec,wind+rec)):0;
    const step=lunge?ease(p,0,1)*recover:0;
    const footwork=show?actor?.courtStep:null;
    const forehand=slot===0&&action.stroke>1;
    const run=clamp(w)*(1-backswing),cycle=cos(phase+.15),breath=sin(time*2.12),shift=sin(time*1.17);
    const showTap=ease(drill,.396,toss[1])*(1-ease(drill,toss[2],3.335));
    const watching=ease(drill,.759,1.367)*(1-ease(drill,2.042,2.688));
    const followEye=ease(drill,.736,1.196)*(1-ease(drill,2.022,2.561));
    const collecting=ease(drill,.502,.828)*(1-ease(drill,.828,1.17))
      +ease(drill,2.282,2.611)*(1-ease(drill,2.611,3.085));
    const delight=ease(drill,2.634,3.361)*(1-ease(drill,3.807,4.68));
    const nod=ease(drill,2.762,3.022)*(1-ease(drill,3.022,3.43));
    const pause=cycleId%2?3.531:4.877;
    const blink=(portrait?exhibitionTime:drill)-pause;
    courtMotion.blink=ease(blink,0,.079)*(1-ease(blink,.096,.221));
    const beat=clamp((drill-toss[1])/(toss[2]-toss[1]));
    courtMotion.focus=ease(drill,.425,1.315)*(1-ease(drill,2.23,3.327));
    courtMotion.beat=beat;
    // A monotone count, tied to the actual string-bed contacts, lets a
    // frame at any refresh rate fire each sound once. Posing or sampling
    // a different time to plan a flight must not play an anticipatory tap.
    if(exhibit&&!sampling) courtMotion.taps=2*cycleId+Number(drill>=toss[1])+Number(drill>=toss[2]);
    const arc=sin(pi*beat)**2,tap=showTap*(.12-.177*arc);
    hip.position.set(-.029*sin(phase)*run+(.021*shift-.024*(1-showTap))*Number(exhibit)*(1-run)-.07*step,.774+legGain+.005*breath-.039*run-.019*run*cos(phase*2-1.57)-.115*load*(smash?1:.26)-.073*sink-(.128+.124*step)*step,0);
    hip.rotation.set(.071+.15*run-.21*jump+.22*step+.09*swing+.139*jump*follow-.083*cock+.107*strength*follow+.053*sink,-.12-.105*cycle*run-(smash?.489:.39)*backswing+(smash?.814:.71)*swing+.14*follow+.078*shift,-.026*shift-.067*backswing+.11*swing-.09*step+.063*high-.106*strength*follow);
    if(footwork){
      hip.position.y+=footwork.flex;
      hip.rotation.x+=footwork.pitch;
      hip.rotation.y+=footwork.turn;
    }
    head.rotation.set(
      -hip.rotation.x*.79-.161*jump-.375*high+.203*jump*follow-.259*arc+.106*showTap-.021*watching+.064*collecting+.046*nod-.055*delight,
      .038*sin(time*.88)-hip.rotation.y*.87+(exhibit?.17:.042)-.137*high-.815*watching+.043*(showTap-watching)-.125*delight,
      -.008*breath+(0.149*showTap-0.152+.037*shift)*Number(exhibit)+.10*delight);
    for(let j=0;j<2;j++){arms[j].position.copy(anchors[j]);arms[j].rotation.set(-.31,0,j?.20:-.23);legs[j].position.copy(hips[j]);legs[j].rotation.set(0,0,0);}
    // Relax before the first tap and keep the lips together through the
    // high point. At the catch, the smile follows the eyes and the wrist.
    const intent=lipRamp(drill,.137,1.487,.262)*(1-lipRamp(drill,2.079,3.576,.283));
    // The first smile returns as the cork falls. Let the second, wider
    // smile build across the catch without doubling the speed at the nod.
    const caught=lipRamp(drill,2.24,3.79,.245)*(1-lipRamp(drill,3.91,4.97,.222));
    const grin=(0.752+.019*breath-.021*nod)*(1-intent)+.194*caught;
    expression.smile=clamp((exhibit?grin:.441+.041*breath)-.341*backswing+.238*follow);
    if(portrait&&concentration>0){
      // This is the closed phase of the same smile. Preserve the gaze
      // and camera so a profile can be compared at the same head angle.
      expression.smile*=1-clamp(concentration);
    }
    smileLevel.value=show?expression.smile:.67;
    const glance=exhibit?ease(drill,3.51,3.68)*(1-ease(drill,4.08,4.29)):0;
    gaze.set((exhibit?-.010:.007)+.023*shift-.215*followEye+.101*(showTap-followEye)+.09*glance+.10*swing,
      .002-.196*showTap+.126*followEye+.269*arc+.105*jump+.215*high-.029*glance);
    rig.pose(phase,run,null,time);
    // Right handed, with an open elbow and the free arm counterbalancing the shoulder.
    let x=-.379-.026*shift-.06*run,y=.33+.024*breath+.058*cycle*run,z=.315+.16*cycle*run;
    let roll=.272+.046*shift+.48*run,pitch=.27+.29*run,twist=-.13+.18*breath;
    if(footwork){
      // Hold the racket out in front between exchanges. A vertical hoop
      // would mask the eyes completely in the default three-quarter view.
      const guard=1-ease(p,0,.59)*recover;
      pitch+=.667*guard;roll-=.25*guard;
      y-=.065*guard;z+=.084*guard;
    }
    if(exhibit){
      const ready=1-showTap;
      x+=.181*showTap+.063*ready;y+=.125*showTap+tap-.134*ready;z+=.102*showTap+.135*ready;
      pitch+=.485*ready;twist-=.094*ready;
      roll=mix(roll-.264*ready,1.48+.15*arc,showTap);pitch=mix(pitch,.68,showTap);twist=mix(twist,1.479,showTap);
    }
    if(smash){
      // A shorter cross-court return leaves time to get behind the third.
      // Load the racket behind the shoulder and let the hand pass it at
      // contact. Carry the striking hand down across the far pocket.
      x+=-.304*backswing+.348*swing+(.444+.135*strength)*follow-.185*sin(pi*backswing)*(1-swing)-.046*cock;
      y+=.658*backswing+.244*swing-(.726+.13*strength)*follow+.076*cock;
      z+=-.334*backswing+.386*swing+.223*follow+.084*cock;
      roll+=.802*backswing-.638*swing-1.524*follow-.257*cock+.26*(1-strength)*swing+.074*high;
      pitch+=-.546*backswing+.874*swing+1.198*follow-.896*cock;
      twist+=.76*backswing-.77*swing+.391*cock+.442*follow;
    }else if(lunge){
      x-=.066*step;y+=.102*step;z+=.249*step;roll+=1.28*step;pitch+=1.32*step;twist+=1.29*step;
    }else if(slot===0&&!forehand){
      // Underhand lift: the open string bed sweeps up from below the hip.
      x-=.114*backswing-.13*swing-.18*follow;
      y+=-.223*backswing+.373*swing+.055*follow;z+=-.098*backswing+.423*swing-.186*follow;
      roll+=.43*backswing+.54*swing-1.14*follow;
      pitch+=.75*backswing-.359*swing-.31*follow;
      twist+=1.18*backswing+.60*swing+.36*follow;
    }else{
      const amp=forehand?.96:.86;
      // Start the hand outward, then carry it forward before crossing. The
      // hand must not cut back through the shoulder on the fastest return.
      const carry=ease(p,.32,1.)*recover;
      x+=(-.239*backswing+.399*swing+.277*follow)*amp;
      y+=.084*backswing+.073*swing-.087*follow;
      z+=(-.125*backswing+.371*carry+.074*swing-.167*follow)*amp;
      // Present the strings to the incoming shuttle. The wrist pronates only
      // after contact, then the racket crosses the body on the follow-through.
      roll+=.54*backswing+.34*swing-1.47*follow;
      pitch+=-.19*backswing+.57*swing+.83*follow;
      twist+=1.04*backswing-1.13*swing+.88*follow;
    }
    // Start folding the elbow behind the hand before bringing the arm up.
    // The IK pole then stays away from the shoulder-to-wrist ray, including
    // when the follow-up smash starts at the back of the running stride.
    const drawElbow=smash?.175*backswing+.624*sin(pi*backswing):.52*backswing;
    reach(0,x,y,z,exhibit?-.67:-1,-.82,exhibit?-.228:-.07-drawElbow+.28*swing);
    // The balancing hand reaches ahead before a smash and folds into
    // the ribs on landing. Keep it in front of its elbow during the change
    // of direction. A dive has a single opposing reach, not two added ones.
    const counter=ease(p,.13,.957)*recover;
    const sweep=smash?.32*backswing-.501*swing:lunge?-.811*step:-.285*counter;
    reach(1,.234+.049*shift+.14*backswing-.185*showTap-.186*collecting+.206*step+.134*jump-.098*guide,
      .223+.038*breath+.304*showTap-.041*collecting+.39*jump-.155*swing*jump+.477*guide-.031*step,
      .368+.116*showTap-.188*run*cycle+sweep+.056*guide,1,-.89+.817*step,-.23-.45*counter-.24*step);
    for(let j=0;j<2;j++){
      rig.shoulders[j].position.lerpVectors(anchors[j],arms[j].position,.5);
      rig.shoulders[j].quaternion.identity().slerp(arms[j].quaternion,.48);
    }
    flex?.pose();
    if(freeHand){
      const give=ease(drill,.854,1.055)*(1-ease(drill,2.482,2.696));
      freeHand.pose(exhibit?give:clamp(.41+.32*backswing+.24*jump+.085*cycle*run),Number(exhibit));
    }
    alignRacket(roll,pitch,twist);
    rig.plant(phase,run,action,ground,exhibit,footwork);
    if(smash||lunge){
      const lift=smash?jump:step;
      body.position.y=.30*jump+.133*step;
      for(let j=0;j<2;j++){
        const side=j?1:-1,leg=legs[j],knee=rig.joints[j+2];
        leg.quaternion.slerp(q.setFromEuler(rot.set(lunge?(j?.692:-1.364):(j?.456:-.838),0,side*.14,"XYZ")),lift);
        knee.rotation.x=mix(knee.rotation.x,lunge?(j?.182:.126):(j?1.22:.903),lift);
        rig.feet[j].ankle.rotation.x=mix(rig.feet[j].ankle.rotation.x,lunge?(j?.16:.532):(j?.45:.003),lift);
      }
      // The dive replaces the planted rotations. In particular a returning
      // back foot can otherwise cut into the floor when the player is still
      // moving. Keep the authored stride and lift the root only as needed.
      if(lift>0){
        const matrix=root.matrixWorld.elements;
        let raise=0;
        for(const foot of rig.feet){
          foot.ankle.updateWorldMatrix(true,false);
          for(const sample of foot.contacts){
            local.copy(sample).applyMatrix4(foot.ankle.matrixWorld);
            const floor=ground?ground(local.x,local.z):matrix[13];
            raise=Math.max(raise,floor+.009-local.y);
          }
        }
        body.position.y+=raise/Math.max(.001,matrix[5]);
      }
    }
    courtMotion.lift=body.position.y;
    if(cork&&!sampling){
      cork.visible=exhibit;cork.scale.setScalar(1);
      if(exhibit){
        let bank=0,spin=0;
        if(drill<toss[0]||drill>toss[3]){
          rig.wrists[1].localToWorld(local.copy(fingertip));
        }else{
          const j=drill<toss[1]?0:drill<toss[2]?1:2;
          const elapsed=drill-toss[j],duration=toss[j+1]-toss[j],u=elapsed/duration;
          local.lerpVectors(volley[j],volley[j+1],u);
          local.y+=.5*(9.81/body.scale.y)*elapsed*(duration-elapsed);
          bank=sin(pi*u)*(j===1?.101:j===0?-.36:.34);
          // Integrate a complete turn from release to catch. This keeps
          // both position and rotation continuous at the fingertips.
          spin=tau*ease(drill,toss[0],toss[3]);
          body.localToWorld(local);
        }
        // Both pupils share the direction from the midpoint of the eyes.
        // Limit the angular range for a very close shuttle. Independent rays
        // would make the pupils converge at release and on the catch.
        const tracking=ease(drill,.47,.833)*(1-ease(drill,2.617,3.04));
        if(tracking>0){
          head.worldToLocal(pole.copy(local));
          pole.y-=.143;pole.z-=.169;
          pole.normalize();
          gaze.x=mix(gaze.x,.357*Math.tanh(3.56*pole.x),tracking);
          gaze.y=mix(gaze.y,(.322+.066*pole.y)*Math.tanh(3.01*pole.y),tracking);
          // The upper lid naturally follows a downward look. Keep a little
          // light above the iris while the free hand collects the shuttle.
          const shade=tracking*.309*ease(-pole.y,.05,.784);
          courtMotion.blink+=shade*(1-courtMotion.blink);
        }
        hip.worldToLocal(cork.position.copy(local));
        cork.rotation.set(pi/2,0,spin,"YXZ");
        // Ease into the actual racket normal at each impact. The cork
        // sits on the strings even when the wrist pronates or the hips turn.
        const align=ease(drill,toss[1]-.214,toss[1])*(1-ease(drill,toss[2],toss[2]+.219));
        if(align>0){
          sweet.getWorldQuaternion(q);hip.getWorldQuaternion(inv).invert();
          pole.set(0,0,-1).applyQuaternion(q).applyQuaternion(inv);
          forward.lerpVectors(down,pole,align).normalize();
          cork.quaternion.premultiply(q.setFromUnitVectors(down,forward));
        }
        cork.rotateOnWorldAxis(courtAxis,bank);
      }
    }
  }
  function pocketShuttle(weight){
    if(!cork)return;
    cork.visible=weight>0;
    if(!cork.visible)return;
    rig.wrists[1].localToWorld(local.copy(fingertip));
    hip.worldToLocal(cork.position.copy(local));
    cork.rotation.set(pi/2,0,0,"YXZ");
    cork.scale.setScalar(ease(weight,0,1));
  }
  const rallyIdle=(t,_amp,portrait=false,focus=0)=>animate(t,false,0,0,null,0,0,{},t,true,false,portrait,focus);
  return {g:root,body,hip,head,arms,legs,soles:rig.feet.map(f=>f.ankle),plantsFeet:true,teamRing:ring,
    courtMotion,cueRally,pocketShuttle,practiceShuttle:cork,storeExpression,blendExpression,solveBends:flex?.pose,castPalm:sweet,effectPalm:sweet,spellMount:sweet,animate,rallyIdle,exhibit:rallyIdle,setBlink:rig.setBlink,disposeSkin(){disposePages?.();rig.dispose();}};
}
