// Millimetres in the racket frame, with the shaft along +Y. Construct the
// player’s gripping hand once, in the portrait worker. Its surface is a
// single shell with the handle carved out. It uses the grip bone and the
// player's existing draw, with no extra textures or animation loop.
const {min,max,abs,exp,sqrt}=Math;
const magnitude=(x,y,z=0)=>sqrt(x*x+y*y+z*z);
const clamp=x=>max(0,min(1,x));
const mix=(a,b,f)=>a+(b-a)*f;
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t);};
const bell=(x,w)=>{const p=x/w,t=p*p;return t>42?0:exp(-t);};
const join=(a,b,k)=>{
  if(k<=0)return min(a,b);
  const w=max(0,k-abs(a-b));return min(a,b)-.25*w*w/k;
};
function sculpt(step,box=[-68,-80,-92,142,162,170]){
  const size=d=>Math.ceil(d/step);
  const [X,Y,Z,rx,ry,rz]=box;
  const nx=size(rx),ny=size(ry),nz=size(rz),plane=nx*ny;
  const count=plane*nz,field=new Float32Array(count).fill(1000);
  function stamp(x,y,z,rx,ry,rz,k,sample,sweep=null){
    const halo=k+3*step;
    const a0=max(0,Math.floor((x-rx-X-halo)/step)),a1=min(nx-1,size(x+rx-X+halo));
    const b0=max(0,Math.floor((y-ry-Y-halo)/step)),b1=min(ny-1,size(y+ry-Y+halo));
    const c0=max(0,Math.floor((z-rz-Z-halo)/step)),c1=min(nz-1,size(z+rz-Z+halo));
    // Intersect each row with the expanded finger segment. All vertices
    // and their normals use only the eight corners of surface cells. A
    // generous band covers the stencil, the blend and the tip taper.
    if(sweep){
      const [dx,dy,dz,r]=sweep,rad=r+halo+3*step;
      const B0=max(b0,Math.floor((y+min(0,dy)-Y-rad)/step)),B1=min(b1,size(y+max(0,dy)-Y+rad));
      const C0=max(c0,Math.floor((z+min(0,dz)-Z-rad)/step)),C1=min(c1,size(z+max(0,dz)-Z+rad));
      for(let c=C0;c<=C1;c++)for(let b=B0;b<=B1;b++){
        const v=Y+step*b-y,w=Z+step*c-z;
        let lo=0,hi=1;
        if(dy){lo=max(0,v/dy-rad/abs(dy));hi=min(1,v/dy+rad/abs(dy));}
        if(dz){lo=max(lo,w/dz-rad/abs(dz));hi=min(hi,w/dz+rad/abs(dz));}
        if(lo>hi)continue;
        const enter=max(a0,Math.floor((x+dx*(dx>0?lo:hi)-X-rad)/step));
        const end=min(a1,size(x+dx*(dx>0?hi:lo)-X+rad));
        let i=c*plane+b*nx+enter;
        for(let a=enter;a<=end;a++,i++)field[i]=join(field[i],sample(X+step*a-x,v,w),k);
      }
    }else for(let c=c0;c<=c1;c++)for(let b=b0;b<=b1;b++){
      let i=c*plane+b*nx+a0;
      const v=Y+step*b-y,w=Z+step*c-z;
      for(let a=a0;a<=a1;a++,i++)field[i]=join(field[i],sample(X+step*a-x,v,w),k);
    }
  }
  function pad(x,y,z,rx,ry,rz,k){
    const h=min(rx,ry,rz);
    stamp(x,y,z,rx,ry,rz,k,(u,v,w)=>h*(magnitude(u/rx,v/ry,w/rz)-1));
  }
  const phalanges=[];
  function digit(chain,thumb=false){
    const segments=[];
    for(let j=1;j<chain.length;j++){
      const [x,y,z,r]=chain[j-1],[u,v,w,s]=chain[j];
      const a=u-x,b=v-y,c=w-z,len=a*a+b*b+c*c,normal=(thumb?1:-1)/magnitude(a,c);
      const distance=(xx,yy,zz)=>{
        const t=clamp((xx*a+yy*b+zz*c)/len);
        return magnitude(xx-a*t,yy-b*t,zz-c*t)-mix(r,s,t);
      };
      const cap=max(r,s),k=j===1?5.2:j===2?3.7:1.76;
      stamp(x,y,z,cap+abs(a),cap+abs(b),cap+abs(c),k,distance,[a,b,c,cap]);
      segments.push({x,y,z,a,b,c,len,r,s,normal});
    }
    phalanges.push({segments,thumb});
  }
  // Colour variation is measured along the actual curved digit. Emphasise
  // the pad and two soft knuckle folds, with a pale nail at the distal end.
  function pigment(x,y,z){
    let nearest=999,along=0,upper=0,across=0,big=false,far=0;
    for(const {segments,thumb} of phalanges){
      for(let j=0;j<segments.length;j++){
        const {x:cx,y:cy,z:cz,a,b,c,len,r,s,normal}=segments[j];
        const t=clamp(((x-cx)*a+(y-cy)*b+(z-cz)*c)/len);
        const dx=x-cx-t*a,dy=y-cy-t*b,dz=z-cz-t*c;
        const d=magnitude(dx,dy,dz)-mix(r,s,t);
        if(d>=nearest)continue;
        nearest=d;along=j+t;far=segments.length;big=thumb;
        upper=dy;across=normal*(c*dx-a*dz);
      }
    }
    const touch=smooth(1.32,2.38,along)*(1-smooth(1.5,5.1,nearest));
    const joint=bell(along-2.02,.176)+.8*bell(along-3.48,.201)+.62*bell(along-4.66,.145);
    const fold=bell(along-2.24,.072)+.62*bell(along-3.64,.08)+.57*bell(along-4.93,.062);
    const nailX=(along-far+(big?.573:.548))/(big?.461:.503),nailY=upper/(big?8.34:6.06);
    const plate=nailX*nailX+nailY*nailY;
    const exposed=smooth(5.,10.,across)*touch;
    const nail=exposed*(1-smooth(.81,1.12,plate));
    const tip=smooth(.427,.932,nailX)*nail,edge=exposed*bell(plate-1.14,.176);
    const knuckle=touch*smooth(-3,8,across);
    const pressure=touch*smooth(38,21,magnitude(x,z));
    const base=.977+.056*knuckle*joint-.141*touch*fold-.154*edge-.133*pressure-.093*bell(z+26,9)*bell(y+39,16);
    const flesh=.99-.076*knuckle-.058*pressure-.035*joint;
    return [base+.228*nail+.133*tip,base*flesh+.284*nail+.248*tip,base*(flesh-.033)+.382*nail+.401*tip];
  }
  function surface(T,paint=pigment){
    const offsets=[0,1,nx,nx+1,plane,plane+1,plane+nx,plane+nx+1];
    const at=new Int32Array(count).fill(-1),out=[],normal=[],shade=[],tri=[];
    const sample=new Float32Array(8),steps=[1,nx,plane];
    // Pressure on the leather flattens the finger pads. The very small
    // overlap keeps a dark contact line even with a faceted, moving grip.
    if(paint===pigment)for(let z=0;z<nz;z++)for(let y=0;y<ny;y++){
      const radius=20.42;
      for(let x=0;x<nx;x++){
        const k=x+nx*y+plane*z;
        field[k]=max(field[k],radius-magnitude(X+x*step,Z+z*step));
      }
    }
    // Resolve a checkerboard sign on any shared face before extracting
    // the net. Otherwise adjacent pads can produce four triangles on one
    // edge. Fill the shallower corner and only propagate to touched faces.
    const repair=(i,u,v)=>{
      const j=i+u,k=i+v,m=j+v,lo=field[i]<0;
      if(lo===(field[j]<0)||lo===(field[k]<0)||lo!==(field[m]<0))return 0;
      const a=lo?j:i,b=lo?k:m;
      field[field[a]<=field[b]?a:b]=-.19*step;
      return 1;
    };
    let changes;
    do{
      changes=0;
      for(let i=0;i<count-plane-nx-1;i++){
        if(abs(field[i])>3.1*step)continue;
        changes+=repair(i,1,nx)+repair(i,nx,plane)+repair(i,plane,1);
      }
    }while(changes);
    function stitch(i,a,b,inside){
      const p=at[i],q=at[i-a],r=at[i-a-b],s=at[i-b];
      if(min(p,q,r,s)<0)throw Error('incomplete palm surface');
      if(inside)tri.push(p,q,r,p,r,s);
      else tri.push(p,s,r,p,r,q);
    }
    for(let c=0;c<nz-1;c++)for(let b=0;b<ny-1;b++)for(let a=0;a<nx-1;a++){
      const i=a+nx*b+plane*c;
      if(abs(field[i])>3.1*step)continue;
      let mask=0;
      for(let j=0;j<8;j++){
        sample[j]=field[i+offsets[j]];
        if(sample[j]<0)mask|=1<<j;
      }
      if(mask===0||mask===255)continue;
      let x=0,y=0,z=0,num=0;
      for(let j=0;j<8;j++)for(let dim=0;dim<3;dim++){
        const bit=1<<dim,k=j|bit;
        if((j&bit)||(sample[j]<0)===(sample[k]<0))continue;
        const h=sample[j]/(sample[j]-sample[k]);
        x+=dim===0?h:j&1;y+=dim===1?h:(j>>1)&1;z+=dim===2?h:j>>2;num++;
      }
      x=X+(a+x/num)*step;y=Y+(b+y/num)*step;z=Z+(c+z/num)*step;
      at[i]=out.length/3;out.push(.001*x,.001*y,.001*z);
      shade.push(...paint(x,y,z));
      const dx=sample[1]-sample[0]+sample[3]-sample[2]+sample[5]-sample[4]+sample[7]-sample[6];
      const dy=sample[2]-sample[0]+sample[3]-sample[1]+sample[6]-sample[4]+sample[7]-sample[5];
      const dz=sample[4]-sample[0]+sample[5]-sample[1]+sample[6]-sample[2]+sample[7]-sample[3];
      const l=1/(magnitude(dx,dy,dz)||1);
      normal.push(dx*l,dy*l,dz*l);
      const inside=sample[0]<0;
      for(let dim=0;dim<3;dim++)if((sample[1<<dim]<0)!==inside){
        stitch(i,steps[(dim+1)%3],steps[(dim+2)%3],inside);
      }
    }
    const g=new T.BufferGeometry();
    g.setAttribute("position",new T.Float32BufferAttribute(out,3));
    g.setAttribute("color",new T.Float32BufferAttribute(shade,3));
    g.setAttribute("normal",new T.Float32BufferAttribute(normal,3));
    g.setIndex(tri);
    return g;
  }
  return {pad,digit,surface,stamp};
}
export function gripSurface(T){
  const {pad,digit,surface}=sculpt(1.92);
  // Thenar pad, heel and distal metacarpals, with the thumb crossing the
  // middle finger. Leave a small trigger gap for the leading index finger.
  pad(-4,-4,-42,45,50,21.7,5.4);
  pad(-5,-18,-54,33,35,17.8,10);
  pad(21,1,-33,27,40,21.2,6.2);
  pad(-27,-4,-31,20,48,25,4.5);
  digit([[-24,28,-40,16.1],[-38.4,34,-22,14.5],[-39,42.2,3,13.51],[-26.4,45.4,24.2,12.68],[-8,47.7,34.1,12.54],[14.51,45.1,30,11.94],[27,40,16,11.87],[31,36.4,.3,10.94]]);
  digit([[-25,8,-41,16.4],[-39.5,11.2,-24.2,14.73],[-38.9,14.6,4,13.67],[-26,18,26,13.14],[-7,17.71,34,12.59],[14,15.3,31,12.23],[28,12.2,16,11.69],[31.7,8,-2,10.86]]);
  digit([[-24,-12.7,-38,15],[-38,-13,-22,14.34],[-37,-13.4,5,12.97],[-25,-11,25,12.34],[-7,-10.8,33.3,12.4],[14,-12.5,30,12.16],[28,-14.4,16,11.12],[31,-17,-1,10.58]]);
  digit([[-24,-30,-37,13.6],[-35,-36.5,-20,13.37],[-34.8,-37.7,3,12.26],[-24.8,-37.5,23,11.88],[-8,-37.4,31.69,11.36],[12,-39.1,28.7,10.9],[25,-40.8,17.8,10.4],[30,-41.7,6,9.87]]);
  digit([[9,-23,-44,19],[27,-13,-33,18.46],[45,3,-12,16.06],[49,8,12,15.83],[44.6,9.9,35.8,15.63],[29,8.8,49.8,14.36],[11.7,5.39,54.9,12.71]],true);
  return surface(T);
}

