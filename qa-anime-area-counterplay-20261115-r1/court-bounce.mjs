// No texture or vertex table. Only bind-space positions, normals and
// triangles are needed. This runs once when the hero is constructed.
export const sculptId="6c40eb3927286583";
const sat=x=>Math.min(1,Math.max(0,x));
const fade=x=>{x=sat(x);return x*x*(3-2*x)};
// Project the actual fringe silhouette through a soft angular source.
// Hair and face share a joint, so the near-field shadow follows the head
// independently of world lighting. Store the fraction of visible sky.
function fringe(position,kind,index){
  const n=kind.length,size=202,stride=size*size;
  const cells=new Float32Array(stride),sun=new Float32Array(n),coords=new Float32Array(3*n);
  const active=[],receiver=[],faces=[];
  for(let i=0;i<n;i++)if(kind[i]===9||kind[i]===11||kind[i]===12){
    active.push(i);
    if(kind[i]!==9)receiver.push(i);
  }
  for(let i=0;i<index.length;i+=3)
    if(kind[index[i]]===9)faces.push(3*index[i],3*index[i+1],3*index[i+2]);
  const slopes=[[-.43,.44],[-.23,.41],[.02,.35],[.24,.38],[.45,.41],
    [-.22,.59],[.15,.60],[-.48,.18],[.41,.10],[.06,.12],[-.08,.78],[.18,.86]];
  const u=coords,S=316;
  for(const [x,z] of slopes){
    cells.fill(-2);
    for(let i=0;i<active.length;i++){
      const p=active[i]*3,y=position[p+1]-1.79;
      u[p]=100+S*(position[p]-y*x);
      u[p+1]=94+S*(position[p+2]-y*z);
      u[p+2]=y;
    }
    for(let i=0;i<faces.length;i+=3){
      const a=faces[i],b=faces[i+1],c=faces[i+2],x0=u[a],x1=u[b],x2=u[c],z0=u[a+1],z1=u[b+1],z2=u[c+1];
      const left=Math.max(0,Math.ceil(Math.min(x0,x1,x2))),right=Math.min(size-1,Math.max(x0,x1,x2)|0);
      const top=Math.max(0,Math.ceil(Math.min(z0,z1,z2))),bottom=Math.min(size-1,Math.max(z0,z1,z2)|0);
      const det=(x1-x0)*(z2-z0)-(z1-z0)*(x2-x0);
      if(Math.abs(det)<.0001||left>right||top>bottom)continue;
      const ax=(z2-z0)/det,az=(x0-x2)/det,bx=(z0-z1)/det,bz=(x1-x0)/det;
      for(let r=top;r<=bottom;r++){
        let p=(left-x0)*ax+(r-z0)*az,q=(left-x0)*bx+(r-z0)*bz;
        for(let j=left;j<=right;j++,p+=ax,q+=bx){
          if(p<0||q<0||p+q>1)continue;
          const h=u[a+2]*(1-p-q)+u[b+2]*p+u[c+2]*q;
          if(h>cells[r*size+j])cells[r*size+j]=h;
        }
      }
    }
    for(let i=0;i<receiver.length;i++){
      const k=receiver[i],p=k*3,s=u[p],t=u[p+1],j=s|0,l=t|0;
      if(j<0||l<0||j>=size-1||l>=size-1)continue;
      const m=j+size*l,y=u[p+2],dx=s-j,dz=t-l;
      const occlusion=h=>fade((h-y-.001)*190)*fade((.281+y-h)*7.8);
      sun[k]+=((1-dx)*occlusion(cells[m])+dx*occlusion(cells[m+1]))*(1-dz)
        +((1-dx)*occlusion(cells[m+size])+dx*occlusion(cells[m+size+1]))*dz;
    }
  }
  for(const i of receiver)sun[i]/=slopes.length;
  // One-ring diffusion keeps a soft transition at a moving hair tip.
  const sum=new Float32Array(n),weights=new Uint8Array(n);
  for(let pass=0;pass<3;pass++){
    sum.fill(0);weights.fill(0);
    for(let p=0;p<index.length;p+=3){
      const i=index[p],j=index[p+1],k=index[p+2];
      if(kind[i]<11)continue;
      sum[i]+=sun[j]+sun[k];sum[j]+=sun[k]+sun[i];sum[k]+=sun[i];
      weights[i]+=2;weights[j]+=2;weights[k]+=2;
    }
    for(const i of receiver)if(weights[i])sun[i]=.16*sun[i]+.84*sum[i]/weights[i];
  }
  return sun;
}
export function finishPaul(g){
  const {position,normal,color,figureFinish}=g.attributes;
  const p=position.array,n=normal.array,c=color.array,k=figureFinish.array;
  const shade=fringe(p,k,g.index.array);
  let paint=0,shadow=0;
  for(let i=0;i<position.count;i++){
    const type=k[i],j=i*3;
    if(type===11||type===12){
      // Linear green encodes the head-local shadow. Red and blue are
      // left intact for face masks and warmth in the folds of the ears.
      c[j+1]=.32-.277*shade[i];
      paint++;shadow++;
    }else if(type===10||type===1||type===2){
      const x=Math.abs(p[j]),y=p[j+1],z=p[j+2];
      const underside=fade(-n[j+1]*1.32);
      const chin=fade((y-1.29)*4.6)*fade((.21-x)*7.7)*fade((z+.10)*8);
      const sleeve=fade((y-1.03)*4.6)*fade((1.51-y)*7.8)*fade((x-.102)*27)*fade((.245-x)*23);
      const foot=fade((.09-y)*12.5);
      const ambient=(1-.086*underside)*(1.-.36*chin)*(1.-.22*sleeve)*(1.-.24*foot);
      c[j]*=ambient;c[j+1]*=ambient;c[j+2]*=ambient;shadow++;
    }
  }
  g.userData.paintCount=paint;g.userData.shadowCount=shadow;
  return paint>0&&shadow>paint;
}
