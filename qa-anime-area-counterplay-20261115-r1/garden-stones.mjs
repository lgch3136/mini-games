// A stone's rings describe both the visible cut faces and its walkable boundary.
// A low chip can decorate a rim without making an invisible obstacle on the lane.
const rockRings=[[.88,-.09],[1,.38],[.85,.71],[.57,.94]];

function outerHull(points) {
  points.sort((a,b)=>a.x-b.x || a.z-b.z);
  function append(chain,p) {
    while(chain.length>=2) {
      const a=chain[chain.length-2],b=chain[chain.length-1];
      if((b.x-a.x)*(p.z-a.z)-(b.z-a.z)*(p.x-a.x)>1e-9)break;
      chain.pop();
    }
    chain.push(p);
  }
  const low=[],high=[];
  for(const p of points)append(low,p);
  for(let i=points.length-1;i>=0;i--)append(high,points[i]);
  low.pop();high.pop();
  return low.concat(high);
}

export function stoneFootprint(hull){
  const edges=[];
  let xl=Infinity,xh=-Infinity,zl=Infinity,zh=-Infinity;
  for(let i=0;i<hull.length;i++){
    const p=hull[i],q=hull[(i+1)%hull.length],dx=q.x-p.x,dz=q.z-p.z;
    const length=Math.hypot(dx,dz);
    edges.push({x:p.x,z:p.z,dx,dz,invLength2:1/(length*length),nx:dz/length,nz:-dx/length});
    xl=Math.min(xl,p.x);xh=Math.max(xh,p.x);zl=Math.min(zl,p.z);zh=Math.max(zh,p.z);
  }
  return {x:(xl+xh)*.5,z:(zl+zh)*.5,rx:(xh-xl)*.5,rz:(zh-zl)*.5,hull,edges};
}

export function stoneSites(garden) {
  return garden.map((site,index)=>{
    if(site.kind!==2)return null;
    const pieces=[],corners=[];
    let seed=15497+index*7307;
    function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
    const heading=(random()-.5)*2.1,cs=Math.cos(heading),sn=Math.sin(heading);
    const orient=(x,y,z)=>[cs*x-sn*z,y,sn*x+cs*z];
    function rock(cx,cz,rx,ry,rz,colour,count=8) {
      const rim=[],tilt=(random()-.5)*.58,lean=(random()-.45)*.26;
      for(let j=0;j<count;j++) {
        const a=(j+.32+.27*(random()-.5))*2*Math.PI/count;
        const r=.81+.26*random(),x=Math.cos(a)*r,z=Math.sin(a)*r;
        rim.push([x,z,.78+.27*random()+tilt*x]);
      }
      const rings=rockRings.map(([rad,h])=>rim.map(([x,z,top])=>
        orient(cx+rx*(x*rad+lean*h),ry*(h*top-.045),cz+rz*(z*rad-.12*h))));
      if(ry*site.size>.25)for(const row of rings)for(const [x,,z] of row)
        corners.push({x:site.x+site.size*x,z:site.z+site.size*z});
      pieces.push({rings,colour,peak:orient(cx+rx*(lean+.10),ry*.98,cz-rz*.19)});
    }
    // An exposed bed breaks into a ridge, a split slab or low scree.
    // Each patch has its own bedding direction and shares one collision hull.
    if(site.art===4){
      rock(-.13,-.04,.35,.40,.26,0x879797,9);
      rock(.24,.07,.24,.29,.20,0x939f99,8);
      rock(.04,.23,.18,.12,.13,0x869483,7);
    }else if(site.art===2){
      rock(-.23,-.08,.32,.23,.23,0x85908a);
      rock(.17,-.06,.33,.32,.19,0x9ba199,9);
      rock(.32,.14,.15,.14,.15,0x83928c);
      rock(-.12,.18,.17,.10,.12,0x9caa93,7);
    }else{
      rock(-.10,-.03,.47,.32,.32,0x899998,10);
      rock(.23,.12,.21,.16,.18,0xa2aaa1,7);
      rock(-.01,.24,.12,.09,.09,0x849388,6);
    }
    return {id:-1000-index,hp:1,kind:"stone",pieces,...stoneFootprint(outerHull(corners))};
  });
}

// Signed disk-to-polygon clearance. Projection is exact on a flat face and
// rounded around an exposed corner. The same calculation repairs spawn or
// displacement states whose centres already lie within the rock.
export function stoneClearance(rock,x,z,radius,contact) {
  let nearest=Infinity,closestX=0,closestZ=0,sideX=0,sideZ=0,inside=true;
  for(const edge of rock.edges) {
    const dx=x-edge.x,dz=z-edge.z;
    if(dx*edge.nx+dz*edge.nz>0)inside=false;
    const along=Math.max(0,Math.min(1,(dx*edge.dx+dz*edge.dz)*edge.invLength2));
    const px=edge.x+edge.dx*along,pz=edge.z+edge.dz*along,ox=x-px,oz=z-pz,dist=ox*ox+oz*oz;
    if(dist<nearest) {nearest=dist;closestX=px;closestZ=pz;sideX=edge.nx;sideZ=edge.nz;}
  }
  const distance=Math.sqrt(nearest);
  if(contact) {
    const n=!inside && distance>1e-8;
    contact.x=closestX+(n?(x-closestX)/distance:sideX)*(radius+.00008);
    contact.z=closestZ+(n?(z-closestZ)/distance:sideZ)*(radius+.00008);
  }
  return (inside?-distance:distance)-radius;
}

const projected={x:0,z:0};
export function stopAtStone(rock,actor,radius,fromX,fromZ) {
  if(Math.abs(actor.x-rock.x)>rock.rx+radius || Math.abs(actor.z-rock.z)>rock.rz+radius)return false;
  if(stoneClearance(rock,actor.x,actor.z,radius,projected)>=0)return false;
  if(Number.isFinite(fromX) && Number.isFinite(fromZ) && stoneClearance(rock,fromX,fromZ,radius)>=0) {
    // A blink may land beyond a barrier. An endpoint inside it resolves to
    // the entry side approached by this cast.
    const dx=actor.x-fromX,dz=actor.z-fromZ;
    let lo=0,hi=1;
    for(let i=0;i<14;i++) {
      const t=(lo+hi)*.5;
      if(stoneClearance(rock,fromX+dx*t,fromZ+dz*t,radius)<0)hi=t;
      else lo=t;
    }
    actor.x=fromX+dx*lo;actor.z=fromZ+dz*lo;
  } else {
    actor.x=projected.x;actor.z=projected.z;
  }
  return true;
}