// Palm in the wrist frame. The spread during binding leaves a gap between
// the fingers, so the interdigital web has one boundary at every knuckle.
// The axis along a finger is -Y. The back, including the nail, faces +X.
export const fingerRows=[
  [-8.2,-78,33.65,82,11.78,-.223,.012,-.023],
  [-6.4,-81,9.1,92,11.64,-.071,0,-.013],
  [-7.6,-77,-14.3,87,11.27,.082,-.013,-.032],
  [-10,-68,-35.9,71,10.06,.243,-.042,-.049],
  [-25.3,-24.9,18.98,69.4,14.54,-.975,-.616,-.754]
];
export function catchingPalm(T){
  const {stamp,pad,surface}=sculpt(1.89,[-94,-190,-80,147,254,192]);
  // The watch band conceals the meeting of the forearm and carpus.
  // Carry volume along the outside edge into the heel of the little finger.
  pad(-8,1,-14.6,40.08,49,41.3,5);
  pad(-8.9,-36,-5.1,28,45,44.2,11);
  pad(-8.3,-57,-.2,22.6,31,47.4,8.5);
  pad(-24.7,-33,13,18.38,31.27,23.6,8.9);
  pad(-19.4,-39,-34.6,14.47,31.3,16.6,7.9);
  const basis=fingerRows.map(([x,y,z,l,r,ax,ay,az],i)=>{
    const q=new T.Quaternion().setFromEuler(new T.Euler(ax,ay,az,"ZXY"));
    const {x:a,y:b,z:c}=new T.Vector3(0,-1,0).applyQuaternion(q);
    const {x:e,y:f,z:g}=new T.Vector3(1,0,0).applyQuaternion(q);
    const {x:u,y:v,z:w}=new T.Vector3(0,0,1).applyQuaternion(q);
    const big=i===4,t=big?.78:.825;
    // Sweep a single tapered spindle, with slightly broader joints, a
    // flattened terminal pad and shallow turns under the two creases.
    const reach=l-.88*r;
    const hx=.5*reach+2*r;
    stamp(x,y,z,hx+abs(a)*reach,.92*l+r,hx+abs(c)*reach,big?6.4:4.12,(X,Y,Z)=>{
      const h=a*X+b*Y+c*Z,j=e*X+f*Y+g*Z,k=u*X+v*Y+w*Z;
      const d=h>reach?h-reach:min(0,h);
      // The smallest transverse scale is .933, and the sum of the
      // largest possible pad radius and its centre offset is <1.28r.
      const far=1.28*r+14;
      if(.87*(d*d+j*j+k*k)>far*far)return 1000;
      const p=clamp(h/l),end=smooth(.673,.971,p);
      let radius=1-.162*p-.028*smooth(.13,.24,p)+.035*end;
      radius+=.045*bell(p-.428,.086)+.031*bell(p-.718,.067)+.105*bell(p+.01,.142);
      radius-=smooth(0,.6,-j/r)*(.051*bell(p-.4,.032)+.049*bell(p-.699,.031));
      return magnitude(d,j*(.933+.221*end)+.06*end*r,k*(1.014-.032*end))-radius*r;
    },[a*reach,b*reach,c*reach,1.39*r]);
    if(!big)pad(x+1.2,y+7,z,16.1,20,r*1.08,7.2);
    return {x,y,z,l,r,a,b,c,e,f,g,u,v,w,t};
  });
  const links=[],weight=[],lines=new Float64Array(5);
  const tone=new Float64Array(3);
  const vote=(i,a,j,b,k,c)=>{
    const u=Math.round(65535*a),v=Math.min(65535-u,Math.round(65535*b)),w=Math.min(65535-u-v,Math.round(65535*c));
    links.push(i,j,k,0);weight.push(u,v,w,65535-u-v-w);
  };
  function palmColour(x,y,z){
    let best=-1,runner=-1,nearest=Infinity,second=Infinity;
    for(let i=0;i<5;i++){
      const h=basis[i],X=x-h.x,Y=y-h.y,Z=z-h.z;
      const p=(X*h.a+Y*h.b+Z*h.c);
      const across=X*h.u+Y*h.v+Z*h.w,plane=X*h.e+Y*h.f+Z*h.g;
      const d=magnitude(across,plane,min(0,p)*1.28)-h.r;
      lines[i]=p/h.l;
      if(d<nearest){second=nearest;runner=best;nearest=d;best=i;}
      else if(d<second){second=d;runner=i;}
    }
    const h=basis[best],X=x-h.x,Y=y-h.y,Z=z-h.z;
    const t=lines[best],span=1+3*best,big=best===4;
    const k=(X*h.u+Y*h.v+Z*h.w)/h.r,back=(X*h.e+Y*h.f+Z*h.g)/h.r;
    const fall=(i,d)=>smooth(16,1.07,d)*smooth(i===4?-.157:-.19,i===4?.293:.201,lines[i]);
    const q=fall(best,nearest),mid=smooth(.244,.606,t),end=smooth(.579,.844,t);
    // Ease the first bend through the palm and share weight across each
    // web. Beyond the knuckle only the two adjoining bones may contribute.
    if(t>.409||second>14.3){
      const m=q*mid,e=q*end;
      vote(span,q-m,span+1,m-e,span+2,e);
    }else{
      const pair=.5*smooth(12.11,0,second-nearest)*smooth(.409,.183,t)*smooth(14.3,4.7,second);
      vote(span,(1-pair)*q*(1-mid),1+3*runner,pair*fall(runner,second),span+1,(1-pair)*q*mid);
    }
    const finger=smooth(8,.64,nearest)*smooth(-.11,.206,t);
    const tip=smooth(.76,.976,t);
    const fold=bell(t-.41,.033)+.83*bell(t-.69,.036);
    const knuckle=bell(t-.45,.112)+.62*bell(t-.734,.087);
    const nail=smooth(1.16,.801,magnitude((t-h.t)/.098,k/.536))*smooth(.354,.655,back);
    const cuticle=bell(magnitude((t-h.t)/.098,k/.536)-1,.149)*smooth(.426,.812,back);
    const web=smooth(11.,0,second)*smooth(-.22,0,t)*smooth(.22,.057,t);
    const crease=bell(x+37,13)*bell(y+44-.24*z,2.96);
    const edge=smooth(2.2,18.3,y);
    const skinFold=(.163-.108*back)*fold+.039*knuckle;
    const dorsal=bell(x-15,12)*(.5+.5*Math.cos(.267*z+.02*y));
    const glimmer=.071*dorsal+.042*bell(z+1,32)-.19*crease-.272*edge;
    const padShade=1-.23*web+glimmer-finger*(skinFold+.133*cuticle);
    tone[0]=padShade*(.967+.071*tip*finger)+.117*nail;
    tone[1]=padShade*(.949-.077*tip*finger-.054*knuckle*finger)+.237*nail;
    tone[2]=padShade*(.930-.046*tip*finger-.041*knuckle*finger)+.306*nail;
    return tone;
  }
  const mesh=surface(T,palmColour);
  mesh.userData.palmBlend={links:new Uint8Array(links),weight:new Uint16Array(weight)};
  return mesh;
}
