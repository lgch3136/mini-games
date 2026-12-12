// The free hand holds the cork with thumb and forefinger. Model the palm
// in wrist space, so pronation, a bent elbow and finger flexion compose.
import {catchingPalm,fingerRows} from "./court-grip.mjs?v=courtface1";
const {sin,cos,PI,abs,sqrt}=Math;
const ease=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);};
const mix=(a,b,t)=>a+(b-a)*t;
export function shuttleHand({T,skin,part,reusableSkin}){
  const fingers=[],rest=[.285,.477,.632,.75],tips=[.749,.942,.988,1.07];
  let thumb;
  function bind(wrists,bones,anchor){
    const parent=wrists[1];
    const make=(parent,label,x,y,z)=>{
      const b=new T.Bone();
      b.name=label;b.position.set(x,y,z);parent.add(b);
      anchor.set(b,bones.length);bones.push(b);return b;
    };
    const palm=make(parent,"托球 · 手掌",0,0,0);
    if(!reusableSkin)part(palm,catchingPalm(T),skin,2,.134);
    // Reproduce the same spread pose and its inverses on a cache hit.
    for(const [i,row] of fingerRows.entries()){
      const [x,y,z,length,,ax,ay,az]=row;
      const title="托球 · "+["食指","中指","无名指","小指","拇指"][i];
      const base=make(palm,title+".基节",x*.001,y*.001,z*.001);
      base.rotation.set(ax,ay,az,"ZXY");
      const mid=make(base,title+".中节",0,-.000428*length,0);
      const end=make(mid,title+".末节",0,-.00029*length,0);
      if(i===4)thumb={base,mid,end};
      else fingers.push({base,mid,end});
    }
  }
  function pose(open,carry=1){
    for(let i=0;i<4;i++){
      const {base,mid,end}=fingers[i];
      // A soft spread on release. The little finger and ring finger unroll
      // last, then flex ahead of the returning cork.
      const free=ease(i===0&&carry?.134:.054*i,1,open),curl=carry*(1-free);
      base.rotation.set((i-1.4)*(.014+.109*free)-(i===0?.0266*curl:0),-.038-.093*free,-mix(.244+.051*i,rest[i],carry)+(.176+.050*i)*free,"ZXY");
      mid.rotation.z=-mix(.438+.035*i,tips[i],curl)+.198*free;
      end.rotation.z=-mix(.233,.818-.037*i,curl)+.136*free;
    }
    // Keep the thumb pad against the cork until release. The other
    // fingers begin to spread a little sooner, and settle a little later.
    const release=carry?ease(.143,1,open):open;
    thumb.base.rotation.set(-.803-.389*release,-.665,-.438-.306*release,"ZXY");
    thumb.mid.rotation.set(.147,-.139,-.277+.204*release);
    thumb.end.rotation.z=-.213+.133*release;
  }
  return {bind,pose};
}


// A closed grip sits on the handle. The hand can pronate around the shaft
// independently of the string bed while the thumb stays opposed to the fingers.
// Light in-match hand. The near-view grip is a unified sculpt in court-grip.
export function makeGrip({T,grip,skin,grid,oval}){
  const segments=12,around=7;
  const V=(a,b,c)=>new T.Vector3(a,b,c);
  oval(grip,[-.004,-.002,-.034],[.047,.057,.024],skin,2);
  oval(grip,[.022,.006,-.028],[.028,.044,.024],skin,2);
  const side=V(),axis=V(),up=V(),pt=V();
  const draw=(points,r)=>{
    const curve=new T.CatmullRomCurve3(points.map(p=>V(...p)));
    let row=-1;
    const frame=t=>{
      curve.getPointAt(t,pt);curve.getTangentAt(t,axis);
      up.set(0,1,0);
      side.crossVectors(up,axis).normalize();up.crossVectors(axis,side).normalize();
    };
    grid(grip,around,segments,(u,v)=>{
      if(row!==v){row=v;frame(v);}
      const cap=sqrt(Math.max(.0001,1-Math.max(0,1-v/.091,(v-.906)/.094)**2));
      const knuckle=Math.exp(-(((v-.235)/.087)**2))+.64*Math.exp(-(((v-.58)/.081)**2));
      const radius=r*cap*(1.017-.107*v+.068*knuckle);
      const a=2*PI*u,x=cos(a)*radius,y=sin(a)*radius;
      const tone=.809+.172*abs(cos(a))+.097*knuckle+.037*sin(2*PI*v);
      return [pt.x+x*side.x+y*up.x,pt.y+x*side.y+y*up.y,pt.z+x*side.z+y*up.z,tone,tone*.943,tone*.91];
    },skin,2,.137,false,true);
  };
  for(let j=0;j<4;j++){
    const y=.042-j*.0267,w=.035-.0013*j;
    draw([[-.018,y-.009,-.044],[-w-.003,y-.003,-.027],[-w-.003,y,.008],[-.016,y,.034],[.013,y-.004,.031],[.026,y-.009,.017],[.031,y-.009,-.001]],.0146-.00051*j);
  }
  draw([[.006,-.013,-.042],[.026,-.012,-.031],[.042,.008,-.006],[.044,.021,.027],[.027,.025,.042],[.007,.016,.047]],.0178);
}


// The upper and lower arm meet on a short circular arc. A two-bone
// linear blend collapses to cos(angle/2) at its centre (less than half
// thickness on a deep reach). Interpolate between neighbouring stations
// instead. The centre of the curve stays tangent to both straight parts.
// These are skin controls only. Hand IK and all contact joints stay put.
export function courtElbows(T){
  const count=10,span=.138;
  const rows=[],planes=[new T.Vector3(),new T.Vector3()];
  function bind(arms,joints,bones){
    for(let j=0;j<2;j++){
      const nodes=[],indices=[3+j],pivot=joints[j].position.y;
      for(let k=1;k<count;k++){
        const t=k/count,mount=new T.Group(),bone=new T.Bone();
        mount.position.y=pivot+span*(1-2*t);
        bone.name=(j?"辅臂肘":"挥拍肘")+"."+k;
        arms[j].add(mount);mount.add(bone);
        nodes.push({t,mount,bone,belly:sin(PI*t)**3.8});
        indices.push(bones.length);bones.push(bone);
      }
      indices.push(7+j);
      rows.push({indices,pivot,nodes,joint:joints[j],plane:planes[j]});
    }
  }
  function weight(out,i,j,y){
    const row=rows[j],x=(row.pivot+span-y)*(.5*count/span);
    if(x<=0||x>=count)return false;
    const k=Math.floor(x),w=Math.round((x-k)*65535),q=i*4;
    out.bone.array[q]=row.indices[k];out.bone.array[q+1]=row.indices[k+1];
    out.weight.array[q]=65535-w;out.weight.array[q+1]=w;
    return true;
  }
  const axis=new T.Vector3(),toward=new T.Vector3(),vertical=new T.Vector3(0,1,0);
  const space=new T.Quaternion();
  function pose(){
    for(const row of rows){
      const rot=row.joint.quaternion,sine=sqrt(rot.x*rot.x+rot.z*rot.z);
      const nx=sine>1e-6?rot.z/sine:0,nz=sine>1e-6?-rot.x/sine:1;
      axis.set(-nz,0,nx);
      const angle=2*Math.atan2(sine,rot.w);
      const radius=span/Math.tan(Math.max(1e-7,angle*.5));
      const bulge=.248*span*Math.tan(angle*.25);
      row.plane.set(nx,nz,ease(.24,2.1,angle));
      space.setFromAxisAngle(vertical,Math.atan2(-nz,nx));
      for(const {t,mount,bone,belly} of row.nodes){
        const a=t*angle,reach=angle>1e-6?radius*sin(a):2*t*span;
        const u=radius*(1-cos(a)),b=bulge*belly;
        // Shape only the outside of the bend. Align the scale axis to
        // the plane of flexion, leaving the inside fold at its real radius.
        mount.quaternion.setFromAxisAngle(axis,a);
        toward.set(nx,0,nz).applyQuaternion(mount.quaternion);
        mount.position.set(nx*u,row.pivot+span-reach,nz*u).addScaledVector(toward,-b);
        mount.quaternion.multiply(space);
        mount.scale.x=1+b/.060;
        bone.quaternion.copy(space).invert();
      }
    }
  }
  return {bind,weight,pose,planes};
}
